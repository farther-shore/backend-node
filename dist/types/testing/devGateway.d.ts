import { type ResponseMeteringUsagePayload } from "../response-metering.js";
import { type RuntimeBootstrapResponse, type RuntimeEnvironmentLabel, type RuntimePostStreamUsageEvent } from "../runtime-types.js";
import type { BackgroundUsageEvent, BackgroundUsageResult } from "../core/background-usage.js";
import type { DevMode } from "./traceSink.js";
import { type DevSignerKeys } from "./signers.js";
export declare const DEV_CORE_URL = "https://dev-gateway.farthershore.local";
export declare const DEV_METERING_ENDPOINT: string;
/** Options for {@link createDevGateway}. */
export type DevGatewayOptions = {
    environments?: RuntimeEnvironmentLabel[];
    /** `simulated`, the only mode: every request must be signed and verified. */
    mode: DevMode;
    /** The keys the fake platform publishes and accepts. */
    keys: DevSignerKeys;
    /**
     * The business id the fake platform reports.
     * @default "biz_dev"
     */
    businessId?: string;
    /**
     * The backend id the fake platform reports.
     * @default "be_dev"
     */
    backendId?: string;
    /**
     * The business slug the fake platform reports.
     * @default "dev-business"
     */
    businessSlug?: string;
    /**
     * The backend slug the fake platform reports.
     * @default "dev-backend"
     */
    backendSlug?: string;
    /** Extra route ids to expose in bootstrap for route-binding tests. */
    routeIds?: string[];
    /** Called for each captured attested post-stream report. */
    onReportUsage?: (event: RuntimePostStreamUsageEvent) => void;
    /** Called once for each background usage event id. */
    onBackgroundUsage?: (event: BackgroundUsageEvent) => void;
    /**
     * What each background usage report is answered, such as a stop.
     * @default `{ stop: false }` for every report
     */
    backgroundUsageReply?: (event: BackgroundUsageEvent) => BackgroundUsageReply;
};
/** What the fake platform answers to background usage. */
export type BackgroundUsageReply = Omit<Extract<BackgroundUsageResult, {
    ok: true;
}>, "ok">;
export type DevGateway = {
    /** Inject this as `fetchImpl` when constructing the FartherShore runtime. */
    fetchImpl: typeof fetch;
    /** The bootstrap response this fixture serves. */
    bootstrap: RuntimeBootstrapResponse;
    /** Every captured attested post-stream usage report. */
    reportUsageEvents: RuntimePostStreamUsageEvent[];
    /** Every captured background usage report, once per event id. */
    backgroundUsageEvents: BackgroundUsageEvent[];
    /** Verify and consume response headers, bound to the originating request. */
    acceptResponse(headers: Headers, request: {
        method: string;
        path: string;
    }): Promise<ResponseMeteringUsagePayload>;
    businessId: string;
    backendId: string;
};
/**
 * Creates an in-memory fake of the platform that a real runtime can talk to
 * through an injected `fetch`. It serves the runtime's startup configuration
 * and the public signing keys, and captures usage reported after a response
 * so you can assert on it. It does not send or sign application requests.
 * Send those through a persona client using the matching keys; the runtime
 * then verifies the signed requests end to end, as in production.
 *
 * `createDevRuntime()` builds one for you. Use it directly when you construct
 * the runtime yourself with `initFromEnv({ fetchImpl })`.
 *
 * @param options The dev mode, keys, and ids to serve.
 * @returns The fake's `fetchImpl`, the configuration it serves, captured usage
 *   reports, and its ids.
 * @throws {Error} When the mode is not `simulated`; request signing is mandatory.
 *
 * @example
 * ```ts
 * import { initFromEnv } from "@farthershore/backend";
 * import { buildPersonaMap, createDevGateway, createPersonaClient, generateDevSignerKeys } from "@farthershore/backend/testing";
 *
 * const keys = generateDevSignerKeys();
 * const gateway = createDevGateway({ mode: "simulated", keys });
 *
 * const fs = initFromEnv({
 *   secretKey: keys.secretKey,
 *   trustedRoots: [keys.root], // the dev gateway's certificates chain to it
 *   fetchImpl: gateway.fetchImpl,
 *   env: {},
 * });
 * const client = createPersonaClient({
 *   mode: "simulated",
 *   keys,
 *   businessId: gateway.businessId,
 *   backendId: gateway.backendId,
 *   personas: buildPersonaMap(),
 * });
 * // Mount fs middleware on the app, then send a signed application request.
 * const response = await client.asPersona("admin").fetch("http://localhost:3000/v1/widgets");
 * ```
 *
 * @category Testing
 */
export declare function createDevGateway(options: DevGatewayOptions): DevGateway;
