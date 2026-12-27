import { WEBHOOK_EVENT_HEADER, WEBHOOK_EVENT_NAMES, WEBHOOK_ID_HEADER, WEBHOOK_SIGNATURE_HEADER, WEBHOOK_TIMESTAMP_HEADER, type VerifyWebhookInput, type WebhookEnvelope, type WebhookEventData, type WebhookEventName, type WebhookVerifyResult } from "./types.js";
import { isFartherShoreError } from "../core/errors.js";
import { ErrorCode, WebhookClaimState, WebhookEventType, WebhookOutcome, WebhookVerificationReason } from "../core/vocabulary.js";
import { type Logger } from "../core/logger.js";
import { type PlatformRootKey } from "../runtime-types.js";
export { ErrorCode, isFartherShoreError, WEBHOOK_EVENT_HEADER, WEBHOOK_EVENT_NAMES, WEBHOOK_ID_HEADER, WEBHOOK_SIGNATURE_HEADER, WEBHOOK_TIMESTAMP_HEADER, WebhookClaimState, WebhookEventType, WebhookOutcome, WebhookVerificationReason, };
export type { VerifyWebhookInput, WebhookEnvelope, WebhookEventData, WebhookEventName, WebhookVerifyResult, };
/**
 * Checks one webhook delivery's signature and timestamp. This is the
 * low-level check; {@link createWebhookHandler} adds deduplication, parsing,
 * and routing on top.
 *
 * The platform signs each delivery with a short-lived key it certifies under
 * a platform root this SDK pins. A delivery passes when the certificate
 * chains to a pinned root, the certified key signed the body and its
 * identity, the signature is at most 60 seconds old, and the delivery names
 * this backend's secret key id. It never throws; a failure is returned as
 * `{ ok: false, reason, detail }`.
 *
 * @param input The raw body, the headers, and this backend's secret key.
 * @returns `{ ok: true, id, timestamp, businessId, environmentId, type }` for
 *   a valid delivery, or `{ ok: false, reason, detail }`.
 *
 * @example Route deliveries yourself
 * ```ts
 * import { verifyWebhook } from "@farthershore/backend/webhooks";
 *
 * export async function POST(request: Request): Promise<Response> {
 *   const body = await request.text();
 *   const result = await verifyWebhook({
 *     body,
 *     headers: request.headers,
 *     secretKey: process.env.FS_SECRET_KEY ?? "",
 *   });
 *   if (!result.ok) {
 *     return Response.json({ error: result.reason }, { status: 401 });
 *   }
 *   console.log(`delivery ${result.id}: ${result.type}`);
 *   return Response.json({ ok: true });
 * }
 * ```
 *
 * @category Webhooks
 */
export declare function verifyWebhook(input: VerifyWebhookInput): Promise<WebhookVerifyResult>;
/**
 * Returns whether a value is a {@link WebhookEventType} this SDK knows. Use it
 * to narrow an event's `type` before handling it.
 *
 * @param value Any value, typically a parsed delivery's `type`.
 * @returns `true` when `value` is a known event type.
 *
 * @example
 * ```ts
 * import { isWebhookEventType } from "@farthershore/backend/webhooks";
 *
 * declare const event: { type: string };
 *
 * if (!isWebhookEventType(event.type)) {
 *   console.log(`ignoring newer event type ${event.type}`);
 * }
 * ```
 *
 * @category Webhooks
 */
export declare function isWebhookEventType(value: unknown): value is WebhookEventType;
/**
 * The delivery a handler is running for. `webhookId` is the `webhook-id`
 * header (equal to the envelope's `id`): the same value on every retry and
 * every redelivery of one event, so it is the key that makes your handler
 * safe to repeat — store it with the effect your handler writes and skip an
 * id you have already applied.
 */
export interface WebhookDelivery {
    webhookId: string;
    /** When this attempt was signed (the verified `webhook-timestamp`). */
    signedAt: Date;
}
export type WebhookEventHandler<T extends WebhookEventType> = (event: WebhookEnvelope<T>, delivery: WebhookDelivery) => void | Promise<void>;
export type WebhookHandlers = {
    [T in WebhookEventType]?: WebhookEventHandler<T>;
};
/** Why a delivery was rejected (401 / 400 / 413) — surfaced through `onRejected`. */
export type WebhookRejection = {
    reason: WebhookVerificationReason;
    detail?: string;
} | {
    reason: typeof ErrorCode.INVALID_JSON;
} | {
    reason: typeof ErrorCode.INVALID_ENVELOPE;
    detail: string;
} | {
    reason: typeof ErrorCode.RAW_BODY_UNAVAILABLE;
    detail: string;
} | {
    reason: typeof ErrorCode.PAYLOAD_TOO_LARGE;
    limitBytes: number;
};
/** The result of `claim`. A `token` is present ONLY for a fresh claim — it
 * identifies THIS lease so `settle` cannot act on a lease that has since been
 * reclaimed by another delivery (see {@link WebhookNonceStore}). */
export interface WebhookClaim {
    outcome: WebhookClaimState;
    token?: string;
}
/**
 * How a delivery-id store settles a fresh claim: keep the id as processed, or
 * release the claim so the platform's retry runs the handler again.
 *
 * @category Webhooks
 */
export declare const WebhookSettlement: {
    readonly PROCESSED: "processed";
    readonly RELEASE: "release";
};
/** One of the {@link WebhookSettlement} values. @category Webhooks */
export type WebhookSettlement = (typeof WebhookSettlement)[keyof typeof WebhookSettlement];
/**
 * Delivery-id store protocol — an ATOMIC, OWNERSHIP-FENCED claim/settle lease.
 *
 * The earlier split `has(id)` … handler … `remember(id)` had a check-then-act
 * race: two concurrent deliveries of the SAME `webhook-id` could BOTH observe
 * `has(id) === false` and both run a payment / lifecycle handler. An atomic
 * claim closes that window.
 *
 *   `claim(id)` is taken BEFORE the handler:
 *     - "fresh"      → unseen; the caller HOLDS the lease (identified by the
 *                      returned `token`) and must settle() with that token.
 *     - "in_flight"  → another delivery of this id is mid-handler; the caller
 *                      answers 503 and NEVER runs the handler. The platform
 *                      retries; that retry sees "processed" once the first wins.
 *     - "processed"  → already handled to success; answer 200 without re-running.
 *     - "saturated"  → the store cannot retain the id; the caller runs the
 *                      handler best-effort WITHOUT a lease (at-least-once holds).
 *
 *   `settle(id, token, outcome)` resolves a "fresh" claim, and is a NO-OP unless
 *   `token` still identifies the live lease:
 *     - "processed"  → keep the id so future retries dedupe.
 *     - "release"    → drop the lease so the platform's retry re-runs the handler.
 *
 * The token fences the case where a handler outlives the in-flight lease TTL:
 * the id becomes reclaimable, a retry re-leases it with a NEW token, and the
 * original handler's late `settle` (with the OLD token) is ignored rather than
 * deleting or overwriting the replacement's lease. (A handler that exceeds the
 * lease TTL still degrades to at-least-once — the receiver dedupes on
 * webhook-id — but never corrupts another delivery's lease.)
 *
 * OPT-IN, and yours: the SDK ships no implementation and keeps nothing in
 * process memory (a serverless host forgets it between requests, and several
 * instances would not share it). Back it with your database or Redis:
 * `claim` as an atomic upsert stamping a unique token, a short in-flight
 * lease (so a crashed handler's id becomes reclaimable — a few minutes), and a
 * processed record kept as long as you want duplicates recognised. Platform
 * retries end 72 hours after the event, but a redelivery you request later
 * reuses the same `webhook-id`, so a permanent record (a unique key) is the
 * simplest correct choice.
 */
export interface WebhookNonceStore {
    claim(id: string): WebhookClaim | Promise<WebhookClaim>;
    settle(id: string, token: string, outcome: WebhookSettlement): void | Promise<void>;
}
export interface CreateWebhookHandlerOptions {
    /**
     * This backend's secret key (`FS_SECRET_KEY`). Deliveries must name its key
     * id; the key itself is never sent.
     */
    secretKey: string;
    /**
     * Platform roots to trust instead of the pinned ones. For tests only: pass
     * `TEST_ROOTS` from `@farthershore/backend/testing` to accept deliveries
     * from `signWebhookForTesting`.
     */
    roots?: readonly PlatformRootKey[];
    /** Typed per-event handlers. Missing types are acknowledged and ignored. */
    on: WebhookHandlers;
    /**
     * Called for an event `type` this SDK does not know (a newer platform).
     * Always acknowledged 2xx; use this to log or forward.
     */
    onUnknown?: (event: {
        id: string;
        type: string;
        body: unknown;
    }) => void | Promise<void>;
    /** Called for every rejected delivery (never throws the request). */
    onRejected?: (rejection: WebhookRejection) => void;
    /**
     * Called when `nonceStore` reports a `webhook-id` already processed (the
     * delivery is acknowledged without running). Never called without a store.
     */
    onDuplicate?: (event: {
        id: string;
        type: string;
    }) => void;
    /**
     * Optional delivery-id store, backed by YOUR database or Redis. Without one
     * (the default) every verified delivery runs its handler: the SDK keeps no
     * state between requests, so make the handler safe to repeat on
     * `delivery.webhookId` yourself. With one, the handler claims the id first
     * and acknowledges an already-processed id without running (see
     * {@link WebhookNonceStore}).
     */
    nonceStore?: WebhookNonceStore;
    /**
     * Largest request body the adapters will buffer (default 1 MiB). Checked
     * against `Content-Length` and enforced on the stream BEFORE the signature
     * is verified, so an unauthenticated caller cannot exhaust memory.
     */
    maxBodyBytes?: number;
    /**
     * Where a failure of your handler, `onUnknown` or `nonceStore` is written,
     * with the delivery id, the event type and the error's message. Defaults to
     * one `console.warn` line each.
     */
    logger?: Logger;
    /** Override for tests; defaults to `Date.now`. */
    now?: () => number;
}
/** Default cap on a delivery body. Platform envelopes are a few KiB. */
export declare const WEBHOOK_MAX_BODY_BYTES: number;
/** The `kind` of a {@link WebhookHandleOutcome} whose delivery was refused. */
export declare const WEBHOOK_REJECTED = "rejected";
export type WebhookHandleOutcome = {
    status: 200;
    kind: typeof WebhookOutcome.HANDLED;
    id: string;
    type: WebhookEventType;
} | {
    status: 200;
    kind: typeof WebhookOutcome.IGNORED;
    id: string;
    type: WebhookEventType;
} | {
    status: 200;
    kind: typeof WebhookOutcome.UNKNOWN_TYPE;
    id: string;
    type: string;
} | {
    status: 200;
    kind: typeof WebhookOutcome.DUPLICATE;
    id: string;
    type: string;
} | {
    status: 400 | 401 | 413;
    kind: typeof WEBHOOK_REJECTED;
    rejection: WebhookRejection;
} | {
    status: 503;
    kind: typeof ErrorCode.STORE_UNAVAILABLE;
    id: string;
    type: string;
} | {
    status: 503;
    kind: typeof ErrorCode.IN_FLIGHT;
    id: string;
    type: string;
} | {
    status: 500;
    kind: typeof ErrorCode.HANDLER_ERROR;
    id: string;
    type: string;
    error: unknown;
};
export interface WebhookHandleInput {
    /** Raw request body, exactly as received. */
    body: string | Uint8Array;
    headers: Record<string, string | string[] | undefined> | Headers;
}
/** Minimal Express-shaped types so we don't hard-depend on @types/express. */
export type WebhookExpressRequestLike = {
    headers: Record<string, string | string[] | undefined>;
    /** Raw body bytes when captured by a raw parser (`express.raw()`). */
    body?: unknown;
    rawBody?: Buffer | Uint8Array;
};
export type WebhookExpressResponseLike = {
    status(code: number): WebhookExpressResponseLike;
    json(body: unknown): unknown;
};
export interface WebhookHandler {
    /** Framework-neutral: verify, dedupe, parse, route. Never throws. */
    handle(input: WebhookHandleInput): Promise<WebhookHandleOutcome>;
    /** Fetch-API handler (Next.js route handlers, Hono, Bun, Workers…). */
    fetch(request: Request): Promise<Response>;
    /**
     * Express handler. Mount AFTER a raw-body parser
     * (`express.raw({ type: "application/json" })`) or set `req.rawBody`; a pre-parsed
     * JSON body cannot be verified and is rejected 400.
     */
    express(): (req: WebhookExpressRequestLike, res: WebhookExpressResponseLike) => Promise<void>;
}
/**
 * Reads a Fetch request body without ever buffering more than `limit` bytes.
 * A declared `Content-Length` over the limit is refused before reading, and a
 * stream that grows past it is cancelled.
 *
 * `createWebhookHandler().fetch` uses this to cap delivery size before the
 * signature is checked.
 *
 * @param request The incoming request.
 * @param limit The maximum number of bytes to read.
 * @returns The body bytes (empty when there is no body), or `null` when the
 *   body is larger than `limit`.
 *
 * @example
 * ```ts
 * import { readBoundedRequestBody, verifyWebhook } from "@farthershore/backend/webhooks";
 *
 * declare const secretKey: string; // FS_SECRET_KEY
 *
 * export async function POST(request: Request): Promise<Response> {
 *   const body = await readBoundedRequestBody(request, 64 * 1024);
 *   if (body === null) return new Response("too large", { status: 413 });
 *   const result = await verifyWebhook({
 *     body,
 *     headers: request.headers,
 *     secretKey,
 *   });
 *   if (!result.ok) return new Response(null, { status: 401 });
 *   return new Response(null, { status: 200 });
 * }
 * ```
 *
 * @category Webhooks
 */
export declare function readBoundedRequestBody(request: Request, limit: number): Promise<Uint8Array | null>;
/**
 * Creates a receiver for your platform webhooks that verifies each delivery
 * and calls your typed handler for its event type. Mount it with `.fetch`
 * (Fetch-style runtimes) or `.express()`.
 *
 * For each delivery it, in order:
 * - rejects a body over `maxBodyBytes` with `413`;
 * - checks the signature and timestamp (see {@link verifyWebhook}), responding
 *   `400` for missing headers and `401` otherwise;
 * - rejects a malformed body with `400`;
 * - with a `nonceStore` only: acknowledges a delivery id your store has
 *   already processed with `200` without running your handler again, and
 *   answers `503` while another copy of the same delivery is still running;
 * - acknowledges unknown event types with `200` (pass `onUnknown` to log them),
 *   so a newer platform never causes failures;
 * - runs your handler with the event and its delivery (`webhookId`,
 *   `signedAt`) and responds `200`. If your handler throws, it responds `500`
 *   so the platform retries.
 *
 * It keeps no state between requests (it is safe on serverless hosts), so it
 * does not deduplicate by itself. The platform delivers at least once: the
 * same event can arrive again with the same `webhookId` (a retry after a
 * lost response, or a redelivery you asked for). Make your handler safe to
 * repeat on `webhookId` in your own store, or pass a `nonceStore`.
 *
 * @param options Your secret key, per-event handlers, and optional hooks.
 * @returns A handler with `fetch`, `express()`, and the framework-neutral
 *   `handle`.
 * @throws {Error} When `secretKey` is missing or not a secret key.
 *
 * @example Express
 * ```ts
 * import express from "express";
 * import {
 *   WebhookEventType,
 *   createWebhookHandler,
 * } from "@farthershore/backend/webhooks";
 *
 * declare const secretKey: string; // FS_SECRET_KEY
 *
 * const app = express();
 * const webhooks = createWebhookHandler({
 *   secretKey,
 *   on: {
 *     [WebhookEventType.SUBSCRIPTION_CREATED]: async (event) => {
 *       console.log("provision", event.data.subscriptionId, event.businessId);
 *     },
 *     [WebhookEventType.PAYMENT_FAILED]: async (event) => {
 *       console.log("flag account", event.data.subscriptionId);
 *     },
 *   },
 * });
 *
 * // Mount after a raw body parser so the signature can be checked.
 * app.post(
 *   "/webhooks/farthershore",
 *   express.raw({ type: "application/json" }),
 *   webhooks.express(),
 * );
 * ```
 *
 * @example Fetch-style route handler
 * ```ts
 * import {
 *   WebhookEventType,
 *   createWebhookHandler,
 * } from "@farthershore/backend/webhooks";
 *
 * declare const secretKey: string; // FS_SECRET_KEY
 *
 * const webhooks = createWebhookHandler({
 *   secretKey,
 *   on: {
 *     [WebhookEventType.SUBSCRIPTION_CANCELED]: (event) => {
 *       console.log("deprovision", event.data.subscriptionId);
 *     },
 *   },
 *   onRejected: (rejection) => console.warn("webhook rejected", rejection.reason),
 * });
 *
 * export const POST = webhooks.fetch;
 * ```
 *
 * @category Webhooks
 */
export declare function createWebhookHandler(options: CreateWebhookHandlerOptions): WebhookHandler;
/** The runtime type of one typed `data` field. */
export declare const DataFieldKind: {
    readonly STRING: "string";
    readonly NUMBER: "number";
    readonly STRING_OR_NULL: "string|null";
    readonly NUMBER_OR_NULL: "number|null";
    readonly STRING_ARRAY: "string[]";
};
export type DataFieldKind = (typeof DataFieldKind)[keyof typeof DataFieldKind];
/**
 * Runtime mirror of the typed keys in `WebhookEventData` (types.ts). Kept
 * SDK-local (no zod in the published bundle) and pinned field-by-field to the
 * contracts schemas (`WEBHOOK_EVENT_DATA_SCHEMAS`) by `contracts-drift.test.ts`
 * — a wrong `kind` here (e.g. dropping the `|null` from `amount`) would reject
 * a legitimately-signed delivery, so the pin proves each kind matches the zod
 * field's null/type behavior. Exported solely so that pin can read it.
 */
export declare const DATA_FIELD_TYPES: Record<WebhookEventName, Record<string, DataFieldKind>>;
