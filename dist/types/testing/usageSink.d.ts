import type { BackgroundUsageEvent } from "../core/background-usage.js";
import type { RuntimePostStreamUsageEvent } from "../runtime-types.js";
/** One recorded usage observation. `source` distinguishes the channels. */
export type DevUsageEvent = {
    source: "response";
    /** rawDimsUnits from the signed response-metering payload. */
    meters: Record<string, number>;
    /** The full response-metering payload (method/path/rawDimsUnits/…). */
    payload: Record<string, unknown>;
    /** The gateway request id this usage was reported against, when known. */
    requestId?: string;
    at: number;
} | {
    source: "reportUsage";
    meters: Record<string, number>;
    event: RuntimePostStreamUsageEvent;
    requestId: string;
    at: number;
} | {
    source: "background";
    meters: Record<string, number>;
    event: BackgroundUsageEvent;
    at: number;
};
/** In-memory, assertable sink for all dev usage. */
export declare class DevUsageSink {
    readonly events: DevUsageEvent[];
    /** Record a signed response-metering payload (report() in-band / computeMeteringHeaders). */
    recordResponse(payload: Record<string, unknown>, requestId?: string): void;
    /** Record an attested post-stream report captured by the dev gateway. */
    recordReportUsage(event: RuntimePostStreamUsageEvent): void;
    /** Record usage that no request caused, captured by the dev gateway. */
    recordBackgroundUsage(event: BackgroundUsageEvent): void;
    /** Total quantity per meter key across every recorded event. */
    byMeter(): Record<string, number>;
    /** Clear all recorded usage. */
    reset(): void;
}
