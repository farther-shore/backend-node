/**
 * A report the platform did not confirm, with its own diagnosis when it gave
 * one. Without an answer the usage may still have been counted.
 */
export type UsageDeliveryFailure = {
    ok: false;
    /** Human-readable summary, suitable for a log line. */
    reason: string;
    /** The PLATFORM's error code when the failure came back in a response
     *  body (e.g. `post_stream_request_not_found`). Absent for local
     *  validation faults and transport errors. */
    code?: string;
    /** The platform's own error message, verbatim. */
    message?: string;
    /** HTTP status of the final attempt, when there was one. */
    status?: number;
};
export type UsageDeliveryOptions = {
    fetchImpl?: typeof fetch;
    /** Injectable for tests; defaults to a normal timer-backed delay. */
    sleep?: (delayMs: number) => Promise<void>;
    /** Backoff after each retryable transport/5xx/429 failure. */
    retryDelaysMs?: readonly number[];
    /** Upper bound for Retry-After sleeps; defaults to 10 seconds. */
    maxRetryDelayMs?: number;
};
/**
 * Sends `event` to `url` until the platform accepts it, and resolves to what
 * `read` takes from the accepting response. An answer that cannot be read is
 * sent again like a broken connection: the same bytes never count twice.
 */
export declare function deliverUsage<T>(url: string, event: object, credential: string, read: (accepted: Response) => Promise<T>, options?: UsageDeliveryOptions): Promise<T>;
/** What the caller is told when a report was not delivered. */
export declare function deliveryFailure(error: unknown): UsageDeliveryFailure;
