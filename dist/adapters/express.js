import { createRequire as __createRequire } from "node:module";const require=__createRequire(import.meta.url);

// src/core/safe-warn.ts
function safeWarn(emit) {
  try {
    const result = emit();
    if (isThenable(result)) {
      Promise.resolve(result).catch(() => {
      });
    }
  } catch {
  }
}
function isThenable(value) {
  return (typeof value === "object" || typeof value === "function") && value !== null && typeof value.then === "function";
}

// src/core/vocabulary.ts
var ErrorCode = {
  // Refusals of a request (body `{ "error": "<code>" }`).
  MISSING_SIGNATURE: "missing_signature",
  MALFORMED_SIGNATURE: "malformed_signature",
  UNKNOWN_KEY_ID: "unknown_key_id",
  JWKS_UNAVAILABLE: "jwks_unavailable",
  BAD_SIGNATURE: "bad_signature",
  BODY_HASH_MISMATCH: "body_hash_mismatch",
  ROUTE_MISMATCH: "route_mismatch",
  CLOCK_SKEW: "clock_skew",
  EXPIRED_SIGNATURE: "expired_signature",
  REPLAYED_NONCE: "replayed_nonce",
  BODY_TOO_LARGE: "body_too_large",
  ENVIRONMENT_MISMATCH: "environment_mismatch",
  ENVIRONMENT_UNKNOWN: "environment_unknown",
  MISSING_TOKEN: "missing_token",
  INVALID_TOKEN: "invalid_token",
  CONTEXT_UNVERIFIED: "context_unverified",
  PRINCIPAL_REQUIRED: "principal_required",
  MEMBER_SUBJECT_REQUIRED: "member_subject_required",
  SERVICE_SUBJECT_REQUIRED: "service_subject_required",
  SURFACE_NOT_ALLOWED: "surface_not_allowed",
  ROUTE_UNKNOWN: "route_unknown",
  PERMISSION_DENIED: "permission_denied",
  INVALID_JSON: "invalid_json",
  INTERNAL_ERROR: "internal_error",
  // Answers on the webhook path.
  WEBHOOK_SECRETS_UNAVAILABLE: "webhook_secrets_unavailable",
  WEBHOOK_SECRET_MISSING: "webhook_secret_missing",
  METHOD_NOT_ALLOWED: "method_not_allowed",
  PAYLOAD_TOO_LARGE: "payload_too_large",
  RAW_BODY_UNAVAILABLE: "raw_body_unavailable",
  INVALID_ENVELOPE: "invalid_envelope",
  BUSINESS_MISMATCH: "business_mismatch",
  STORE_UNAVAILABLE: "store_unavailable",
  IN_FLIGHT: "in_flight",
  HANDLER_ERROR: "handler_error",
  // Malformed usage, raised to the handler. Never an HTTP answer.
  INVALID_METER_KEY: "invalid_meter_key",
  INVALID_METER_VALUE: "invalid_meter_value",
  INVALID_UNITS_CONSUMED: "invalid_units_consumed",
  INVALID_BACKGROUND_USAGE: "invalid_background_usage",
  // An option the client cannot honour. Never an HTTP answer.
  INVALID_CONFIGURATION: "invalid_configuration"
};
var ERROR_CODE_STATUS = {
  [ErrorCode.MISSING_SIGNATURE]: 401,
  [ErrorCode.MALFORMED_SIGNATURE]: 401,
  [ErrorCode.UNKNOWN_KEY_ID]: 401,
  [ErrorCode.JWKS_UNAVAILABLE]: 401,
  [ErrorCode.BAD_SIGNATURE]: 401,
  [ErrorCode.BODY_HASH_MISMATCH]: 401,
  [ErrorCode.ROUTE_MISMATCH]: 401,
  [ErrorCode.CLOCK_SKEW]: 401,
  [ErrorCode.EXPIRED_SIGNATURE]: 401,
  [ErrorCode.REPLAYED_NONCE]: 401,
  [ErrorCode.BODY_TOO_LARGE]: 413,
  [ErrorCode.ENVIRONMENT_MISMATCH]: 401,
  [ErrorCode.ENVIRONMENT_UNKNOWN]: 401,
  [ErrorCode.MISSING_TOKEN]: 401,
  [ErrorCode.INVALID_TOKEN]: 401,
  [ErrorCode.CONTEXT_UNVERIFIED]: 401,
  [ErrorCode.PRINCIPAL_REQUIRED]: 401,
  [ErrorCode.MEMBER_SUBJECT_REQUIRED]: 403,
  [ErrorCode.SERVICE_SUBJECT_REQUIRED]: 403,
  [ErrorCode.SURFACE_NOT_ALLOWED]: 403,
  [ErrorCode.ROUTE_UNKNOWN]: 403,
  [ErrorCode.PERMISSION_DENIED]: 403,
  [ErrorCode.INVALID_JSON]: 400,
  [ErrorCode.INTERNAL_ERROR]: 500,
  [ErrorCode.WEBHOOK_SECRETS_UNAVAILABLE]: 503,
  [ErrorCode.WEBHOOK_SECRET_MISSING]: 503,
  [ErrorCode.METHOD_NOT_ALLOWED]: 405,
  [ErrorCode.PAYLOAD_TOO_LARGE]: 413,
  [ErrorCode.RAW_BODY_UNAVAILABLE]: 400,
  [ErrorCode.INVALID_ENVELOPE]: 400,
  [ErrorCode.BUSINESS_MISMATCH]: 401,
  [ErrorCode.STORE_UNAVAILABLE]: 503,
  [ErrorCode.IN_FLIGHT]: 503,
  [ErrorCode.HANDLER_ERROR]: 500,
  [ErrorCode.INVALID_METER_KEY]: null,
  [ErrorCode.INVALID_METER_VALUE]: null,
  [ErrorCode.INVALID_UNITS_CONSUMED]: null,
  [ErrorCode.INVALID_BACKGROUND_USAGE]: null,
  [ErrorCode.INVALID_CONFIGURATION]: null
};
function statusForCode(code) {
  return ERROR_CODE_STATUS[code];
}
var EnvironmentKind = {
  PRODUCTION: "production",
  PREVIEW: "preview"
};
var WebhookClaimState = {
  FRESH: "fresh",
  IN_FLIGHT: "in_flight",
  PROCESSED: "processed",
  SATURATED: "saturated"
};
var WebhookVerificationReason = {
  MISSING_HEADERS: "missing_headers",
  INVALID_TIMESTAMP: "invalid_timestamp",
  TIMESTAMP_OUT_OF_TOLERANCE: "timestamp_out_of_tolerance",
  NO_MATCHING_SIGNATURE: "no_matching_signature"
};
var WebhookEventType = {
  SUBSCRIPTION_CREATED: "subscription.created",
  SUBSCRIPTION_UPDATED: "subscription.updated",
  SUBSCRIPTION_CANCELED: "subscription.canceled",
  PAYMENT_SUCCEEDED: "payment.succeeded",
  PAYMENT_FAILED: "payment.failed",
  ENTITLEMENT_CHANGED: "entitlement.changed",
  USAGE_THRESHOLD_REACHED: "usage.threshold_reached",
  BALANCE_LOW: "balance.low",
  BALANCE_EXHAUSTED: "balance.exhausted",
  CUSTOMER_CREATED: "customer.created",
  CUSTOMER_DELETED: "customer.deleted",
  CUSTOMER_MEMBER_ADDED: "customer.member.added",
  CUSTOMER_MEMBER_UPDATED: "customer.member.updated",
  CUSTOMER_MEMBER_REMOVED: "customer.member.removed",
  WEBHOOK_TEST: "webhook.test"
};
var SECRET_KEY_ENV = "FS_SECRET_KEY";
var WEBHOOK_PATH = "/_fs/webhooks";
var PRODUCT_EVENT_LIMITS = {
  reportCount: 20,
  batchCount: 500,
  batchBytes: 256 * 1024,
  nameChars: 64,
  propertyKeyChars: 128,
  propertyStringChars: 256,
  propertiesBytes: 2 * 1024
};
var PRODUCT_EVENTS_SIGNED_WINDOW_MS = (60 + 5) * 1e3;
var PRODUCT_COST_LIMITS = {
  inBandCount: 20,
  inBandBytes: 4096,
  batchCount: 500,
  batchBytes: 256 * 1024,
  categoryChars: 64,
  providerChars: 128,
  modelChars: 128,
  quantityKeyChars: 64,
  quantityCount: 4,
  requestIdChars: 128
};

// src/generated/runtime-contract.ts
var RUNTIME_ERROR_CODES = {
  missingSignature: ErrorCode.MISSING_SIGNATURE,
  malformedSignature: ErrorCode.MALFORMED_SIGNATURE,
  unknownKeyId: ErrorCode.UNKNOWN_KEY_ID,
  jwksUnavailable: ErrorCode.JWKS_UNAVAILABLE,
  badSignature: ErrorCode.BAD_SIGNATURE,
  bodyHashMismatch: ErrorCode.BODY_HASH_MISMATCH,
  routeMismatch: ErrorCode.ROUTE_MISMATCH,
  clockSkew: ErrorCode.CLOCK_SKEW,
  expiredSignature: ErrorCode.EXPIRED_SIGNATURE,
  replayedNonce: ErrorCode.REPLAYED_NONCE,
  bodyTooLarge: ErrorCode.BODY_TOO_LARGE,
  environmentMismatch: ErrorCode.ENVIRONMENT_MISMATCH,
  environmentUnknown: ErrorCode.ENVIRONMENT_UNKNOWN,
  missingToken: ErrorCode.MISSING_TOKEN,
  invalidToken: ErrorCode.INVALID_TOKEN,
  contextUnverified: ErrorCode.CONTEXT_UNVERIFIED,
  memberSubjectRequired: ErrorCode.MEMBER_SUBJECT_REQUIRED,
  serviceSubjectRequired: ErrorCode.SERVICE_SUBJECT_REQUIRED,
  surfaceNotAllowed: ErrorCode.SURFACE_NOT_ALLOWED
};
var RUNTIME_BODY_HASH_CONTRACT = {
  algorithm: "SHA-256",
  encoding: "hex-lower",
  source: "raw-request-bytes",
  emptyBodyHash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  maxBodyBytes: 10485760,
  streamingExemptToken: "STREAM",
  streamingExemptContentTypes: [
    "text/event-stream",
    "application/octet-stream",
    "multipart/form-data"
  ],
  overMaxStatus: 413
};
var STREAMING_EXEMPT_CONTENT_TYPE_SET = new Set(
  RUNTIME_BODY_HASH_CONTRACT.streamingExemptContentTypes
);
function isStreamingExemptContentType(contentType) {
  if (!contentType) return false;
  const base = contentType.split(";")[0]?.trim().toLowerCase();
  return base !== void 0 && STREAMING_EXEMPT_CONTENT_TYPE_SET.has(base);
}
var RUNTIME_RESPONSE_METERING_CONTRACT = {
  headers: {
    payload: "x-fs-metering",
    signature: "x-fs-metering-sig",
    token: "x-fs-metering-token"
  },
  token: {
    environmentVariable: SECRET_KEY_ENV,
    presentation: "x-fs-metering-token",
    storage: "sha256-hash-only"
  },
  signature: {
    algorithm: "HMAC-SHA256",
    encoding: "base64url",
    input: "payload-json",
    // Compatibility: the signing descriptor is an unchanged wire identity.
    secret: "presented-runtime-token"
  },
  payload: {
    method: "string",
    path: "string",
    rawDimsUnits: "Record<string, number>?",
    measureContext: "Record<string, unknown>?",
    unitsConsumed: "Record<string, string>?",
    measurementsVersion: "1?",
    measurements: "Array<{ meter: string; values: Record<string, number>; dims?: Record<string, string> }>?"
  },
  errors: {
    missingToken: ErrorCode.MISSING_TOKEN,
    invalidMeterKey: ErrorCode.INVALID_METER_KEY,
    invalidMeterValue: ErrorCode.INVALID_METER_VALUE,
    invalidUnitsConsumed: ErrorCode.INVALID_UNITS_CONSUMED
  },
  httpAdapter: {
    input: "Request",
    output: "Response",
    networkCalls: false,
    preserves: ["body", "headers", "status", "statusText"],
    gatewayStripsInternalHeaders: true
  }
};

// src/runtime-types.ts
var RUNTIME_ERROR_CODE_TO_ERROR_CODE = {
  // Credential / token presentation faults → UNAUTHORIZED (401).
  [RUNTIME_ERROR_CODES.missingToken]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.invalidToken]: "UNAUTHORIZED",
  // UA-6 — fail-closed signed-context requirement (mirrors contracts).
  [RUNTIME_ERROR_CODES.contextUnverified]: "UNAUTHORIZED",
  // Signature / key faults → UNAUTHORIZED (401, fail-closed verification).
  [RUNTIME_ERROR_CODES.missingSignature]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.malformedSignature]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.unknownKeyId]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.badSignature]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.expiredSignature]: "UNAUTHORIZED",
  // Replay / freshness faults → UNAUTHORIZED (401).
  [RUNTIME_ERROR_CODES.clockSkew]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.replayedNonce]: "UNAUTHORIZED",
  // Request/route binding faults → UNAUTHORIZED (401, fail-closed).
  [RUNTIME_ERROR_CODES.bodyHashMismatch]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.routeMismatch]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.environmentMismatch]: "UNAUTHORIZED",
  [RUNTIME_ERROR_CODES.environmentUnknown]: "UNAUTHORIZED",
  // JWKS fetch unavailable — dependency fault (still 401 to the client), but
  // the canonical code keeps the "dependency down" semantic for callers.
  [RUNTIME_ERROR_CODES.jwksUnavailable]: "SERVICE_UNAVAILABLE",
  // The single non-401 (413) — oversized request body.
  [RUNTIME_ERROR_CODES.bodyTooLarge]: "VALIDATION_ERROR",
  // Consumer-principal wave — route subject-requirement faults → FORBIDDEN (403).
  [RUNTIME_ERROR_CODES.memberSubjectRequired]: "FORBIDDEN",
  [RUNTIME_ERROR_CODES.serviceSubjectRequired]: "FORBIDDEN",
  // A visible route whose surface set excludes the caller → 403.
  [RUNTIME_ERROR_CODES.surfaceNotAllowed]: "FORBIDDEN"
};
var FS_HEADER_PREFIX = "x-fs-";
var WEBHOOK_HEADER_NAMES = {
  id: "x-fs-webhook-id",
  timestamp: "x-fs-webhook-timestamp",
  signature: "x-fs-webhook-signature",
  event: "x-fs-webhook-event"
};
var HTTP_HEADER_NAMES = {
  accept: "accept",
  allow: "allow",
  authorization: "authorization",
  contentLength: "content-length",
  contentType: "content-type",
  retryAfter: "retry-after",
  transferEncoding: "transfer-encoding"
};
var JSON_CONTENT_TYPE = "application/json";
var MAX_BODY_BYTES = 10 * 1024 * 1024;

// src/webhooks/types.ts
var WEBHOOK_EVENT_NAMES = [
  WebhookEventType.SUBSCRIPTION_CREATED,
  WebhookEventType.SUBSCRIPTION_UPDATED,
  WebhookEventType.SUBSCRIPTION_CANCELED,
  WebhookEventType.PAYMENT_SUCCEEDED,
  WebhookEventType.PAYMENT_FAILED,
  WebhookEventType.ENTITLEMENT_CHANGED,
  WebhookEventType.USAGE_THRESHOLD_REACHED,
  WebhookEventType.BALANCE_LOW,
  WebhookEventType.BALANCE_EXHAUSTED,
  WebhookEventType.CUSTOMER_CREATED,
  WebhookEventType.CUSTOMER_DELETED,
  WebhookEventType.CUSTOMER_MEMBER_ADDED,
  WebhookEventType.CUSTOMER_MEMBER_UPDATED,
  WebhookEventType.CUSTOMER_MEMBER_REMOVED
];
var WEBHOOK_ID_HEADER = WEBHOOK_HEADER_NAMES.id;
var WEBHOOK_TIMESTAMP_HEADER = WEBHOOK_HEADER_NAMES.timestamp;
var WEBHOOK_SIGNATURE_HEADER = WEBHOOK_HEADER_NAMES.signature;
var WEBHOOK_EVENT_HEADER = WEBHOOK_HEADER_NAMES.event;

// src/core/errors.ts
var SDK_ERROR_BRAND = /* @__PURE__ */ Symbol.for("@farthershore/backend.FartherShoreError");
var FartherShoreError = class extends Error {
  code;
  /** The HTTP status to answer with, or `null` for a non-HTTP code. */
  status;
  /** Present only on a self-minted plan-limit denial. */
  limitDescriptor;
  /**
   * Extra scalar fields the adapters merge into the `{ error: <code> }`
   * answer. `route_unknown` uses it to name the `routeId` that was not
   * served: the one fact that tells a stale cache from a real denial.
   */
  details;
  constructor(code, message, options = {}) {
    if (options.cause === void 0) {
      super(message);
    } else {
      super(message, { cause: options.cause });
    }
    this.name = "FartherShoreError";
    this.code = code;
    if (options.status === void 0) {
      this.status = null;
      if (Object.values(ErrorCode).includes(code)) {
        this.status = statusForCode(code);
      }
    } else {
      this.status = options.status;
    }
    if (options.limitDescriptor !== void 0) {
      this.limitDescriptor = options.limitDescriptor;
    }
    if (options.details !== void 0) {
      this.details = options.details;
    }
    Object.defineProperty(this, SDK_ERROR_BRAND, { value: true });
  }
};
function isSdkErrorFromAnyBundle(error) {
  if (error instanceof FartherShoreError) return true;
  if (!(error instanceof Error)) return false;
  if (Reflect.get(error, SDK_ERROR_BRAND) !== true) return false;
  const status = Reflect.get(error, "status");
  const code = Reflect.get(error, "code");
  return typeof code === "string" && (status === null || typeof status === "number");
}
var FartherShorePermissionError = class extends FartherShoreError {
  /** The permission key that was required but not held. */
  requiredPermission;
  constructor(requiredPermission, message) {
    super(
      ErrorCode.PERMISSION_DENIED,
      message ?? `missing required permission: ${requiredPermission}`
    );
    this.name = "FartherShorePermissionError";
    this.requiredPermission = requiredPermission;
  }
};
function invalidConfiguration(message) {
  return new FartherShoreError(ErrorCode.INVALID_CONFIGURATION, message);
}
var PUBLIC_ERROR_CODES = new Set(
  Object.values(ErrorCode)
);

// ../contracts/dist/runtime.js
var FS_SECRET_KEY_ENV = "FS_SECRET_KEY";
var RESPONSE_METERING_HEADER_NAMES = {
  payload: "x-fs-metering",
  signature: "x-fs-metering-sig",
  token: "x-fs-metering-token"
};
var RESPONSE_METERING_TOKEN_CONTRACT = {
  environmentVariable: FS_SECRET_KEY_ENV,
  presentation: RESPONSE_METERING_HEADER_NAMES.token,
  storage: "sha256-hash-only"
};
var MAX_BODY_BYTES2 = 10 * 1024 * 1024;
var STREAMING_EXEMPT_CONTENT_TYPES = [
  "text/event-stream",
  "application/octet-stream",
  "multipart/form-data"
];
var STREAMING_EXEMPT_CONTENT_TYPE_SET2 = new Set(STREAMING_EXEMPT_CONTENT_TYPES);
var MAX_CONTEXT_HEADER_LENGTH = 16 * 1024;
var ED25519_SEED_PKCS8_PREFIX = new Uint8Array([
  48,
  46,
  2,
  1,
  0,
  48,
  5,
  6,
  3,
  43,
  101,
  112,
  4,
  34,
  4,
  32
]);

// ../contracts/dist/request-signing-v2.js
var PLATFORM_CERTIFICATE_MAX_LIFETIME_SECONDS = 7 * 24 * 60 * 60;
var PLATFORM_ROOT_KEYS = Object.freeze({
  stage: Object.freeze([
    {
      kid: "fs-root-stage-2026-12",
      publicKey: "qygQSHAWRw1lxvX8oRPrCieBG4keLYDli3yX2kHaJwY"
    },
    {
      kid: "fs-root-stage-2027-06b",
      publicKey: "kUuGifxUkUHkIFQsAP1vAnw8MtAcgy6yCgFjLL4lOB4"
    }
  ]),
  production: Object.freeze([
    {
      kid: "fs-root-prod-2026-12",
      publicKey: "T6ndL57lFfeElh6oKqyO2fRatuE5nCfmykE5or7S5So"
    },
    {
      kid: "fs-root-prod-2027-06b",
      publicKey: "mh5YApC2qdNFx1HVXSvJ4FeJdbYxWimBVU_jiNlE9H8"
    }
  ])
});

// src/runtime-signing.ts
var PINNED_PLATFORM_ROOTS = [
  ...PLATFORM_ROOT_KEYS.stage,
  ...PLATFORM_ROOT_KEYS.production
];

// src/webhooks/index.ts
var V2_WEBHOOK_REASONS = {
  expired_signature: WebhookVerificationReason.TIMESTAMP_OUT_OF_TOLERANCE
};
var EVENT_TYPES = new Set(
  Object.values(WebhookEventType)
);
var WebhookSettlement = {
  PROCESSED: WebhookClaimState.PROCESSED,
  RELEASE: "release"
};
var WEBHOOK_MAX_BODY_BYTES = 1024 * 1024;
var ENVIRONMENT_KINDS = new Set(
  Object.values(EnvironmentKind)
);
var DataFieldKind = {
  STRING: "string",
  NUMBER: "number",
  STRING_OR_NULL: "string|null",
  NUMBER_OR_NULL: "number|null",
  STRING_ARRAY: "string[]"
};
var isFiniteNumber = (value) => typeof value === "number" && Number.isFinite(value);
var DATA_FIELD_CHECKS = {
  [DataFieldKind.STRING]: (value) => typeof value === "string",
  [DataFieldKind.NUMBER]: isFiniteNumber,
  [DataFieldKind.STRING_OR_NULL]: (value) => value === null || typeof value === "string",
  [DataFieldKind.NUMBER_OR_NULL]: (value) => value === null || isFiniteNumber(value),
  [DataFieldKind.STRING_ARRAY]: (value) => Array.isArray(value) && value.every((item) => typeof item === "string")
};
var UNIT_BALANCE_FIELD_TYPES = {
  customerId: DataFieldKind.STRING,
  unitKind: DataFieldKind.STRING,
  unitCode: DataFieldKind.STRING,
  unitName: DataFieldKind.STRING,
  available: DataFieldKind.STRING,
  threshold: DataFieldKind.STRING,
  occurredAt: DataFieldKind.STRING
};
var DATA_FIELD_TYPES = {
  [WebhookEventType.SUBSCRIPTION_CREATED]: {
    subscriptionId: DataFieldKind.STRING,
    compiledPlanId: DataFieldKind.STRING_OR_NULL
  },
  [WebhookEventType.SUBSCRIPTION_UPDATED]: {
    subscriptionId: DataFieldKind.STRING,
    reason: DataFieldKind.STRING,
    lifecycle: DataFieldKind.STRING,
    compiledPlanId: DataFieldKind.STRING_OR_NULL
  },
  [WebhookEventType.SUBSCRIPTION_CANCELED]: {
    subscriptionId: DataFieldKind.STRING,
    reason: DataFieldKind.STRING,
    lifecycle: DataFieldKind.STRING
  },
  [WebhookEventType.PAYMENT_SUCCEEDED]: {
    subscriptionId: DataFieldKind.STRING,
    invoiceId: DataFieldKind.STRING,
    amount: DataFieldKind.NUMBER_OR_NULL,
    currency: DataFieldKind.STRING_OR_NULL,
    reason: DataFieldKind.STRING
  },
  [WebhookEventType.PAYMENT_FAILED]: {
    subscriptionId: DataFieldKind.STRING,
    invoiceId: DataFieldKind.STRING,
    amount: DataFieldKind.NUMBER_OR_NULL,
    currency: DataFieldKind.STRING_OR_NULL,
    reason: DataFieldKind.STRING
  },
  [WebhookEventType.ENTITLEMENT_CHANGED]: {
    compiledPlanId: DataFieldKind.STRING,
    lineageId: DataFieldKind.STRING_OR_NULL,
    status: DataFieldKind.STRING
  },
  [WebhookEventType.USAGE_THRESHOLD_REACHED]: {
    subscriptionId: DataFieldKind.STRING,
    subscriberId: DataFieldKind.STRING,
    limitId: DataFieldKind.STRING,
    threshold: DataFieldKind.STRING,
    windowStartMs: DataFieldKind.NUMBER,
    windowEndMs: DataFieldKind.NUMBER
  },
  [WebhookEventType.BALANCE_LOW]: UNIT_BALANCE_FIELD_TYPES,
  [WebhookEventType.BALANCE_EXHAUSTED]: UNIT_BALANCE_FIELD_TYPES,
  [WebhookEventType.CUSTOMER_CREATED]: {
    customerId: DataFieldKind.STRING,
    email: DataFieldKind.STRING_OR_NULL,
    createdAt: DataFieldKind.STRING
  },
  [WebhookEventType.CUSTOMER_DELETED]: {
    customerId: DataFieldKind.STRING,
    email: DataFieldKind.STRING_OR_NULL,
    deletedAt: DataFieldKind.STRING
  },
  [WebhookEventType.CUSTOMER_MEMBER_ADDED]: {
    customerId: DataFieldKind.STRING,
    memberId: DataFieldKind.STRING,
    email: DataFieldKind.STRING_OR_NULL,
    role: DataFieldKind.STRING,
    roles: DataFieldKind.STRING_ARRAY,
    permissions: DataFieldKind.STRING_ARRAY,
    revision: DataFieldKind.NUMBER,
    addedAt: DataFieldKind.STRING
  },
  [WebhookEventType.CUSTOMER_MEMBER_UPDATED]: {
    customerId: DataFieldKind.STRING,
    memberId: DataFieldKind.STRING,
    email: DataFieldKind.STRING_OR_NULL,
    role: DataFieldKind.STRING,
    roles: DataFieldKind.STRING_ARRAY,
    permissions: DataFieldKind.STRING_ARRAY,
    revision: DataFieldKind.NUMBER,
    updatedAt: DataFieldKind.STRING
  },
  [WebhookEventType.CUSTOMER_MEMBER_REMOVED]: {
    customerId: DataFieldKind.STRING,
    memberId: DataFieldKind.STRING,
    email: DataFieldKind.STRING_OR_NULL,
    role: DataFieldKind.STRING,
    roles: DataFieldKind.STRING_ARRAY,
    permissions: DataFieldKind.STRING_ARRAY,
    revision: DataFieldKind.NUMBER,
    removedAt: DataFieldKind.STRING
  }
};

// src/response-metering.ts
var RESPONSE_METERING_HEADERS = RUNTIME_RESPONSE_METERING_CONTRACT.headers;
var METERING_PAYLOAD_HEADER = RESPONSE_METERING_HEADERS.payload;
var METERING_SIGNATURE_HEADER = RESPONSE_METERING_HEADERS.signature;
var METERING_TOKEN_HEADER = RESPONSE_METERING_HEADERS.token;

// src/core/units-consumed.ts
var RESERVED_KEYS = new Set(
  Object.getOwnPropertyNames(Object.prototype).concat("prototype")
);

// src/core/report.ts
var LONE_SURROGATE_RE = new RegExp("\\p{Cs}", "u");
var REGISTRY = /* @__PURE__ */ Symbol.for("@farthershore/backend.stampedUsageDiscards");
var DISCARDS = globalThis[REGISTRY] ??= /* @__PURE__ */ new WeakMap();
function discardStampedUsage(report) {
  DISCARDS.get(report)?.();
}

// src/core/stream-meter.ts
var MAX_SAFE_TOTAL = Number.MAX_SAFE_INTEGER;
var REGISTRY2 = /* @__PURE__ */ Symbol.for("@farthershore/backend.streamMeters");
var METERS = globalThis[REGISTRY2] ??= /* @__PURE__ */ new WeakMap();
async function settleStreamMeter(ctx) {
  const meter = METERS.get(ctx.meterStream)?.();
  if (meter === void 0 || meter.ended) return null;
  return meter.end();
}
function discardStreamMeter(ctx) {
  METERS.get(ctx.meterStream)?.()?.discard();
}

// src/core/permissions.ts
function isValidPermission(permission) {
  if (typeof permission !== "string") return false;
  if (permission === "*") return true;
  const separator = permission.indexOf(":");
  return separator > 0 && separator < permission.length - 1 && permission.slice(0, separator) !== "*";
}
var WILDCARD = "*";
function permissionSatisfies(required, granted) {
  if (!isValidPermission(required)) return false;
  if (granted === void 0) return true;
  if (granted.includes(WILDCARD)) return true;
  if (granted.includes(required)) return true;
  const idx = required.indexOf(":");
  if (idx > 0 && idx < required.length - 1) {
    const subject = required.slice(0, idx);
    if (subject !== WILDCARD && granted.includes(`${subject}:${WILDCARD}`))
      return true;
    if (required.slice(idx + 1) === WILDCARD && subject !== WILDCARD) {
      const prefix = `${subject}:`;
      return granted.some(
        (permission) => isValidPermission(permission) && permission.startsWith(prefix)
      );
    }
  }
  return false;
}
function hasPermission(ctx, key) {
  if (ctx.permissions === void 0) return false;
  if (permissionSatisfies(key, ctx.permissions)) return true;
  return permissionSatisfies(key, ctx.unassignedProductPermissions ?? []);
}
function requirePermission(ctx, key) {
  if (!hasPermission(ctx, key)) {
    throw new FartherShorePermissionError(key);
  }
}

// src/core/subject.ts
function requirePrincipal(ctx, options = {}) {
  if (ctx === void 0 || ctx.principal === void 0) {
    throw new FartherShoreError(
      ErrorCode.PRINCIPAL_REQUIRED,
      "this operation requires a verified caller, and the request carried none"
    );
  }
  if (options.permission !== void 0) {
    requirePermission(ctx, options.permission);
  }
  return ctx;
}

// src/adapters/internal/shared.ts
var JSON_SUFFIX = "+json";
var FORM_CONTENT_TYPE = "application/x-www-form-urlencoded";
var TEXT_PREFIX = "text/";
function isTypedError(error) {
  return isSdkErrorFromAnyBundle(error) && error.status !== null;
}
function mediaType(contentType) {
  return (contentType ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
}
function parseCapturedBody(contentType, bytes) {
  if (bytes.byteLength === 0) return void 0;
  const type = mediaType(contentType);
  if (type === JSON_CONTENT_TYPE || type.endsWith(JSON_SUFFIX)) {
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  if (type === FORM_CONTENT_TYPE) {
    return Object.fromEntries(
      new URLSearchParams(new TextDecoder().decode(bytes))
    );
  }
  if (type.startsWith(TEXT_PREFIX)) return new TextDecoder().decode(bytes);
  return bytes;
}
function holdsParsedBody(body) {
  if (body === void 0 || body === null) return false;
  if (typeof body === "string" || body instanceof Uint8Array) return false;
  if (typeof body !== "object") return true;
  if (Array.isArray(body)) return body.length > 0;
  return Object.keys(body).length > 0;
}
function declaresBody(headers) {
  if (headers[HTTP_HEADER_NAMES.transferEncoding] !== void 0) return true;
  const declared = headers[HTTP_HEADER_NAMES.contentLength];
  let length = declared;
  if (Array.isArray(declared)) length = declared[0];
  return Number(length) > 0;
}
var CLIENT_ERROR = 400;
var SERVER_ERROR = 500;
var isClientStatus = (status) => typeof status === "number" && status >= CLIENT_ERROR && status < SERVER_ERROR;
function isFailure(error) {
  if (isTypedError(error)) return false;
  if (typeof error !== "object" || error === null) return true;
  const raised = error;
  return !isClientStatus(raised.status) && !isClientStatus(raised.statusCode);
}
function abandonUsage(ctx) {
  discardStreamMeter(ctx);
  discardStampedUsage(ctx.report);
}
function parsedBodyRefusal() {
  return new FartherShoreError(
    ErrorCode.RAW_BODY_UNAVAILABLE,
    "a body parser ran before the FartherShore middleware and kept no raw bytes; mount the middleware first"
  );
}

// src/adapters/express.ts
function createExpressMiddleware(fs, options = {}) {
  if (Object.hasOwn(options, "always")) {
    throw invalidConfiguration(
      "The `always` middleware option was removed in @farthershore/backend 0.24.0: every request is verified, and there is no pass-through mode. Remove the option."
    );
  }
  return (req, res, next) => {
    void runMiddleware(fs, options, req, res, next);
  };
}
async function runMiddleware(fs, options, req, res, next) {
  try {
    const { path, query } = splitUrl(req);
    if (fs.publicPath(path) === WEBHOOK_PATH) {
      if (req.method !== "POST") {
        res.setHeader(HTTP_HEADER_NAMES.allow, "POST");
        answer(res, ErrorCode.METHOD_NOT_ALLOWED);
        return;
      }
      const body2 = await webhookRawBody(req, fs.webhooks.maxBodyBytes);
      if (body2 === null) {
        answer(res, ErrorCode.RAW_BODY_UNAVAILABLE);
        return;
      }
      const response = await fs.webhooks.handleRaw({
        body: body2,
        headers: req.headers
      });
      res.status(response.status).json(await response.json());
      return;
    }
    const contentType = headerValue(req.headers, HTTP_HEADER_NAMES.contentType);
    const streamingExempt = isStreamingExempt(contentType);
    let body = null;
    let captured = null;
    if (!streamingExempt) {
      if (isUnread(req)) {
        await fs.proveSignature({
          method: req.method,
          path,
          query,
          headers: req.headers
        });
        captured = await readBounded(
          req,
          MAX_BODY_BYTES,
          ErrorCode.BODY_TOO_LARGE
        );
        body = captured;
      } else {
        if (req.rawBody === void 0 && holdsParsedBody(req.body)) {
          throw parsedBodyRefusal();
        }
        body = extractRawBody(req);
        if (isEmpty(body) && declaresBody(req.headers)) {
          throw parsedBodyRefusal();
        }
      }
    }
    const sink = expressResponseSink(res);
    const ctx = await fs.verifyRequest(
      {
        method: req.method,
        path,
        query,
        headers: req.headers,
        body,
        streamingExempt
      },
      { responseHeaders: sink.headers }
    );
    req.fartherShore = ctx;
    ABANDONS.set(req, () => {
      if (res.headersSent === true) return;
      sink.drop();
      abandonUsage(ctx);
    });
    settleMeterOnClose(res, ctx, fs.logger);
    if (captured !== null && !handBack(req, res, captured, contentType)) return;
    stripFartherShoreHeaders(req);
    next();
  } catch (error) {
    fail2(res, error, options, req, fs.logger);
  }
}
function expressResponseSink(res) {
  const stamped = /* @__PURE__ */ new Set();
  return {
    headers: {
      canStampHeaders: () => res.headersSent !== true,
      onFinish: (listener) => {
        res.on?.("close", listener);
      },
      stampHeaders: (headers) => {
        for (const [name, value] of Object.entries(headers)) {
          res.setHeader(name, value);
          stamped.add(name);
        }
      }
    },
    drop: () => {
      for (const name of stamped) res.removeHeader?.(name);
      stamped.clear();
    }
  };
}
var ABANDONS = /* @__PURE__ */ new WeakMap();
function isEmpty(body) {
  return body === null || body.byteLength === 0;
}
function answer(res, code) {
  res.status(statusForCode(code)).json({ error: code });
}
function settleMeterOnClose(res, ctx, logger) {
  if (typeof res.on !== "function") return;
  res.on("close", () => {
    void settleStreamMeter(ctx).then(
      (result) => {
        if (result && !result.ok && !result.deliveryAttempted) {
          safeWarn(
            () => logger.warn("stream usage was not recorded: not_recorded")
          );
        }
      },
      (error) => {
        let code = "not_recorded";
        if (error instanceof FartherShoreError && typeof error.code === "string")
          code = error.code;
        safeWarn(() => logger.warn(`stream usage was not recorded: ${code}`));
      }
    );
  });
}
function refusalOf(error) {
  if (error instanceof FartherShoreError && error.status !== null) {
    return {
      code: error.code,
      status: error.status,
      // public-vocabulary-allow(*.message): server-side log detail only; the response body is { error: <code> }.
      message: error.message || error.code,
      details: error.details ?? {}
    };
  }
  let message = ErrorCode.BAD_SIGNATURE;
  if (error instanceof Error && error.message) message = error.message;
  return {
    code: ErrorCode.BAD_SIGNATURE,
    status: statusForCode(ErrorCode.BAD_SIGNATURE),
    message,
    details: {}
  };
}
function fail2(res, error, options, req, logger) {
  const refusal = refusalOf(error);
  if (refusal.code === ErrorCode.BODY_HASH_MISMATCH && parsedWithoutBytes(req)) {
    refusal.message += " (a body parser ran before fs.middleware(), so the signed bytes are gone: mount fs.middleware() first, or keep them as req.rawBody)";
  }
  const report = options.onVerificationError ?? ((d) => {
    safeWarn(
      () => logger.warn(
        `[farthershore] request rejected (${d.code}): ${d.message}`
      )
    );
  });
  res.status(refusal.status).json({ error: refusal.code, ...refusal.details });
  safeWarn(() => {
    report({
      code: refusal.code,
      // public-vocabulary-allow(*.message): handed to the server-side hook or logger, never to the caller.
      message: refusal.message,
      status: refusal.status,
      method: req.method ?? "",
      path: splitUrl(req).path
    });
  });
}
function stripFartherShoreHeaders(req) {
  const headers = req.headers;
  for (const name of Object.keys(headers)) {
    if (name.toLowerCase().startsWith(FS_HEADER_PREFIX)) {
      delete headers[name];
    }
  }
  const withRaw = req;
  const raw = withRaw.rawHeaders;
  if (Array.isArray(raw)) {
    const cleaned = [];
    for (let i = 0; i < raw.length; i += 2) {
      const key = raw[i];
      const value = raw[i + 1];
      if (typeof key !== "string" || value === void 0) continue;
      if (key.toLowerCase().startsWith(FS_HEADER_PREFIX)) continue;
      cleaned.push(key, value);
    }
    withRaw.rawHeaders = cleaned;
  }
}
function createExpressHandler(optionsOrHandler, maybeHandler) {
  let options = {};
  let handler = maybeHandler;
  if (typeof optionsOrHandler === "function") {
    handler = optionsOrHandler;
  } else {
    options = optionsOrHandler;
  }
  if (typeof handler !== "function") {
    throw invalidConfiguration(
      "fs.handler(options, cb) requires a handler callback"
    );
  }
  const callback = handler;
  return (req, res, next) => {
    let verified;
    try {
      const ctx = req.fartherShore;
      if (!ctx) throw unverifiedContext();
      const withPrincipal = requirePrincipal(ctx);
      if (!withPrincipal.signedContext) throw unverifiedContext();
      verified = withPrincipal;
    } catch (error) {
      failHandler(req, res, next, error);
      return;
    }
    void Promise.resolve().then(() => {
      if (options.permission !== void 0) {
        requirePrincipal(verified, { permission: options.permission });
      }
      return callback(
        verified,
        req,
        res,
        next
      );
    }).catch((error) => failHandler(req, res, next, error));
  };
}
function unverifiedContext() {
  return new FartherShoreError(
    ErrorCode.CONTEXT_UNVERIFIED,
    "the request has no verified context: mount fs.middleware() before fs.handler()"
  );
}
function failHandler(req, res, next, error) {
  if (res.headersSent === true) {
    next(error);
    return;
  }
  if (isSdkErrorFromAnyBundle(error) && error.status !== null) {
    res.status(error.status).json({ error: error.code, ...error.details ?? {} });
    return;
  }
  if (isFailure(error)) ABANDONS.get(req)?.();
  next(error);
}
function isUnread(req) {
  return typeof req[Symbol.asyncIterator] === "function" && req.rawBody === void 0 && req.readableEnded !== true && req.readableDidRead !== true;
}
function handBack(req, res, bytes, contentType) {
  req.rawBody = bytes;
  if (bytes.byteLength === 0) return true;
  try {
    req.body = parseCapturedBody(contentType, bytes);
    return true;
  } catch {
    answer(res, ErrorCode.INVALID_JSON);
    return false;
  }
}
function splitUrl(req) {
  const raw = req.originalUrl ?? req.url ?? req.path ?? "/";
  const qIndex = raw.indexOf("?");
  if (qIndex === -1) return { path: raw, query: "" };
  return { path: raw.slice(0, qIndex), query: raw.slice(qIndex + 1) };
}
function isStreamingExempt(contentType) {
  return isStreamingExemptContentType(contentType);
}
function parsedWithoutBytes(req) {
  const body = req.body;
  return req.rawBody === void 0 && typeof body === "object" && body !== null && !(body instanceof Uint8Array);
}
function extractRawBody(req) {
  const raw = req.rawBody;
  if (raw instanceof Uint8Array) return raw;
  if (raw) return new Uint8Array(raw);
  const body = req.body;
  if (body === void 0 || body === null) return null;
  if (typeof body === "string") return new TextEncoder().encode(body);
  if (body instanceof Uint8Array) return body;
  return new Uint8Array(0);
}
function headerValue(headers, name) {
  const value = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}
async function webhookRawBody(req, maxBodyBytes = WEBHOOK_MAX_BODY_BYTES) {
  if (req.rawBody !== void 0 || typeof req.body === "string" || req.body instanceof Uint8Array) {
    return extractRawBody(req);
  }
  if (req.body !== void 0 || !req[Symbol.asyncIterator]) return null;
  return readBounded(
    req,
    maxBodyBytes,
    ErrorCode.PAYLOAD_TOO_LARGE
  );
}
async function readBounded(stream, maxBytes, tooLarge) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.byteLength;
    if (size > maxBytes) {
      throw new FartherShoreError(
        tooLarge,
        `request body exceeds the ${maxBytes}-byte limit`
      );
    }
    chunks.push(chunk);
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}
export {
  createExpressHandler,
  createExpressMiddleware
};
