import type { FartherShore } from "../core/runtime.js";
import type { ConsumerPrincipal } from "../core/verifyContext.js";
import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
import { type AdapterOptions, type Refusal } from "./internal/shared.js";
/**
 * What the host gives each invocation. A worker's execution context has
 * this shape, so it can be passed as it is.
 */
export type FetchHost = {
    /**
     * Keeps the invocation alive for work that finishes after the response is
     * returned. Every tracked event, and usage reported after your handler
     * returns, is delivered through it. Without it, a host that freezes once it
     * has answered can drop them.
     */
    waitUntil?: (promise: Promise<unknown>) => void;
};
/** Options for {@link createFetchHandler}. */
export type FetchHandlerOptions = AdapterOptions & FetchHost & {
    /**
     * Permission key the caller must hold, such as `"widgets:write"`. A caller
     * without it gets `403 { error: "permission_denied" }` before your handler
     * runs.
     */
    permission?: string;
};
/** A verified context whose caller is present. */
export type VerifiedFetchContext = FartherShoreRequestContext & {
    principal: ConsumerPrincipal;
};
/** A handler for {@link createFetchHandler}: runs only for a verified caller. */
export type VerifiedFetchHandler = (ctx: VerifiedFetchContext, request: Request) => Response | Promise<Response>;
/** What {@link createFetchHandler} returns. */
export type FetchHandler = (request: Request, host?: FetchHost) => Promise<Response>;
/**
 * Wrap a `(request) => Response` handler so it runs only for a request the
 * gateway signed, with a verified caller.
 *
 * The wrapper verifies the request without consuming it, so your handler still
 * calls `request.json()`. The request it hands you has no `x-fs-*` headers.
 * Usage you report (and await) before returning rides the response headers.
 * Every tracked event, and usage reported after your handler returns, is
 * delivered through `waitUntil`. Without it, a host that freezes once it has
 * answered can drop them. A streamed response
 * whose meter is still open is settled when the stream ends or the caller
 * disconnects. It also answers platform webhooks on `/_fs/webhooks`.
 *
 * An error your handler throws that is not one of the SDK's is rethrown for
 * the host's own error handling.
 *
 * @param fs The runtime instance from `initFromEnv()`.
 * @param options Optional permission, keep-alive hook and logging hook.
 * @param handler Your handler. Receives `(ctx, request)`.
 * @returns A function taking the request and, optionally, the host's
 *   execution context.
 *
 * @example A Next.js route handler
 * ```ts
 * import { after } from "next/server";
 * import { fartherShore } from "@farthershore/backend";
 * import { createFetchHandler } from "@farthershore/backend/fetch";
 *
 * const fs = fartherShore.initFromEnv();
 *
 * export const POST = createFetchHandler(
 *   fs,
 *   { waitUntil: (delivery) => after(() => delivery) },
 *   async (ctx, request) => {
 *     const input = await request.json();
 *     await ctx.report({ meter: "runs", values: { runs: 1 } });
 *     return Response.json({ org: ctx.principal.org.id, input });
 *   },
 * );
 * ```
 *
 * @category Server
 */
export declare function createFetchHandler(fs: FartherShore, handler: VerifiedFetchHandler): FetchHandler;
export declare function createFetchHandler(fs: FartherShore, options: FetchHandlerOptions, handler: VerifiedFetchHandler): FetchHandler;
/** A request that was answered without reaching the handler. */
type Answered = {
    response: Response;
};
/** A verified request, and how to finish its response. */
type Verified = {
    response?: undefined;
    ctx: FartherShoreRequestContext;
    /** The request without its `x-fs-*` headers. */
    request: Request;
    /**
     * Closes the response-header lane and returns the response to send: the
     * handler's, with reported usage stamped on, and with an open stream meter
     * settled when its body ends.
     */
    finish<R extends Response | null>(response: R): R;
    /**
     * Closes the response-header lane and drops the usage the request
     * reported, for a handler that failed before it answered.
     */
    abandon(): void;
};
/**
 * The adapter duties for one Fetch request, for {@link createFetchHandler} and
 * the Hono adapter. Returns the response to send when the request was a
 * webhook or failed verification.
 */
export declare function verifyFetchRequest(fs: FartherShore, request: Request, options: AdapterOptions & FetchHost): Promise<Answered | Verified>;
/**
 * The path and query of a request URL exactly as they were sent. Parsing the
 * URL would re-encode them, and the signature covers the bytes on the wire.
 */
export declare function rawTarget(url: string): string;
/** A refusal as a JSON response. */
export declare function refusalResponse(refusal: Refusal): Response;
export {};
