import type { PlatformRootKey, SecretKeyKind } from "./runtime-types.js";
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
 * SHA-256 hex of the presented `X-Fs-Context` header value (identity-context
 * binding). A missing/empty context hashes the EMPTY string, so signer and
 * verifier agree byte-for-byte when there is no identity context. The value
 * feeds {@link CanonicalSigningInput.contextHash}.
 */
export declare const hashContextToken: (token: string | null | undefined) => Promise<string>;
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
/**
 * The platform roots this SDK release trusts: the public halves pinned for
 * every Farther Shore environment, including each environment's next root
 * once it is published. A certificate must chain to one of them.
 */
export declare const PINNED_PLATFORM_ROOTS: readonly PlatformRootKey[];
/** The key id of a secret key: lowercase-hex SHA-256 of the secret. */
export declare const secretKeyId: (secret: string) => Promise<string>;
export declare const deriveUsageSigningKey: (secret: string) => Promise<{
    usageSigningSeed: Uint8Array;
    usageSigningPublicKey: string;
    keyId: string;
}>;
export declare const signWithUsageSeed: (canonical: string, seed: Uint8Array) => Promise<string>;
