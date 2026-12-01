import type { RuntimeRequestEnvironment } from "../runtime-types.js";
/**
 * Event names a webhook endpoint can subscribe to (the platform events
 * catalog's webhook-deliverable subset), in catalog order.
 */
export declare const WEBHOOK_EVENT_NAMES: readonly ["subscription.created", "subscription.updated", "subscription.canceled", "payment.succeeded", "payment.failed", "entitlement.changed", "usage.threshold_reached", "balance.low", "balance.exhausted", "customer.created", "customer.deleted", "customer.member.added", "customer.member.updated", "customer.member.removed"];
export type WebhookEventName = (typeof WEBHOOK_EVENT_NAMES)[number];
/** The synthetic event a dashboard / CLI "Send test" produces. */
export declare const WEBHOOK_TEST_EVENT: "webhook.test";
/** Every `type` a delivery envelope can carry. */
export type WebhookEnvelopeType = WebhookEventName | typeof WEBHOOK_TEST_EVENT;
/**
 * Per-event `data`. The keys listed are what the platform's producers carry
 * today; extra keys pass through untouched (automation rules may attach
 * builder-authored fields), so every shape is open.
 */
export interface WebhookEventData {
    "subscription.created": {
        subscriptionId?: string;
        compiledPlanId?: string | null;
        [key: string]: unknown;
    };
    "subscription.updated": {
        subscriptionId?: string;
        /** Producer-specific change reason, e.g. `plan_changed`, `trial_ending`. */
        reason?: string;
        lifecycle?: string;
        compiledPlanId?: string | null;
        [key: string]: unknown;
    };
    "subscription.canceled": {
        subscriptionId?: string;
        reason?: string;
        lifecycle?: string;
        [key: string]: unknown;
    };
    "payment.succeeded": WebhookPaymentData;
    "payment.failed": WebhookPaymentData;
    "entitlement.changed": {
        compiledPlanId?: string;
        lineageId?: string | null;
        status?: string;
        [key: string]: unknown;
    };
    "usage.threshold_reached": {
        subscriptionId?: string;
        subscriberId?: string;
        limitId?: string;
        /** The crossed level's key as the gateway reports it, e.g. `"0.8"`. */
        threshold?: string;
        windowStartMs?: number;
        windowEndMs?: number;
        [key: string]: unknown;
    };
    /**
     * A customer's balance of the business usage unit fell below `threshold`
     * (a fifth of what it held after its last grant, top-up or new period).
     * Once per crossing; again only after a refill. Amounts are decimal strings.
     */
    "balance.low": WebhookUnitBalanceData;
    /**
     * A customer's balance reached zero or below: the next call that costs
     * usage is refused until a grant, top-up or new period refills it.
     */
    "balance.exhausted": WebhookUnitBalanceData;
    /** `customerId` is the id forwarded on proxied requests as `x-fs-consumer-id`. */
    "customer.created": {
        customerId: string;
        email?: string | null;
        createdAt: string;
        [key: string]: unknown;
    };
    "customer.deleted": {
        customerId: string;
        email?: string | null;
        deletedAt: string;
        [key: string]: unknown;
    };
    /**
     * One person inside a customer. `memberId` equals the signed context's
     * member id (`verifyRequest` → `principal.subject.memberId`); `customerId`
     * equals `x-fs-subscriber-id`. `role` is the account role, `roles` the
     * assigned role keys, `permissions` the DIRECT permissions only.
     * `revision` increases with every member or role change of the customer:
     * ignore a delivery whose revision is not above the one you stored.
     * Provision rows from these; AUTHORIZE from the signed per-request context,
     * never from webhook state (deliveries are async and retried).
     */
    "customer.member.added": {
        customerId: string;
        memberId: string;
        email?: string | null;
        role: string;
        roles: string[];
        permissions: string[];
        revision: number;
        addedAt: string;
        [key: string]: unknown;
    };
    "customer.member.updated": {
        customerId: string;
        memberId: string;
        email?: string | null;
        role: string;
        roles: string[];
        permissions: string[];
        revision: number;
        updatedAt: string;
        [key: string]: unknown;
    };
    "customer.member.removed": {
        customerId: string;
        memberId: string;
        email?: string | null;
        role: string;
        roles: string[];
        permissions: string[];
        revision: number;
        removedAt: string;
        [key: string]: unknown;
    };
    "webhook.test": {
        businessId: string;
        sentAt: string;
        [key: string]: unknown;
    };
}
/**
 * `balance.low` / `balance.exhausted` data. `customerId` is the id
 * `customer.created` carries. `unitKind` is `money` (`unitCode` a lowercase
 * ISO 4217 code) or `credits` (`unitCode` the declared credit key);
 * `available` may be negative on a top-up-funded balance.
 */
export interface WebhookUnitBalanceData {
    customerId: string;
    unitKind: "money" | "credits";
    unitCode: string;
    unitName: string;
    available: string;
    threshold: string;
    occurredAt: string;
    [key: string]: unknown;
}
export interface WebhookPaymentData {
    subscriptionId?: string;
    invoiceId?: string;
    amount?: number | null;
    currency?: string | null;
    reason?: string;
    [key: string]: unknown;
}
/** The JSON body of every delivery. `id` equals the `webhook-id` header. */
export type WebhookEnvelope<T extends WebhookEnvelopeType = WebhookEnvelopeType> = T extends WebhookEnvelopeType ? {
    id: string;
    type: T;
    /** ISO 8601 — when the event was recorded (stable across retries). */
    createdAt: string;
    businessId: string;
    /** `null` = production. */
    environmentId: string | null;
    environment: RuntimeRequestEnvironment;
    data: WebhookEventData[T];
} : never;
/** Header names on the wire (Standard Webhooks + our convenience header). */
export declare const WEBHOOK_ID_HEADER = "webhook-id";
export declare const WEBHOOK_TIMESTAMP_HEADER = "webhook-timestamp";
export declare const WEBHOOK_SIGNATURE_HEADER = "webhook-signature";
export declare const WEBHOOK_EVENT_HEADER = "x-fs-webhook-event";
/** Accept deliveries within ±this many seconds of the receiver's clock. */
export declare const WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS = 300;
/** Prefix every platform-minted signing secret carries. */
export declare const WEBHOOK_SECRET_PREFIX = "fswh_";
export type WebhookVerifyFailure = "missing_headers" | "invalid_timestamp" | "timestamp_out_of_tolerance" | "no_matching_signature";
export type WebhookVerifyResult = {
    ok: true;
    id: string;
    timestamp: number;
} | {
    ok: false;
    reason: WebhookVerifyFailure;
};
export interface VerifyWebhookInput {
    /** Raw request body, exactly as received. */
    body: string | Uint8Array;
    /** Request headers (any case). */
    headers: Record<string, string | string[] | undefined> | Headers;
    /**
     * Accepted signing secrets. Pass `[current, previous]` while you roll a
     * rotated secret on your side. A readable old secret is dual-signed for 24 h;
     * repairing an unreadable secret activates the replacement immediately.
     */
    secrets: readonly string[];
    /** Override for tests; defaults to `Date.now()`. */
    now?: () => number;
    /** Override for tests; defaults to ±300 s. */
    toleranceSeconds?: number;
}
