import { type RuntimeBootstrapResponse, type RuntimeEnvironmentAccepts, type RuntimeHealthReport } from "../runtime-types.js";
import type { ReconcileResult } from "../reflect/reconcile.js";
import { RuntimeWebhookReceiver, type RuntimeWebhookOptions } from "./runtime-webhooks.js";
import { type Logger } from "./logger.js";
import { type EnvironmentSelector } from "./environment-selectors.js";
import { type BackgroundUsageInput, type BackgroundUsageResult } from "./background-usage.js";
import { type EventProperties } from "../product-event-factory.js";
import { type ResponseHeaders } from "./report.js";
import { type NonceStore } from "./nonceCache.js";
import { type ReplayProtectionDiagnostic } from "./replay-protection.js";
import type { SpawnFn } from "./tunnel.js";
import { type FartherShoreRequestContext, type VerifyRequestInput } from "./verifyRequest.js";
/**
 * The verifier's environment bound for a bootstrap. Core sends `accepts`
 * with every bootstrap, and the SDK uses exactly it. A bootstrap without it
 * fails closed: only a key whose scope is explicitly `all` accepts every
 * environment; any other key accepts nothing (every signed request is
 * rejected with `environment_mismatch`) rather than guessing its bound.
 */
export declare function environmentAcceptsOf(environment: RuntimeBootstrapResponse["environment"]): {
    environmentAccepts: RuntimeEnvironmentAccepts;
};
/** Advanced opt-in tunnel config. The embedded runner is the default DX. */
export type FartherShoreTunnelOptions = {
    /** Opt out of the embedded cloudflared runner (e.g. sidecar mode). */
    enabled?: boolean;
    /** Injected spawner (tests/non-default hosts). Defaults to node:child_process. */
    spawn?: SpawnFn;
    /** Explicit cloudflared binary path. */
    binaryPath?: string;
    /** Crash the host app if the tunnel cannot start. Default: fail-open. */
    failClosed?: boolean;
    /** Log sink for redacted cloudflared output. */
    logger?: (line: string) => void;
};
/** Options for `initFromEnv()`. Every field is optional. */
export type FartherShoreInitOptions = {
    /** Secret key to use instead of the `FS_SECRET_KEY` environment variable. */
    secretKey?: string;
    /** Webhook event handlers; deliveries verify with the secret key. */
    webhooks?: RuntimeWebhookOptions;
    /**
     * Platform API base URL. Defaults to the `FS_CORE_URL` environment variable,
     * then the production platform URL. You rarely need to set this.
     */
    coreUrl?: string;
    /** Environment variables to read instead of `process.env` (useful in tests). */
    env?: Record<string, string | undefined>;
    /** `fetch` implementation for calls to the platform. Defaults to the global `fetch`. */
    fetchImpl?: typeof fetch;
    /**
     * Set `{ enabled: false }` to stop delivering usage reported after the
     * response is sent or from a background job; those `report()` calls resolve
     * `{ ok: false }`. There is deliberately no verification opt-out: every
     * request is verified against the gateway's signature, fail-closed.
     */
    metering?: {
        enabled?: boolean;
    };
    /** Settings for the built-in tunnel runner (advanced). */
    tunnel?: FartherShoreTunnelOptions;
    /** An identifier for this replica, sent with startup and health reports. */
    instanceId?: string;
    /**
     * The single backend this process serves (slug or id). Defaults to
     * `FS_BACKEND` when set. Must be paired with `environment` (or
     * `FS_ENVIRONMENT`) so bootstrap binds one exact deployment target.
     */
    backend?: string;
    /**
     * The single environment this process serves: `"production"`, a preview's
     * name (e.g. `"pr-42"`), slug or id, `environment.production()`, or
     * `environment.preview(name)`. Defaults to `FS_ENVIRONMENT` when set.
     * Wildcards and arrays are rejected.
     */
    environment?: string | EnvironmentSelector;
    /**
     * The path of this backend's origin, when it has one and your host passes it
     * on: `"/api"` for a backend bound at `https://example.com/api`. The gateway
     * signs the path your customer called, `/v1/widgets`, so the SDK removes this
     * prefix from the path your app receives, `/api/v1/widgets`, before it checks
     * the signature, recognises a webhook or compares routes. Leave it out when
     * your host already removes the prefix.
     *
     * Write it as it appears in the URL: a character outside printable ASCII is
     * refused, so percent-encode it (`"/caf%C3%A9"` for `/café`).
     */
    basePath?: string;
    /**
     * Optional shared store for replay protection across replicas. By default
     * each process remembers request ids in memory, and the signature's ~65 s
     * time window bounds replay everywhere. Inject a shared atomic store (Redis,
     * Memcached, or similar) implementing {@link NonceStore} to enforce
     * one-time use across every replica. `checkAndRemember` may be async and
     * should expire entries after the signature validity window.
     *
     * If the store is unavailable, requests are rejected; it never treats an
     * outage as "not a replay".
     */
    nonceStore?: NonceStore;
    /**
     * Where the SDK writes its warnings, such as a rejected request or usage
     * that could not be delivered. Defaults to one `console.warn` line each.
     */
    logger?: Logger;
};
/**
 * An analytics event with no request behind it, for `fs.track()`.
 *
 * @category Analytics
 */
export type TrackInput = {
    /** The customer: `ctx.signedContext.subscriberId` of one of their requests. */
    subscriberId: string;
    /** Where to send it: `ctx.reportUrl` of one of the customer's requests. */
    reportUrl: string;
    /** What happened, in lowercase words joined by dots: `export.finished`. */
    name: string;
    /** Up to 8 values that describe it: text, numbers and booleans. */
    properties?: EventProperties;
    /** When it happened, if not now: a Date, or milliseconds since 1970. */
    at?: Date | number;
    /**
     * The same on every retry: the same name and key for the same customer
     * records the event once. An empty key is no key. With a key, pass `at`
     * too, so a retry on a later day is not counted again on that day.
     */
    dedupeKey?: string;
};
/**
 * Host-adapter seams for `verifyRequest`. An adapter that owns the outgoing
 * response (the Express middleware) supplies a {@link ResponseHeaders} so
 * `ctx.report()` can choose the zero-network in-band header transport while the
 * response is still open. Without one, reports take the post-stream channel.
 */
export type VerifyRequestHostOptions = {
    /**
     * Lets usage reported before the response starts ride its headers, with no
     * network call.
     */
    responseHeaders?: ResponseHeaders;
    /**
     * Your host's keep-alive hook: `(work) => ctx.waitUntil(work)` on a worker,
     * or a function that passes the promise to `after()` in a Next.js route
     * handler.
     * Usage reported after the response has started, and every tracked event,
     * are delivered in the background; a host that freezes once it has answered
     * would cut that delivery off, so the SDK hands it to this hook.
     */
    waitUntil?: (delivery: Promise<unknown>) => void;
};
export declare const SDK_VERSION: string;
/**
 * The runtime instance. Lazily bootstraps; holds the nonce cache,
 * metering buffer, and shutdown hooks.
 */
export declare class FartherShore {
    readonly webhooks: RuntimeWebhookReceiver;
    /** Where the SDK writes its warnings (the `logger` option). */
    readonly logger: Logger;
    private readonly bootstrapClient;
    private readonly basePath;
    private readonly fetchImpl;
    private readonly meteringEnabledOverride;
    private readonly secretKey;
    private readonly trustedRoots;
    private readonly coreUrl;
    private readonly instanceId?;
    private readonly backendTarget?;
    private readonly environmentSelector?;
    private readonly hasExplicitTarget;
    private readonly tunnelOptions;
    private readonly nonceCache;
    private readonly replayProtectionDiagnostic;
    private readonly shutdownManager;
    /** Background usage still being sent, retries included: `shutdown()` waits for it. */
    private readonly pendingReports;
    /** Request usage and events still being delivered: `flush()` waits for them. */
    private readonly pendingDeliveries;
    /** Bounds the on-demand bootstrap refreshes an unknown route id can trigger. */
    private readonly routeRefreshLimiter;
    private keyId;
    private postStreamUsageClient;
    private tunnel;
    private bootstrapped;
    private pinnedIdentity;
    constructor(options?: FartherShoreInitOptions);
    /** Load the backend configuration and prepare request verification and metering. */
    ensureBootstrapped(): Promise<RuntimeBootstrapResponse>;
    /**
     * Pin this process's immutable deployment identity on first bootstrap and
     * reject any refresh that attempts to change business, backend, environment,
     * or epoch (e.g. an environment deleted and recreated with the same slug).
     * The bootstrap client runs it on every load, before storing the answer.
     */
    private pinOrVerifyIdentity;
    /**
     * Call once before listening for requests to compare the routes your Express
     * app serves with the routes you declared. It confirms pending routes that
     * this instance serves and reports differences. Startup can continue if
     * the comparison or its report fails.
     *
     * Express 5 hides the path a router is mounted under, so routes on one cannot
     * be listed. Then nothing is reported as
     * different: the routes that can be listed are still confirmed, the result's
     * `inSync` is `false`, and one warning says the comparison was skipped.
     *
     * @param app The Express application. Omit it to load the backend
     *   configuration without checking routes.
     * @returns The comparison result, or null when the app is omitted or the
     *   comparison could not complete. Check `reportError` on a result for
     *   reporting failures.
     */
    ready(app?: unknown): Promise<ReconcileResult | null>;
    /** Outbound report sink for `ready()` — secret-key-authed POSTs to core. */
    private buildReportSink;
    /**
     * The path your customer called, for a path your app received: the same path
     * without the `basePath` option's prefix. A custom adapter compares it with
     * `WEBHOOK_PATH`. Pass `verifyRequest()` the path as received; it does this
     * itself.
     */
    publicPath(path: string): string;
    /**
     * Framework-neutral verification primitive. Fail-closed: throws a typed
     * FartherShoreError on any verification failure. Returns the verified context.
     */
    /**
     * Prove a request's signature from its headers alone, before its body is
     * read: the certificate, the signature, its age and the key, with no call to
     * the platform. Throws as `verifyRequest` does. It checks nothing about the
     * body, so `verifyRequest` must still run once the body is read.
     *
     * The adapters call it for you. Call it from your own adapter before you
     * buffer a body, so a sender without a valid signature cannot make you hold
     * one.
     */
    proveSignature(input: Omit<VerifyRequestInput, "body">): Promise<void>;
    verifyRequest(input: VerifyRequestInput, options?: VerifyRequestHostOptions): Promise<FartherShoreRequestContext>;
    /**
     * Bind the ONE reporting verb to a verified context. Identity comes from the
     * context (`signedContext.subscriptionId` + `requestId`) — never from the
     * caller — so a handler cannot forget it, and a background job that is handed
     * this context keeps reporting against the SAME served identity.
     */
    private buildReportFn;
    /**
     * Start the tunnel runner when the backend uses an embedded tunnel.
     * Direct connections and separately managed tunnels need no startup work.
     * By default a tunnel startup failure leaves the host application running.
     */
    start(): Promise<void>;
    /**
     * PRIVATE transport for the post-stream lane of `ctx.report()`. Never rejects
     * — a metering hiccup must not break a builder's endpoint. This is machinery,
     * not surface: the ONE public reporting verb is `ctx.report()`.
     */
    private reportPostStreamUsage;
    /**
     * Reports usage that no request caused: a running sandbox, stored data, a
     * nightly job. The usage is drawn from the customer's balance and counted
     * against their limits together with their requests, and the answer says
     * whether their work should stop.
     *
     * Declare the source with `fs.backgroundUsage()` in your business first.
     * Save `ctx.signedContext.subscriberId` and `ctx.reportUrl` from the request
     * that starts the work, and report at a regular interval while it runs. The
     * work has already happened, so a report is counted even when nothing is
     * left, and the work can only stop when a report is answered: report often.
     *
     * @param input The source, the customer, your id for the usage, when it
     *   happened, and the amount.
     * @returns `{ ok: true, stop }` when the usage was counted, now or by an
     *   earlier try with the same `eventId`. `{ ok: false, reason }` when that is
     *   not confirmed. With no `status`, a 429 or a 5xx, report it again later
     *   with the same `eventId`, which never counts twice. Any other `status` is
     *   a refusal: the same report is refused again until its cause is fixed.
     * @throws {FartherShoreError} `invalid_background_usage` when the source,
     *   customer, id, time or address is missing or malformed.
     * @throws {MeteringError} When the amount is malformed.
     *
     * @example Bill a sandbox for each minute it runs
     * ```ts
     * import { initFromEnv } from "@farthershore/backend";
     *
     * const fs = initFromEnv();
     *
     * type Sandbox = {
     *   id: string;
     *   subscriberId: string;
     *   reportUrl: string;
     *   stop(): Promise<void>;
     * };
     *
     * export async function billMinute(sandbox: Sandbox, minute: Date): Promise<void> {
     *   const { id, subscriberId, reportUrl } = sandbox;
     *   const eventId = `${id}:${minute.toISOString()}`;
     *   const result = await fs.reportBackgroundUsage({
     *     subscriberId, reportUrl, eventId, source: "sandbox_compute",
     *     occurredAt: minute, unitsConsumed: { compute_ms: "60000" },
     *   });
     *   if (!result.ok) throw new Error(result.reason);
     *   if (result.stop) await sandbox.stop();
     * }
     * ```
     */
    reportBackgroundUsage(input: BackgroundUsageInput): Promise<BackgroundUsageResult>;
    /**
     * Records an analytics event that no request caused: a nightly job
     * finished, a sandbox started, an import failed. Inside a request, use
     * `ctx.track()`, which needs no customer or address.
     *
     * Events are analytics only. They are never billed and need no declaration
     * in your business. This never throws and never rejects: an event that
     * cannot be recorded is dropped, and a warning in your logs says why.
     *
     * Save `ctx.signedContext.subscriberId` and `ctx.reportUrl` from one of the
     * customer's requests, as for `reportBackgroundUsage()`.
     *
     * @param input The customer, the address, the event's name and what
     *   describes it. `properties` holds up to 8 values: text of up to 64
     *   bytes on one line, numbers and booleans, under names of lowercase
     *   letters, digits and `_`. Pass a `dedupeKey` that is the same on every retry: the same
     *   name and key for the same customer records the event once. With a key,
     *   also pass `at`, the time it happened, so a retry on a later day is not
     *   counted again on that day.
     *
     * @example Record that a nightly export finished
     * ```ts
     * import { initFromEnv } from "@farthershore/backend";
     *
     * const fs = initFromEnv();
     *
     * type Export = {
     *   id: string;
     *   subscriberId: string;
     *   reportUrl: string;
     *   rows: number;
     *   finishedAt: Date;
     * };
     *
     * export async function exportFinished(job: Export): Promise<void> {
     *   await fs.track({
     *     subscriberId: job.subscriberId,
     *     reportUrl: job.reportUrl,
     *     name: "export.finished",
     *     properties: { format: "csv", rows: job.rows },
     *     at: job.finishedAt,
     *     dedupeKey: job.id,
     *   });
     * }
     * ```
     */
    track(input: TrackInput): Promise<void>;
    /**
     * Sends events on their own call. Events are not metering: the platform
     * decides whether to keep them, and its refusal is the one warning.
     */
    private sendEvents;
    /**
     * How far replay protection actually reaches — `"shared"` (enforced across
     * every replica) or `"single-instance"` (this process only). Deployment
     * diagnostic: log it at boot, or assert on it in a smoke test, so the mode is
     * never a surprise. See {@link FartherShoreInitOptions.nonceStore}.
     */
    replayProtection(): ReplayProtectionDiagnostic;
    /** Current local health report. */
    health(): RuntimeHealthReport;
    private tunnelHealth;
    /**
     * Wait for usage and tracked events still being delivered, and leave the
     * runtime open, so it can be called after every request. Use it on a host
     * that freezes or stops the process once a response is sent and has no
     * keep-alive hook to pass as `waitUntil`: `await` it in a `finally` before
     * your handler returns, so a handler that fails still delivers what it
     * tracked.
     *
     * It waits for what was being delivered when it was called, and for
     * nothing started later: a handler that tracks and then flushes never waits
     * on another request. It does not wait for a response to finish either, so
     * it is safe to await inside a handler.
     *
     * @param options `timeoutMs`: how long to wait, 30 seconds by default.
     * @returns `false` when deliveries were still in flight at the timeout;
     *   they carry on regardless.
     */
    flush(options?: {
        timeoutMs?: number;
    }): Promise<boolean>;
    /** Resolves once what is being delivered now has been. */
    private inFlight;
    /**
     * Wait until nothing at all is being delivered, usage or tracked events,
     * then run cleanup hooks in reverse registration order and report that the
     * backend is stopping.
     */
    shutdown(): Promise<void>;
    /** Register a cleanup function to run during graceful shutdown. */
    onShutdown(hook: () => Promise<void> | void): void;
}
/**
 * Construct a FartherShore instance from the environment. Derives EVERYTHING
 * from FS_SECRET_KEY; throws missing_token / invalid_token eagerly if the
 * token is absent or mis-prefixed.
 */
export declare function initFromEnv(options?: FartherShoreInitOptions): FartherShore;
