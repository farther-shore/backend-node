import type { RuntimeMeteringConfig } from "../runtime-types.js";
import { type UsageDeliveryFailure, type UsageDeliveryOptions } from "./usage-delivery.js";
export type ReportUsageInput = {
    requestId: string;
    subscriptionId: string;
    /** The request's customer, route and plan, for analytics. Sent to the gateway only. */
    subscriberId?: string;
    routeId?: string;
    compiledPlanId?: string;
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
        /** Analytics-only text; never rated. */
        properties?: Record<string, string | boolean>;
    }[];
};
export type ReportUsageResult = {
    ok: true;
} | UsageDeliveryFailure;
export type PostStreamUsageClientOptions = UsageDeliveryOptions & {
    config: RuntimeMeteringConfig;
    coreUrl?: string;
    newNonce?: () => string;
    logger?: (message: string) => void;
};
/**
 * Best-effort, attested post-stream billing reporter. The callback is
 * request-bound in Core but never settles a Durable Object enforcement window.
 * Every failure resolves ok:false.
 */
export declare class PostStreamUsageClient {
    private readonly config;
    private readonly endpoint;
    private readonly newNonce;
    private readonly logger;
    private readonly delivery;
    constructor(options: PostStreamUsageClientOptions);
    reportUsage(input: ReportUsageInput): Promise<ReportUsageResult>;
    private deliver;
    /** Enforce the token's meter scope + per-event bounds on the measurement lane. */
    private validateMeasurements;
}
