import type { FartherShore } from "../core/runtime.js";
import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
import { type AdapterOptions } from "./internal/shared.js";
/** The key the verified context is stored under: `c.get("fartherShore")`. */
export declare const HONO_CONTEXT_KEY = "fartherShore";
/**
 * The `Variables` to give your app so `c.get("fartherShore")` is typed:
 * `new Hono<{ Variables: FartherShoreVariables }>()`.
 */
export type FartherShoreVariables = {
    fartherShore: FartherShoreRequestContext;
};
/** The parts of Hono's `Context` the middleware uses. */
export type HonoContextLike = {
    req: {
        raw: Request;
    };
    res: Response;
    /** The error a handler threw, once Hono has caught it. */
    error?: unknown;
    set(key: typeof HONO_CONTEXT_KEY, value: FartherShoreRequestContext): void;
    /** Throws on hosts that have no execution context. */
    readonly executionCtx: {
        waitUntil(promise: Promise<unknown>): void;
    };
};
/** What {@link createHonoMiddleware} returns. */
export type HonoMiddlewareLike = (c: HonoContextLike, next: () => Promise<void>) => Promise<Response | undefined>;
/** Options for {@link createHonoMiddleware}. */
export type HonoMiddlewareOptions = AdapterOptions;
/**
 * Creates Hono middleware that verifies every request came from the gateway
 * before your routes run. A verified request has its context at
 * `c.get("fartherShore")` and no `x-fs-*` headers; anything else is refused
 * with `{ error: <code> }`.
 *
 * Usage reported (and awaited) before your handler returns rides the response
 * headers. Every tracked event, and usage reported after your handler
 * returns, is delivered through the host's `executionCtx.waitUntil`. Without
 * it, a host that freezes once it has answered can drop them. An SDK error
 * your handler
 * throws, such as from `requirePrincipal(c.get("fartherShore"))`, is answered
 * with its status and code. It also answers platform webhooks on
 * `/_fs/webhooks`.
 *
 * @param fs The runtime instance from `initFromEnv()`.
 * @param options Optional rejection logging callback.
 * @returns Hono middleware for `app.use()`.
 *
 * @example
 * ```ts
 * import { Hono } from "hono";
 * import { fartherShore, requirePrincipal } from "@farthershore/backend";
 * import {
 *   createHonoMiddleware,
 *   type FartherShoreVariables,
 * } from "@farthershore/backend/hono";
 *
 * const fs = fartherShore.initFromEnv();
 * const app = new Hono<{ Variables: FartherShoreVariables }>();
 * app.use(createHonoMiddleware(fs));
 *
 * app.post("/v1/runs", async (c) => {
 *   const ctx = requirePrincipal(c.get("fartherShore"));
 *   await ctx.report({ meter: "runs", values: { runs: 1 } });
 *   return c.json({ org: ctx.principal.org.id });
 * });
 * ```
 *
 * @category Server
 */
export declare function createHonoMiddleware(fs: FartherShore, options?: HonoMiddlewareOptions): HonoMiddlewareLike;
