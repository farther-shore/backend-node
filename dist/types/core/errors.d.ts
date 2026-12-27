import type { LimitDescriptor } from "../runtime-types.js";
import { ErrorCode } from "./vocabulary.js";
/**
 * Every public code carried by an SDK error. The product event and cost APIs
 * (and their error codes) are internal and stripped from the published types
 * until they are delivered; when they are, add their code unions here.
 */
export type PublicErrorCode = ErrorCode;
/** Optional facts a {@link FartherShoreError} carries. */
export type FartherShoreErrorOptions = {
    /** The error that caused this one, kept as the standard `cause`. */
    cause?: unknown;
    /**
     * The HTTP status the platform itself answered with, when the error relays
     * one. Leave it out to use the code's status from {@link statusForCode}.
     */
    status?: number;
    /** A plan-limit descriptor, for a self-minted limit denial. */
    limitDescriptor?: LimitDescriptor;
    /** Scalar facts merged into the `{ error: <code> }` answer body. */
    details?: Readonly<Record<string, string>>;
};
/**
 * The root of every error the SDK raises. It carries a stable `code` (an
 * {@link PublicErrorCode}) and the HTTP `status` to answer with, or `null` when the
 * code is never an HTTP answer.
 *
 * The Express middleware and `fs.handler()` answer `{ error: <code> }` with
 * that status for you. In other frameworks, catch it and do the same.
 *
 * @example Answer with the error's status
 * ```ts
 * import { isFartherShoreError, initFromEnv } from "@farthershore/backend";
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
 *     if (isFartherShoreError(error) && error.status !== null) {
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
export declare class FartherShoreError<Code extends string = ErrorCode> extends Error {
    readonly code: Code;
    /** The HTTP status to answer with, or `null` for a non-HTTP code. */
    readonly status: number | null;
    /** Present only on a self-minted plan-limit denial. */
    readonly limitDescriptor?: LimitDescriptor;
    /**
     * Extra scalar fields the adapters merge into the `{ error: <code> }`
     * answer. `route_unknown` uses it to name the `routeId` that was not
     * served: the one fact that tells a stale cache from a real denial.
     */
    readonly details?: Readonly<Record<string, string>>;
    constructor(code: Code, message: string, options?: FartherShoreErrorOptions);
}
/**
 * Whether a caught value is an SDK error raised by ANY entry point's bundle,
 * not only this one's. For the handler wrappers, which answer what a route
 * handler threw; `isFartherShoreError` stays the public, same-bundle guard.
 */
export declare function isSdkErrorFromAnyBundle(error: unknown): error is FartherShoreError<string>;
/**
 * Thrown when the caller lacks a required permission. Its code is
 * `permission_denied` and its status `403`. `fs.handler()` turns it into
 * `403 { error: "permission_denied" }`.
 *
 * @example
 * ```ts
 * import {
 *   FartherShorePermissionError,
 *   requirePermission,
 *   type FartherShoreContext,
 * } from "@farthershore/backend";
 *
 * declare const ctx: FartherShoreContext;
 *
 * try {
 *   requirePermission(ctx, "billing:write");
 * } catch (error) {
 *   if (error instanceof FartherShorePermissionError) {
 *     console.warn(`missing ${error.requiredPermission}`);
 *   }
 * }
 * ```
 *
 * @category Errors
 */
export declare class FartherShorePermissionError extends FartherShoreError {
    readonly code: typeof ErrorCode.PERMISSION_DENIED;
    readonly status: number;
    /** The permission key that was required but not held. */
    readonly requiredPermission: string;
    constructor(requiredPermission: string, message?: string);
}
/** A startup fault: an option the SDK cannot honour. */
export declare function invalidConfiguration(message: string): FartherShoreError;
/**
 * Narrows a caught value to an SDK error with a typed public code: an
 * instance of {@link FartherShoreError} whose `code` is a public
 * {@link ErrorCode}. An error constructed with any other code is not narrowed.
 *
 * Each entry point (`@farthershore/backend`, `/webhooks`, `/testing`) is its
 * own bundle with its own error class, so check an error with the guard
 * exported from the entry point that threw it.
 * @category Errors
 */
export declare function isFartherShoreError(error: unknown): error is FartherShoreError<PublicErrorCode>;
