import type { EventEmitter } from "node:events";
import type { JitterStrategy } from "./backoff.js";
/** A line emitter — the subset of a child stdio stream we consume. */
type StdioStream = Pick<EventEmitter, "on">;
/**
 * The minimal child-process surface the supervisor needs. A real
 * `child_process.ChildProcess` satisfies this; tests pass a fake.
 */
export interface SpawnedTunnelProcess {
    readonly stdout: StdioStream | null;
    readonly stderr: StdioStream | null;
    readonly pid?: number;
    /** Register the process-exit handler. */
    on(event: "exit", listener: (code: number | null, signal: NodeJS.Signals | null) => void): unknown;
    /** Optional asynchronous spawn-error handler. */
    on(event: "error", listener: (error: Error) => void): unknown;
    /** Signal the child to stop. */
    kill(signal?: NodeJS.Signals | number): boolean;
}
/**
 * The injected spawner port. In production this is a thin wrapper over
 * `child_process.spawn`; in tests it is a fake that records argv. It MUST NOT
 * receive the raw tunnel secret in argv or `local_target`.
 */
export type SpawnFn = (command: string, args: string[], options?: {
    env?: NodeJS.ProcessEnv;
}) => SpawnedTunnelProcess;
/** Supervisor lifecycle states, surfaced through `status()` / `healthString()`. */
export type TunnelState = "stopped" | "starting" | "spawned" | "connected" | "verified" | "restarting" | "error";
/** The sentinel substituted for secrets in any logged/serialized text. */
export declare const REDACTED_TOKEN = "***REDACTED***";
export type CloudflaredSupervisorOptions = {
    /**
     * The tunnel credential secret. Written to a private `0600` credential file
     * inside a `0700` directory — never passed in argv, never logged.
     */
    tunnelToken: string;
    /** Injected spawner (required; tests pass a fake — never a real process). */
    spawn: SpawnFn;
    /** Explicit binary path. */
    binaryPath?: string;
    /** Expected lowercase SHA-256 hex digest of the installed binary. */
    expectedBinarySha256?: string;
    /** Injected binary locator. Returns an absolute path or null if not found. */
    locateBinary?: () => string | null;
    /** Log sink for redacted output. Defaults to `console.error`. */
    logger?: (line: string) => void;
    /** Error-surface callback (fail-open path). Receives a redacted error. */
    onError?: (error: Error) => void;
    /** Optional external readiness verifier called once connected. */
    verifyConnected?: () => Promise<boolean>;
    /** When true, a spawn failure rejects `start()`. Default false (fail-open). */
    failClosed?: boolean;
    /** Base backoff for the first restart (doubles each consecutive failure). */
    baseBackoffMs?: number;
    /** Backoff ceiling. */
    maxBackoffMs?: number;
    /** Jitter strategy for restart backoff. Defaults to `equal`. */
    backoffJitter?: JitterStrategy;
    /** Injectable uniform random in [0, 1) for jitter. Defaults to `Math.random`. */
    random?: () => number;
    /** Grace window before SIGTERM escalates to SIGKILL. Defaults to 5000ms. */
    shutdownGraceMs?: number;
    /** Injectable timer (tests). */
    setTimeoutFn?: (cb: () => void, ms: number) => unknown;
    clearTimeoutFn?: (handle: unknown) => void;
    /** Source env narrowed via allowlist before passing to child. */
    childEnv?: NodeJS.ProcessEnv;
};
/** A read-only snapshot of the supervisor — safe to serialize (secret-free). */
export type TunnelStatus = {
    state: TunnelState;
    pid: number | null;
    restarts: number;
    /** Secret-redacted last error message, if any. */
    lastError: string | null;
};
/**
 * Supervises a single embedded connector child process using the shared safe
 * connector kernel (`--token-file`, narrow env, bounded streaming redaction,
 * real jitter, and bounded shutdown).
 */
export declare class CloudflaredSupervisor {
    private readonly inner;
    constructor(options: CloudflaredSupervisorOptions);
    /** Start supervising the connector child process. */
    start(): Promise<void>;
    /** Mark a connected supervisor as end-to-end verified. */
    markVerified(): void;
    /** Intentional bounded graceful stop (SIGTERM -> SIGKILL) and credential cleanup. */
    shutdown(): Promise<void>;
    /** Secret-free status snapshot for diagnostics / health. */
    status(): TunnelStatus;
    /** Compact health string for `fs.health().tunnel`. */
    healthString(): string;
}
/**
 * Returns the default process spawner the built-in tunnel runner uses: a thin
 * wrapper over Node's `child_process.spawn` with stdout and stderr piped so the
 * runner can redact secrets from its logs.
 *
 * @returns A spawn function for the tunnel runner.
 * @category Server
 */
export declare function nodeSpawn(): SpawnFn;
export {};
