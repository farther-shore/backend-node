import { type CreateWebhookHandlerOptions, type WebhookHandleInput } from "../webhooks/index.js";
import { type RuntimeEnvironmentAccepts, type RuntimeEnvironmentLabel } from "../runtime-types.js";
/** Event handlers for `fs.webhooks`. Deliveries are verified against this
 * runtime's secret key; business and environment are then checked against
 * what the key's bootstrap allows.
 */
export type RuntimeWebhookOptions = Omit<CreateWebhookHandlerOptions, "on" | "secretKey"> & {
    on?: CreateWebhookHandlerOptions["on"];
};
/**
 * A stateless receiver for `/_fs/webhooks`. A delivery verifies against the
 * pinned platform roots and must name this runtime's secret key id; nothing
 * is fetched to verify it. Receipt never depends on a previous request or a
 * process-local dedupe store.
 */
export declare class RuntimeWebhookReceiver {
    private readonly options;
    private readonly deps;
    readonly path = "/_fs/webhooks";
    private readonly receiver;
    get maxBodyBytes(): number;
    constructor(options: RuntimeWebhookOptions, deps: {
        secretKey: string;
        /** Whether the runtime's `environments` limit covers the environment. */
        serves?: (label: Pick<RuntimeEnvironmentLabel, "id" | "slug">) => boolean;
        authorization: (environmentId: string | null) => Promise<{
            scope?: string;
            environments: RuntimeEnvironmentLabel[];
            businessId: string;
            accepts: RuntimeEnvironmentAccepts;
        }>;
    });
    /** Fetch-style/custom server entrypoint. Mount at `/_fs/webhooks`. */
    handle: (request: Request) => Promise<Response>;
    /** Raw-body entrypoint used by framework adapters. */
    handleRaw(input: WebhookHandleInput): Promise<Response>;
    private validateEnvelope;
}
