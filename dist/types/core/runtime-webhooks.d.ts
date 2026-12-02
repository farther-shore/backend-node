import { type CreateWebhookHandlerOptions, type WebhookHandleInput } from "../webhooks/index.js";
import { type RuntimeEnvironmentAccepts, type RuntimeEnvironmentLabel } from "../runtime-types.js";
/** Event handlers and optional explicit signing secrets for `fs.webhooks`.
 * Explicit secrets are caller-managed signing authority: no endpoint scope can
 * be inferred for them. Fetched secrets instead require authorized environment
 * IDs. Both modes enforce business and receiver-key authorization.
 */
export type RuntimeWebhookOptions = Omit<CreateWebhookHandlerOptions, "on"> & {
    on?: CreateWebhookHandlerOptions["on"];
};
/**
 * A stateless receiver for `/_fs/webhooks`. Signing secrets are fetched with
 * the secret key and reused for at most `refreshAfterSeconds` (capped at five
 * minutes) as a pure performance cache: a cold process fetches, and a
 * signature miss refreshes once (at most once per ten seconds) for rotation.
 * Receipt never depends on a previous request or a process-local dedupe store.
 */
export declare class RuntimeWebhookReceiver {
    private readonly options;
    private readonly deps;
    readonly path = "/_fs/webhooks";
    private cached;
    private inflight;
    private lastForcedAt;
    get maxBodyBytes(): number;
    constructor(options: RuntimeWebhookOptions, deps: {
        secretKey: string;
        apiUrl: string;
        fetchImpl: typeof fetch;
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
    /** The secrets passed in code, which carry no endpoint scope. */
    private explicitSecrets;
    private validateEnvelope;
    /** Cached signing secrets; `force` refetches once per forced window. */
    private secretsFor;
    private fetchSecretsBody;
    private flattenSecrets;
}
