import { type RuntimeHealthReport } from "../runtime-types.js";
export type HealthStatus = "starting" | "ready" | "degraded" | "stopping";
/** The runtime state a health report is built from. */
export type HealthSnapshot = {
    /** Whether a secret key is configured. */
    secretKey: boolean;
    /** Whether the runtime has loaded its configuration from the platform. */
    bootstrap: boolean;
    /** The built-in tunnel's status, or `null` when no tunnel is running. */
    tunnel: string | null;
    /** Whether request verification is enabled and configured. */
    verification: boolean;
    /** Whether usage reporting is available. */
    metering: boolean;
};
/**
 * Builds a health report from a snapshot of the runtime's state. This is the
 * shape `fs.health()` returns; you only need it to build the same report
 * yourself, for example in a custom health endpoint.
 *
 * @param snapshot The current runtime state.
 * @returns A health report with the same fields as the snapshot.
 *
 * @example
 * ```ts
 * import { buildHealthReport } from "@farthershore/backend";
 *
 * const report = buildHealthReport({
 *   secretKey: true,
 *   bootstrap: true,
 *   tunnel: null,
 *   verification: true,
 *   metering: true,
 * });
 * ```
 *
 * @category Server
 */
export declare function buildHealthReport(snapshot: HealthSnapshot): RuntimeHealthReport;
/** Options for {@link reportHealth}. */
export type HeartbeatOptions = {
    /** Your backend's secret key (`fsrt_live_…` or `fsrt_test_…`). */
    secretKey: string;
    /** Platform API base URL. A trailing slash is ignored. */
    coreUrl: string;
    /** The status to report: `starting`, `ready`, `degraded`, or `stopping`. */
    status: HealthStatus;
    /** An identifier for this replica. Omitted from the report when not set. */
    instanceId?: string;
    /** `fetch` implementation. Defaults to the global `fetch`. */
    fetchImpl?: typeof fetch;
};
/**
 * Sends a health heartbeat for this backend to the platform. It is best-effort:
 * it resolves `false` on any failure instead of throwing, so a heartbeat
 * problem never crashes your app.
 *
 * The runtime instance already sends heartbeats from `fs.ready()` and
 * `fs.shutdown()`. Call this directly only if you manage the lifecycle
 * yourself.
 *
 * @param options The token, platform URL, and status to report.
 * @returns `true` when the platform accepted the heartbeat, otherwise `false`.
 *
 * @example
 * ```ts
 * import { reportHealth } from "@farthershore/backend";
 *
 * const ok = await reportHealth({
 *   secretKey: process.env.FS_SECRET_KEY!,
 *   coreUrl: "https://core.farthershore.com",
 *   status: "degraded",
 *   instanceId: "replica-1",
 * });
 * if (!ok) console.warn("heartbeat not delivered");
 * ```
 *
 * @category Server
 */
export declare function reportHealth(options: HeartbeatOptions): Promise<boolean>;
