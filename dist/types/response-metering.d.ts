import { RUNTIME_RESPONSE_METERING_CONTRACT } from "./generated/runtime-contract.js";
import { FartherShoreError } from "./core/errors.js";
import { type Logger } from "./core/logger.js";
/** The codes a {@link MeteringError} carries. */
export type MeteringErrorCode = (typeof RUNTIME_RESPONSE_METERING_CONTRACT.errors)[keyof typeof RUNTIME_RESPONSE_METERING_CONTRACT.errors];
/**
 * The signed response-metering payload. `computeMeteringHeaders` accepts one of
 * these directly, so a non-Express / non-Fetch handler (or a Python/Go backend
 * following the wire recipe) can stamp valid headers with no JS SDK at all.
 * `ctx.report()` is the JS surface that builds it.
 *
 * `measurements` (with its `measurementsVersion`) is the measurement lane the
 * one reporting verb emits: `{ meter, values, dims }` as declared in the
 * business release. `rawDimsUnits` remains as the flat projection the gateway's
 * existing settlement lane reads.
 */
export type ResponseMeteringUsagePayload = {
    /** The HTTP method of the request being metered. */
    method: string;
    /** The path of the request being metered. */
    path: string;
    /** Flat meter-key to quantity map. */
    rawDimsUnits?: Record<string, number>;
    /** Schema version of {@link measurements}; currently `1`. */
    measurementsVersion?: number;
    /** Reported measurements — the authoritative rating input. */
    measurements?: {
        meter: string;
        values: Record<string, number>;
        dims?: Record<string, string>;
        /** Analytics-only text; never rated. */
        properties?: Record<string, string | boolean>;
    }[];
    measureContext?: Record<string, unknown>;
    /**
     * What the request consumed of the business usage unit, keyed by unit (`usd`
     * or a credit unit's key) as exact decimal strings: `{ credits: "12.5" }`.
     */
    unitsConsumed?: Record<string, string>;
    operationKey?: string;
    usagePolicyId?: string;
};
/** The three response-metering headers as a plain, attachable name→value map. */
export type MeteringHeaders = Record<string, string>;
/** Options for {@link computeMeteringHeaders}. */
export type ComputeMeteringOptions = {
    /** Secret key to sign with. Defaults to the secret key environment variable from `env`, then from the process. */
    token?: string;
    /** Environment variables to read the token from instead of `process.env`. */
    env?: Record<string, string | undefined>;
    /** Gateway request id, for dev-mode trace/usage association (never signed). */
    requestId?: string;
    /**
     * Called (instead of throwing) when headers cannot be stamped at request time
     * — e.g. no token. The endpoint is never broken; usage is simply not metered.
     */
    onSkip?: (reason: string) => void;
    /** Where a skip is logged when there is no `onSkip`. Defaults to `console.warn`. */
    logger?: Logger;
};
export type DevMeteringHooks = {
    /** Ephemeral token used when no real token is configured (dev only). */
    fallbackToken?: () => string | undefined;
    /** Record a reported payload (never alters the response). */
    record?: (payload: ResponseMeteringUsagePayload, requestId?: string) => void;
    /** Observe a request-time skip ("metering headers skipped: <reason>"). */
    onSkip?: (reason: string, requestId?: string) => void;
};
export declare const METERING_PAYLOAD_HEADER: "x-fs-metering";
export declare const METERING_SIGNATURE_HEADER: "x-fs-metering-sig";
export declare const METERING_TOKEN_HEADER: "x-fs-metering-token";
/**
 * Thrown by `ctx.report()` when a measurement is malformed, so a bad report
 * fails loudly instead of going unbilled. Its `code` is `invalid_meter_key`,
 * `invalid_meter_value`, `invalid_units_consumed`, or
 * `missing_token` (the context has
 * no way to report usage, for example one from the standalone
 * `verifyRequest()`).
 *
 * Delivery problems do not throw; `report()` resolves `{ ok: false }` instead.
 *
 * @example
 * ```ts
 * import { MeteringError, type FartherShoreContext } from "@farthershore/backend";
 *
 * declare const ctx: FartherShoreContext;
 *
 * try {
 *   await ctx.report({ meter: "model_usage", values: { tokens_used: 1200 } });
 * } catch (error) {
 *   if (error instanceof MeteringError) console.error(error.code, error.message);
 *   throw error;
 * }
 * ```
 *
 * @category Errors
 */
export declare class MeteringError extends FartherShoreError {
    readonly code: MeteringErrorCode;
    constructor(code: MeteringErrorCode, message: string);
}
/**
 * Computes the signed usage headers for a response as a plain name-to-value
 * map you can attach to any response. The gateway reads, verifies, and removes
 * them before the response reaches your customer.
 *
 * It never throws: if no token is available or signing fails, it calls
 * `onSkip` (or logs a `console.warn`) and returns `{}`, so your endpoint keeps
 * working and the usage is simply not recorded.
 *
 * In JavaScript, prefer `ctx.report()` on a verified context, which builds
 * these headers for you. Use this when you assemble responses yourself. The
 * headers are `x-fs-metering` (the JSON payload), `x-fs-metering-sig` (an
 * HMAC-SHA256 of the payload keyed by your secret key, base64url), and
 * `x-fs-metering-token`, so a backend in another language can produce the same
 * headers.
 *
 * @param payload The request being metered and the measurements to report.
 * @param options The token source and a callback for skipped reports.
 * @returns The headers to attach, or `{}` when reporting was skipped.
 *
 * @example Attach usage to a Fetch response
 * ```ts
 * import { computeMeteringHeaders } from "@farthershore/backend";
 *
 * export async function POST(request: Request): Promise<Response> {
 *   const url = new URL(request.url);
 *   const headers = await computeMeteringHeaders(
 *     {
 *       method: request.method,
 *       path: url.pathname,
 *       measurementsVersion: 1,
 *       measurements: [{ meter: "model_usage", values: { tokens_used: 1200 } }],
 *     },
 *     { onSkip: (reason) => console.warn("usage not reported:", reason) },
 *   );
 *   return Response.json({ ok: true }, { headers });
 * }
 * ```
 *
 * @category Usage
 */
export declare function computeMeteringHeaders(payload: ResponseMeteringUsagePayload, options?: ComputeMeteringOptions): Promise<MeteringHeaders>;
