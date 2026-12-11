import { type WebhookEventType } from "../core/vocabulary.js";
import { type RuntimeRequestEnvironment } from "../runtime-types.js";
import type { WebhookEnvelope, WebhookEventData } from "../webhooks/types.js";
export interface SignWebhookForTestingInput<T extends WebhookEventType> {
    /** The secret key the receiver is configured with; the delivery names its id. */
    secretKey: string;
    /** Key ids to name instead (for testing refusals). */
    keyIds?: readonly string[];
    /** The event type, such as `"subscription.created"`. */
    type: T;
    /** The event's `data` payload. */
    data: WebhookEventData[T];
    /** Defaults to a random delivery id. */
    id?: string;
    /**
     * The business id on the envelope.
     * @default "biz_test"
     */
    businessId?: string;
    /** The environment id on the envelope. Defaults to `null` (production). */
    environmentId?: string | null;
    environment?: RuntimeRequestEnvironment;
    /** Defaults to now (ISO). */
    createdAt?: string;
    /** Signing timestamp (unix seconds); defaults to now. */
    timestamp?: number;
}
export interface SignedTestWebhook<T extends WebhookEventType> {
    envelope: WebhookEnvelope<T>;
    /** The exact bytes to POST. */
    body: string;
    /** The v2 signature headers, the event header and the content type. */
    headers: Record<string, string>;
    /** Convenience: a `Request` you can hand straight to `handler.fetch`. */
    request(url?: string): Request;
}
/**
 * Builds and signs a webhook delivery exactly the way the platform does, so
 * you can test your receiver without the platform. The certificate chains to
 * the test root, so configure the receiver with `roots: TEST_ROOTS`.
 *
 * @param input The secret key, event type, and data, plus optional ids and times.
 * @returns The envelope, the exact body and headers, and `request(url?)`,
 *   which builds a `Request` you can pass to `handler.fetch`.
 *
 * @example
 * ```ts
 * import { WebhookEventType, createWebhookHandler } from "@farthershore/backend/webhooks";
 * import { TEST_ROOTS, signWebhookForTesting } from "@farthershore/backend/testing";
 *
 * const secretKey = "fsrt_test_example";
 *
 * const received: string[] = [];
 * const webhooks = createWebhookHandler({
 *   secretKey,
 *   roots: TEST_ROOTS,
 *   on: { [WebhookEventType.SUBSCRIPTION_CREATED]: (event) => void received.push(event.id) },
 * });
 *
 * const delivery = await signWebhookForTesting({
 *   secretKey,
 *   type: WebhookEventType.SUBSCRIPTION_CREATED,
 *   data: { subscriptionId: "sub_123" },
 * });
 * const res = await webhooks.fetch(delivery.request());
 * console.log(res.status, received); // 200 [delivery.envelope.id]
 * ```
 *
 * @category Testing
 */
export declare function signWebhookForTesting<T extends WebhookEventType>(input: SignWebhookForTestingInput<T>): Promise<SignedTestWebhook<T>>;
