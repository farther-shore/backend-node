import type { FartherShore } from "../core/runtime.js";
import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
import type { ConsumerPrincipal, FartherShoreSignedContext } from "../core/verifyContext.js";
/** Minimal Express-shaped types so we don't hard-depend on @types/express. */
export type ExpressRequestLike = {
    method: string;
    /** Original URL incl. query, e.g. "/v1/x?a=1". */
    originalUrl?: string;
    url?: string;
    path?: string;
    headers: Record<string, string | string[] | undefined>;
    /** Raw body bytes if captured by an upstream raw parser. */
    rawBody?: Buffer | Uint8Array;
    body?: unknown;
    /** Node's `readableEnded`: true once the request stream was read to its end. */
    readableEnded?: boolean;
    /** Node's `readableDidRead`: true once anything read the request stream. */
    readableDidRead?: boolean;
    fartherShore?: FartherShoreRequestContext;
    [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array>;
};
export type ExpressResponseLike = {
    status(code: number): ExpressResponseLike;
    json(body: unknown): unknown;
    setHeader(name: string, value: string): void;
    /**
     * Node's `ServerResponse.on`. When present, the middleware ends a stream
     * meter that is still open once the response closes.
     */
    on?(event: "close", listener: () => void): unknown;
    /** Node's `ServerResponse.removeHeader`. */
    removeHeader?(name: string): unknown;
    /**
     * Node's `ServerResponse.headersSent`. This is what makes the reporting verb's
     * transport choice AUTOMATIC: while it is false the measurement rides signed
     * response headers (no network call); once the response is on the wire
     * `ctx.report()` transparently switches to the post-stream channel.
     */
    headersSent?: boolean;
};
export type ExpressNext = (err?: unknown) => void;
export type ExpressMiddleware = (req: ExpressRequestLike, res: ExpressResponseLike, next: ExpressNext) => void;
/**
 * Options for {@link createExpressMiddleware} and `fs.middleware()`.
 * Verification itself is not configurable: every request is verified
 * fail-closed and its inbound `x-fs-*` headers are removed before the handler
 * runs, so the verified `req.fartherShore` context is the only identity
 * source. A missing or invalid signature or context is a `401`.
 */
export type MiddlewareOptions = {
    /**
     * Called when verification rejects a request, with diagnostic detail that is
     * deliberately kept out of the response body.
     *
     * The response is only `{ error: <code> }` (plus the error's `details`, if
     * any), because several causes share one code and the specifics must not
     * leak to an unauthenticated caller. This hook gives you the full message in
     * your own logs. Errors thrown by the hook are ignored.
     *
     * Defaults to one line on the runtime's `logger`. Pass a function to route
     * it elsewhere, or `() => {}` to silence it.
     */
    onVerificationError?: (detail: {
        code: string;
        message: string;
        status: number;
        method: string;
        path: string;
    }) => void;
};
/**
 * A verified request context whose {@link ConsumerPrincipal} is GUARANTEED
 * present — the shape handed to a {@link VerifiedExpressHandler}. The raw
 * `FartherShoreRequestContext.principal` is optional (an identity-less gateway
 * request is legitimate on the `fs.middleware()` path); `fs.handler()` narrows to
 * this type only AFTER rejecting an absent principal with `401 principal_required`,
 * so the callback can read `ctx.principal` (and narrow with
 * `requireMember`/`requireService`) without any optional-chaining.
 */
export type VerifiedPrincipalContext = FartherShoreRequestContext & {
    principal: ConsumerPrincipal;
    signedContext: FartherShoreSignedContext;
};
/**
 * A route handler that runs only with a GUARANTEED verified PRINCIPAL. The first
 * argument is the {@link VerifiedPrincipalContext} — read `ctx.principal` and
 * `ctx.signedContext` (and narrow with `requireMember`/`requireService`)
 * without any optional-chaining.
 * See {@link createExpressHandler}.
 */
export type VerifiedExpressHandler<Req extends ExpressRequestLike = ExpressRequestLike, Res extends ExpressResponseLike = ExpressResponseLike> = (ctx: VerifiedPrincipalContext, req: Req, res: Res, next: ExpressNext) => void | Promise<void>;
/** Options for the `fs.handler(options, cb)` overload. */
export type HandlerOptions = {
    /**
     * Permission key the caller must hold, such as `"widgets:write"`. Matched
     * against `*`, `<subject>:*`, or the exact key; custom strings work. A caller
     * with no permission set is denied. On failure the wrapper responds
     * `403 { error: "permission_denied" }` before your callback runs.
     */
    permission?: string;
};
/**
 * Creates Express middleware that verifies every request came from the gateway
 * before your routes run. Verified requests get `req.fartherShore`; anything
 * else is rejected with `401`, `413` for an oversized body, or `403` for a
 * correctly signed request to a route this backend does not serve.
 *
 * On success the middleware attaches the verified context as
 * `req.fartherShore`, removes every inbound `x-fs-*` header so a handler cannot
 * read a spoofed identity header, and calls `next()`. On failure it responds
 * with `{ error: <code> }` and never calls `next()`. A route this backend does
 * not serve gets `403 { error: "route_unknown", routeId }`: the signature was
 * valid, so it is not an authentication failure.
 *
 * Verification hashes the raw request bytes. Mount it before any body parser,
 * or capture the raw body as `req.rawBody`; a body that was already parsed into
 * an object cannot be verified and is rejected. Requests whose content type is
 * exempt from body hashing (for example `text/event-stream` or
 * `multipart/form-data`) are verified without reading the body.
 *
 * Most apps call `fs.middleware()` on the instance from `initFromEnv()`, which
 * is this function bound to that instance.
 *
 * @param fs The runtime instance from `initFromEnv()`.
 * @param options Optional rejection logging callback; defaults to one line on
 *   the runtime's `logger` per rejection. Request verification is mandatory.
 * @returns An Express middleware function.
 *
 * @example Verify every request
 * ```ts
 * import express from "express";
 * import { initFromEnv } from "@farthershore/backend";
 * import { createExpressMiddleware } from "@farthershore/backend/express";
 *
 * const app = express();
 * const fs = initFromEnv();
 *
 * app.use(
 *   createExpressMiddleware(fs, {
 *     onVerificationError: (detail) =>
 *       console.error("rejected", detail.code, detail.path),
 *   }),
 * );
 *
 * app.get("/v1/me", (req, res) => {
 *   res.json({ ok: true });
 * });
 * ```
 *
 * @category Server
 */
export declare function createExpressMiddleware(fs: FartherShore, options?: MiddlewareOptions): ExpressMiddleware;
/**
 * Wraps an Express route handler so it runs only for a verified caller. Your
 * callback receives the verified context as its first argument, with
 * `ctx.principal` always present.
 *
 * Use it after the middleware from {@link createExpressMiddleware} (or
 * `fs.middleware()`). Before your callback runs, the wrapper responds:
 * - `401 { error: "context_unverified" }` when the request has no verified
 *   context (the middleware was not mounted);
 * - `401 { error: "principal_required" }` when the request is verified but
 *   carries no caller identity.
 *
 * If your callback throws a `FartherShoreError` or
 * `FartherShorePermissionError` (for example from `requireMember(ctx)` or
 * `requirePermission(ctx, key)`), the wrapper responds with that error's status
 * and `{ error: <code> }`. Any other error is passed to `next()` for your app's
 * error handler.
 *
 * Most apps call `fs.handler(...)` on the instance from `initFromEnv()`, which
 * is this function.
 *
 * @param handler Your route handler. Receives `(ctx, req, res, next)`.
 * @returns An Express middleware function you can pass to `app.get()`,
 *   `app.post()`, and so on.
 * @throws {TypeError} When `handler` is not a function.
 *
 * @example Read the verified caller
 * ```ts
 * import express from "express";
 * import { fartherShore, requireMember } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.get(
 *   "/v1/profile",
 *   fs.handler((ctx, req, res) => {
 *     const { memberId } = requireMember(ctx);
 *     res.json({ memberId, org: ctx.principal.org.id });
 *   }),
 * );
 * ```
 *
 * @category Server
 */
export declare function createExpressHandler<Req extends ExpressRequestLike = ExpressRequestLike, Res extends ExpressResponseLike = ExpressResponseLike>(handler: VerifiedExpressHandler<Req, Res>): ExpressMiddleware;
/**
 * Wraps an Express route handler so it runs only for a verified caller that
 * holds `options.permission`. Otherwise the wrapper responds
 * `403 { error: "permission_denied" }` before your callback runs.
 *
 * The permission key is matched against `*`, `<subject>:*`, or the exact key.
 * Derive route-shaped keys with `routePermission(subject, method)`.
 *
 * @param options The permission the caller must hold.
 * @param handler Your route handler. Receives `(ctx, req, res, next)`.
 * @returns An Express middleware function.
 * @throws {TypeError} When `handler` is not a function.
 *
 * @example Gate a route on a permission
 * ```ts
 * import express from "express";
 * import { fartherShore } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.post(
 *   "/v1/widgets",
 *   fs.handler({ permission: "widgets:write" }, (ctx, req, res) => {
 *     res.status(201).json({ createdBy: ctx.principal.org.id });
 *   }),
 * );
 * ```
 *
 * @category Server
 */
export declare function createExpressHandler<Req extends ExpressRequestLike = ExpressRequestLike, Res extends ExpressResponseLike = ExpressResponseLike>(options: HandlerOptions, handler: VerifiedExpressHandler<Req, Res>): ExpressMiddleware;
