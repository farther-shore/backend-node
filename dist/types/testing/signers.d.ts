import { type CanonicalSigningInput, type PlatformRootKey } from "../runtime-types.js";
import type { FartherShoreSignedContext } from "../core/verifyContext.js";
/** Where a customer's address takes late and background usage reports. */
export declare const USAGE_REPORTS_PATH = "/_fs/usage/reports";
export declare const TEST_KID = "fs-runtime-test-2026";
export declare const TEST_PRIVATE_JWK: JsonWebKey;
export declare const TEST_PUBLIC_JWK: JsonWebKey;
/** A fixed test platform root (NEVER a production root). */
export declare const TEST_ROOT_KID = "fs-root-test-2026";
/** The private half of the test root, for signing test certificates (NEVER a production root). */
export declare const TEST_ROOT_PRIVATE_JWK: JsonWebKey;
/** Trust this in tests: pass it as `roots` to `verifyRequest()`. */
export declare const TEST_ROOTS: readonly PlatformRootKey[];
/**
 * The key id {@link makeSignedRequest} signs for by default. Pass it as
 * `keyId` to `verifyRequest()`; a real backend's is `secretKeyId(FS_SECRET_KEY)`.
 */
export declare const TEST_KEY_ID: string;
/** The request to sign with {@link makeSignedRequest}. Every field is optional. */
export type SignedRequestSpec = {
    environmentId?: string | null;
    /**
     * The HTTP method.
     * @default "POST"
     */
    method?: string;
    /**
     * The request path, without the query.
     * @default "/v1/chat/completions"
     */
    path?: string;
    /** The raw query string, without the leading `?`. Defaults to `""`. */
    query?: string;
    /** The raw request body. Defaults to no body. */
    body?: Uint8Array | null;
    /** Sign the `STREAM` marker instead of a body hash. Defaults to `false`. */
    streamingExempt?: boolean;
    /**
     * The business id to sign.
     * @default "biz_test"
     */
    businessId?: string;
    /**
     * The backend id to sign.
     * @default "be_test"
     */
    backendId?: string;
    /**
     * The route id to sign.
     * @default "route_test"
     */
    routeId?: string;
    /**
     * The configuration version to sign.
     * @default "pv_1"
     */
    policyVersion?: string;
    /** The request id (also used for replay protection). Defaults to a random id. */
    requestId?: string;
    /** Signing time in Unix seconds. Defaults to now. */
    timestamp?: number;
    /**
     * Ed25519 private JWK to sign with. Defaults to {@link TEST_PRIVATE_JWK}. A
     * dev simulator passes its ephemeral signer here.
     */
    privateJwk?: JsonWebKey;
    /** The gateway key's id, certified and signed. Defaults to {@link TEST_KID}. */
    kid?: string;
    /**
     * Sign as a dev simulator with these keys: its signing key, its root, and
     * `keyIds: [secretKeyId(signer.secretKey)]`. Explicit fields still win.
     */
    signer?: DevSignerKeys;
    /** Root private JWK that certifies the key. Defaults to {@link TEST_ROOT_PRIVATE_JWK}. */
    rootPrivateJwk?: JsonWebKey;
    /** The root's id. Defaults to {@link TEST_ROOT_KID}. */
    rootKid?: string;
    /** Key ids the request may be served by. Defaults to `[TEST_KEY_ID]`. */
    keyIds?: readonly string[];
    /** The environment version. Defaults to `1`. */
    environmentEpoch?: number;
    /** Where post-stream usage is reported. Defaults to a test URL. */
    reportUrl?: string;
    /**
     * Consumer-principal wave (D3) — the `X-Fs-Context` value to bind into the
     * request signature (and stamp as the `x-fs-context` header), for example from
     * {@link encodeContextToken}. Its SHA-256 is part of the canonical string,
     * exactly as the gateway signs it. A missing value binds the empty-string hash
     * (identity-less request).
     */
    contextToken?: string;
};
/**
 * Signs a request exactly the way the gateway does (a certificate under a
 * test root, then the v2 signature) and returns the signed `x-fs-*` headers. Use it to test that your backend accepts genuine requests
 * and rejects tampered ones.
 *
 * Signs with a fixed test key by default; pass `privateJwk` and `kid` to sign
 * with your own keys (for example from {@link generateDevSignerKeys}).
 *
 * @param spec The request to sign. Every field has a default.
 * @returns `input` (the matching `verifyRequest()` input, without headers),
 *   `claim` (the signed fields), and `headers` (a mutable record you can
 *   tamper with for negative tests).
 *
 * @example Reject a tampered request
 * ```ts
 * import { FartherShoreError, NonceCache, verifyRequest } from "@farthershore/backend";
 * import { TEST_KEY_ID, TEST_ROOTS, makeSignedRequest } from "@farthershore/backend/testing";
 *
 * const signed = await makeSignedRequest({ method: "GET", path: "/v1/widgets" });
 * signed.headers["x-fs-business-id"] = "biz_other";
 *
 * try {
 *   await verifyRequest(
 *     { ...signed.input, headers: signed.headers },
 *     { keyId: TEST_KEY_ID, roots: TEST_ROOTS, nonceCache: new NonceCache(), environments: [] },
 *   );
 * } catch (error) {
 *   console.log((error as FartherShoreError).code); // "bad_signature"
 * }
 * ```
 *
 * @category Testing
 */
export declare function makeSignedRequest(spec?: SignedRequestSpec): Promise<{
    input: {
        method: string;
        path: string;
        query: string;
        body: Uint8Array | null;
        streamingExempt: boolean;
    };
    claim: CanonicalSigningInput;
    headers: Record<string, string>;
}>;
/**
 * Encodes caller claims as an `x-fs-context` header value, exactly as the
 * gateway sends it: base64url JSON, not a signed token. The gateway's request
 * signature is what makes it trustworthy, so pass the value as `contextToken`
 * to {@link makeSignedRequest} to bind it into a signed test request.
 *
 * @param claim The caller claims.
 * @returns The header value.
 *
 * @example
 * ```ts
 * import { SubjectKind } from "@farthershore/backend";
 * import { encodeContextToken, makeSignedRequest } from "@farthershore/backend/testing";
 *
 * const contextToken = encodeContextToken({
 *   cv: 2,
 *   sub: "mem_123",
 *   subjectKind: SubjectKind.MEMBER,
 *   org: "org_123",
 *   businessId: "biz_test",
 *   compiledPlanId: "plan_pro",
 *   subscriptionId: "sub_123",
 *   subscriberId: "cus_123",
 *   environmentId: null,
 *   subjectKey: "mem_123",
 *   permissions: ["widgets:read"],
 * });
 * const signed = await makeSignedRequest({ method: "GET", path: "/v1/widgets", contextToken });
 * ```
 *
 * @category Testing
 */
export declare function encodeContextToken(claim: FartherShoreSignedContext): string;
export type DevSignerKeys = {
    /** Ed25519 signing keypair as JWKs (request-signature keys). */
    kid: string;
    privateJwk: JsonWebKey;
    publicJwk: JsonWebKey;
    /** A throwaway platform root that certifies the signing key. */
    root: PlatformRootKey;
    rootPrivateJwk: JsonWebKey;
    /** Ephemeral fsrt_test_ secret key (bootstrap bearer + metering HMAC). */
    secretKey: string;
};
/**
 * Generates a fresh set of throwaway dev keys: an Ed25519 request-signing key
 * pair with a key id, a platform root that certifies it, and a `fsrt_test_`
 * secret key. It is synchronous. Never use these keys in
 * production.
 *
 * @returns The generated keys.
 *
 * @example
 * ```ts
 * import { createDevRuntime, generateDevSignerKeys } from "@farthershore/backend/testing";
 *
 * const keys = generateDevSignerKeys();
 * const rt = createDevRuntime({ mode: "simulated", keys });
 * ```
 *
 * @category Testing
 */
export declare function generateDevSignerKeys(): DevSignerKeys;
