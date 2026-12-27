import { type ReflectedRoute, type DriftReport, type PendingConfirm } from "./route-canon.js";
/** The slice of the bootstrap response reconciliation needs. */
export interface StartupBootstrap {
    backendId: string;
    lock?: {
        surfaceHash: string;
        lockVersion: number;
    };
    routes?: Array<{
        id?: string;
        method: string;
        path: string;
        pending?: boolean;
    }>;
}
/** Where reconciliation sends its outbound reports (DI for tests + transport). */
export interface ReportSink {
    /** PR-opening drift report → `POST /v1/runtime/drift`. */
    reportDrift(report: DriftReport): Promise<void> | void;
    /** Confirm served pending routes → rides `/v1/runtime/health`. */
    confirmServed(confirm: PendingConfirm): Promise<void> | void;
}
export interface ReconcileResult {
    /**
     * Reflected surface matched the declared lock. Also `false` when some routes
     * could not be listed, so nothing was compared.
     */
    inSync: boolean;
    /** A drift report was sent. */
    reportedDrift: boolean;
    /** Route ids confirmed served (pending → clearable). */
    confirmedRouteIds: string[];
    /** A report sink call failed (swallowed — boot never blocks on it). */
    reportError?: string;
}
/**
 * Reconcile the reflected surface against the declared lock at startup.
 * Safe to repeat and multi-replica-safe (all replicas compute the same hash; confirm
 * carries `lockVersion` for the server's optimistic-concurrency check).
 */
export declare function reconcileOnStartup(args: {
    reflected: readonly ReflectedRoute[];
    /**
     * Whether `reflected` is every route the app serves. A partial list proves a
     * route is served, never that one is missing, so it reports no drift.
     */
    complete: boolean;
    bootstrap: StartupBootstrap;
    report: ReportSink;
}): Promise<ReconcileResult>;
