import { type ReportFn, type ReportInput, type ReportResult } from "./report.js";
/**
 * Accumulates the usage of a response produced over time and reports it once.
 * Get it from `ctx.meterStream()`; a request has one meter.
 *
 * @category Usage
 */
export interface StreamMeter {
    /**
     * Adds usage. Values for the same meter and measure are summed; units are
     * summed per unit. Throws a {@link MeteringError} when the usage is
     * malformed, when its `dims` differ from usage added earlier, or when the
     * meter has already ended.
     */
    add(usage: ReportInput): void;
    /**
     * Reports everything added so far, once. Later calls return the first
     * call's result. Ending a meter with nothing added reports nothing.
     */
    end(): Promise<ReportResult>;
    /**
     * Ends the meter when the stream stops early. Usage already added is still
     * reported: the caller received that output.
     */
    abort(): Promise<ReportResult>;
    /** Whether `end()` or `abort()` has been called. */
    readonly ended: boolean;
}
/** Returns the request's meter, creating it on first use. */
export type MeterStreamFn = () => StreamMeter;
/** Builds a request's `meterStream()` over its `report()` verb. */
export declare function createMeterStream(report: ReportFn): MeterStreamFn;
/**
 * Ends the request's stream meter if one was created and is still open. The
 * adapters call it when the response closes. Resolves `null` when there was
 * nothing to end.
 */
export declare function settleStreamMeter(ctx: {
    meterStream: MeterStreamFn;
}): Promise<ReportResult | null>;
/**
 * Ends the request's stream meter without reporting, if one is still open:
 * the handler failed before its response started, so the caller received
 * nothing it added.
 */
export declare function discardStreamMeter(ctx: {
    meterStream: MeterStreamFn;
}): void;
