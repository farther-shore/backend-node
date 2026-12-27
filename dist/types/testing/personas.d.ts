import type { DevMode } from "./traceSink.js";
import { type DevSignerKeys } from "./signers.js";
/** A named identity in the platform's test-persona claim vocabulary. */
export type PersonaDefinition = {
    /** The persona's name, used with `asPersona(name)`. */
    name: string;
    /** The caller's organization id. Defaults to `"org_dev"`. */
    orgId?: string;
    /**
     * The acting user. `actor.id` becomes the member id; when it is absent the
     * member id is `user_<name>`.
     */
    actor?: {
        type: string;
        id: string | null;
    };
    /** Not included in the signed request. */
    productId?: string;
    /** The environment id. Defaults to `null` (production). */
    environmentId?: string | null;
    /** The plan version id. Defaults to `"plan_dev"`. */
    compiledPlanId?: string;
    /** The subscription id. Defaults to `"sub_dev"`. */
    subscriptionId?: string;
    /** The subscriber id. Defaults to `"subscriber_dev"`. */
    subscriberId?: string;
    /**
     * The persona's granted permissions. `["*"]` grants everything; `[]` grants
     * nothing. When omitted, the request carries no permission set, so every
     * permission check denies.
     */
    permissions?: string[];
    /** Role keys the persona holds (for display and audit). */
    roles?: string[];
    /** A stable key for the caller. Defaults to the persona name. */
    subjectKey?: string;
    /**
     * When true, `asPersona` emits NO `X-Fs-Context` — an unidentified caller.
     * Under `simulated` mode the request still verifies (valid signature) but
     * carrier-level permission checks fail closed. Used by the `anonymous` default.
     */
    anonymous?: boolean;
};
/**
 * Declares a test persona: a named, signed identity your tests can send
 * requests as. It returns the definition unchanged and exists for readability
 * and type checking.
 *
 * Personas sign in as a member of an organization. Pass your personas to
 * `createDevRuntime({ personas })`; they are merged over the built-in `owner`,
 * `admin`, `member`, and `anonymous`.
 *
 * @param def The persona's name, permissions, and optional ids.
 * @returns The same definition.
 *
 * @example
 * ```ts
 * import { createDevRuntime, definePersona } from "@farthershore/backend/testing";
 *
 * const rt = createDevRuntime({
 *   mode: "simulated",
 *   personas: {
 *     editor: definePersona({ name: "editor", permissions: ["widgets:*"] }),
 *     viewer: definePersona({ name: "viewer", permissions: ["widgets:read"] }),
 *   },
 * });
 *
 * const headers = await rt.asPersona("editor").headers({
 *   method: "POST",
 *   path: "/v1/widgets",
 * });
 * ```
 *
 * @category Testing
 */
export declare function definePersona(def: PersonaDefinition): PersonaDefinition;
/** The four built-in personas: owner / admin / member / anonymous. */
export declare const DEFAULT_PERSONAS: Record<string, PersonaDefinition>;
/** A minimal `.set(name, value)`-carrying request (supertest `Test`, etc.). */
export type SettableRequest = {
    method?: string;
    url?: string;
    path?: string;
    set(field: string, value: string): unknown;
};
/** A single request spec for `.headers()`. */
export type PersonaRequestSpec = {
    method?: string;
    path?: string;
    query?: string;
    body?: Uint8Array | null;
    streamingExempt?: boolean;
    routeId?: string;
    requestId?: string;
    timestamp?: number;
};
/** The context a persona client signs against (bootstrap ids + dev keys). */
export type PersonaClientContext = {
    /** The signing keys the service under test trusts. */
    keys: DevSignerKeys;
    /** The business id the service expects in signed requests. */
    businessId: string;
    /** The backend id the service expects in signed requests. */
    backendId: string;
    /** The personas available to `asPersona(name)`. */
    personas: Map<string, PersonaDefinition>;
    /** The dev mode the service runs in (always `simulated`). */
    mode: DevMode;
    /** The service's `basePath`; it is removed from a path before signing it. */
    basePath?: string;
    /** fetch used by `.fetch()`; defaults to global fetch for real app listeners. */
    fetchImpl?: typeof fetch;
};
/** The request-builder returned by `asPersona(name)`. */
export type PersonaRequest = {
    /** The persona name. */
    readonly persona: string;
    /**
     * The 9 signed `x-fs-*` headers + `X-Fs-Context` (unless anonymous).
     * Defaults to GET; pass `method` for non-GET requests so the signature
     * matches the request the caller sends.
     */
    headers(spec?: PersonaRequestSpec): Promise<Record<string, string>>;
    /** Real HTTP with signed headers (uses the wired fetch). */
    fetch(url: string, init?: RequestInit): Promise<Response>;
    /** Set the signed headers on any `.set()`-carrying request (supertest, etc.). */
    inject(req: SettableRequest, spec?: PersonaRequestSpec): Promise<SettableRequest>;
};
/**
 * Creates a client that signs requests as named personas, using a given set of
 * dev keys and ids. `createDevRuntime()` and `personaClientFromKeysFile()`
 * build one for you; call this directly when you manage the keys yourself.
 *
 * `asPersona(name)` returns a request builder with `headers()`, `fetch()`, and
 * `inject()` (for supertest-style requests). Signed headers default to `GET`;
 * pass the real method so the signature matches the request you send.
 *
 * @param ctx The keys, ids, and personas to sign with.
 * @returns `asPersona(name)` and the persona map. `asPersona` throws an
 *   `Error` for an unknown persona name.
 *
 * @example
 * ```ts
 * import {
 *   buildPersonaMap,
 *   createPersonaClient,
 *   generateDevSignerKeys,
 * } from "@farthershore/backend/testing";
 *
 * const keys = generateDevSignerKeys();
 * const client = createPersonaClient({
 *   keys,
 *   businessId: "biz_dev",
 *   backendId: "be_dev",
 *   personas: buildPersonaMap(),
 *   mode: "simulated",
 * });
 *
 * const res = await client.asPersona("admin").fetch("http://localhost:3000/v1/widgets");
 * ```
 *
 * @category Testing
 */
export declare function createPersonaClient(ctx: PersonaClientContext): {
    asPersona(name: string): PersonaRequest;
    personas: Map<string, PersonaDefinition>;
};
/**
 * Builds the persona map: the built-in `owner`, `admin`, `member`, and
 * `anonymous` personas, with yours merged over them. A persona with the same
 * name as a built-in replaces it.
 *
 * Built-ins: `owner` and `admin` hold `["*"]`, `member` holds `[]`, and
 * `anonymous` sends no caller identity.
 *
 * @param overrides Your personas, as a name-keyed record (the key becomes the
 *   persona's name) or an array.
 * @returns A map from persona name to definition.
 *
 * @example
 * ```ts
 * import { buildPersonaMap, definePersona } from "@farthershore/backend/testing";
 *
 * const personas = buildPersonaMap([
 *   definePersona({ name: "auditor", permissions: ["reports:read"] }),
 * ]);
 * personas.has("owner"); // true
 * personas.has("auditor"); // true
 * ```
 *
 * @category Testing
 */
export declare function buildPersonaMap(overrides?: Record<string, PersonaDefinition> | PersonaDefinition[]): Map<string, PersonaDefinition>;
/** The header name for the signed context (exported for assertions). */
export declare const CONTEXT_HEADER_NAME = "x-fs-context";
/** The signed request header names (exported for assertions). */
export declare const SIGNED_HEADER_NAMES: {
    readonly requestId: "x-fs-request-id";
    readonly timestamp: "x-fs-timestamp";
    readonly businessId: "x-fs-business-id";
    readonly backendId: "x-fs-backend-id";
    readonly environmentId: "x-fs-environment-id";
    readonly routeId: "x-fs-route-id";
    readonly policyVersion: "x-fs-policy-version";
    readonly bodyHash: "x-fs-body-hash";
};
