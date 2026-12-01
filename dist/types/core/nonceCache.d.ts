/**
 * Replay-prevention store contract. `checkAndRemember(id)` returns `true` if
 * `id` was already seen (a REPLAY) and `false` on first sight (recording it).
 *
 * The default {@link NonceCache} is IN-MEMORY and PER-PROCESS: it prevents
 * replay against a single instance only. A multi-replica backend where a
 * captured, still-valid signed request is replayed to a DIFFERENT replica needs
 * a SHARED store (Redis/Memcached/Cloudflare KV/Durable Object) — inject one via
 * `FartherShoreInitOptions.nonceStore`. `checkAndRemember` may be async so a
 * network-backed store can be awaited. (Time-bounding still caps the exposure
 * to the signature's ~300s validity window regardless of the store.)
 */
export interface NonceStore {
    checkAndRemember(id: string): boolean | Promise<boolean>;
}
export type NonceCacheOptions = {
    /**
     * Max distinct nonces retained. At capacity (after expired nonces are
     * removed) the cache FAILS CLOSED — new nonces are rejected as replays rather
     * than evicting an unexpired one. Raise this for high single-instance
     * throughput, or inject a shared {@link NonceStore}.
     */
    maxEntries?: number;
    /** TTL after which a nonce is forgotten. Defaults to the signature validity
     *  window (replay window + clock skew); a nonce older than that is rejected by
     *  the timestamp check anyway. Must be ≥ that window. */
    ttlMs?: number;
    /** Injectable clock (tests). */
    now?: () => number;
};
/**
 * Bounded nonce cache. `checkAndRemember(id)` returns false (and records the id)
 * the first time it sees an id, and true (replay) on any subsequent sighting
 * while the id is still retained.
 */
export declare class NonceCache implements NonceStore {
    private readonly maxEntries;
    private readonly ttlMs;
    private readonly now;
    private readonly seen;
    constructor(options?: NonceCacheOptions);
    /**
     * @returns true if `id` was already seen (a REPLAY); false on first sight
     * (the id is then remembered).
     */
    checkAndRemember(id: string): boolean;
    /** Number of retained nonces (test/observability hook). */
    get size(): number;
    private evictExpired;
}
