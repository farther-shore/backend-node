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
     * How long past its due refresh the cached authorization metadata may be
     * used while refreshing keeps failing. Defaults to 5 minutes.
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
    private readonly checkIdentity;
    private cached;
    private fetchedAt;
    private refreshAfterMs;
    private nextBriefRefreshAt;
    /**
     * The platform refused the key, or answered for another deployment, since the
     * last load that succeeded: nothing is served until one does.
     */
    private refused;
    private inflight;
    constructor(options: BootstrapClientOptions);
    /** The cached configuration, refreshed first when that is due. */
    get(): Promise<RuntimeBootstrapResponse>;
    /**
     * Force a network refresh (single-flight) with the full deadline. A failure
     * falls back to a cached configuration that is still usable.
     */
    refresh(): Promise<RuntimeBootstrapResponse>;
    /** The one load in flight, started now when there is none. */
    private load;
    /** Last cached value without triggering a refresh (null until bootstrapped). */
    peek(): RuntimeBootstrapResponse | null;
    /**
     * Seconds since the cached response was fetched; `null` before the first
     * successful bootstrap. Diagnostics only — a rejected route logs this so an
     * operator can tell "cache is an hour old" from "core says it really is gone".
     */
    ageSeconds(): number | null;
    private isStale;
    /** Whether a request may be served from the cached configuration. */
    private isUsable;
    /** The loaded configuration, or the cached one while it is usable. */
    private configOf;
    private doBootstrap;
}
