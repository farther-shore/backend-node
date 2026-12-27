import type { FartherShore } from "../core/runtime.js";
import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
import { type AdapterOptions } from "./internal/shared.js";
import { type NodeRequestLike, type NodeResponseLike } from "./node.js";
/** The parts of Fastify's request the plugin uses. */
export type FastifyRequestLike = {
    method: string;
    /** The raw request target, including the query. */
    url: string;
    headers: Record<string, string | string[] | undefined>;
    raw: NodeRequestLike;
    fartherShore?: FartherShoreRequestContext | null;
};
/** The parts of Fastify's reply the plugin uses. */
export type FastifyReplyLike = {
    raw: NodeResponseLike;
    code(status: number): FastifyReplyLike;
    header(name: string, value: string): unknown;
    /** Takes a header back off. Fastify's own replies have it. */
    removeHeader?(name: string): unknown;
    send(payload?: unknown): unknown;
};
/** The parts of a Fastify instance the plugin uses. */
export type FastifyInstanceLike = {
    decorateRequest(name: string, value: unknown): unknown;
    addHook(name: string, hook: (...args: never[]) => unknown): unknown;
    route(options: {
        method: string | string[];
        url: string;
        handler: (...args: never[]) => unknown;
    }): unknown;
};
/** What {@link createFastifyPlugin} returns: pass it to `app.register()`. */
export type FastifyPluginLike = (instance: FastifyInstanceLike, options: unknown, done: (error?: Error) => void) => void;
/** Options for {@link createFastifyPlugin}. */
export type FastifyPluginOptions = AdapterOptions;
/**
 * Creates a Fastify plugin that verifies every request came from the gateway
 * before your routes run. A verified request has its context at
 * `request.fartherShore` and no `x-fs-*` headers; anything else is refused
 * with `{ error: <code> }`.
 *
 * The plugin reads the body before Fastify parses it, up to the platform's
 * body ceiling, and hands Fastify the same bytes, so your schemas and content
 * type parsers work as before. Set `bodyLimit` to at least the size you
 * expect: Fastify's own default is 1 MiB. An SDK error a route throws, such as
 * from `requirePrincipal(request.fartherShore)`, is answered with its status
 * and code. It also answers platform webhooks on `/_fs/webhooks`, and runs
 * `fs.shutdown()` when the app closes.
 *
 * It applies to the whole app, whichever scope registers it.
 *
 * @param fs The runtime instance from `initFromEnv()`.
 * @param options Optional rejection logging callback.
 * @returns A plugin for `app.register()`.
 *
 * @example
 * ```ts
 * import Fastify from "fastify";
 * import { fartherShore, requirePrincipal } from "@farthershore/backend";
 * import { createFastifyPlugin } from "@farthershore/backend/fastify";
 *
 * const fs = fartherShore.initFromEnv();
 * const app = Fastify();
 * app.register(createFastifyPlugin(fs));
 *
 * app.post("/v1/runs", async (request) => {
 *   const ctx = requirePrincipal(request.fartherShore ?? undefined);
 *   await ctx.report({ meter: "runs", values: { runs: 1 } });
 *   return { org: ctx.principal.org.id };
 * });
 * ```
 *
 * @category Server
 */
export declare function createFastifyPlugin(fs: FartherShore, options?: FastifyPluginOptions): FastifyPluginLike;
