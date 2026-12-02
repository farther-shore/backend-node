import { JWKS_CACHE_STATES } from "../runtime-types.js";
export type Jwk = JsonWebKey & {
    kid?: string;
};
/** Freshness of the key set backing a verification decision. */
export type JwksCacheState = (typeof JWKS_CACHE_STATES)[keyof typeof JWKS_CACHE_STATES];
export type JwksObservation = {
    state: JwksCacheState;
    /** Age of the cached key set in ms (0 when cold). */
    ageMs: number;
    /** The `kid` being resolved, when the observation is tied to one. */
    kid?: string;
};
/**
 * Observability hook. Fires on every decision that depends on cache freshness,
 * so an operator can alarm on `soft_stale` (Core is failing) long before
 * `hard_stale` (requests are now being rejected).
 */
export type JwksObserver = (observation: JwksObservation) => void;
export type JwksClientOptions = {
    jwksUrl: string;
    /** Injectable fetch (tests). Defaults to globalThis.fetch. */
    fetchImpl?: typeof fetch;
    /** How long a successful fetch stays fresh before a background refresh. */
    cacheTtlMs?: number;
    /**
     * Hard ceiling on serving a key set whose refresh is failing. Past this age
     * the client FAILS CLOSED rather than vouching for keys it can no longer
     * confirm. Must be ≥ cacheTtlMs.
     */
    hardStaleMs?: number;
    /** How long an unknown-kid result is negatively cached (avoids hammering). */
    negativeCacheMs?: number;
    /** Injectable clock (tests). */
    now?: () => number;
    /** Freshness//staleness observations for metrics. */
    onObservation?: JwksObserver;
};
/**
 * Caching JWKS client. Serves the last successful key set as a warm fallback
 * while a refresh is failing, but only until {@link JwksClientOptions.hardStaleMs};
 * fails closed on a cold cache and past the hard-stale ceiling.
 */
export declare class JwksClient {
    private readonly jwksUrl;
    private readonly fetchImpl;
    private readonly cacheTtlMs;
    private readonly hardStaleMs;
    private readonly negativeCacheMs;
    private readonly now;
    private readonly onObservation;
    private keysByKid;
    private fetchedAt;
    private hasFetchedOnce;
    private inflight;
    private readonly negativeKids;
    constructor(options: JwksClientOptions);
    /**
     * Resolve a public JWK for `kid`, fail-closed. Throws FartherShoreError with
     * `jwks_unavailable` (cold cache, or a hard-stale cache whose refresh is
     * failing) or `unknown_key_id`.
     */
    getKey(kid: string): Promise<Jwk>;
    /** Record a confirmed-missing kid, evicting the oldest if at capacity. */
    private rememberMissingKid;
    private ageMs;
    private isStale;
    private isHardStale;
    /** Current freshness of the cached key set. */
    private cacheState;
    private observe;
    /** Fail closed when the cached key set is past the hard-stale ceiling. */
    private assertWithinHardStale;
    /** Single-flight refresh: concurrent callers share one fetch. */
    private refresh;
    private doFetch;
    /**
     * BOUNDED stale-while-revalidate. A COLD cache fails closed. A warm cache
     * inside the soft window swallows the failure and keeps serving. Past the
     * hard-stale ceiling it fails closed too — availability is worth a bounded
     * window of degraded trust, not an unbounded one.
     */
    private handleRefreshFailure;
}
