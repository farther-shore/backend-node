import { FartherShore } from "../core/runtime.js";
import { createExpressHandler, type ExpressMiddleware, type MiddlewareOptions } from "../adapters/express.js";
import { type PermissionCarrier } from "../core/permissions.js";
import { type Logger } from "../core/logger.js";
import { type DevGateway, type DevGatewayOptions } from "./devGateway.js";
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
     * Limits the runtime to one exact environment, as the `environment` option of
     * `initFromEnv()` does.
     */
    environmentSelector?: import("../core/environment-selectors.js").EnvironmentSelector;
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
    /**
     * The path your app is served under, as the `basePath` option of
     * `initFromEnv()`. Personas then sign the path without it, as the gateway
     * does, for the prefixed URL you send the request to.
     */
    basePath?: string;
    /** Where the runtime writes its warnings. Defaults to `console.warn`. */
    logger?: Logger;
    /**
     * What each background usage report is answered, such as a stop.
     * @default `{ stop: false }` for every report
     */
    backgroundUsageReply?: DevGatewayOptions["backgroundUsageReply"];
};
/** The dev harness returned by `createDevRuntime` and attached as `fs.dev`. */
export type DevRuntime = {
    fs: FartherShoreDevInstance;
    asPersona(name: string): PersonaRequest;
    usage: DevUsageSink;
    /**
     * The analytics events your code sent with `ctx.track()` and `fs.track()`,
     * as they arrived, each with its customer. An event is sent in the
     * background, so `await rt.fs.flush()` before you read the list:
     * `expect(rt.tracked).toMatchObject([{ name: "report.exported",
     * properties: { format: "pdf" } }])`.
     */
    tracked: readonly TrackedEvent[];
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
 * @throws {FartherShoreError} `invalid_configuration` when an untyped caller
 *   passes a mode other than `simulated`.
 *
 * @example Test a permission gate with supertest-style requests
 * ```ts
 * import express from "express";
 * import { createDevRuntime, definePersona } from "@farthershore/backend/testing";
 *
 * const rt = createDevRuntime({
 *   mode: "simulated",
 *   personas: {
 *     creator: definePersona({ name: "creator", permissions: ["widgets:create"] }),
 *     viewer: definePersona({ name: "viewer", permissions: ["widgets:read"] }),
 *   },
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
 * const denied = await rt.asPersona("viewer").fetch(`http://127.0.0.1:${port}/v1/widgets`, { method: "POST" });
 * console.log(ok.status, denied.status, rt.usage.byMeter()); // 201 403 { ... }
 * server.close();
 * ```
 *
 * @category Testing
 */
export declare function createDevRuntime(options: CreateDevRuntimeOptions): DevRuntime;
/**
 * An analytics event the dev runtime saw your code track.
 *
 * @category Testing
 */
export type TrackedEvent = {
    /**
     * The event's own id: derived from its name, its customer and `dedupeKey`
     * when you passed one.
     */
    id: string;
    name: string;
    /** Milliseconds since 1970, when you passed `at`. */
    at?: number;
    properties?: Record<string, string | number | boolean>;
    /** The customer the event is about. */
    subscriberId: string;
    /** The request that tracked it, for `ctx.track()`. */
    requestId?: string;
};
/** Options for {@link createLocalDevRuntime}. Every field is optional. */
export type LocalDevRuntimeOptions = {
    /** Limits the runtime to one exact environment, as `initFromEnv()` does. */
    environment?: string | import("../core/environment-selectors.js").EnvironmentSelector;
    /**
     * Where each completed request's trace is appended as one JSON line.
     * @default ".farthershore/dev-trace.jsonl"
     */
    tracePath?: string;
    /** Where the banner is written. Defaults to `console.warn`. */
    logger?: Logger;
};
/**
 * Creates the dev runtime for a service you run locally, so a test runner in
 * another process can send it signed requests.
 *
 * It generates throwaway keys, loads personas from `fs.dev.personas.json` if
 * present, writes a banner to the logger, appends usage and traces as JSON
 * lines under `.farthershore/`, and writes `.farthershore/dev-keys.json` with
 * owner-only permissions so another process can sign requests with
 * `personaClientFromKeysFile()`.
 *
 * Nothing switches it on from the environment: call it in your own dev entry
 * point.
 *
 * @param options Environments, the trace path and the logger.
 * @returns The dev runtime instance, with the harness at `fs.dev`.
 * @throws {DevModeInProductionError} When `NODE_ENV=production`.
 *
 * @example
 * ```ts
 * import express from "express";
 * import { createLocalDevRuntime } from "@farthershore/backend/testing";
 *
 * const fs = createLocalDevRuntime({ tracePath: ".farthershore/trace.jsonl" });
 * const app = express();
 * app.use(fs.middleware());
 * app.listen(3000);
 * ```
 *
 * @category Testing
 */
export declare function createLocalDevRuntime(options?: LocalDevRuntimeOptions): FartherShoreDevInstance;
