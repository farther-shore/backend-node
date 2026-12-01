/** A reflected route — method + canonical path. Mirrors contracts ReflectedRoute. */
export interface ReflectedRoute {
    method: string;
    path: string;
}
/** Backend → core drift report. Mirrors contracts DriftReport. */
export interface DriftReport {
    backendId: string;
    lockVersion: number;
    reflectedSurfaceHash: string;
    routes: ReflectedRoute[];
}
/** Backend → core pending confirmation. Mirrors contracts PendingConfirm. */
export interface PendingConfirm {
    backendId: string;
    lockVersion: number;
    servedRouteIds: string[];
}
/** The platform's canonical form of a framework route path. */
export declare function normalizePath(path: string): string;
/** The platform's order-independent hash of a route set. */
export declare function surfaceHash(routes: readonly ReflectedRoute[]): string;
