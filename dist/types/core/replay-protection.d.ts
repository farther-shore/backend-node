import { type NonceStore } from "./nonceCache.js";
import { ReplayMode } from "./vocabulary.js";
/** What `fs.replayProtection()` reports. */
export type ReplayProtectionDiagnostic = {
    /** How far one-time-use enforcement reaches. */
    mode: ReplayMode;
    /** True when replay is enforced across every replica, not just this process. */
    crossReplica: boolean;
};
export type ResolveReplayProtectionInput = {
    /** Shared store injected by the host, if any. */
    nonceStore?: NonceStore | undefined;
};
export type ResolvedReplayProtection = {
    store: NonceStore;
    diagnostic: ReplayProtectionDiagnostic;
};
/**
 * Select the replay store and report which mode it is. Never throws — the
 * zero-config default is the in-memory cache, and the time window is what
 * bounds exposure regardless.
 */
export declare function resolveReplayProtection(input?: ResolveReplayProtectionInput): ResolvedReplayProtection;
/**
 * Wrap an injected shared store so an OUTAGE fails closed. Only applies when a
 * builder opted into a shared store; the in-memory default cannot fail this
 * way.
 */
export declare function failClosed(store: NonceStore): NonceStore;
