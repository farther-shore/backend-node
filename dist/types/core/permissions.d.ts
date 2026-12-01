import type { FartherShoreSignedContext } from "./verifyContext.js";
/**
 * Thrown by {@link requirePermission} when the caller lacks a permission. Its
 * `code` is `permission_denied`, its `status` is `403`, and
 * `requiredPermission` names the missing key.
 *
 * `fs.handler()` turns it into `403 { error: "permission_denied" }` for you.
 *
 * @example
 * ```ts
 * import {
 *   FartherShorePermissionError,
 *   requirePermission,
 *   type FartherShoreContext,
 * } from "@farthershore/backend";
 *
 * declare const ctx: FartherShoreContext;
 *
 * try {
 *   requirePermission(ctx, "billing:write");
 * } catch (error) {
 *   if (error instanceof FartherShorePermissionError) {
 *     console.warn(`missing ${error.requiredPermission}`);
 *   }
 * }
 * ```
 *
 * @category Errors
 */
export declare class FartherShorePermissionError extends Error {
    readonly code = "permission_denied";
    readonly status = 403;
    /** The permission key that was required but not held. */
    readonly requiredPermission: string;
    constructor(requiredPermission: string, message?: string);
}
/** HTTP verbs that require the route's `:read` permission. Other verbs
 * and the wildcard `*` require its `:write` permission. */
export declare const READ_METHODS: ReadonlySet<string>;
/**
 * Returns the permission key a caller needs for a route: `<subject>:read` for
 * `GET`, `HEAD`, and `OPTIONS`, and `<subject>:write` for every other method.
 * It uses the same rule the platform uses for route permissions, so you never
 * spell the suffix by hand.
 *
 * @param subject The permission subject, used as-is (for example `"widgets"`).
 * @param method The HTTP method, case-insensitive. `*` counts as a write.
 * @returns The permission key, such as `"widgets:read"`.
 *
 * @example
 * ```ts
 * import { requirePermission, routePermission, type FartherShoreContext } from "@farthershore/backend";
 *
 * declare const ctx: FartherShoreContext;
 * declare const method: string;
 *
 * routePermission("widgets", "get"); // "widgets:read"
 * routePermission("widgets", "DELETE"); // "widgets:write"
 *
 * requirePermission(ctx, routePermission("widgets", method));
 * ```
 *
 * @category Auth
 */
export declare function routePermission(subject: string, method: string): string;
/**
 * Checks whether a list of granted permissions satisfies a required key. A
 * grant matches when it is `"*"`, `"<subject>:*"`, or exactly the required key.
 *
 * This is the low-level matching rule. It returns `true` when `granted` is
 * `undefined`, so for request checks use {@link hasPermission} instead, which
 * denies a caller with no permission set.
 *
 * A required key of the form `<subject>:*` is satisfied by any grant on that
 * subject.
 *
 * @param required The permission key to check, such as `"widgets:write"`.
 * @param granted The caller's granted permissions.
 * @returns `true` when the grants satisfy `required`.
 *
 * @example
 * ```ts
 * import { permissionSatisfies } from "@farthershore/backend";
 *
 * permissionSatisfies("widgets:write", ["widgets:*"]); // true
 * permissionSatisfies("widgets:write", ["widgets:read"]); // false
 * permissionSatisfies("widgets:write", ["*"]); // true
 * ```
 *
 * @category Auth
 */
export declare function permissionSatisfies(required: string, granted: readonly string[] | undefined): boolean;
/** The part of a verified request context the permission helpers read. */
export interface PermissionCarrier {
    /**
     * The caller's granted permissions. `undefined` means no permission set and
     * always denies; `[]` means signed in with no grants.
     */
    permissions?: readonly string[];
    /** Exact permissions your business allows by default for this request. */
    unassignedProductPermissions?: readonly string[];
    /**
     * The verified caller context, when the request carried one. Not consulted
     * for permission decisions.
     */
    signedContext?: FartherShoreSignedContext;
}
/**
 * Returns whether the caller of a verified request holds a permission. Use it
 * for finer checks inside a handler, such as gating a field or a record; the
 * gateway already enforces each route's declared permission.
 *
 * A caller with no permission set is always denied. Otherwise a grant of
 * `"*"`, `"<subject>:*"`, or the exact key matches, so `["*"]` allows
 * everything and `[]` allows nothing. Exact permissions your business allows by
 * default (`ctx.unassignedProductPermissions`) also match.
 *
 * @param ctx The verified request context (for example `req.fartherShore` or
 *   the `ctx` from `fs.handler()`).
 * @param key The permission key to check, such as `"widgets:publish"`.
 * @returns `true` when the caller holds `key`.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { fartherShore, hasPermission } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.get(
 *   "/v1/widgets/featured",
 *   fs.handler((ctx, req, res) => {
 *     const canSeeCost = hasPermission(ctx, "widgets:cost");
 *     res.json({ id: "w_1", ...(canSeeCost ? { cost: 42 } : {}) });
 *   }),
 * );
 * ```
 *
 * @category Auth
 */
export declare function hasPermission(ctx: PermissionCarrier, key: string): boolean;
/**
 * Asserts that the caller of a verified request holds a permission, and throws
 * otherwise. Uses the same rules as {@link hasPermission}.
 *
 * Inside `fs.handler()`, the thrown error becomes
 * `403 { error: "permission_denied" }` automatically.
 *
 * @param ctx The verified request context.
 * @param key The permission key the caller must hold.
 * @throws {FartherShorePermissionError} When the caller does not hold `key`.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { fartherShore, requirePermission } from "@farthershore/backend";
 *
 * const app = express();
 * const fs = fartherShore.initFromEnv();
 * app.use(fs.middleware());
 *
 * app.delete(
 *   "/v1/widgets/:id",
 *   fs.handler((ctx, req, res) => {
 *     requirePermission(ctx, "widgets:delete");
 *     res.json({ deleted: true });
 *   }),
 * );
 * ```
 *
 * @category Auth
 */
export declare function requirePermission(ctx: PermissionCarrier, key: string): void;
