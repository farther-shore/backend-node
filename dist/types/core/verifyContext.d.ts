import { FartherShoreError } from "./errors.js";
import { MemberVia, SubjectKind } from "./vocabulary.js";
/** The verified caller's organization and subject. Use `subject.kind` to
 * distinguish an organization member from a service account. */
export type ConsumerPrincipal = {
    org: {
        id: string;
    };
    subject: {
        kind: typeof SubjectKind.MEMBER;
        /** The member's stable internal id (never an IdP subject/email). */
        memberId: string;
        /** How this request's identity was proven. */
        via: MemberVia;
        /** The personal `fsk_` key id when `via === "api_key"` (audit). */
        keyId?: string;
    } | {
        kind: typeof SubjectKind.SERVICE;
        /** The org-owned service account id — the stable service identity. */
        serviceAccountId: string;
        /** The specific service `fsk_` key id (rotates; audit). */
        keyId: string;
    };
};
/**
 * The cv=2 signed-context payload the gateway stamps into `X-Fs-Context`. Local
 * copy of the contracts `ConsumerContextClaims`. Identity rides the RFC 9068 /
 * RFC 8693 claims (`sub`, `client_id`, `act`, `subjectKind`).
 */
export type FartherShoreSignedContext = {
    /** Claim-format version. This SDK understands ONLY cv=2 (consumer principal). */
    cv: 2;
    /** Resource owner: member id (member) or service account id (service). */
    sub: string;
    /** API key / service credential id, when the call is key-borne. */
    client_id?: string;
    /** Nested actor (on-behalf-of): personal-key traffic sets `{ sub: keyId }`. */
    act?: {
        sub: string;
    };
    /** The org (tenant) id. */
    org: string;
    /** Your business id. */
    businessId: string;
    /** The id of the plan version the subscription is on. */
    compiledPlanId: string;
    /** The subscription the request is served under. */
    subscriptionId: string;
    /** The subscriber (customer) id. */
    subscriberId: string;
    /** The environment id, or `null` for production. */
    environmentId: string | null;
    /** A stable key identifying the caller within the subscription. */
    subjectKey: string;
    /** Which subject arm this context resolves to. */
    subjectKind: SubjectKind;
    /** The org-owned service account id, for service subjects (mirror of `sub`). */
    serviceAccountId?: string;
    /** The bound role keys (absent when unminted). */
    roles?: string[];
    /** The unified-authz permission claim (absent when unminted). */
    permissions?: string[];
    /** Exact current-G product permissions default-allowed for this request. */
    unassignedProductPermissions?: string[];
};
/**
 * Builds the caller identity ({@link ConsumerPrincipal}) from verified context
 * claims. Returns `null` instead of a partial identity when any field is
 * invalid or contradictory.
 *
 * You rarely call this yourself: verified requests already carry the result as
 * `ctx.principal`.
 *
 * Returns `null` — never a partially-populated principal — when any identity /
 * authz field is invalid: an empty/whitespace `sub`/`org`/`businessId`, a
 * missing/unknown `subjectKind`, a `service` subject with no `serviceAccountId`
 * or `keyId`, a delegated `member` with an empty `act.sub`, a `permissions` /
 * `roles` claim that is not an array of non-empty strings, or CONTRADICTORY
 * identity evidence (a `serviceAccountId` that disagrees with `sub`, or a
 * `client_id` that disagrees with `act.sub`). Request verification treats
 * `null` as tampering and rejects the request with `context_unverified`.
 *
 *  - service: `serviceAccountId = serviceAccountId ?? sub` (the two must agree),
 *    `keyId = client_id ?? act.sub ?? sub`.
 *  - member:  `memberId = sub`; `via = "api_key"` with `keyId = act.sub` when
 *    the delegation claim is present, else `via = "session"`.
 *
 * Every derived id is trimmed.
 *
 * @param claims Context claims from a verified request, for example from
 *   {@link decodeContextClaims}.
 * @returns The caller identity, or `null` when the claims are invalid.
 *
 * @example
 * ```ts
 * import {
 *   SubjectKind,
 *   decodeContextClaims,
 *   principalFromContextClaims,
 * } from "@farthershore/backend";
 *
 * // The x-fs-context header of a request that passed verifyRequest().
 * declare const verifiedHeader: string;
 *
 * const claims = decodeContextClaims(verifiedHeader);
 * if (claims !== null) {
 *   const principal = principalFromContextClaims(claims);
 *   if (principal?.subject.kind === SubjectKind.MEMBER) {
 *     console.log(principal.subject.memberId);
 *   }
 * }
 * ```
 *
 * @category Auth
 */
export declare function principalFromContextClaims(claims: FartherShoreSignedContext): ConsumerPrincipal | null;
/**
 * Decodes the caller claims carried by an `x-fs-context` header value. The
 * header is base64url-encoded JSON, not a signed token: it is authentic only
 * because the gateway binds its hash into the request signature. Only trust
 * the result for a request that passed `verifyRequest()` (or the middleware),
 * which is how `ctx.principal` is produced.
 *
 * Accepts the plain form and the `fsctx.<claims>.v1` envelope the gateway
 * sends; any other value, including a JWT, is refused.
 *
 * @param token The `x-fs-context` header value.
 * @returns The decoded claims, or `null` when the value is malformed or uses a
 *   claim format other than version 2.
 *
 * @example
 * ```ts
 * import { decodeContextClaims } from "@farthershore/backend";
 *
 * declare const verifiedHeader: string;
 *
 * const claims = decodeContextClaims(verifiedHeader);
 * console.log(claims?.org, claims?.subjectKind);
 * ```
 *
 * @category Auth
 */
export declare function decodeContextClaims(token: string): FartherShoreSignedContext | null;
/** Thrown by verifyRequest when the presented context is unusable. */
export declare function contextRequiredError(reason: string): FartherShoreError;
