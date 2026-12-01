/** The jitter strategy applied to the capped exponential delay. */
export type JitterStrategy = 
/** No jitter — the raw capped exponential (deterministic). */
"none"
/** Equal jitter — `cap/2 + random()*cap/2` (the DEFAULT). */
 | "equal"
/** Full jitter — `random()*cap` (max spread, no minimum floor). */
 | "full";
export interface BackoffOptions {
    /** The base delay for attempt 1 (ms). Doubles each subsequent attempt. */
    baseMs: number;
    /** The delay ceiling (ms) — the exponential is capped here BEFORE jitter. */
    maxMs: number;
    /** The jitter strategy. Defaults to `equal`. */
    jitter?: JitterStrategy;
    /** Injectable uniform random in [0, 1). Defaults to Math.random. */
    random?: () => number;
}
/**
 * Compute the backoff delay (ms) for `attempt` (1-based: attempt 1 is the first
 * retry/restart). The capped exponential is `min(baseMs * 2^(attempt-1), maxMs)`;
 * the chosen {@link JitterStrategy} (default `equal`) is then applied. The result
 * is always in `[0, maxMs]`.
 *
 *   - `none`  → the raw capped exponential.
 *   - `equal` → `cap/2 + random()*cap/2`  — a guaranteed half-cap floor plus a
 *               randomized half (the default; avoids lockstep re-collision).
 *   - `full`  → `random()*cap`            — maximum spread, no floor.
 */
export declare function computeBackoff(attempt: number, options: BackoffOptions): number;
