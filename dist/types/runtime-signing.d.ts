import type { CanonicalSigningInput, SecretKeyKind } from "./runtime-types.js";
/**
 * Computes the body hash the gateway signs: the lowercase hex SHA-256 of the
 * raw request bytes. Hash the bytes exactly as received, never a
 * re-serialized JSON body.
 *
 * @param body The raw request body.
 * @returns The lowercase hex SHA-256 digest.
 *
 * @example
 * ```ts
 * import { hashBody } from "@farthershore/backend";
 *
 * const digest = await hashBody(new TextEncoder().encode('{"prompt":"hi"}'));
 * ```
 *
 * @category Auth
 */
export declare const hashBody: (body: Uint8Array) => Promise<string>;
/** Internal canonical JSON encoder; never re-export from a package entry. */
export declare const canonicalize: (value: unknown) => string;
/** Internal domain-separated SHA-256 over canonical JSON, encoded as UTF-8. */
export declare function sha256Hex(domain: string, value: unknown): Promise<string>;
/**
 * Returns the query string in the form the gateway signs, which is the raw
 * query exactly as sent: no sorting, filtering, or re-encoding. Pass the query
 * bytes from the wire without the leading `?`; never a re-parsed or
 * re-serialized query, which would fail verification.
 *
 * @param query The raw query string, without the leading `?`.
 * @returns The canonical query string (the input, unchanged).
 *
 * @example
 * ```ts
 * import { canonicalizeQuery } from "@farthershore/backend";
 *
 * declare const request: Request;
 *
 * const query = canonicalizeQuery(new URL(request.url).search.slice(1));
 * ```
 *
 * @category Auth
 */
export declare const canonicalizeQuery: (query: string) => string;
/**
 * Builds the exact string the gateway signs for a request. Every SDK produces
 * identical output for identical inputs, so you can use it to reproduce or
 * debug request signatures from any language.
 *
 * @param input The signed request fields.
 * @returns The canonical signing string.
 *
 * @example
 * ```ts
 * import {
 *   EMPTY_BODY_SHA256,
 *   buildCanonicalSigningString,
 *   verifyCanonicalSignature,
 * } from "@farthershore/backend";
 *
 * declare const signature: string;
 * declare const gatewayPublicJwk: JsonWebKey;
 * declare const contextHash: string;
 *
 * const canonical = buildCanonicalSigningString({
 *   method: "GET",
 *   path: "/v1/widgets",
 *   query: "",
 *   bodyHash: EMPTY_BODY_SHA256,
 *   requestId: "req_123",
 *   timestamp: 1767225600,
 *   businessId: "biz_123",
 *   backendId: "be_123",
 *   routeId: "route_123",
 *   policyVersion: "pv_1",
 *   contextHash,
 *   environmentId: "", // production
 * });
 * const ok = await verifyCanonicalSignature(canonical, signature, gatewayPublicJwk);
 * ```
 *
 * @category Auth
 */
export declare const buildCanonicalSigningString: (input: CanonicalSigningInput) => string;
/**
 * SHA-256 hex of the presented `X-Fs-Context` header value (identity-context
 * binding). A missing/empty context hashes the EMPTY string, so signer and
 * verifier agree byte-for-byte when there is no identity context. The value
 * feeds {@link CanonicalSigningInput.contextHash}.
 */
export declare const hashContextToken: (token: string | null | undefined) => Promise<string>;
/**
 * Signs a canonical signing string with an Ed25519 private key and returns the
 * base64url signature. Useful for building your own test fixtures; the
 * `@farthershore/backend/testing` helpers already do this for you.
 *
 * @param canonical The string from {@link buildCanonicalSigningString}.
 * @param privateJwk An Ed25519 private key as a JWK.
 * @returns The base64url-encoded signature.
 *
 * @example
 * ```ts
 * import { signCanonicalString } from "@farthershore/backend";
 * import { generateDevSignerKeys } from "@farthershore/backend/testing";
 *
 * declare const canonical: string;
 *
 * const keys = generateDevSignerKeys();
 * const signature = await signCanonicalString(canonical, keys.privateJwk);
 * ```
 *
 * @category Auth
 */
export declare const signCanonicalString: (canonical: string, privateJwk: JsonWebKey) => Promise<string>;
/**
 * Checks a base64url Ed25519 signature over a canonical signing string.
 *
 * @param canonical The string from {@link buildCanonicalSigningString}.
 * @param signatureB64Url The signature, base64url-encoded.
 * @param publicJwk The signer's Ed25519 public key as a JWK.
 * @returns `true` when the signature is valid.
 *
 * @example
 * ```ts
 * import { signCanonicalString, verifyCanonicalSignature } from "@farthershore/backend";
 * import { generateDevSignerKeys } from "@farthershore/backend/testing";
 *
 * const keys = generateDevSignerKeys();
 * const signature = await signCanonicalString("example", keys.privateJwk);
 * await verifyCanonicalSignature("example", signature, keys.publicJwk); // true
 * ```
 *
 * @category Auth
 */
export declare const verifyCanonicalSignature: (canonical: string, signatureB64Url: string, publicJwk: JsonWebKey) => Promise<boolean>;
/**
 * Tells whether a secret key is a live or test token from its prefix. It
 * does not validate the rest of the token.
 *
 * @param token A secret key.
 * @returns `"live"` for `fsrt_live_…`, `"test"` for `fsrt_test_…`, or `null`
 *   for anything else.
 *
 * @example
 * ```ts
 * import { secretKeyKind } from "@farthershore/backend";
 *
 * if (secretKeyKind(process.env.FS_SECRET_KEY ?? "") === "live") {
 *   console.log("serving live traffic");
 * }
 * ```
 *
 * @category Auth
 */
export declare const secretKeyKind: (token: string) => SecretKeyKind | null;
