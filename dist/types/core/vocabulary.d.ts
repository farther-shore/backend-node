/**
 * Every code a {@link FartherShoreError} can carry: refusals of a request,
 * answers on the webhook path, malformed usage, and startup faults.
 *
 * Compare against these members rather than string literals:
 *
 * @example
 * ```ts
 * import { ErrorCode, FartherShoreError } from "@farthershore/backend";
 *
 * declare const error: unknown;
 *
 * if (error instanceof FartherShoreError && error.code === ErrorCode.BAD_SIGNATURE) {
 *   console.warn("a request was signed with the wrong key");
 * }
 * ```
 *
 * @category Errors
 */
export declare const ErrorCode: {
    readonly MISSING_SIGNATURE: "missing_signature";
    readonly MALFORMED_SIGNATURE: "malformed_signature";
    readonly UNKNOWN_KEY_ID: "unknown_key_id";
    readonly JWKS_UNAVAILABLE: "jwks_unavailable";
    readonly BAD_SIGNATURE: "bad_signature";
    readonly BODY_HASH_MISMATCH: "body_hash_mismatch";
    readonly ROUTE_MISMATCH: "route_mismatch";
    readonly CLOCK_SKEW: "clock_skew";
    readonly EXPIRED_SIGNATURE: "expired_signature";
    readonly REPLAYED_NONCE: "replayed_nonce";
    readonly BODY_TOO_LARGE: "body_too_large";
    readonly ENVIRONMENT_MISMATCH: "environment_mismatch";
    readonly ENVIRONMENT_UNKNOWN: "environment_unknown";
    readonly MISSING_TOKEN: "missing_token";
    readonly INVALID_TOKEN: "invalid_token";
    readonly CONTEXT_UNVERIFIED: "context_unverified";
    readonly PRINCIPAL_REQUIRED: "principal_required";
    readonly MEMBER_SUBJECT_REQUIRED: "member_subject_required";
    readonly SERVICE_SUBJECT_REQUIRED: "service_subject_required";
    readonly SURFACE_NOT_ALLOWED: "surface_not_allowed";
    readonly ROUTE_UNKNOWN: "route_unknown";
    readonly PERMISSION_DENIED: "permission_denied";
    readonly INVALID_JSON: "invalid_json";
    readonly INTERNAL_ERROR: "internal_error";
    readonly WEBHOOK_SECRETS_UNAVAILABLE: "webhook_secrets_unavailable";
    readonly WEBHOOK_SECRET_MISSING: "webhook_secret_missing";
    readonly METHOD_NOT_ALLOWED: "method_not_allowed";
    readonly PAYLOAD_TOO_LARGE: "payload_too_large";
    readonly RAW_BODY_UNAVAILABLE: "raw_body_unavailable";
    readonly INVALID_ENVELOPE: "invalid_envelope";
    readonly BUSINESS_MISMATCH: "business_mismatch";
    readonly STORE_UNAVAILABLE: "store_unavailable";
    readonly IN_FLIGHT: "in_flight";
    readonly HANDLER_ERROR: "handler_error";
    readonly INVALID_METER_KEY: "invalid_meter_key";
    readonly INVALID_METER_VALUE: "invalid_meter_value";
    readonly INVALID_UNITS_CONSUMED: "invalid_units_consumed";
    readonly INVALID_BACKGROUND_USAGE: "invalid_background_usage";
    readonly INVALID_CONFIGURATION: "invalid_configuration";
};
/** One of the {@link ErrorCode} values. @category Errors */
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
/** The codes raised to your code but never sent as an HTTP answer. */
export type NonHttpErrorCode = typeof ErrorCode.INVALID_METER_KEY | typeof ErrorCode.INVALID_METER_VALUE | typeof ErrorCode.INVALID_UNITS_CONSUMED | typeof ErrorCode.INVALID_BACKGROUND_USAGE | typeof ErrorCode.INVALID_CONFIGURATION;
/** The codes that are answered with an HTTP status. */
export type HttpErrorCode = Exclude<ErrorCode, NonHttpErrorCode>;
/**
 * Returns the HTTP status to answer with for an error code, or `null` for a
 * code that is raised to your code but never sent as an HTTP answer (malformed
 * usage and startup faults).
 *
 * The table is the same in every Farther Shore backend SDK.
 *
 * @param code An {@link ErrorCode}.
 * @returns The HTTP status, or `null`.
 *
 * @example
 * ```ts
 * import { ErrorCode, statusForCode } from "@farthershore/backend";
 *
 * statusForCode(ErrorCode.BAD_SIGNATURE); // 401
 * statusForCode(ErrorCode.ROUTE_UNKNOWN); // 403
 * statusForCode(ErrorCode.INVALID_METER_KEY); // null
 * ```
 *
 * @category Errors
 */
export declare function statusForCode(code: HttpErrorCode): number;
export declare function statusForCode(code: ErrorCode): number | null;
/**
 * How a usage report reached the platform: signed response headers, or one
 * call after the response was sent.
 *
 * @category Usage
 */
export declare const Transport: {
    readonly RESPONSE_HEADERS: "in_band";
    readonly POST_STREAM: "post_stream";
};
/** One of the {@link Transport} values. @category Usage */
export type Transport = (typeof Transport)[keyof typeof Transport];
/**
 * Why a customer's background work should stop: their balance is used up, they
 * reached a limit, or their subscription no longer serves them.
 *
 * @category Usage
 */
export declare const BackgroundUsageStopReason: {
    readonly BALANCE_EXHAUSTED: "balance_exhausted";
    readonly LIMIT_REACHED: "limit_reached";
    readonly CUSTOMER_INACTIVE: "customer_inactive";
};
/** One of the {@link BackgroundUsageStopReason} values. @category Usage */
export type BackgroundUsageStopReason = (typeof BackgroundUsageStopReason)[keyof typeof BackgroundUsageStopReason];
/**
 * Whether the caller is a member (a person) or a service account.
 *
 * @category Auth
 */
export declare const SubjectKind: {
    readonly MEMBER: "member";
    readonly SERVICE: "service";
};
/** One of the {@link SubjectKind} values. @category Auth */
export type SubjectKind = (typeof SubjectKind)[keyof typeof SubjectKind];
/**
 * How a member authenticated: a portal session, or a personal API key.
 *
 * @category Auth
 */
export declare const MemberVia: {
    readonly SESSION: "session";
    readonly API_KEY: "api_key";
};
/** One of the {@link MemberVia} values. @category Auth */
export type MemberVia = (typeof MemberVia)[keyof typeof MemberVia];
/**
 * The credential a request was made with.
 *
 * @category Auth
 */
export declare const CredentialKind: {
    readonly PORTAL_SESSION: "portal_session";
    readonly API_KEY: "api_key";
};
/** One of the {@link CredentialKind} values. @category Auth */
export type CredentialKind = (typeof CredentialKind)[keyof typeof CredentialKind];
/**
 * Whether an environment is production or a preview.
 *
 * @category Environments
 */
export declare const EnvironmentKind: {
    readonly PRODUCTION: "production";
    readonly PREVIEW: "preview";
};
/** One of the {@link EnvironmentKind} values. @category Environments */
export type EnvironmentKind = (typeof EnvironmentKind)[keyof typeof EnvironmentKind];
/**
 * How far replay protection reaches: this process only, or every replica
 * sharing one store.
 *
 * @category Server
 */
export declare const ReplayMode: {
    readonly SINGLE_INSTANCE: "single-instance";
    readonly SHARED: "shared";
};
/** One of the {@link ReplayMode} values. @category Server */
export type ReplayMode = (typeof ReplayMode)[keyof typeof ReplayMode];
/**
 * What a webhook delivery-id store knows about an id when it is claimed.
 *
 * @category Webhooks
 */
export declare const WebhookClaimState: {
    readonly FRESH: "fresh";
    readonly IN_FLIGHT: "in_flight";
    readonly PROCESSED: "processed";
    readonly SATURATED: "saturated";
};
/** One of the {@link WebhookClaimState} values. @category Webhooks */
export type WebhookClaimState = (typeof WebhookClaimState)[keyof typeof WebhookClaimState];
/**
 * The precise reason a signed request was refused, in a refusal's
 * `details.reason`. It is present only when it says more than the error code:
 * a certificate this release cannot trust arrives as `bad_signature`, an
 * expired one as `expired_signature`, and a request signed for a different
 * secret key as `unknown_key_id`.
 *
 * @example
 * ```ts
 * import {
 *   FartherShoreError,
 *   SignatureRefusalReason,
 * } from "@farthershore/backend";
 *
 * export function needsUpgrade(error: unknown): boolean {
 *   return (
 *     error instanceof FartherShoreError &&
 *     error.details?.reason === SignatureRefusalReason.UNKNOWN_PLATFORM_ROOT
 *   );
 * }
 * ```
 *
 * @category Errors
 */
export declare const SignatureRefusalReason: {
    readonly CERTIFICATE_INVALID: "certificate_invalid";
    readonly UNKNOWN_PLATFORM_ROOT: "unknown_platform_root";
    readonly CERTIFICATE_EXPIRED: "certificate_expired";
    readonly KEY_NOT_AUTHORIZED: "key_not_authorized";
};
/** One of the {@link SignatureRefusalReason} values. @category Errors */
export type SignatureRefusalReason = (typeof SignatureRefusalReason)[keyof typeof SignatureRefusalReason];
/**
 * Why a webhook signature was not accepted.
 *
 * @category Webhooks
 */
export declare const WebhookVerificationReason: {
    readonly MISSING_HEADERS: "missing_headers";
    readonly INVALID_TIMESTAMP: "invalid_timestamp";
    readonly TIMESTAMP_OUT_OF_TOLERANCE: "timestamp_out_of_tolerance";
    readonly NO_MATCHING_SIGNATURE: "no_matching_signature";
};
/** One of the {@link WebhookVerificationReason} values. @category Webhooks */
export type WebhookVerificationReason = (typeof WebhookVerificationReason)[keyof typeof WebhookVerificationReason];
/**
 * What happened to a webhook delivery that was accepted. The answer is
 * `200 { "ok": true, "kind": "<outcome>", "id": "<delivery id>" }`.
 *
 * @category Webhooks
 */
export declare const WebhookOutcome: {
    readonly HANDLED: "handled";
    readonly IGNORED: "ignored";
    readonly UNKNOWN_TYPE: "unknown_type";
    readonly DUPLICATE: "duplicate";
};
/** One of the {@link WebhookOutcome} values. @category Webhooks */
export type WebhookOutcome = (typeof WebhookOutcome)[keyof typeof WebhookOutcome];
/**
 * The platform events a backend can receive, including the synthetic
 * `webhook.test` a "Send test" produces.
 *
 * @category Webhooks
 */
export declare const WebhookEventType: {
    readonly SUBSCRIPTION_CREATED: "subscription.created";
    readonly SUBSCRIPTION_UPDATED: "subscription.updated";
    readonly SUBSCRIPTION_CANCELED: "subscription.canceled";
    readonly PAYMENT_SUCCEEDED: "payment.succeeded";
    readonly PAYMENT_FAILED: "payment.failed";
    readonly ENTITLEMENT_CHANGED: "entitlement.changed";
    readonly USAGE_THRESHOLD_REACHED: "usage.threshold_reached";
    readonly BALANCE_LOW: "balance.low";
    readonly BALANCE_EXHAUSTED: "balance.exhausted";
    readonly CUSTOMER_CREATED: "customer.created";
    readonly CUSTOMER_DELETED: "customer.deleted";
    readonly CUSTOMER_MEMBER_ADDED: "customer.member.added";
    readonly CUSTOMER_MEMBER_UPDATED: "customer.member.updated";
    readonly CUSTOMER_MEMBER_REMOVED: "customer.member.removed";
    readonly WEBHOOK_TEST: "webhook.test";
};
/** One of the {@link WebhookEventType} values. @category Webhooks */
export type WebhookEventType = (typeof WebhookEventType)[keyof typeof WebhookEventType];
/**
 * The environment variable carrying the secret key when none is passed in code.
 *
 * @category Server
 */
export declare const SECRET_KEY_ENV = "FS_SECRET_KEY";
/**
 * The environment variable naming the single backend this process serves.
 *
 * @category Server
 */
export declare const BACKEND_ENV = "FS_BACKEND";
/**
 * The environment variable naming the single environment this process serves
 * (e.g. `"production"` or `"pr-42"`).
 *
 * @category Server
 */
export declare const ENVIRONMENT_ENV = "FS_ENVIRONMENT";
/**
 * The path of the built-in webhook receiver. The Express middleware answers
 * platform webhook deliveries here before your routes run.
 *
 * @category Webhooks
 */
export declare const WEBHOOK_PATH = "/_fs/webhooks";
/** Maximum measurements on either request usage transport. */
export declare const MAX_USAGE_MEASUREMENTS = 50;
