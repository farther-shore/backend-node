/** The error codes the gateway runtime contract defines (a subset of
 * {@link ErrorCode}), keyed by their contracts names. */
export declare const RUNTIME_ERROR_CODES: {
    readonly missingSignature: "missing_signature";
    readonly malformedSignature: "malformed_signature";
    readonly unknownKeyId: "unknown_key_id";
    readonly jwksUnavailable: "jwks_unavailable";
    readonly badSignature: "bad_signature";
    readonly bodyHashMismatch: "body_hash_mismatch";
    readonly routeMismatch: "route_mismatch";
    readonly clockSkew: "clock_skew";
    readonly expiredSignature: "expired_signature";
    readonly replayedNonce: "replayed_nonce";
    readonly bodyTooLarge: "body_too_large";
    readonly environmentMismatch: "environment_mismatch";
    readonly environmentUnknown: "environment_unknown";
    readonly missingToken: "missing_token";
    readonly invalidToken: "invalid_token";
    readonly contextUnverified: "context_unverified";
    readonly memberSubjectRequired: "member_subject_required";
    readonly serviceSubjectRequired: "service_subject_required";
    readonly surfaceNotAllowed: "surface_not_allowed";
};
export type RuntimeErrorCode = (typeof RUNTIME_ERROR_CODES)[keyof typeof RUNTIME_ERROR_CODES];
export declare const RUNTIME_BODY_HASH_CONTRACT: {
    readonly algorithm: "SHA-256";
    readonly encoding: "hex-lower";
    readonly source: "raw-request-bytes";
    readonly emptyBodyHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
    readonly maxBodyBytes: 10485760;
    readonly streamingExemptToken: "STREAM";
    readonly streamingExemptContentTypes: readonly ["text/event-stream", "application/octet-stream", "multipart/form-data"];
    readonly overMaxStatus: 413;
};
/**
 * Returns whether requests with this content type are exempt from body
 * hashing: `text/event-stream`, `application/octet-stream`, and
 * `multipart/form-data`. For these, the gateway signs the `STREAM` marker
 * instead of a body hash, whatever the body size, so you verify them without
 * reading the body.
 *
 * Matching ignores case and any `;` parameters, such as a multipart boundary.
 *
 * @param contentType The request's `content-type` header, if any.
 * @returns `true` when the content type is exempt from body hashing.
 *
 * @example Verify an upload without buffering it
 * ```ts
 * import { initFromEnv } from "@farthershore/backend";
 * import { isStreamingExemptContentType } from "@farthershore/backend/runtime";
 *
 * const fs = initFromEnv();
 *
 * export async function POST(request: Request): Promise<Response> {
 *   const url = new URL(request.url);
 *   const streamingExempt = isStreamingExemptContentType(
 *     request.headers.get("content-type"),
 *   );
 *   let body: Uint8Array | null = null;
 *   if (!streamingExempt) {
 *     body = new Uint8Array(await request.clone().arrayBuffer());
 *   }
 *   await fs.verifyRequest({
 *     method: request.method,
 *     path: url.pathname,
 *     query: url.search.slice(1),
 *     headers: request.headers,
 *     body,
 *     streamingExempt,
 *   });
 *   return Response.json({ ok: true });
 * }
 * ```
 *
 * @category Auth
 */
export declare function isStreamingExemptContentType(contentType: string | null | undefined): boolean;
export declare const RUNTIME_RESPONSE_METERING_CONTRACT: {
    readonly headers: {
        readonly payload: "x-fs-metering";
        readonly signature: "x-fs-metering-sig";
        readonly token: "x-fs-metering-token";
    };
    readonly token: {
        readonly environmentVariable: "FS_SECRET_KEY";
        readonly presentation: "x-fs-metering-token";
        readonly storage: "sha256-hash-only";
    };
    readonly signature: {
        readonly algorithm: "HMAC-SHA256";
        readonly encoding: "base64url";
        readonly input: "payload-json";
        readonly secret: "presented-runtime-token";
    };
    readonly payload: {
        readonly method: "string";
        readonly path: "string";
        readonly rawDimsUnits: "Record<string, number>?";
        readonly measureContext: "Record<string, unknown>?";
        readonly unitsConsumed: "Record<string, string>?";
        readonly measurementsVersion: "1?";
        readonly measurements: "Array<{ meter: string; values: Record<string, number>; dims?: Record<string, string> }>?";
    };
    readonly errors: {
        readonly missingToken: "missing_token";
        readonly invalidMeterKey: "invalid_meter_key";
        readonly invalidMeterValue: "invalid_meter_value";
        readonly invalidUnitsConsumed: "invalid_units_consumed";
    };
    readonly httpAdapter: {
        readonly input: "Request";
        readonly output: "Response";
        readonly networkCalls: false;
        readonly preserves: readonly ["body", "headers", "status", "statusText"];
        readonly gatewayStripsInternalHeaders: true;
    };
};
