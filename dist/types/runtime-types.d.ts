import type { RuntimeErrorCode } from "./generated/runtime-contract.js";
import type { EnvironmentKind } from "./core/vocabulary.js";
export type { RuntimeErrorCode } from "./generated/runtime-contract.js";
/**
 * C-1 — the machine-readable limit descriptor on a limit-deny body. A backend
 * that surfaces a plan-limit deny carries this so SDKs can render an upgrade
 * affordance. Structurally identical to the contracts `LimitDescriptor`.
 */
export interface LimitDescriptor {
    /** Stable identifier for the limit hit — a `limitCode` VALUE
     *  (`quota` | `rate_limit` | `credit` | `resource:<name>`), NOT a wire code. */
    limitCode: string;
    /** Metered/resource dimension when known; null otherwise. */
    dimension: string | null;
    /** The cap the subscriber is at when known; null otherwise. */
    currentCapacity: number | null;
}
/**
 * C-1 (BE-1) — the RUNTIME field set of the SDK-local {@link LimitDescriptor}
 * mirror. `satisfies Record<keyof LimitDescriptor, true>` makes the compiler
 * reject this if it drifts from the local interface; the drift guard
 * (`deny-taxonomy-drift.test.ts`) then asserts it deep-equals the canonical
 * contracts `LIMIT_DESCRIPTOR_FIELDS` at RUNTIME — so a hand-copy that adds or
 * drops a field fails a test that actually runs. (Contracts-free: this is a
 * plain local constant, never the published-types path to contracts.) */
export declare const LIMIT_DESCRIPTOR_FIELDS: {
    limitCode: true;
    dimension: true;
    currentCapacity: true;
};
/**
 * F1 — the closed usage-limit class set. Structurally identical to the contracts
 * `LimitClass`. A backend that surfaces a usage-limit deny carries this so SDKs
 * can branch on the limit's semantic class.
 */
export type LimitClass = "quota" | "rate" | "concurrency" | "capacity" | "spend" | "adaptive";
/** Recommended client reaction to a limit deny. Mirrors contracts
 *  `LimitReaction`. */
export type LimitReaction = "none" | "backoff_retry" | "wait_then_retry" | "queue" | "reduce_then_retry" | "fallback" | "upgrade";
/** Where a limit was decided. Mirrors contracts `LimitOrigin`. */
export type LimitOrigin = "platform" | "provider" | "subscriber";
/**
 * F1 — the `_fs` deny envelope a backend stamps on a usage-limit deny body.
 * Structurally identical to the contracts `FsDenyEnvelope`.
 */
export interface FsDenyEnvelope {
    limitClass: LimitClass;
    scope?: string;
    actorScope?: "member" | "service_account";
    metric?: string;
    reset?: number;
    remaining?: number;
    used?: number;
    limit?: number;
    retrySafe: boolean;
    mustModify: boolean;
    providerReason?: string;
    limitOrigin: LimitOrigin;
    userAction?: string;
    devAction?: string;
    requestId: string;
    decisionId: string;
    reaction: LimitReaction;
    envelopeVersion: number;
}
/**
 * F1 — the RUNTIME field set of the SDK-local {@link FsDenyEnvelope} mirror.
 * `satisfies Record<keyof FsDenyEnvelope, true>` makes the compiler reject this
 * if it drifts from the local interface; the drift guard then asserts it
 * deep-equals the canonical contracts `DENY_ENVELOPE_FIELDS` at RUNTIME — so a
 * hand-copy that adds or drops a field fails a test that actually runs.
 * (Contracts-free: a plain local constant, never the published path to
 * contracts.)
 */
export declare const DENY_ENVELOPE_FIELDS: {
    limitClass: true;
    scope: true;
    actorScope: true;
    metric: true;
    reset: true;
    remaining: true;
    used: true;
    limit: true;
    retrySafe: true;
    mustModify: true;
    providerReason: true;
    limitOrigin: true;
    userAction: true;
    devAction: true;
    requestId: true;
    decisionId: true;
    reaction: true;
    envelopeVersion: true;
};
/**
 * C-2 — the canonical core `ErrorCode` VALUES this backend can map a
 * `RuntimeErrorCode` onto (the codomain of {@link RUNTIME_ERROR_CODE_TO_ERROR_CODE}).
 * The full core enum lives in the shared platform contracts; the SDK only needs
 * the subset its bridge produces. Each is a verbatim core `ErrorCode` string —
 * the drift guard asserts membership in the canonical enum.
 */
export type RuntimeMappedErrorCode = "UNAUTHORIZED" | "FORBIDDEN" | "SERVICE_UNAVAILABLE" | "VALIDATION_ERROR" | "INTERNAL_ERROR";
/**
 * C-2 — map every canonical {@link RuntimeErrorCode} (wire snake_case value) to
 * the core `ErrorCode` it belongs to. Total over `RuntimeErrorCode` (the
 * `Record<RuntimeErrorCode, …>` type makes a missing key a compile error). A
 * faithful copy of contracts' `RUNTIME_ERROR_CODE_TO_ERROR_CODE`.
 */
export declare const RUNTIME_ERROR_CODE_TO_ERROR_CODE: Record<RuntimeErrorCode, RuntimeMappedErrorCode>;
/**
 * Maps a gateway runtime error code to the platform's general error category:
 * `UNAUTHORIZED`, `FORBIDDEN`, `SERVICE_UNAVAILABLE`, `VALIDATION_ERROR`, or
 * `INTERNAL_ERROR`. Useful when your API reports errors in those categories.
 *
 * The mapping covers the gateway runtime codes only. Codes the SDK raises on
 * its own, such as `route_unknown`, are not runtime codes and come back as
 * `INTERNAL_ERROR`.
 *
 * @param code A gateway runtime error code, such as `"bad_signature"`.
 * @returns The matching category, or `INTERNAL_ERROR` for any other code.
 *
 * @example
 * ```ts
 * import { ErrorCode, FartherShoreError, runtimeErrorToErrorCode } from "@farthershore/backend";
 *
 * declare const error: FartherShoreError;
 *
 * runtimeErrorToErrorCode(ErrorCode.BAD_SIGNATURE); // "UNAUTHORIZED"
 * runtimeErrorToErrorCode(ErrorCode.SURFACE_NOT_ALLOWED); // "FORBIDDEN"
 * const category = runtimeErrorToErrorCode(error.code);
 * ```
 *
 * @category Errors
 */
export declare function runtimeErrorToErrorCode(code: string): RuntimeMappedErrorCode;
export declare const SECRET_KEY_PREFIXES: {
    readonly live: "fsrt_live_";
    readonly test: "fsrt_test_";
};
export type SecretKeyKind = keyof typeof SECRET_KEY_PREFIXES;
export declare const SECRET_KEY_OPERATIONS: readonly ["gateway_verification", "metering", "health", "tunnel", "drift_report"];
export type SecretKeyOperation = (typeof SECRET_KEY_OPERATIONS)[number];
export declare const RUNTIME_HEADER_NAMES: {
    readonly requestId: "x-fs-request-id";
    readonly timestamp: "x-fs-timestamp";
    readonly businessId: "x-fs-business-id";
    readonly backendId: "x-fs-backend-id";
    readonly environmentId: "x-fs-environment-id";
    readonly routeId: "x-fs-route-id";
    readonly policyVersion: "x-fs-policy-version";
    readonly bodyHash: "x-fs-body-hash";
};
export type RuntimeHeaderName = (typeof RUNTIME_HEADER_NAMES)[keyof typeof RUNTIME_HEADER_NAMES];
/** The prefix of every Farther Shore header on a request or response. */
export declare const FS_HEADER_PREFIX = "x-fs-";
/** The signed caller context (`X-Fs-Context`), bound into the signature. */
export declare const CONTEXT_HEADER = "x-fs-context";
/** Standard Webhooks headers plus our convenience event-type header. */
export declare const WEBHOOK_HEADER_NAMES: {
    readonly id: "x-fs-webhook-id";
    readonly timestamp: "x-fs-webhook-timestamp";
    readonly signature: "x-fs-webhook-signature";
    readonly event: "x-fs-webhook-event";
};
/** Standard HTTP headers the SDK reads or writes. */
export declare const HTTP_HEADER_NAMES: {
    readonly accept: "accept";
    readonly allow: "allow";
    readonly authorization: "authorization";
    readonly contentLength: "content-length";
    readonly contentType: "content-type";
    readonly retryAfter: "retry-after";
    readonly transferEncoding: "transfer-encoding";
};
/** The content type of every JSON body the SDK sends. */
export declare const JSON_CONTENT_TYPE = "application/json";
/** The scheme of the `authorization` header the SDK sends. */
export declare const BEARER_PREFIX = "Bearer ";
/** How fresh the cached verification key set is (see `JwksClient`). */
export declare const JWKS_CACHE_STATES: {
    readonly fresh: "fresh";
    readonly softStale: "soft_stale";
    readonly hardStale: "hard_stale";
    readonly cold: "cold";
};
/** Platform paths, relative to the API URL. */
export declare const RUNTIME_PATHS: {
    readonly bootstrap: "/v1/runtime/bootstrap";
    readonly health: "/v1/runtime/health";
    readonly drift: "/v1/runtime/drift";
    readonly meteringEvents: "/v1/metering/events";
};
/** Mirrors SERVICE_JWT_CLOCK_SKEW_SECONDS — the per-request signer reuses the
 * same Ed25519/JWKS infra so the skew allowance is kept identical. */
export declare const RUNTIME_CLOCK_SKEW_SECONDS = 5;
export declare const RUNTIME_REPLAY_WINDOW_SECONDS = 300;
/** SHA-256 of zero bytes — the canonical empty-body hash. */
export declare const EMPTY_BODY_SHA256 = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
/** Sentinel emitted into the canonical string when a request is body-hash
 * exempt (streaming). Raw-byte hashing is otherwise mandatory. */
export declare const STREAMING_EXEMPT_BODY_HASH = "STREAM";
/** Max raw-body bytes the gateway/SDK will hash before returning 413. */
export declare const MAX_BODY_BYTES: number;
/**
 * The signed claim set. Field VALUES are language-neutral strings/integers;
 * the canonical serialization (in runtime-signing.ts) pins the wire bytes.
 */
export type CanonicalSigningInput = {
    /** HTTP method; canonicalized to upper-case. */
    method: string;
    /** Request path (no host, no query). */
    path: string;
    /** Raw query bytes after the first `?`, verbatim; "" when absent. */
    query: string;
    /** Lowercase-hex SHA-256 of the raw body, EMPTY_BODY_SHA256, or "STREAM". */
    bodyHash: string;
    /** Gateway-minted request id (also the replay nonce). */
    requestId: string;
    /** Unix epoch seconds at signing time. */
    timestamp: number;
    /** Your business id. */
    businessId: string;
    /** The backend the gateway is forwarding to. */
    backendId: string;
    /** The environment id; "" for production. */
    environmentId: string;
    /** The environment version; a recreated environment differs. */
    environmentEpoch: number;
    /** Resolved route id; "" when unresolved. */
    routeId: string;
    /** The version of your business's published configuration that served the request. */
    policyVersion: string;
    /**
     * SHA-256 hex of the presented `X-Fs-Context` header value, or of the EMPTY
     * string when no context is sent. Bound into the signed string so one
     * verification covers both the request and the identity context.
     */
    contextHash: string;
    /** Key ids (SHA-256 of each secret key) allowed to serve this request. */
    keyIds: readonly string[];
    /** Absolute https URL post-stream usage for this request is reported to. */
    reportUrl: string;
    /** Id of the certified gateway key that signed the request. */
    certificateKid: string;
};
/** The signed fields of one v2 webhook delivery. */
export type WebhookSigningInputV2 = {
    webhookId: string;
    /** Unix seconds at signing time. */
    timestamp: number;
    businessId: string;
    environmentId: string;
    eventType: string;
    /** Lowercase-hex SHA-256 of the raw body. */
    bodyHash: string;
    keyIds: readonly string[];
    certificateKid: string;
};
/** A pinned platform root: its id and raw Ed25519 public key (base64url). */
export type PlatformRootKey = {
    kid: string;
    publicKey: string;
};
/** What a platform certificate vouches for. */
export type PlatformCertificateClaims = {
    purpose: "request" | "webhook";
    kid: string;
    /** Raw Ed25519 public key, base64url. */
    publicKey: string;
    notBefore: number;
    notAfter: number;
    rootKid: string;
};
/** Headers the gateway signs each request with (v2, the only signature). */
export declare const REQUEST_SIGNING_HEADER_NAMES: {
    readonly signature: "x-fs-signature-v2";
    readonly certificate: "x-fs-certificate";
    readonly keyIds: "x-fs-key-ids";
    readonly environmentEpoch: "x-fs-environment-epoch";
    readonly reportUrl: "x-fs-report-url";
};
/** Headers each webhook delivery is signed with (v2, the only signature). */
export declare const WEBHOOK_SIGNING_HEADER_NAMES: {
    readonly signature: "x-fs-webhook-signature";
    readonly certificate: "x-fs-certificate";
    readonly webhookId: "x-fs-webhook-id";
    readonly timestamp: "x-fs-webhook-timestamp";
    readonly keyIds: "x-fs-key-ids";
};
/** Seconds a signature stays valid after its timestamp. */
export declare const SIGNATURE_WINDOW_SECONDS = 60;
/** Clock skew allowed in either direction. */
export declare const SIGNATURE_CLOCK_SKEW_SECONDS = 5;
export type RuntimeEnvironmentKind = SecretKeyKind;
export type TransportMode = "direct" | "tunnel";
export type TransportRunner = "embedded" | "sidecar";
export type RuntimeBootstrapRequest = {
    instanceId?: string;
    sdkVersion?: string;
    sdkLanguage?: string;
    target?: {
        backend: string;
        environment: string;
    };
};
export type RuntimeVerificationConfig = {
    required: true;
    jwksUrl: string;
    clockSkewSeconds: number;
    replayWindowSeconds: number;
    headerNames: typeof RUNTIME_HEADER_NAMES;
};
export type RuntimeMeteringConfig = {
    enabled: boolean;
    endpoint: string;
    credential: string;
    allowedMeters: string[];
    allowedRoutes: string[];
    perEventMax: number;
};
export type RuntimeTransportConfig = {
    mode: TransportMode;
    runner: TransportRunner | null;
    originUrl?: string;
    originHostname?: string;
    localTarget?: string;
    cloudflared?: {
        tunnelToken: string;
        version: string;
    };
};
export type RuntimeRouteDescriptor = {
    id: string;
    method: string;
    path: string;
    backendId: string;
    /** Declared-but-not-yet-confirmed-served route. `fs.ready()` confirms the ones
     *  this replica actually serves so core can clear the flag and publish. */
    pending?: boolean;
};
/** The declared route-surface lock the backend reconciles against at startup. */
export type RuntimeLockDescriptor = {
    surfaceHash: string;
    lockVersion: number;
};
/** Which signed request environments a secret key may serve. */
export type RuntimeEnvironmentAccepts = {
    /** Production (a signed `environmentId` of null). */
    production: boolean;
    /** `"all"`: every non-production environment; otherwise exactly these ids. */
    nonProduction: "all" | string[];
};
export type RuntimeEnvironmentLabel = {
    id: string | null;
    slug: string;
    name: string;
    kind: EnvironmentKind;
    branch: string | null;
};
export type RuntimeRequestEnvironment = RuntimeEnvironmentLabel & {
    isProduction: boolean;
};
export type RuntimeBootstrapResponse = {
    environments: RuntimeEnvironmentLabel[];
    business: {
        id: string;
        slug: string;
    };
    backend: {
        id: string;
        slug: string;
        name: string;
    };
    /**
     * Every backend id this token may serve, across ALL of the business's
     * environments — `backend.id` is always a member.
     *
     * One deployment holds exactly one `FS_SECRET_KEY`, so an
     * environment-scoped token forced a SEPARATE deployment per environment:
     * serving a preview env meant repointing (and breaking) production. A
     * business-scoped token serves every environment from one deployment, and the
     * SDK checks the gateway's signed backend id for MEMBERSHIP of this set
     * rather than equality with a single id.
     */
    backendIds: string[];
    environment: {
        id: string | null;
        kind: RuntimeEnvironmentKind;
        /** Environment epoch for exact-target identity pinning. */
        epoch?: number;
        /** The key's scope as text (all | production | non-production |
         *  kind:<kind> | env:<environment>). Optional: older API versions omit it. */
        scope?: string;
        /**
         * Which signed request environments this key may serve. The SDK rejects a
         * request whose gateway-signed environment is outside it
         * (`environment_mismatch`), from this bootstrap alone. Farther Shore always sends
         * it; when it is missing the SDK fails closed: only an explicit `all`
         * scope accepts every environment, any other key accepts none.
         */
        accepts?: RuntimeEnvironmentAccepts;
    };
    operations: SecretKeyOperation[];
    verification: RuntimeVerificationConfig;
    metering: RuntimeMeteringConfig;
    transport: RuntimeTransportConfig;
    routes: RuntimeRouteDescriptor[];
    /** Reflected route-surface lock; `fs.ready()` diffs the served surface against it. */
    lock: RuntimeLockDescriptor;
    policyVersion: string;
    refreshAfterSeconds: number;
};
/** Attested, request-bound billing callback sent after a stream completes. */
export type RuntimePostStreamUsageEvent = {
    requestId: string;
    subscriptionId: string;
    /** The request's customer, route and plan, and when it was reported, for analytics. */
    subscriberId?: string;
    routeId?: string;
    compiledPlanId?: string;
    occurredAt?: string;
    nonce: string;
    meters: Record<string, number>;
    /** What the request consumed of the business usage unit (decimal strings). */
    unitsConsumed?: Record<string, string>;
    measureContext?: Record<string, unknown>;
    /** Schema version of {@link measurements}; currently `1`. */
    measurementsVersion?: number;
    /** Measurement lane — `{ meter, values, dims }` as declared in the release. */
    measurements?: {
        meter: string;
        values: Record<string, number>;
        dims?: Record<string, string>;
        /** Analytics-only text; never rated. */
        properties?: Record<string, string | boolean>;
    }[];
};
export type RuntimeHealthReport = {
    secretKey: boolean;
    bootstrap: boolean;
    tunnel: string | null;
    verification: boolean;
    metering: boolean;
};
