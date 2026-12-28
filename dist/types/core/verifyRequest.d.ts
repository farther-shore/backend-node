import type { TrackFn } from "../product-events.js";
import { type PlatformRootKey, type RuntimeEnvironmentAccepts, type RuntimeEnvironmentLabel, type RuntimeRequestEnvironment } from "../runtime-types.js";
import { type MeterStreamFn } from "./stream-meter.js";
import { type EnvironmentSelector } from "./environment-selectors.js";
import { type ReportFn } from "./report.js";
import { type ConsumerPrincipal, type FartherShoreSignedContext } from "./verifyContext.js";
import type { NonceStore } from "./nonceCache.js";
/** Per-request input. `headers` keys are matched case-insensitively. */
export type VerifyRequestInput = {
    /** The HTTP method, such as `"POST"`. */
    method: string;
    /** Path only (no host, no query). */
    path: string;
    /**
     * The raw query bytes AFTER the URL's single leading `?` delimiter — exactly
     * what the gateway signed; "" when absent. From a Fetch `Request`, pass
     * `new URL(request.url).search.slice(1)` — NOT `url.search`, whose leading
     * `?` would be signed as query content and fail with `bad_signature`.
     *
     * Deliberately NOT normalized: the value is bound into the signature
     * verbatim (see `canonicalizeQuery`). Stripping a `?` here would make
     * `/x?a` and `/x??a` verify against the same signature.
     */
    query?: string;
    /** The request headers, as a `Headers` object or a plain record. */
    headers: HeadersLike;
    /** Raw request bytes captured pre-parser; null/undefined for empty body. */
    body?: Uint8Array | null;
    /**
     * True when the request is body-hash-exempt (streaming). The signed hash must
     * then be the STREAM sentinel and the body is not hashed (size cap still
     * applies upstream).
     */
    streamingExempt?: boolean;
};
export type HeadersLike = Headers | Record<string, string | string[] | undefined>;
/** The verified request context attached to req.fartherShore. */
export type FartherShoreRequestContext = {
    environment: RuntimeRequestEnvironment;
    requestId: string;
    businessId: string;
    backendId: string;
    routeId: string;
    policyVersion: string;
    timestamp: number;
    bodyHash: string;
    /** The environment version the gateway served this request under. */
    environmentEpoch: number;
    /** Where post-stream usage for this request is reported (signed by the gateway). */
    reportUrl: string;
    /** Filled by the host bootstrap layer (tenant/customer), not by verify. */
    tenantId?: string;
    customerId?: string;
    meters?: string[];
    features?: Record<string, unknown>;
    /**
     * The verified CONSUMER PRINCIPAL behind this request (consumer-principal
     * wave, D3) — derived from the cv=2 `X-Fs-Context` whose bytes are vouched for
     * by the Ed25519 request signature (the token hash is bound into the canonical
     * signing string). OPTIONAL on this raw `fs.middleware()` path: a valid gateway
     * request MAY be identity-less (no `X-Fs-Context` — the gateway signs an
     * empty context hash), in which case there is no principal to resolve. This
     * field is typed honestly here; the `fs.handler()` path (createExpressHandler)
     * is where the GUARANTEED non-optional principal lives — it rejects an
     * identity-less request with `401 principal_required` before the callback runs.
     * Use {@link requireMember} to narrow to the member arm on member-only routes.
     */
    principal?: ConsumerPrincipal;
    /**
     * Managed-RBAC permissions the gateway resolved for the acting subject —
     * sourced ONLY from the VERIFIED signed `X-Fs-Context` claim (the unsigned
     * `x-fs-permissions` fallback is GONE). `undefined` when the claim was absent
     * ⇒ carrier-level DENY; `[]` for an authenticated subject with no
     * grants. Read via {@link hasPermission} / {@link requirePermission}.
     */
    permissions?: string[];
    /** Exact current-G product permissions default-allowed for this request. */
    unassignedProductPermissions?: string[];
    /** The VERIFIED signed cv=2 context payload. Its permissions/roles populated
     *  the fields above; its claims derived {@link principal}. */
    signedContext?: FartherShoreSignedContext;
    /** Managed-RBAC role keys the acting subject holds (display/audit only). */
    roles?: string[];
    /**
     * THE reporting verb. `report({ meter, values, dims? })` reports
     * MEASUREMENTS against the served identity this context already carries —
     * there is no subscription/release argument to forget. The SDK picks the
     * transport (signed in-band headers before the response is sent, the attested
     * post-stream channel after it, or from a background job), so the builder
     * never chooses one.
     *
     * Attached by the runtime facade. A context produced by the BARE
     * `verifyRequest()` primitive has no metering channel, so its `report()`
     * throws an error naming the fix rather than dropping the measurement.
     */
    report: ReportFn;
    /**
     * Record that something happened for this request's customer, for
     * analytics. It is never billed, needs no declaration in your business, and
     * can never fail the request: what cannot be recorded is left out, and a
     * warning in your logs says why.
     *
     * The SDK sends the event to Farther Shore in the background. Your response
     * never waits for it. On a host that freezes your code once it has answered,
     * pass the host's `waitUntil` to the adapter, or `await fs.flush()` in a
     * `finally` before the handler returns. For work no request caused, use
     * `fs.track()`.
     *
     * @example Record an export, and what describes it
     * ```ts
     * import express from "express";
     * import { initFromEnv } from "@farthershore/backend";
     *
     * const app = express();
     * const fs = initFromEnv();
     * app.use(fs.middleware());
     *
     * app.post(
     *   "/v1/reports/export",
     *   fs.handler(async (ctx, req, res) => {
     *     await ctx.track("report.exported", { format: "pdf", pages: 12 });
     *     res.json({ ok: true });
     *   }),
     * );
     * ```
     */
    track: TrackFn;
    /**
     * The meter for a response produced over time: `add()` usage as output is
     * produced, then `end()` (or `abort()` when the stream stops early). It
     * reports once, through `report()`. A request has one meter. The Express
     * adapter ends a meter still open when the response closes.
     */
    meterStream: MeterStreamFn;
};
/**
 * The verified Farther Shore context — the identity + reporting handle a
 * handler (or a background job the handler hands it to) works with. Alias of
 * {@link FartherShoreRequestContext}: a background job is simply given the
 * already-verified context, so there is no second context type to learn.
 */
export type FartherShoreContext = FartherShoreRequestContext;
/** Dependencies for the standalone {@link verifyRequest} function. */
export type VerifyRequestDeps = {
    /** Environment labels from this key's authenticated bootstrap response. */
    environments: readonly RuntimeEnvironmentLabel[];
    /**
     * This process's key id: `secretKeyId(FS_SECRET_KEY)`, the SHA-256 of the
     * secret. A request is accepted only when the gateway signed it for this key.
     */
    keyId: string;
    /**
     * Platform roots to trust. Defaults to the roots pinned in this SDK release.
     * Only test and local-development helpers pass their own.
     */
    roots?: readonly PlatformRootKey[];
    /** Remembers accepted request ids so a replayed request is rejected. */
    nonceCache: NonceStore;
    /** Expected business id (from bootstrap). When set, must match the signed claim. */
    businessId?: string;
    /** Expected singleton backend id (from bootstrap). When set, must match the signed claim exactly. */
    backendId?: string;
    /**
     * Expected exact environment id (`null` for production, or one preview id).
     * When set, the signed environment header must equal it exactly — never
     * widened on refresh.
     */
    expectedEnvironmentId?: string | null;
    /**
     * Expected exact environment epoch. When set, the signed
     * `x-fs-environment-epoch` must equal it — rejecting recreated environments
     * with the same name.
     */
    expectedEnvironmentEpoch?: number;
    /**
     * The signed request environments this key may serve (from bootstrap's
     * `environment.accepts`). When set and narrower than every environment, a
     * request whose signed environment header names an environment outside it is
     * rejected with `environment_mismatch`.
     */
    environmentAccepts?: RuntimeEnvironmentAccepts;
    /**
     * The single environment this runtime was limited to with the `environment`
     * init option. Undefined means no client-side narrowing. It narrows
     * `environmentAccepts`; it never widens it.
     */
    environmentSelector?: EnvironmentSelector;
    /**
     * Whether the platform resolved {@link environmentSelector} to the one
     * environment in {@link environmentAccepts}, so its name is not compared.
     */
    environmentResolved?: boolean;
    /**
     * Set of route ids this backend serves (from bootstrap). When provided AND
     * the signed route-id is non-empty, the signed route must be a member —
     * otherwise `route_unknown` (403), after one forced {@link refreshRouteSet}.
     */
    knownRouteIds?: ReadonlySet<string>;
    /** Injectable clock (seconds since epoch). */
    nowSeconds?: () => number;
    /**
     * The `policyVersion` of the bootstrap that produced {@link knownRouteIds}.
     * When the gateway's SIGNED policy version disagrees with it, this process is
     * demonstrably behind the edge — an exact, cheap refresh trigger that does not
     * wait for a route id to be missed.
     */
    cachedPolicyVersion?: string;
    /**
     * Force ONE bootstrap refresh and return the fresh route set. Called ONLY
     * after the Ed25519 signature has verified, and only through
     * {@link routeRefreshLimiter}. Returning `null` (or throwing) leaves the
     * cached set in force — a refresh failure must never turn a KNOWN route into
     * a rejection. Throwing a {@link FartherShoreError} says there is no cached
     * set to serve from any more, and refuses the request with that error.
     */
    refreshRouteSet?: RouteSetRefresher;
    /**
     * Rate limiter guarding {@link refreshRouteSet}. Omitting it admits every
     * refresh, which is acceptable only in tests — the runtime facade always
     * supplies one so a flood of bogus route ids cannot fan out to core.
     */
    routeRefreshLimiter?: RouteRefreshGate;
    /** Age of the cached bootstrap in seconds (diagnostics only). */
    bootstrapAgeSeconds?: () => number;
    /** WARN sink for route-propagation diagnostics. Defaults to `console.warn`. */
    onWarn?: (message: string) => void;
};
/**
 * Forces one bootstrap refresh and reports the fresh route set + policy version.
 * `null` means "could not refresh" — never "no routes". Refresh may update
 * routes for the pinned instance but never widens its backend identity.
 *
 * `servable` says the request can be served from the cached set, so it should
 * not be held long for a newer one.
 */
export type RouteSetRefresher = (request: {
    servable: boolean;
}) => Promise<{
    environments?: readonly RuntimeEnvironmentLabel[];
    knownRouteIds: ReadonlySet<string>;
    policyVersion?: string;
} | null>;
/** The single method {@link RouteRefreshLimiter} exposes to the verifier. */
export type RouteRefreshGate = {
    tryAcquire(key: string): boolean;
};
/** What the signature check needs from this process. */
type SignatureDeps = Pick<VerifyRequestDeps, "keyId" | "roots" | "nowSeconds" | "businessId">;
/**
 * Prove a request's signature from its headers alone: the certificate, the
 * signature, its age and the key, with no body and no call to the platform.
 * An adapter calls it before reading the body, so a sender without a valid
 * signature cannot make it buffer one. It does not check the body, the route
 * or the environment, and does not consume the request id: `verifyRequest`
 * must still run, with the body.
 *
 * @throws {FartherShoreError} As `verifyRequest` does for a missing,
 *   malformed, expired or wrong signature.
 *
 * @category Auth
 */
export declare function proveSignature(input: Omit<VerifyRequestInput, "body">, deps: SignatureDeps): Promise<void>;
/**
 * Verifies that a request was signed by the gateway and has not been changed
 * or replayed, and returns the verified context. Every failure throws; there
 * is no way for an unverified request to pass.
 *
 * It rebuilds the signed string from the actual method, path, query, and raw
 * body bytes, checks the gateway's Ed25519 signature against its published
 * keys, checks the timestamp window, and rejects a request id it has already
 * seen. Plain `x-fs-*` headers are never trusted on their own.
 *
 * This is the low-level form. Most backends call `fs.verifyRequest(input)` on
 * the instance from `initFromEnv()` (or use `fs.middleware()`), which fills in
 * the dependencies for you and returns a context whose `report()` works. On a
 * context from this standalone function, `report()` throws.
 *
 * @param input The request to verify. Pass the raw body bytes, never a
 *   re-serialized JSON body.
 * @param deps This secret key's id, replay protection, and the ids to bind
 *   the request to.
 * @returns The verified request context, including `principal` and
 *   `permissions` when the request carried a caller.
 * @throws {FartherShoreError} When verification fails. The `code` says why,
 *   for example `missing_signature`, `malformed_signature`, `bad_signature`,
 *   `unknown_key_id`, `expired_signature`,
 *   `body_hash_mismatch`, `replayed_nonce`, `route_mismatch`, `route_unknown`,
 *   `environment_mismatch`, `environment_unknown`,
 *   or `context_unverified` (all `401` except `route_unknown`, which is
 *   `403`), or `body_too_large` (`413`).
 *
 * @example Verify with your own key client
 * ```ts
 * import {
 *   initFromEnv,
 *   NonceCache,
 *   secretKeyId,
 *   verifyRequest,
 * } from "@farthershore/backend";
 *
 * // Reads FS_SECRET_KEY; the key's bootstrap names its restrictions.
 * const fs = initFromEnv();
 * const nonceCache = new NonceCache();
 * const keyId = secretKeyId(process.env.FS_SECRET_KEY ?? "");
 *
 * export async function POST(request: Request): Promise<Response> {
 *   const bootstrap = await fs.ensureBootstrapped();
 *   const url = new URL(request.url);
 *   const ctx = await verifyRequest(
 *     {
 *       method: request.method,
 *       path: url.pathname,
 *       query: url.search.slice(1),
 *       headers: request.headers,
 *       body: new Uint8Array(await request.arrayBuffer()),
 *     },
 *     {
 *       keyId: await keyId,
 *       nonceCache,
 *       // Bind every restriction the key's bootstrap carries, as
 *       // `fs.verifyRequest()` does; an omitted one is not checked.
 *       businessId: bootstrap.business.id,
 *       backendId: bootstrap.backend.id,
 *       knownRouteIds: new Set(bootstrap.routes.map((route) => route.id)),
 *       environmentAccepts: bootstrap.environment.accepts ?? {
 *         production: false,
 *         nonProduction: [],
 *       },
 *       environments: bootstrap.environments,
 *     },
 *   );
 *   return Response.json({ requestId: ctx.requestId });
 * }
 * ```
 *
 * @category Auth
 */
export declare function verifyRequest(input: VerifyRequestInput, deps: VerifyRequestDeps): Promise<FartherShoreRequestContext>;
/**
 * Fail closed on a signed environment outside the key's scope. The signed
 * environment header is gateway-vouched through the Ed25519 canonical string,
 * including requests without a signed consumer context.
 */
export declare function assertEnvironmentAccepted(accepts: RuntimeEnvironmentAccepts | undefined, signedContext: Pick<FartherShoreSignedContext, "environmentId"> | null | undefined): void;
export {};
