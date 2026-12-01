import type { ConsumerPrincipal } from "./verifyContext.js";
/** The member arm of {@link ConsumerPrincipal}'s subject. */
export type MemberSubject = Extract<ConsumerPrincipal["subject"], {
    kind: "member";
}>;
/** The service arm of {@link ConsumerPrincipal}'s subject. */
export type ServiceSubject = Extract<ConsumerPrincipal["subject"], {
    kind: "service";
}>;
/** Anything carrying a verified {@link ConsumerPrincipal} (the request context). */
export type PrincipalCarrier = {
    /** The verified caller, or `undefined` when the request carried no identity. */
    principal?: ConsumerPrincipal;
};
/**
 * Asserts that the caller is a member (a person signed in or using a personal
 * API key) and returns the member subject. Use it to read `memberId` without
 * checking `subject.kind` yourself.
 *
 * On a route that requires a member, the gateway has already rejected other
 * callers, so this never throws there.
 *
 * @param ctx The verified request context.
 * @returns The member subject, with `memberId`, `via`, and an optional `keyId`.
 * @throws {FartherShoreError} `member_subject_required` (403) when the caller is
 *   a service account or the request has no caller.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { fartherShore, requireMember } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.get(
 *   "/v1/me/notes",
 *   fs.handler((ctx, req, res) => {
 *     const { memberId } = requireMember(ctx);
 *     res.json({ owner: memberId, notes: [] });
 *   }),
 * );
 * ```
 *
 * @category Auth
 */
export declare function requireMember(ctx: PrincipalCarrier): MemberSubject;
/**
 * Asserts that the caller is a service account (an organization-owned API key)
 * and returns the service subject.
 *
 * @param ctx The verified request context.
 * @returns The service subject, with `serviceAccountId` and `keyId`.
 * @throws {FartherShoreError} `service_subject_required` (403) when the caller
 *   is a member or the request has no caller.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { fartherShore, requireService } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.post(
 *   "/v1/sync",
 *   fs.handler((ctx, req, res) => {
 *     const { serviceAccountId } = requireService(ctx);
 *     res.json({ syncedBy: serviceAccountId });
 *   }),
 * );
 * ```
 *
 * @category Auth
 */
export declare function requireService(ctx: PrincipalCarrier): ServiceSubject;
/**
 * Returns how the caller of a verified request authenticated:
 * `"portal_session"` for a member signed in to your portal, or `"api_key"` for
 * a member's personal key or any service account key.
 *
 * It returns `undefined` when the request carried no caller, so you can tell
 * "not a portal session" apart from "unknown".
 *
 * @param ctx The verified request context.
 * @returns `"portal_session"`, `"api_key"`, or `undefined`.
 *
 * @example
 * ```ts
 * import { credentialKind, type FartherShoreContext } from "@farthershore/backend";
 *
 * declare const ctx: FartherShoreContext;
 *
 * if (credentialKind(ctx) === "api_key") {
 *   console.log("called with an API key");
 * }
 * ```
 *
 * @category Auth
 */
export declare function credentialKind(ctx: PrincipalCarrier): "portal_session" | "api_key" | undefined;
/**
 * Returns whether a verified request came from a member signed in to your
 * portal. Use it to shape a response differently for portal and API callers;
 * the gateway already enforces which credentials a route accepts.
 *
 * @param ctx The verified request context.
 * @returns `true` for a portal session, `false` for an API key, or `undefined`
 *   when the request carried no caller.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { fartherShore, isPortalSession } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.get(
 *   "/v1/projects",
 *   fs.handler((ctx, req, res) => {
 *     const projects = [{ id: "p1", name: "Demo" }];
 *     res.json(isPortalSession(ctx) ? { projects, showTour: true } : { projects });
 *   }),
 * );
 * ```
 *
 * @category Auth
 */
export declare function isPortalSession(ctx: PrincipalCarrier): boolean | undefined;
