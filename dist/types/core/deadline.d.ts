/**
 * Per-operation deadlines. Verification-path calls are tighter than reporting
 * calls: JWKS sits in front of every inbound request, while a metering flush is
 * a background economic report that is retried anyway.
 */
export declare const DEADLINE_MS: {
    /** Nothing to fall back on, or a route or environment nobody knows yet. */
    readonly bootstrap: 10000;
    /** A customer's request waits, and the cached configuration can serve it. */
    readonly bootstrapRefresh: 2000;
    /** On the inbound verification path — must not hold a request open. */
    readonly jwks: 5000;
    /** Signing-secret lookup on the webhook receipt path. */
    readonly webhookSecrets: 5000;
    /** Background economic report, retried by the caller. */
    readonly metering: 10000;
    /** Background attested usage callback. */
    readonly postStreamUsage: 10000;
    /** Best-effort heartbeat; never blocks anything. */
    readonly health: 5000;
    /** Boot-time route drift report; fail-open at the caller. */
    readonly report: 10000;
};
export type DeadlineOperation = keyof typeof DEADLINE_MS;
/**
 * Byte cap for response bodies the SDK parses. Core's JWKS and bootstrap
 * documents are kilobytes; a megabyte is orders of magnitude of headroom while
 * still refusing an unbounded stream.
 */
export declare const MAX_RESPONSE_BYTES = 1048576;
/**
 * True when `cause` is this module's deadline firing (as opposed to a caller
 * cancellation or a transport error). `AbortSignal.timeout` rejects with a
 * `TimeoutError` DOMException; we also accept our own typed marker.
 */
export declare function isDeadlineExceeded(cause: unknown): boolean;
/** Raised when a bounded read exceeds {@link MAX_RESPONSE_BYTES}. */
export declare class ResponseTooLargeError extends Error {
    constructor(limit: number);
}
/** Marker for a deadline that fired, preserved across helper boundaries. */
export declare class DeadlineExceededError extends Error {
    readonly operation: DeadlineOperation;
    constructor(operation: DeadlineOperation, timeoutMs: number);
}
export type DeadlineOptions = {
    /** Host cancellation to compose with the SDK deadline. */
    callerSignal?: AbortSignal;
    /**
     * Override the operation default. For callers with a tighter budget than the
     * SDK default (and for tests, which cannot wait out a 10s deadline).
     */
    timeoutMs?: number;
};
/**
 * `fetch` with a mandatory deadline. Every outbound SDK call goes through here;
 * the CI guard (`fetch-timeouts:check:backend-sdk`) fails the build on a raw
 * `fetch(` added anywhere else in the package.
 *
 * Rethrows a {@link DeadlineExceededError} when OUR timeout fired, so the
 * failure is classifiable even though `AbortSignal.any` erases which input
 * aborted. A caller-driven abort propagates unchanged.
 */
export declare function fetchWithDeadline(fetchImpl: typeof fetch, input: string, init: RequestInit, operation: DeadlineOperation, options?: DeadlineOptions): Promise<Response>;
/**
 * Waits for `work` no longer than the operation's deadline, for a caller that
 * joined work started with a longer one. The work itself goes on.
 */
export declare function withinDeadline<T>(work: Promise<T>, operation: DeadlineOperation): Promise<T>;
/**
 * Read a response body as text, cancelling the stream once `limit` bytes have
 * arrived. Returns the decoded text; throws {@link ResponseTooLargeError} when
 * the cap is crossed so a caller never sees a silently truncated document.
 */
export declare function readBoundedText(response: Response, limit?: number): Promise<string>;
/**
 * Bounded JSON read. Same cap as {@link readBoundedText}; a body that is not
 * valid JSON raises the underlying SyntaxError for the caller to classify.
 */
export declare function readBoundedJson<T>(response: Response, limit?: number): Promise<T>;
