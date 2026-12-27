import type { FartherShore } from "../core/runtime.js";
import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
import { type AdapterOptions } from "./internal/shared.js";
import { type NodeRequestLike, type NodeResponseLike } from "./node.js";
/** The parts of Koa's `Context` the middleware uses. */
export type KoaContextLike = {
    req: NodeRequestLike;
    res: NodeResponseLike;
    method: string;
    /** The raw request target, including the query, before any rewrite. */
    originalUrl: string;
    state: Record<string, unknown>;
    request: {
        body?: unknown;
        rawBody?: unknown;
    };
    status: number;
    body: unknown;
    /** Set to false to tell Koa the response was written by hand. */
    respond?: boolean;
    set(name: string, value: string): void;
};
/** What {@link createKoaMiddleware} returns. */
export type KoaMiddlewareLike = (ctx: KoaContextLike, next: () => Promise<unknown>) => Promise<void>;
/** Options for {@link createKoaMiddleware}. */
export type KoaMiddlewareOptions = AdapterOptions;
/** `ctx.state.fartherShore`, typed. */
export type FartherShoreKoaState = {
    fartherShore: FartherShoreRequestContext;
};
/**
 * Creates Koa middleware that verifies every request came from the gateway
 * before the rest of your app runs. A verified request has its context at
 * `ctx.state.fartherShore`, the verified bytes at `ctx.request.rawBody`, a
 * parsed `ctx.request.body`, and no `x-fs-*` headers. Anything else is refused
 * with `{ error: <code> }`.
 *
 * Mount it first. An SDK error thrown further down, such as from
 * `requirePrincipal(ctx.state.fartherShore)`, is answered with its status and
 * code; any other error goes on to Koa's own handling. It also answers
 * platform webhooks on `/_fs/webhooks`.
 *
 * @param fs The runtime instance from `initFromEnv()`.
 * @param options Optional rejection logging callback.
 * @returns Koa middleware for `app.use()`.
 *
 * @example
 * ```ts
 * import Koa from "koa";
 * import { fartherShore, requirePrincipal } from "@farthershore/backend";
 * import { createKoaMiddleware } from "@farthershore/backend/koa";
 *
 * const fs = fartherShore.initFromEnv();
 * const app = new Koa();
 * app.use(createKoaMiddleware(fs));
 *
 * app.use(async (ctx) => {
 *   const verified = requirePrincipal(ctx.state.fartherShore);
 *   await verified.report({ meter: "runs", values: { runs: 1 } });
 *   ctx.body = { org: verified.principal.org.id };
 * });
 * ```
 *
 * @category Server
 */
export declare function createKoaMiddleware(fs: FartherShore, options?: KoaMiddlewareOptions): KoaMiddlewareLike;
