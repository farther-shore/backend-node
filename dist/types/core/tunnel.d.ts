import type { EventEmitter } from "node:events";
import type { JitterStrategy } from "./backoff.js";
/** A line emitter — the subset of a child stdio stream we consume. */
type StdioStream = Pick<EventEmitter, "on">;
/**
 * The minimal child-process surface the supervisor needs. A real
 * `child_process.ChildProcess` satisfies this; tests pass a fake. We deliberately
 * do NOT depend on the full ChildProcess type so the spawner stays injectable and
 * the SDK does not pull a Node-only process model into the language-neutral core.
 */
export interface SpawnedTunnelProcess {
    readonly stdout: StdioStream | null;
    readonly stderr: StdioStream | null;
    readonly pid?: number;
    /** Register the process-exit handler. */
    on(event: "exit", listener: (code: number | null, signal: NodeJS.Signals | null) => void): unknown;
    /** Signal the child to stop. */
    kill(signal?: NodeJS.Signals | number): boolean;
}
/**
 * The injected spawner port. In production this is a thin wrapper over
 * `child_process.spawn`; in tests it is a fake that records argv. It MUST NOT be
 * passed `local_target` — routing is owned by Cloudflare.
 */
export type SpawnFn = (command: string, args: string[], options?: {
    env?: NodeJS.ProcessEnv;
}) => SpawnedTunnelProcess;
/** Supervisor lifecycle states, surfaced through `status()` / `healthString()`. */
export type TunnelState = "stopped" | "starting" | "running" | "restarting" | "error";
/** The sentinel substituted for the tunnel token in any logged/serialized text. */
export declare const REDACTED_TOKEN = "***REDACTED***";
export type CloudflaredSupervisorOptions = {
    /**
     * The Cloudflare tunnel token (transport identity for `cloudflared`). HIGHLY
     * sensitive: kept in memory, never logged, redacted everywhere. (Distinct from
     * the secret key / app identity.)
     */
    tunnelToken: string;
    /** Injected spawner (required; tests pass a fake — never a real process). */
    spawn: SpawnFn;
    /**
     * Explicit binary path. When omitted, `locateBinary` resolves it (Linux-first
     * candidates). When neither resolves, start fails with a clear error.
     */
    binaryPath?: string;
    /** Injected binary locator. Returns an absolute path or null if not found. */
    locateBinary?: () => string | null;
    /** Log sink for redacted cloudflared output. Defaults to console.error. */
    logger?: (line: string) => void;
    /** Error-surface callback (fail-open path). Receives a token-redacted error. */
    onError?: (error: Error) => void;
    /**
     * When true, a spawn failure rejects `start()` (the host opted into letting a
     * tunnel failure stop the app). Default false: tunnel failure ≠ app crash.
     * (Request *verification* is always fail-closed regardless — different axis.)
     */
    failClosed?: boolean;
    /** Base backoff for the first restart (doubles each consecutive failure). */
    baseBackoffMs?: number;
    /** Backoff ceiling. */
    maxBackoffMs?: number;
    /** Jitter strategy for the restart backoff. Defaults to `equal` (the shared
     *  backoff default) — half the capped exponential is fixed, half randomized,
     *  so multiple supervisors don't re-collide in lockstep after a shared
     *  outage. Pass `none` for a deterministic schedule. */
    backoffJitter?: JitterStrategy;
    /** Injectable uniform random in [0, 1) for the jitter (tests pin it). Defaults
     *  to Math.random. */
    random?: () => number;
    /** Injectable timer (tests use fake timers / a custom scheduler). */
    setTimeoutFn?: (cb: () => void, ms: number) => unknown;
    clearTimeoutFn?: (handle: unknown) => void;
    /** Process env passed to the child (tunnel token is NOT injected via env). */
    childEnv?: NodeJS.ProcessEnv;
};
/** A read-only snapshot of the supervisor — safe to serialize (token-free). */
export type TunnelStatus = {
    state: TunnelState;
    pid: number | null;
    restarts: number;
    /** Token-redacted last error message, if any. */
    lastError: string | null;
};
/**
 * Supervises a single `cloudflared` child process. One supervisor ⇒ one tunnel
 * (one backend). Restarts on unexpected exit; stays down after `shutdown()`.
 */
export declare class CloudflaredSupervisor {
    private readonly tunnelToken;
    private readonly spawn;
    private readonly binaryPath;
    private readonly locateBinary;
    private readonly logger;
    private readonly onError;
    private readonly failClosed;
    private readonly baseBackoffMs;
    private readonly maxBackoffMs;
    private readonly backoffJitter;
    private readonly random;
    private readonly setTimeoutFn;
    private readonly clearTimeoutFn;
    private readonly childEnv;
    private child;
    private state;
    private restarts;
    private consecutiveFailures;
    private lastError;
    private intentionalStop;
    private restartTimer;
    private signalsBound;
    private readonly signalHandler;
    constructor(options: CloudflaredSupervisorOptions);
    /**
     * Resolve the binary, spawn the child, wire log piping + exit handling, and
     * bind SIGTERM/SIGINT. Fail-open by default (resolves; error in `status()`);
     * fail-closed when configured (rejects).
     *
     * Async by contract: the public lifecycle API (and a future binary
     * download/health-probe step) is Promise-returning even when today's body is
     * synchronous, so callers can always `await fs.start()`.
     */
    start(): Promise<void>;
    /**
     * Intentional graceful stop: cancel any pending restart, signal the child
     * (SIGTERM), unbind signals, and mark the supervisor stopped. Any exit that
     * the kill provokes will NOT trigger a restart. Async by lifecycle contract.
     */
    shutdown(): Promise<void>;
    /** Token-free status snapshot for diagnostics / health. */
    status(): TunnelStatus;
    /** Compact health string for `fs.health().tunnel`. */
    healthString(): string;
    private spawnChild;
    /**
     * Resolve the cloudflared binary path. Order:
     *   1. an installed `@farthershore/cloudflared-<platform>` optional-dependency
     *      matching process.platform+arch (the injected locator), then
     *   2. an explicit `binaryPath` supplied by the host, then
     *   3. the bare `cloudflared` name on PATH (resolved at spawn time).
     *
     * On an unsupported arch (no optional dep, no binaryPath) AND no usable PATH
     * fallback, this raises a clear, redacted error pointing at the sidecar — it
     * NEVER downloads a binary at runtime. (Cross-platform binary management is the
     * optional-dep packages' job, populated at publish time.)
     */
    private resolveBinary;
    /** Pipe stdout/stderr to the logger with the tunnel token redacted. */
    private pipeLogs;
    /**
     * Build a per-stream `data` handler that BUFFERS partial lines across chunks
     * before redacting. The OS can deliver a single log line in two `data` events
     * with the boundary mid-token; redacting each chunk independently would let
     * the two token halves slip through. Buffering until a newline reassembles
     * the full line (a token never contains a newline), so redaction always sees
     * the whole token. A trailing partial is held for the next chunk, or flushed
     * if it grows past a safety cap (cloudflared is line-oriented, so this is a
     * belt-and-suspenders guard against unbounded buffer growth).
     */
    private makeLineSink;
    private emitLogLine;
    /** Replace every occurrence of the tunnel token with the sentinel. */
    private redact;
    private handleExit;
    private scheduleRestart;
    private backoffDelay;
    private handleStartFailure;
    private recordError;
    private bindSignals;
    private unbindSignals;
}
/**
 * Returns the default process spawner the built-in tunnel runner uses: a thin
 * wrapper over Node's `child_process.spawn` with stdout and stderr piped so the
 * runner can redact secrets from its logs.
 *
 * You only need it when you pass a custom `spawn` to the tunnel options and
 * want to wrap the default one.
 *
 * @returns A spawn function for the tunnel runner.
 *
 * @example Log every tunnel process start
 * ```ts
 * import { initFromEnv, nodeSpawn, type SpawnFn } from "@farthershore/backend";
 *
 * const spawnDefault = nodeSpawn();
 * const spawn: SpawnFn = (command, args, options) => {
 *   console.log(`starting tunnel process: ${command}`);
 *   return spawnDefault(command, args, options);
 * };
 *
 * const fs = initFromEnv({ tunnel: { spawn } });
 * await fs.start();
 * ```
 *
 * @category Server
 */
export declare function nodeSpawn(): SpawnFn;
export {};
