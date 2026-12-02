/**
 * The dev-mode tier. `simulated` is the only mode: persona clients sign every
 * request and the middleware verifies it fail-closed, exactly as in
 * production. There is no unsigned pass-through tier.
 */
export type DevMode = "simulated";
export type VerificationOutcome = "verified" | "rejected";
/** Whether a traced permission check allowed or denied the caller. */
export declare const AuthzDecision: {
    readonly ALLOW: "allow";
    readonly DENY: "deny";
};
export type AuthzDecision = (typeof AuthzDecision)[keyof typeof AuthzDecision];
export type AuthzDecisionEntry = {
    permission: string;
    decision: AuthzDecision;
    reason?: string;
};
export type MeteringTraceEntry = {
    meters: Record<string, number>;
    source: "response";
};
export type DevTrace = {
    requestId: string;
    method?: string;
    path?: string;
    persona?: string;
    mode: DevMode;
    verification?: {
        outcome: VerificationOutcome;
        reason?: string;
    };
    authz: AuthzDecisionEntry[];
    metering: MeteringTraceEntry[];
    response?: {
        status: number;
    };
};
/**
 * Replaces credentials in a string with placeholders: secret keys
 * (`fsrt_live_…`, `fsrt_test_…`), API keys (`fsk_…`), session tokens
 * (`fsc_…`), and bearer tokens. Use it before logging free-form text.
 *
 * @param input The text to redact.
 * @returns The text with credentials replaced.
 *
 * @example
 * ```ts
 * import { redactValue } from "@farthershore/backend/testing";
 *
 * redactValue("auth failed for fsk_abc123"); // "auth failed for fsk_[redacted]"
 * ```
 *
 * @category Testing
 */
export declare function redactValue(input: string): string;
/**
 * Accumulates one `DevTrace` per request id and (optionally) appends each
 * completed trace as a single JSONL line via the injected `appendLine` sink.
 */
export declare class DevTraceSink {
    private readonly traces;
    private readonly flushed;
    private readonly appendLine?;
    constructor(options?: {
        appendLine?: (line: string) => void;
    });
    private ensure;
    /** Record how a request's signature/context verification resolved. */
    recordVerification(requestId: string, mode: DevMode, outcome: VerificationOutcome, fields?: {
        method?: string;
        path?: string;
        persona?: string;
        reason?: string;
    }): void;
    /** Record a single hasPermission / requirePermission decision. */
    recordAuthz(requestId: string, mode: DevMode, entry: AuthzDecisionEntry): void;
    /** Record usage reported for this request. */
    recordMetering(requestId: string, mode: DevMode, entry: MeteringTraceEntry): void;
    /** Record the final response status and flush the trace as one JSONL line. */
    recordResponse(requestId: string, mode: DevMode, status: number): void;
    /**
     * Append a trace's current state as one JSONL line (if a sink is wired).
     * Flushes at most ONCE per request id, so wrapping several response methods
     * (status/json/end) never produces duplicate JSONL lines.
     */
    flush(requestId: string): void;
    /** The accumulated trace for a request id, or `undefined`. */
    forRequest(requestId: string): DevTrace | undefined;
    /** Every accumulated trace (insertion order). */
    all(): DevTrace[];
    /** Clear all traces. */
    reset(): void;
}
