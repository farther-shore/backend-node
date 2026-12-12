import { type RuntimeMeteringConfig } from "../runtime-types.js";
export type ReportUsageInput = {
    requestId: string;
    subscriptionId: string;
    meters: Record<string, number>;
    /**
     * Where to deliver: the report URL the gateway signed into the request.
     * Defaults to the configured metering endpoint.
     */
    reportUrl?: string;
    /** What the request consumed of the business usage unit (decimal strings). */
    unitsConsumed?: Record<string, string>;
    measureContext?: Record<string, unknown>;
    /** Schema version of {@link measurements}; currently `1`. */
    measurementsVersion?: number;
    /**
     * The measurement lane (`{ meter, values, dims }`) — the authoritative rating
     * input `ctx.report()` emits. Additive over `meters`, which remains the flat
     * projection core's existing settlement path reads.
     */
    measurements?: {
        meter: string;
        values: Record<string, number>;
        dims?: Record<string, string>;
    }[];
};
export type ReportUsageResult = {
    ok: true;
} | {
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
export type PostStreamUsageClientOptions = {
    config: RuntimeMeteringConfig;
    coreUrl?: string;
    fetchImpl?: typeof fetch;
    newNonce?: () => string;
    logger?: (message: string) => void;
    /** Injectable for tests; defaults to a normal timer-backed delay. */
    sleep?: (delayMs: number) => Promise<void>;
    /** Backoff after each retryable transport/5xx/429 failure. */
    retryDelaysMs?: readonly number[];
    /** Upper bound for Retry-After sleeps; defaults to 10 seconds. */
    maxRetryDelayMs?: number;
};
/**
 * Best-effort, attested post-stream billing reporter. The callback is
 * request-bound in Core but never settles a Durable Object enforcement window.
 * Every failure resolves ok:false.
 */
export declare class PostStreamUsageClient {
    private readonly config;
    private readonly endpoint;
    private readonly fetchImpl;
    private readonly newNonce;
    private readonly logger;
    private readonly sleep;
    private readonly retryDelaysMs;
    private readonly maxRetryDelayMs;
    constructor(options: PostStreamUsageClientOptions);
    reportUsage(input: ReportUsageInput): Promise<ReportUsageResult>;
    private deliver;
    /** Enforce the token's meter scope + per-event bounds on the measurement lane. */
    private validateMeasurements;
    private retryDelayForAttempt;
}
