import type { RuntimeErrorCode } from "../generated/runtime-contract.js";
import type { LimitDescriptor } from "../runtime-types.js";
/** Errors raised by the Backend SDK when it cannot serve a verified request
 * or obtain the secret for a webhook. For example, `route_unknown` means
 * the request signature is valid but this backend does not serve its route. */
export declare const SDK_LOCAL_ERROR_CODES: {
    /** Valid signature, unknown route id even after a forced bootstrap refresh. */
    readonly routeUnknown: "route_unknown";
    readonly webhookSecretsUnavailable: "webhook_secrets_unavailable";
    readonly webhookSecretMissing: "webhook_secret_missing";
};
export type SdkLocalErrorCode = (typeof SDK_LOCAL_ERROR_CODES)[keyof typeof SDK_LOCAL_ERROR_CODES];
/** Every code a {@link FartherShoreError} can carry. */
export type FartherShoreErrorCode = RuntimeErrorCode | SdkLocalErrorCode;
/**
 * The error thrown when a request fails verification or the runtime cannot
 * start. It carries a stable `code` (such as `bad_signature` or
 * `missing_token`) and the HTTP `status` to respond with.
 *
 * The Express middleware and `fs.handler()` turn it into
 * `{ error: <code> }` with that status for you. In other frameworks, catch it
 * and do the same.
 *
 * `limitDescriptor` is only set when you construct the error yourself to
 * surface a plan-limit denial; verification failures never carry it.
 *
 * @example Respond with the error's status
 * ```ts
 * import { FartherShoreError, initFromEnv } from "@farthershore/backend";
 *
 * const fs = initFromEnv();
 *
 * export async function GET(request: Request): Promise<Response> {
 *   const url = new URL(request.url);
 *   try {
 *     await fs.verifyRequest({
 *       method: request.method,
 *       path: url.pathname,
 *       query: url.search.slice(1),
 *       headers: request.headers,
 *     });
 *   } catch (error) {
 *     if (error instanceof FartherShoreError) {
 *       return Response.json({ error: error.code }, { status: error.status });
 *     }
 *     throw error;
 *   }
 *   return Response.json({ ok: true });
 * }
 * ```
 *
 * @category Errors
 */
export declare class FartherShoreError extends Error {
    readonly code: FartherShoreErrorCode;
    readonly status: number;
    /** Present only when this error is a self-minted plan-limit deny (rare; the
     *  backend usually relays the gateway's descriptor-bearing deny instead). */
    readonly limitDescriptor?: LimitDescriptor;
    /**
     * Extra scalar fields the adapters merge into the `{ error: <code> }` response
     * body. Kept to strings so the body stays a flat, machine-readable envelope —
     * `route_unknown` uses it to name the `routeId` that was not served, which is
     * the single fact an operator needs to tell a stale cache from a real deny.
     */
    readonly details?: Readonly<Record<string, string>>;
    constructor(code: FartherShoreErrorCode, message: string, status?: number, limitDescriptor?: LimitDescriptor, details?: Readonly<Record<string, string>>);
}
/**
 * Returns the HTTP status to respond with for a verification error code.
 * `body_too_large` is `413`; `surface_not_allowed` and `route_unknown` are
 * `403`; every other code is `401`.
 *
 * `route_unknown` is `403` rather than `401` because the caller's signature was
 * valid; your backend just does not serve that route yet.
 *
 * @param code A {@link FartherShoreError} code.
 * @returns The HTTP status code.
 *
 * @example
 * ```ts
 * import { statusForCode } from "@farthershore/backend";
 *
 * statusForCode("bad_signature"); // 401
 * statusForCode("body_too_large"); // 413
 * ```
 *
 * @category Errors
 */
export declare function statusForCode(code: FartherShoreErrorCode): number;
