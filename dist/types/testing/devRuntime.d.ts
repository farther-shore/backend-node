import { FartherShore } from "../core/runtime.js";
import { createExpressHandler, type ExpressMiddleware, type MiddlewareOptions } from "../adapters/express.js";
import { type PermissionCarrier } from "../core/permissions.js";
import { type DevGateway } from "./devGateway.js";
import { DevUsageSink } from "./usageSink.js";
import { DevTraceSink, type DevMode } from "./traceSink.js";
import { type DevSignerKeys } from "./signers.js";
import { type PersonaDefinition, type PersonaRequest } from "./personas.js";
/** A permission carrier that also knows its request id (for trace keying). */
export type TracedCarrier = PermissionCarrier & {
    requestId?: string;
};
/** The FartherShore instance augmented with a bound Express middleware. */
export type FartherShoreDevInstance = FartherShore & {
    middleware(options?: MiddlewareOptions): ExpressMiddleware;
    /** Strict-context handler wrapper (guaranteed non-optional ctx). */
    handler: typeof createExpressHandler;
    /** Traced authz helpers — the SAME shape as the prod facade's `fs.authz`. */
    authz: {
        hasPermission(ctx: TracedCarrier, key: string): boolean;
        requirePermission(ctx: TracedCarrier, key: string): void;
    };
    /** The dev harness attached to this runtime. */
    dev: DevRuntime;
};
/** Options for {@link createDevRuntime}. */
export type CreateDevRuntimeOptions = {
    environments?: import("../runtime-types.js").RuntimeEnvironmentLabel[];
    /**
     * Limits the runtime to some environments, as the `environments` option of
     * `initFromEnv()` does.
     */
    environmentSelectors?: readonly import("../core/environment-selectors.js").EnvironmentSelector[];
    /**
     * `simulated`, the only mode: every request is verified and must come from
     * a signed persona. There is no unsigned mode.
     */
    mode: DevMode;
    /** Persona overrides merged over the built-in owner/admin/member/anonymous. */
    personas?: Record<string, PersonaDefinition> | PersonaDefinition[];
    /** Route ids to expose in bootstrap (for route-binding tests). */
    routes?: string[];
    /** Meter keys (informational — the dev gateway accepts any meter). */
    meters?: string[];
    /**
     * The business id requests are signed for.
     * @default "biz_dev"
     */
    businessId?: string;
    /**
     * The backend id requests are signed for.
     * @default "be_dev"
     */
    backendId?: string;
    /** Optional app transport for persona `.fetch()`; defaults to global fetch. */
    appFetch?: typeof fetch;
    /** Reuse a fixed key set (cross-process). Defaults to a fresh ephemeral set. */
    keys?: DevSignerKeys;
};
/** The dev harness returned by `createDevRuntime` and attached as `fs.dev`. */
export type DevRuntime = {
    fs: FartherShoreDevInstance;
    asPersona(name: string): PersonaRequest;
    usage: DevUsageSink;
    trace: DevTraceSink;
    gateway: DevGateway;
    keys: DevSignerKeys;
    personas: Map<string, PersonaDefinition>;
    mode: DevMode;
    bootstrap: DevGateway["bootstrap"];
    /** Traced authz helpers — delegate to the REAL permission functions and
     *  record each decision into the trace (keyed by ctx.requestId). */
    authz: {
        hasPermission(ctx: TracedCarrier, key: string): boolean;
        requirePermission(ctx: TracedCarrier, key: string): void;
    };
    /** A trace-aware Express middleware (wraps the real fail-closed middleware). */
    middleware(options?: MiddlewareOptions): ExpressMiddleware;
    /** Clear usage + trace + captured meter events. */
    reset(): void;
};
/**
 * Creates a local dev runtime for tests: a real runtime instance wired to an
 * in-memory fake of the platform, with signed personas and recorders for usage
 * and per-request traces. No network or real credentials are needed.
 *
 * In `simulated` mode every request must be signed, so you can test that a
 * persona without a permission is denied and that usage is reported. Use
 * `rt.fs` exactly like the instance from `initFromEnv()`; its `authz` helpers
 * also record each decision in the trace.
 *
 * @param options The mode, your personas, and optional ids and keys.
 * @returns The dev runtime: `fs`, `asPersona(name)`, `usage`, `trace`,
 *   `authz`, `middleware()`, and `reset()`.
 * @throws {DevModeInProductionError} When `NODE_ENV=production`.
 * @throws {Error} When an untyped caller passes a mode other than `simulated`,
 *   including the retired `passthrough` mode.
 *
 * @example Test a permission gate with supertest-style requests
 * ```ts
 * import express from "express";
 * import { createDevRuntime, definePersona } from "@farthershore/backend/testing";
 *
 * const rt = createDevRuntime({
 *   mode: "simulated",
 *   personas: { creator: definePersona({ name: "creator", permissions: ["widgets:create"] }) },
 * });
 *
 * const app = express();
 * app.use(rt.fs.middleware());
 * app.post(
 *   "/v1/widgets",
 *   rt.fs.handler({ permission: "widgets:create" }, async (ctx, req, res) => {
 *     await ctx.report({ meter: "widgets", values: { created: 1 } });
 *     res.status(201).json({ ok: true });
 *   }),
 * );
 * const server = app.listen(0);
 * const { port } = server.address() as { port: number };
 *
 * const ok = await rt.asPersona("creator").fetch(`http://127.0.0.1:${port}/v1/widgets`, { method: "POST" });
 * const denied = await rt.asPersona("member").fetch(`http://127.0.0.1:${port}/v1/widgets`, { method: "POST" });
 * console.log(ok.status, denied.status, rt.usage.byMeter()); // 201 403 { ... }
 * server.close();
 * ```
 *
 * @category Testing
 */
export declare function createDevRuntime(options: CreateDevRuntimeOptions): DevRuntime;
/**
 * Reads the dev mode from `FS_DEV_MODE`: `simulated` (case-insensitive), or
 * `null` when it is unset or any other value.
 *
 * @param env Environment variables to read.
 * @returns The dev mode, or `null`.
 * @throws {Error} When `FS_DEV_MODE` is `passthrough`, which was removed:
 *   request signing is mandatory, locally too.
 *
 * @example
 * ```ts
 * import { devModeFromEnv } from "@farthershore/backend/testing";
 *
 * devModeFromEnv({ FS_DEV_MODE: "Simulated" }); // "simulated"
 * devModeFromEnv({}); // null
 * ```
 *
 * @category Testing
 */
export declare function devModeFromEnv(env: Record<string, string | undefined>): DevMode | null;
/**
 * Creates the dev runtime from environment variables. `initFromEnv()` calls
 * this for you when `FS_DEV_MODE` is `simulated`.
 *
 * It generates throwaway keys, loads personas from `fs.dev.personas.json` if
 * present, prints a banner, appends usage and traces as JSON lines under
 * `.farthershore/` (the trace path can be set with `FS_DEV_TRACE`), and writes
 * `.farthershore/dev-keys.json` with owner-only permissions so another process
 * can sign requests with `personaClientFromKeysFile()`.
 *
 * @param env Environment variables to read. Defaults to `process.env`.
 * @returns The dev runtime instance, with the harness at `fs.dev`.
 * @throws {Error} When `FS_DEV_MODE` is not `simulated`.
 * @throws {DevModeInProductionError} When `NODE_ENV=production`.
 *
 * @example
 * ```ts
 * import { createDevRuntimeFromEnv } from "@farthershore/backend/testing";
 *
 * const fs = createDevRuntimeFromEnv({ FS_DEV_MODE: "simulated" });
 * const headers = await fs.dev.asPersona("owner").headers({ path: "/v1/widgets" });
 * ```
 *
 * @category Testing
 */
export declare function createDevRuntimeFromEnv(env?: Record<string, string | undefined>, init?: {
    environments?: readonly import("../core/environment-selectors.js").EnvironmentSelector[];
}): FartherShoreDevInstance;
