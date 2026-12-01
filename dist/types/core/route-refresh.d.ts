/** Default minimum spacing between refreshes triggered by the SAME key. */
export declare const DEFAULT_ROUTE_REFRESH_WINDOW_SECONDS = 30;
/** Default ceiling on distinct tracked keys (bounded memory). */
export declare const DEFAULT_ROUTE_REFRESH_MAX_KEYS = 64;
export type RouteRefreshLimiterOptions = {
    windowSeconds?: number;
    maxKeys?: number;
    /** Injectable clock in ms (tests). */
    now?: () => number;
};
/**
 * Bounded, per-key rate limiter. `tryAcquire(key)` returns true at most once per
 * window per key; every other call in that window returns false.
 */
export declare class RouteRefreshLimiter {
    private readonly windowMs;
    private readonly maxKeys;
    private readonly now;
    /** Insertion-ordered (Map preserves it) ⇒ the first entry is the oldest. */
    private readonly lastAdmittedAtMs;
    constructor(options?: RouteRefreshLimiterOptions);
    tryAcquire(key: string): boolean;
    /** Test/diagnostic view of how many keys are being tracked. */
    size(): number;
    private evictOverflow;
}
