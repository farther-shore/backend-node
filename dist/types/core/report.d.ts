import { type ResponseMeteringUsagePayload } from "../response-metering.js";
import { Transport } from "./vocabulary.js";
import { type UnitsConsumed } from "./units-consumed.js";
export type { UnitsConsumed } from "./units-consumed.js";
/** Observed measurement values, keyed by measure key. */
export type MeasurementValues = Record<string, number>;
/** Catalog selectors the measurement was produced under, keyed by dimension. */
export type MeasurementDimensions = Record<string, string>;
/** One measurement report, optionally with what the call consumed. */
export type MeasurementReportInput = {
    /**
     * Meter key as declared in the business release (plain string at the wire)
     * — the meter's CURRENT name. For a renamed meter
     * (`fs.meter("llm_tokens", { id: "tokens" })`) report the new key; the old
     * key is rejected like an undeclared meter.
     */
    meter: string;
    /** Observed values keyed by measure key, e.g. `{ input_tokens: 1200 }`. */
    values: MeasurementValues;
    /** Catalog selectors, e.g. `{ model: "acme-4", cache_status: "hit" }`. */
    dims?: MeasurementDimensions;
    /**
     * What the call consumed of the business usage unit, for an offering whose
     * cost is reported: exact decimal strings keyed by unit (`usd`, or the
     * credit unit's key), e.g. `{ credits: "12.5" }`. Numbers are refused so no
     * amount is ever rounded.
     */
    unitsConsumed?: UnitsConsumed;
};
/** A consumption-only report: `ctx.report({ unitsConsumed })`. */
export type UnitsReportInput = {
    unitsConsumed: UnitsConsumed;
    meter?: undefined;
    values?: undefined;
    dims?: undefined;
};
/** The complete argument surface of the verb. */
export type ReportInput = MeasurementReportInput | UnitsReportInput;
/**
 * Delivery outcome. Validation faults THROW (a malformed report is a builder
 * bug worth surfacing); delivery faults resolve `ok: false` so a metering
 * hiccup never breaks the builder's endpoint. A served request may own only
 * one post-stream callback identity, so later calls fail explicitly.
 */
export type ReportResult = {
    ok: true;
    transport: Transport;
} | {
    ok: false;
    transport: Transport;
    reason: string;
    /** Internal ownership: the post-stream terminal outcome already warned. */
    deliveryAttempted?: true;
    /** The PLATFORM's error code, when the failure came back in a response
     *  body (e.g. `post_stream_request_not_found`). Absent for local faults.
     *  Surfaced so a builder can act on the cause without wrapping fetch. */
    code?: string;
    /** The platform's own error message, verbatim. */
    message?: string;
    /** HTTP status of the final delivery attempt, when there was one. */
    status?: number;
};
/** The wire shape of one validated measurement. */
export type Measurement = {
    meter: string;
    values: MeasurementValues;
    dims?: MeasurementDimensions;
};
/** Version of the `measurements` payload lane (additive over `rawDimsUnits`). */
export declare const MEASUREMENTS_VERSION = 1;
/**
 * How a host adapter lets usage ride the response headers: whether the
 * response head is still open, and how to set headers on it.
 */
export type ResponseHeaders = {
    /** True while headers can still be stamped onto the outgoing response. */
    canStampHeaders(): boolean;
    /** Notify when the response finishes, so pending analytics can warn once.
     * Custom response adapters should supply this lifecycle hook. */
    onFinish?(listener: () => void): void;
    /** Stamp the signed metering headers onto the outgoing response. */
    stampHeaders(headers: Record<string, string>): void;
};
/** Usage transport custody; response finish deliberately leaves late usage open. */
export type ReporterPhase = "open" | "stamped" | "post_stream_pending" | "finalized";
/** Everything `report()` needs that only the runtime can provide. */
export type ReportChannels = {
    onPhaseChange?: (phase: ReporterPhase) => void;
    onWarn?: (message: string) => void;
    /** Sign the payload into `x-fs-metering*` headers (may resolve `{}`). */
    computeHeaders(payload: ResponseMeteringUsagePayload): Promise<Record<string, string>>;
    /** Deliver over the attested post-stream channel. */
    postStream(input: {
        measurements: Measurement[];
        unitsConsumed?: UnitsConsumed;
    }): Promise<{
        ok: boolean;
        reason?: string;
        code?: string;
        message?: string;
        status?: number;
    }>;
    /** Method/path of the served request, for the in-band payload binding. */
    request?: {
        method: string;
        path: string;
    };
    /** Host-supplied response seam; absent ⇒ the post-stream lane is used. */
    responseHeaders?: ResponseHeaders;
    /**
     * The host's keep-alive hook. A delivery that outlives the response is
     * handed to it, so a host that freezes once it has answered (an edge or
     * serverless function) lets the delivery finish first.
     */
    waitUntil?: (delivery: Promise<unknown>) => void;
};
/**
 * `report()` accepts one measurement or an ARRAY of measurements. The array
 * form is the sanctioned way to report several meters after the response is
 * sent: one served request owns exactly ONE post-stream callback identity, so
 * sequential awaited single reports after the first flush cannot be delivered
 * — a batch rides the single callback atomically.
 */
export type ReportFn = (input: ReportInput | readonly ReportInput[]) => Promise<ReportResult>;
/**
 * The `report()` stub attached to a context produced by the BARE
 * `verifyRequest()` primitive (no runtime, therefore no metering channel). It
 * throws an error that names the fix instead of pretending the measurement was
 * delivered.
 */
export declare function unattachedReport(): ReportFn;
/**
 * Project a measurement into the flat `rawDimsUnits` lane the gateway's
 * in-band settlement path consumes.
 *
 * PROJECTION RULE (P0-2): the projection keys the METER id, and its scalar is
 * the sum of the measurement's measure values — the meter's structural
 * quantity. The gateway masks `rawDimsUnits` by the matched route's declared
 * METER ids (`maskCostMapByMeters`), so measure-keyed entries would be
 * silently discarded at the edge (UNBILLED). Per-measure detail is NOT lost:
 * the full `{ meter, values, dims }` measurement rides alongside in the
 * versioned `measurements` lane, which is the authoritative rating input.
 */
export declare function rawDimsUnitsOf(measurement: Measurement): Record<string, number>;
/** A report carrying consumption only: no meter and no values. */
export declare function isUnitsOnly(input: ReportInput): boolean;
/** Validate one report input into its wire {@link Measurement}. */
export declare function validateMeasurement(input: ReportInput): Measurement;
