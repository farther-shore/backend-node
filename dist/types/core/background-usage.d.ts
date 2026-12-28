import { type Measurement, type ReportInput } from "./report.js";
import { type UnitsConsumed } from "./units-consumed.js";
import { type UsageDeliveryFailure, type UsageDeliveryOptions } from "./usage-delivery.js";
import { type BackgroundUsageStopReason } from "./vocabulary.js";
/**
 * One report of usage that no request caused, for
 * {@link FartherShore.reportBackgroundUsage}: which background source used it,
 * for whom and when, plus the same amounts `ctx.report()` takes.
 *
 * @category Usage
 */
export type BackgroundUsageInput = ReportInput & {
    /** The key declared with `fs.backgroundUsage(key)` in your business. */
    source: string;
    /** The customer: `ctx.signedContext.subscriberId` of one of their requests. */
    subscriberId: string;
    /** Where to report: `ctx.reportUrl` of one of the customer's requests. */
    reportUrl: string;
    /**
     * Your id for this usage, the same on every retry. A repeated id is counted
     * once, so derive it from the work and the period it covers.
     */
    eventId: string;
    /** When the usage happened: at most 7 days ago. */
    occurredAt: Date;
};
/**
 * The answer to a background usage report. `stop: true` means this customer's
 * work should end now, and `stopReason` says why. `balance` is what they have
 * left, when the usage is drawn from a balance.
 *
 * @category Usage
 */
export type BackgroundUsageResult = {
    ok: true;
    stop: boolean;
    stopReason?: BackgroundUsageStopReason;
    balance?: {
        unit: string;
        remaining: string;
    };
} | UsageDeliveryFailure;
/** The body on the wire. */
export type BackgroundUsageEvent = {
    source: string;
    subscriberId: string;
    eventId: string;
    occurredAt: string;
    unitsConsumed?: UnitsConsumed;
    measurement?: Measurement;
};
/** Validates, signs and sends one report. Malformed usage throws. */
export declare function reportBackgroundUsage(input: BackgroundUsageInput, secretKey: string, options: UsageDeliveryOptions, onWarn?: (message: string) => void): Promise<BackgroundUsageResult>;
/** The report carries the secret key, so it never leaves in the clear. */
export declare function reportAddress(value: unknown, caller?: string): string;
