import { type CanonicalSigningInput } from "../runtime-types.js";
import { JwksClient } from "../core/jwks.js";
import type { FartherShoreSignedContext } from "../core/verifyContext.js";
export declare const TEST_KID = "fs-runtime-test-2026";
export declare const TEST_PRIVATE_JWK: JsonWebKey;
export declare const TEST_PUBLIC_JWK: JsonWebKey;
export type SignedHeaderOverrides = Partial<{
    signature: string;
    kid: string;
    requestId: string;
    timestamp: number;
    businessId: string;
    backendId: string;
    routeId: string;
    policyVersion: string;
    bodyHash: string;
}>;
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
    /** Key id stamped into `x-fs-key-id`. Defaults to {@link TEST_KID}. */
    kid?: string;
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
 * Signs a request exactly the way the gateway does and returns the signed
 * `x-fs-*` headers. Use it to test that your backend accepts genuine requests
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
 * import { makeSignedRequest, memoryJwks } from "@farthershore/backend/testing";
 *
 * const signed = await makeSignedRequest({ method: "GET", path: "/v1/widgets" });
 * signed.headers["x-fs-business-id"] = "biz_other";
 *
 * try {
 *   await verifyRequest(
 *     { ...signed.input, headers: signed.headers },
 *     { jwks: memoryJwks(), nonceCache: new NonceCache() },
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
 * Creates a key client that serves public keys from memory, with no network
 * calls. Pass it as `jwks` to `verifyRequest()` in tests.
 *
 * @param keys The public keys to serve, each with a `kid`. Defaults to the
 *   fixed test key that {@link makeSignedRequest} signs with.
 * @returns A key client.
 *
 * @example
 * ```ts
 * import { NonceCache, verifyRequest } from "@farthershore/backend";
 * import {
 *   generateDevSignerKeys,
 *   makeSignedRequest,
 *   memoryJwks,
 * } from "@farthershore/backend/testing";
 *
 * const keys = generateDevSignerKeys();
 * const signed = await makeSignedRequest({ privateJwk: keys.privateJwk, kid: keys.kid });
 * const ctx = await verifyRequest(
 *   { ...signed.input, headers: signed.headers },
 *   { jwks: memoryJwks([{ ...keys.publicJwk, kid: keys.kid }]), nonceCache: new NonceCache() },
 * );
 * ```
 *
 * @category Testing
 */
export declare function memoryJwks(keys?: Array<JsonWebKey & {
    kid?: string;
}>): JwksClient;
/**
 * Creates a key client whose key fetch always fails. Use it to test that your
 * backend rejects requests when the gateway's keys cannot be loaded.
 *
 * @returns A key client that can never load keys.
 *
 * @example
 * ```ts
 * import { FartherShoreError, NonceCache, verifyRequest } from "@farthershore/backend";
 * import { makeSignedRequest, unreachableJwks } from "@farthershore/backend/testing";
 *
 * const signed = await makeSignedRequest();
 * await verifyRequest(
 *   { ...signed.input, headers: signed.headers },
 *   { jwks: unreachableJwks(), nonceCache: new NonceCache() },
 * ).catch((error: FartherShoreError) => console.log(error.code)); // "jwks_unavailable"
 * ```
 *
 * @category Testing
 */
export declare function unreachableJwks(): JwksClient;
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
    /** Ephemeral fsrt_test_ secret key (bootstrap bearer + metering HMAC). */
    secretKey: string;
};
/**
 * Generates a fresh set of throwaway dev keys: an Ed25519 request-signing key
 * pair with a key id and a `fsrt_test_` secret key. It is synchronous. Never use these keys in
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
