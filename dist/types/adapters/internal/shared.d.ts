import { FartherShoreError } from "../../core/errors.js";
import type { Logger } from "../../core/logger.js";
import { type HttpErrorCode } from "../../core/vocabulary.js";
import type { Logger as WarnLogger } from "../../core/logger.js";
import type { FartherShoreRequestContext } from "../../core/verifyRequest.js";
/** What a rejected request's diagnostic hook receives. */
export type VerificationErrorDetail = {
    code: string;
    message: string;
    status: number;
    method: string;
    path: string;
};
/** Options every verifying adapter accepts. */
export type AdapterOptions = {
    /**
     * Called when verification rejects a request, with the detail that is kept
     * out of the response body (the body is only `{ error: <code> }`). Defaults
     * to one line on the runtime's `logger`. Errors thrown by the hook are
     * ignored.
     */
    onVerificationError?: (detail: VerificationErrorDetail) => void;
};
/** A refusal as every adapter writes it. */
export type Refusal = {
    status: number;
    body: {
        error: string;
    } & Record<string, unknown>;
};
/** The refusal for one error code with no details. */
export declare function refusalFor(code: HttpErrorCode): Refusal;
/**
 * True for an SDK error that names its own status, whichever entry point's
 * bundle raised it: a handler throws the main entry's class, and the wrapper
 * that catches it may be another bundle's copy.
 */
export declare function isTypedError(error: unknown): error is FartherShoreError & {
    status: number;
};
/** The refusal for a typed error raised by a handler or a guard. */
export declare function refusalOf(error: FartherShoreError & {
    status: number;
}): Refusal;
/**
 * The refusal for a request that failed verification. Anything that is not a
 * typed error is a bad signature: verification never fails open. The withheld
 * detail goes to the adapter's hook, or to the logger.
 */
export declare function verificationRefusal(error: unknown, options: AdapterOptions, logger: Logger, request: {
    method: string;
    path: string;
}): Refusal;
/** Split a raw request target into its path and the query bytes after `?`. */
export declare function splitTarget(raw: string): {
    path: string;
    query: string;
};
/** The media type of a `content-type` value, lower-cased, without parameters. */
export declare function mediaType(contentType: string | undefined): string;
/**
 * A parsed view of a captured body, for a host whose own parser can no longer
 * run because the adapter read the bytes to verify them. JSON becomes the
 * parsed value, a form post a flat record, text a string; anything else stays
 * the raw bytes. Throws `SyntaxError` for malformed JSON.
 */
export declare function parseCapturedBody(contentType: string | undefined, bytes: Uint8Array): unknown;
/** Concatenate chunks of known total size. */
export declare function joinChunks(chunks: Uint8Array[], size: number): Uint8Array;
/** The error for a request body over `maxBytes`. */
export declare function tooLarge(code: HttpErrorCode, maxBytes: number): FartherShoreError;
/**
 * True when a body parser left a parsed value with something in it. Such a
 * request has a body, and without the bytes as sent it cannot be verified.
 */
export declare function holdsParsedBody(body: unknown): boolean;
/**
 * True when the request's own headers say it has a body: a length above zero,
 * or a transfer encoding. A request with neither (one sent over HTTP/2 with no
 * length) says nothing either way.
 */
export declare function declaresBody(headers: Record<string, string | string[] | undefined>): boolean;
/** The lowest status that is a failure and not an answer. */
export declare const SERVER_ERROR = 500;
/**
 * True when what a handler threw is a failure and not an answer. An SDK
 * refusal is an answer, and so is an error the app raised with a 4xx status
 * of its own. Anything else is answered with a 5xx by the framework or the
 * app's error handler, and the usage reported before it is dropped.
 */
export declare function isFailure(error: unknown): boolean;
/**
 * Drops the usage a request reported, for a handler that failed before its
 * response started: the caller got no result, so nothing is recorded. The
 * adapter removes the headers it stamped itself.
 */
export declare function abandonUsage(ctx: FartherShoreRequestContext): void;
/**
 * The refusal for a request whose body a parser consumed without keeping the
 * bytes. Hashing nothing in their place would accept a body that was added to
 * a request signed as empty.
 */
export declare function parsedBodyRefusal(): FartherShoreError;
/**
 * Ends the request's stream meter, if one is still open, once the response
 * has closed: a caller that disconnects mid-stream is still billed for what it
 * received. Call the returned function from the host's close event.
 */
export declare function meterSettler(ctx: FartherShoreRequestContext, logger: WarnLogger): () => void;
