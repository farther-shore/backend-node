import type { FartherShore } from "../core/runtime.js";
import type { ConsumerPrincipal } from "../core/verifyContext.js";
import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
import { type AdapterOptions, type Refusal } from "./internal/shared.js";
/** The parts of Node's `IncomingMessage` the adapters use. */
export type NodeRequestLike = {
    method?: string;
    /** The raw request target, including the query. */
    url?: string;
    headers: Record<string, string | string[] | undefined>;
    rawHeaders?: string[];
    /** True once the request stream has been read to its end. */
    readableEnded?: boolean;
    /** True once anything has read from the request stream. */
    readableDidRead?: boolean;
    [Symbol.asyncIterator]?: () => AsyncIterator<Uint8Array>;
};
/** The parts of Node's `ServerResponse` the adapters use. */
export type NodeResponseLike = {
    statusCode: number;
    headersSent?: boolean;
    /** True once the response has been ended. Node's own responses have it. */
    writableEnded?: boolean;
    setHeader(name: string, value: string): unknown;
    /** Takes a header back off. Node's own responses have it. */
    removeHeader?(name: string): unknown;
    end(chunk?: string): unknown;
    on?(event: "close", listener: () => void): unknown;
    /** Cuts the response off. Node's own responses have it. */
    destroy?(): unknown;
};
/** A verified context whose caller is present. */
export type VerifiedNodeContext = FartherShoreRequestContext & {
    principal: ConsumerPrincipal;
};
/** A handler for {@link createNodeHandler}: runs only for a verified caller. */
export type VerifiedNodeHandler<Req extends NodeRequestLike = NodeRequestLike, Res extends NodeResponseLike = NodeResponseLike> = (ctx: VerifiedNodeContext, req: Req & {
    rawBody?: Uint8Array;
    body?: unknown;
}, res: Res) => void | Promise<void>;
/** Options for {@link createNodeHandler}. */
export type NodeHandlerOptions = AdapterOptions & {
    /**
     * Permission key the caller must hold, such as `"widgets:write"`. A caller
     * without it gets `403 { error: "permission_denied" }` before your handler
     * runs.
     */
    permission?: string;
    /**
     * Called with an error your handler threw that is not one of the SDK's
     * errors. Defaults to one line on the runtime's `logger`. If the response
     * has not started it is `500 { error: "internal_error" }`. If it has, it is
     * cut off, so the caller does not take half an answer for a whole one.
     */
    onError?: (error: unknown) => void;
};
/**
 * Read a request stream to its end, refusing more than `maxBytes` with
 * `413 body_too_large`.
 */
export declare function readRawBody(stream: AsyncIterable<Uint8Array>, maxBytes?: number): Promise<Uint8Array>;
/** True when nothing has consumed the request stream yet. */
export declare function isUnread(req: NodeRequestLike): boolean;
/** First value of a header on a Node header record. */
export declare function headerValue(headers: Record<string, string | string[] | undefined>, name: string): string | undefined;
/**
 * Remove every inbound `x-fs-*` header from a Node request, after verification
 * has read the ones it needs, including from `rawHeaders`. The verified
 * context is then the only identity source a handler can reach.
 */
export declare function stripPlatformHeaders(req: NodeRequestLike): void;
/** Write a refusal as JSON on a Node response whose head is still open. */
export declare function sendRefusal(res: NodeResponseLike, refusal: Refusal): void;
/** What {@link verifyNodeRequest} needs from its framework. */
export type NodeVerifyInput = {
    req: NodeRequestLike;
    /** The raw response, for `headersSent` and the close event. */
    res: Pick<NodeResponseLike, "headersSent" | "on" | "removeHeader">;
    /** How this framework sets a response header. */
    setHeader: (name: string, value: string) => void;
    /** How this framework takes one back off; defaults to `res.removeHeader`. */
    removeHeader?: (name: string) => void;
    /** The raw request target; defaults to `req.url`. */
    target?: string;
    /**
     * Bytes the framework already captured. Leave it out to have the request
     * stream read; `null` means the request has no body to hash.
     */
    capturedBody?: Uint8Array | null;
    /**
     * What a body parser mounted earlier left behind, if anything. With no
     * bytes beside it, a parsed body cannot be verified and is refused.
     */
    parsedBody?: unknown;
    /** Where to read the body from when it was not captured; defaults to `req`. */
    bodyStream?: AsyncIterable<Uint8Array>;
};
/** The outcome of a successful {@link verifyNodeRequest}. */
export type NodeVerified = {
    ctx: FartherShoreRequestContext;
    /**
     * The bytes that were hashed, or `null` when the body was exempt from
     * hashing (left unread for the handler) or absent.
     */
    rawBody: Uint8Array | null;
    /** True when this call read the request stream to get them. */
    consumed: boolean;
    contentType: string | undefined;
    /**
     * Drops the usage the request reported, for a handler that failed before
     * its response started. Does nothing once the head is on the wire.
     */
    abandon(): void;
};
/**
 * Verify a Node request against the gateway's signature, fail-closed. Throws
 * the typed error on any failure. On success the inbound `x-fs-*` headers are
 * gone from `req`, usage can ride the response headers while they are open,
 * and an open stream meter is ended when the response closes.
 */
export declare function verifyNodeRequest(fs: FartherShore, input: NodeVerifyInput): Promise<NodeVerified>;
/**
 * Answer a platform webhook delivery on a Node response. Returns `false` when
 * the request is not for the webhook path.
 */
export declare function handleNodeWebhook(fs: FartherShore, req: NodeRequestLike, res: NodeResponseLike, path: string, bodyStream?: AsyncIterable<Uint8Array>): Promise<boolean>;
/**
 * Wrap a bare `(req, res)` handler so it runs only for a request the gateway
 * signed, with a verified caller. For `http.createServer` and for hosts that
 * hand you Node's raw request and response.
 *
 * The wrapper reads and verifies the request body, then gives your handler the
 * verified context, the bytes as `req.rawBody`, and a parsed `req.body` (JSON,
 * form or text). A request whose content type is exempt from body hashing
 * (multipart, octet-stream, event-stream) is left unread for you to stream. It
 * also answers platform webhooks on `/_fs/webhooks`.
 *
 * @param fs The runtime instance from `initFromEnv()`.
 * @param options Optional permission and logging hooks.
 * @param handler Your handler. Receives `(ctx, req, res)`.
 * @returns A request listener for `http.createServer`.
 *
 * @example
 * ```ts
 * import { createServer } from "node:http";
 * import { fartherShore } from "@farthershore/backend";
 * import { createNodeHandler } from "@farthershore/backend/node";
 *
 * const fs = fartherShore.initFromEnv();
 *
 * createServer(
 *   createNodeHandler(fs, async (ctx, req, res) => {
 *     await ctx.report({ meter: "runs", values: { runs: 1 } });
 *     res.setHeader("content-type", "application/json");
 *     res.end(JSON.stringify({ org: ctx.principal.org.id }));
 *   }),
 * ).listen(3000);
 * ```
 *
 * @category Server
 */
export declare function createNodeHandler<Req extends NodeRequestLike = NodeRequestLike, Res extends NodeResponseLike = NodeResponseLike>(fs: FartherShore, handler: VerifiedNodeHandler<Req, Res>): (req: Req, res: Res) => Promise<void>;
export declare function createNodeHandler<Req extends NodeRequestLike = NodeRequestLike, Res extends NodeResponseLike = NodeResponseLike>(fs: FartherShore, options: NodeHandlerOptions, handler: VerifiedNodeHandler<Req, Res>): (req: Req, res: Res) => Promise<void>;
