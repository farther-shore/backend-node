import type { ReflectedRoute } from "./route-canon.js";
/** The result of {@link reflectRoutesDetailed}. */
export interface ReflectResult {
    /** The routes your app serves, deduplicated, with canonical paths. */
    routes: ReflectedRoute[];
    /**
     * Count of routes that couldn't be reflected: those on a mounted router whose
     * path Express hides, one for each mounted app (its routes are out of reach),
     * and those whose path is a pattern or a list instead of a string.
     */
    unreflectable: number;
}
/** Options for {@link reflectRoutes}. */
export interface ReflectOptions {
    /** The framework your app uses. Only `"express"` is supported. */
    framework?: "express";
}
/**
 * Lists the routes an Express app serves, plus a count of routes that could
 * not be listed. Use {@link reflectRoutes} when you only need the list.
 *
 * In Express 5, routes on a router mounted under a sub-path cannot be listed
 * with a correct path. They are skipped and counted in `unreflectable` rather
 * than reported with a wrong path. The same goes for an app mounted on another
 * app and for a path that is a pattern or a list. Other top-level routes, and
 * Express 4 sub-routers, are listed fully.
 *
 * @param app Your Express app (Express 4 or 5). Anything else yields no routes.
 * @param _opts Reserved; currently ignored.
 * @returns The routes and the number of routes that could not be listed.
 *
 * @example Warn about routes that could not be listed
 * ```ts
 * import express from "express";
 * import { reflectRoutesDetailed } from "@farthershore/backend/reflect";
 *
 * const app = express();
 * app.get("/v1/widgets", (req, res) => res.json([]));
 *
 * const { routes, unreflectable } = reflectRoutesDetailed(app);
 * if (unreflectable > 0) console.warn(`${unreflectable} routes not listed`);
 * console.log(routes);
 * ```
 *
 * @category Server
 */
export declare function reflectRoutesDetailed(app: unknown, _opts?: ReflectOptions): ReflectResult;
/**
 * Lists the routes an Express app serves as `{ method, path }` pairs. Routes
 * are deduplicated, `HEAD` is omitted when `GET` is present, and path
 * parameters are written in canonical form (`:id` becomes `{id}`).
 *
 * `fs.ready(app)` uses this to compare the routes you serve with the routes in
 * your business definition. It makes no network calls.
 *
 * @param app Your Express app (Express 4 or 5). Anything else yields `[]`.
 * @param opts Reserved for other frameworks; currently ignored.
 * @returns The routes your app serves.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { reflectRoutes } from "@farthershore/backend/reflect";
 *
 * const app = express();
 * app.get("/v1/widgets/:id", (req, res) => res.json({ id: req.params.id }));
 * app.post("/v1/widgets", (req, res) => res.status(201).json({}));
 *
 * console.log(reflectRoutes(app));
 * // [{ method: "GET", path: "/v1/widgets/{id}" }, { method: "POST", path: "/v1/widgets" }]
 * ```
 *
 * @category Server
 */
export declare function reflectRoutes(app: unknown, opts?: ReflectOptions): ReflectedRoute[];
