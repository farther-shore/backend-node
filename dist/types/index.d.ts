import { FartherShore, type FartherShoreInitOptions } from "./core/runtime.js";
import { createExpressHandler, type ExpressMiddleware, type MiddlewareOptions } from "./adapters/express.js";
import { type PermissionCarrier } from "./core/permissions.js";
export { BACKEND_ENV, BackgroundUsageStopReason, CredentialKind, ENVIRONMENT_ENV, EnvironmentKind, ErrorCode, MemberVia, ReplayMode, SECRET_KEY_ENV, SignatureRefusalReason, SubjectKind, Transport, WEBHOOK_PATH, WebhookClaimState, WebhookEventType, WebhookOutcome, WebhookVerificationReason, statusForCode, type HttpErrorCode, type NonHttpErrorCode, } from "./core/vocabulary.js";
export type { Logger } from "./core/logger.js";
export type { MeterStreamFn, StreamMeter } from "./core/stream-meter.js";
export { FartherShore } from "./core/runtime.js";
export type { RuntimeWebhookOptions } from "./core/runtime-webhooks.js";
export type { FartherShoreInitOptions } from "./core/runtime.js";
export { environment, type EnvironmentSelector, } from "./core/environment-selectors.js";
export { FartherShoreError, isFartherShoreError, type PublicErrorCode, FartherShorePermissionError, type FartherShoreErrorOptions, } from "./core/errors.js";
export { verifyRequest, type VerifyRequestInput, type VerifyRequestDeps, type FartherShoreContext, type FartherShoreRequestContext, type HeadersLike, } from "./core/verifyRequest.js";
export { MEASUREMENTS_VERSION } from "./core/report.js";
export type { ReportInput, MeasurementReportInput, UnitsReportInput, UnitsConsumed, ReportResult, Measurement, MeasurementValues, MeasurementDimensions, MeasurementProperties, ResponseHeaders, } from "./core/report.js";
export type { VerifyRequestHostOptions } from "./core/runtime.js";
export type { BackgroundUsageInput, BackgroundUsageResult, } from "./core/background-usage.js";
export { decodeContextClaims, principalFromContextClaims, } from "./core/verifyContext.js";
export type { FartherShoreSignedContext, ConsumerPrincipal, } from "./core/verifyContext.js";
export { requireMember, requirePrincipal, requireService, credentialKind, isPortalSession, type MemberSubject, type RequirePrincipalOptions, type ServiceSubject, type PrincipalCarrier, } from "./core/subject.js";
export { hasPermission, requirePermission, permissionSatisfies, routePermission, READ_METHODS, type PermissionCarrier, } from "./core/permissions.js";
export { NonceCache, type NonceCacheOptions, type NonceStore, } from "./core/nonceCache.js";
export { type ReplayProtectionDiagnostic } from "./core/replay-protection.js";
export { BootstrapClient, type BootstrapClientOptions, } from "./core/bootstrap.js";
export { buildHealthReport, reportHealth, type HealthSnapshot, type HealthStatus, type HeartbeatOptions, } from "./core/health.js";
export { ShutdownManager, type ShutdownHook } from "./core/shutdown.js";
export type { CloudflaredSupervisor, SpawnFn, SpawnedTunnelProcess, CloudflaredSupervisorOptions, TunnelState, TunnelStatus, } from "./core/tunnel.js";
export type { FartherShoreTunnelOptions } from "./core/runtime.js";
export { createExpressMiddleware, createExpressHandler, type ExpressMiddleware, type ExpressRequestLike, type ExpressResponseLike, type ExpressNext, type HandlerOptions, type MiddlewareOptions, type VerifiedExpressHandler, type VerifiedPrincipalContext, } from "./adapters/express.js";
export { SECRET_KEY_PREFIXES, SECRET_KEY_OPERATIONS, RUNTIME_HEADER_NAMES, REQUEST_SIGNING_HEADER_NAMES, WEBHOOK_SIGNING_HEADER_NAMES, SIGNATURE_WINDOW_SECONDS, SIGNATURE_CLOCK_SKEW_SECONDS, EMPTY_BODY_SHA256, STREAMING_EXEMPT_BODY_HASH, MAX_BODY_BYTES, type RuntimeErrorCode, type SecretKeyOperation, type SecretKeyKind, type CanonicalSigningInput, type PlatformRootKey, type WebhookSigningInputV2, type RuntimeEnvironmentLabel, type RuntimeRequestEnvironment, type RuntimeBootstrapResponse, type RuntimeEnvironmentAccepts, type RuntimeHealthReport, type TransportMode, RUNTIME_ERROR_CODE_TO_ERROR_CODE, runtimeErrorToErrorCode, type LimitDescriptor, type RuntimeMappedErrorCode, } from "./runtime-types.js";
export { RUNTIME_ERROR_CODES } from "./generated/runtime-contract.js";
export { hashBody, canonicalizeQuery, secretKeyKind, secretKeyId, PINNED_PLATFORM_ROOTS, } from "./runtime-signing.js";
export { computeMeteringHeaders, MeteringError, METERING_PAYLOAD_HEADER, METERING_SIGNATURE_HEADER, METERING_TOKEN_HEADER, type MeteringErrorCode, type MeteringHeaders, type ComputeMeteringOptions, type ResponseMeteringUsagePayload, } from "./response-metering.js";
/**
 * The conceptual public entrypoint. `fartherShore.initFromEnv()` mirrors the
 * language-neutral spec. The returned instance is augmented with `middleware()`
 * (the Express adapter) bound to itself.
 */
export type FartherShoreInstance = FartherShore & {
    /** Express middleware: strict fail-closed verify → req.fartherShore (+ strip x-fs-*). */
    middleware(options?: MiddlewareOptions): ExpressMiddleware;
    /**
     * Wrap a route handler so it runs only with a GUARANTEED verified PRINCIPAL —
     * the handler's first argument is a {@link VerifiedPrincipalContext} whose
     * `principal` is NON-OPTIONAL. Fails closed (401 `context_unverified` when the
     * context is absent, `principal_required` when it is identity-less) before the
     * callback runs. Pairs with the strict `middleware()`.
     */
    handler: typeof createExpressHandler;
    /**
     * In-handler authorization helpers bound to the instance — the SAME shape as
     * the dev runtime's `rt.authz` (which additionally traces each decision), so
     * dev and prod code reads identically. Both key ONLY on `ctx.permissions`
     * with FAIL-CLOSED carrier semantics: an ABSENT permission set DENIES.
     */
    authz: {
        /** True when the acting user holds `key` (`*` / `<subject>:*` / exact). */
        hasPermission(ctx: PermissionCarrier, key: string): boolean;
        /** Assert `key` is held; throws `FartherShorePermissionError` (403). */
        requirePermission(ctx: PermissionCarrier, key: string): void;
    };
};
/**
 * The entry point of the backend SDK. Call `fartherShore.initFromEnv()` once at
 * startup to get the runtime instance that verifies gateway requests and
 * reports usage.
 *
 * The instance it returns exposes `middleware()` and `handler()` for Express,
 * `verifyRequest()` for any other framework, `authz` helpers, `ready()`,
 * `health()`, and `shutdown()`. See {@link initFromEnv} for details.
 *
 * @example Express backend
 * ```ts
 * import express from "express";
 * import { fartherShore } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv(); // reads FS_SECRET_KEY
 *
 * app.use(fs.middleware());
 *
 * app.post(
 *   "/v1/runs",
 *   fs.handler(async (ctx, req, res) => {
 *     await ctx.report({ meter: "runs", values: { runs: 1 } });
 *     res.json({ ok: true });
 *   }),
 * );
 *
 * await fs.ready(app);
 * app.listen(3000);
 * process.on("SIGTERM", () => void fs.shutdown());
 * ```
 *
 * @category Server
 */
export declare const fartherShore: {
    /**
     * Creates the runtime instance from `FS_SECRET_KEY`. Same as the
     * top-level {@link initFromEnv}.
     */
    initFromEnv(options?: FartherShoreInitOptions): FartherShoreInstance;
};
/**
 * Creates the runtime instance for your backend. The secret key comes from the
 * `secretKey` option, or from the `FS_SECRET_KEY` environment variable when
 * the option is absent; every other option is set in code. Everything else,
 * including your business and backend ids and the gateway's verification
 * keys, is fetched from the platform on first use.
 *
 * The key is checked immediately, so a missing or malformed key fails at
 * startup rather than on the first request. For tests and local development,
 * create a dev runtime explicitly with `createDevRuntime` from
 * `@farthershore/backend/testing`.
 *
 * Same as `fartherShore.initFromEnv()`.
 *
 * @param options Overrides for the token, environment, replay store, and other
 *   advanced settings. All optional.
 * @returns The runtime instance, with `middleware()`, `handler()`, and `authz`
 *   helpers attached.
 * @throws {FartherShoreError} `missing_token` when no secret key is set, or
 *   `invalid_token` when it does not start with `fsrt_live_` or `fsrt_test_`.
 * @throws {FartherShoreError} `invalid_configuration` when a removed option
 *   (`verification`, plural `environments`) or invalid target is passed.
 *
 * @example Framework-neutral handler
 * ```ts
 * import { initFromEnv } from "@farthershore/backend";
 *
 * const fs = initFromEnv();
 *
 * export async function POST(request: Request): Promise<Response> {
 *   const url = new URL(request.url);
 *   const ctx = await fs.verifyRequest({
 *     method: request.method,
 *     path: url.pathname,
 *     query: url.search.slice(1),
 *     headers: request.headers,
 *     body: new Uint8Array(await request.clone().arrayBuffer()),
 *   });
 *   await ctx.report({ meter: "jobs", values: { jobs: 1 } });
 *   return Response.json({ ok: true });
 * }
 * ```
 *
 * @example Shared replay store across replicas
 * ```ts
 * import { initFromEnv, type NonceStore } from "@farthershore/backend";
 *
 * declare const sharedStore: NonceStore;
 *
 * const fs = initFromEnv({ nonceStore: sharedStore });
 * console.log(fs.replayProtection());
 * ```
 *
 * @category Server
 */
export declare function initFromEnv(options?: FartherShoreInitOptions): FartherShoreInstance;
export type { EventProperties, TrackFn, TrackOptions, } from "./product-events.js";
export type { TrackInput } from "./core/runtime.js";
