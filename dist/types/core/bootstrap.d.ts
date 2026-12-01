import { type RuntimeBootstrapRequest, type RuntimeBootstrapResponse } from "../runtime-types.js";
/** Where to reach core's bootstrap endpoint. Derived from the token's coreUrl. */
export type BootstrapClientOptions = {
    secretKey: string;
    /** Core base URL, e.g. https://core.farthershore.com. */
    coreUrl: string;
    /** Optional bootstrap request metadata. */
    request?: RuntimeBootstrapRequest;
    /** Injectable fetch (tests). */
    fetchImpl?: typeof fetch;
    /** Injectable clock in ms (tests). */
    now?: () => number;
    /** Minimum seconds between refreshes regardless of server hint. */
    minRefreshSeconds?: number;
    /**
     * Maximum age for cached bootstrap authorization metadata during transient
     * refresh failures. Defaults to 5 minutes.
     */
    maxStaleSeconds?: number;
};
/**
 * Caches the bootstrap response and refreshes it lazily. `get()` returns the
 * cached value when fresh, otherwise refreshes (single-flight).
 */
export declare class BootstrapClient {
    private readonly secretKey;
    private readonly endpoint;
    private readonly request;
    private readonly fetchImpl;
    private readonly now;
    private readonly minRefreshSeconds;
    private readonly maxStaleMs;
    private cached;
    private fetchedAt;
    private refreshAfterMs;
    private inflight;
    constructor(options: BootstrapClientOptions);
    /** Cached config when fresh; otherwise refreshes. */
    get(): Promise<RuntimeBootstrapResponse>;
    /** Force a network refresh (single-flight). */
    refresh(): Promise<RuntimeBootstrapResponse>;
    /** Last cached value without triggering a refresh (null until bootstrapped). */
    peek(): RuntimeBootstrapResponse | null;
    /**
     * Seconds since the cached response was fetched; `null` before the first
     * successful bootstrap. Diagnostics only — a rejected route logs this so an
     * operator can tell "cache is an hour old" from "core says it really is gone".
     */
    ageSeconds(): number | null;
    private isStale;
    private isHardStale;
    private cachedOrThrowOnHardStale;
    private doBootstrap;
}
