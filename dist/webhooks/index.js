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
var WebhookOutcome = {
  HANDLED: "handled",
  IGNORED: "ignored",
  UNKNOWN_TYPE: "unknown_type",
  DUPLICATE: "duplicate"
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
var PRODUCT_EVENT_LIMITS = {
  inBandCount: 20,
  inBandBytes: 8 * 1024,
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
var SECRET_KEY_PREFIXES = {
  live: "fsrt_live_",
  test: "fsrt_test_"
};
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
var WEBHOOK_SIGNING_HEADER_NAMES = {
  signature: "x-fs-webhook-signature",
  certificate: "x-fs-certificate",
  webhookId: "x-fs-webhook-id",
  timestamp: "x-fs-webhook-timestamp",
  keyIds: "x-fs-key-ids"
};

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
function invalidConfiguration(message) {
  return new FartherShoreError(ErrorCode.INVALID_CONFIGURATION, message);
}
var PUBLIC_ERROR_CODES = new Set(
  Object.values(ErrorCode)
);
function isFartherShoreError(error) {
  if (!(error instanceof FartherShoreError)) return false;
  const code = error.code;
  return typeof code === "string" && PUBLIC_ERROR_CODES.has(code);
}

// src/core/logger.ts
var consoleLogger = {
  warn(message, fields) {
    if (fields === void 0) {
      console.warn(message);
      return;
    }
    console.warn("%s", message, fields);
  }
};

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
async function hashBody(body) {
  const bytes = new Uint8Array(body);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return toHex(new Uint8Array(digest));
}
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
function toHex(bytes) {
  let out = "";
  for (const b of bytes)
    out += b.toString(16).padStart(2, "0");
  return out;
}

// ../contracts/dist/request-signing-v2.js
var REQUEST_SIGNING_V2_WINDOW_SECONDS = 60;
var REQUEST_SIGNING_V2_CLOCK_SKEW_SECONDS = 5;
var PLATFORM_CERTIFICATE_MAX_LIFETIME_SECONDS = 7 * 24 * 60 * 60;
var REQUEST_SIGNING_V2_MAX_KEY_IDS = 16;
var REQUEST_SIGNING_V2_ERROR_CODES = {
  /** The certificate is missing, malformed, badly signed, or the wrong purpose. */
  certificateInvalid: "certificate_invalid",
  /** The certificate is outside its validity window, or longer than allowed. */
  certificateExpired: "certificate_expired",
  /** The certificate names a root this SDK release does not pin. */
  unknownPlatformRoot: "unknown_platform_root",
  /** The signature is missing, malformed, or does not verify. */
  badSignature: "bad_signature",
  /** The timestamp is outside the signed window. */
  expiredSignature: "expired_signature",
  /** This process's secret key is not among the signed key ids. */
  keyNotAuthorized: "key_not_authorized",
  /** The request was signed for another backend. */
  backendMismatch: "backend_mismatch",
  /** The request was signed for another environment. */
  environmentMismatch: "environment_mismatch",
  /** The request was signed for another business. */
  businessMismatch: "business_mismatch",
  /** The recomputed body hash differs from the signed one. */
  bodyHashMismatch: "body_hash_mismatch"
};
var LINE = "\n";
var KV = ":";
var HEX_64 = /^[0-9a-f]{64}$/;
var KID = /^[A-Za-z0-9._-]{1,64}$/;
var B64URL = /^[A-Za-z0-9_-]+$/;
var ED25519 = "Ed25519";
function b64urlEncode(bytes) {
  let binary = "";
  for (const byte of bytes)
    binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64urlDecode(text) {
  if (text === "" || !B64URL.test(text))
    return null;
  try {
    const padded = text.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - text.length % 4) % 4);
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1)
      out[i] = binary.charCodeAt(i);
    return b64urlEncode(out) === text ? out : null;
  } catch {
    return null;
  }
}
function toHex2(bytes) {
  let out = "";
  for (const byte of bytes)
    out += byte.toString(16).padStart(2, "0");
  return out;
}
function assertLineValue(field, value) {
  if (value.includes(LINE) || value.includes("\r")) {
    throw new Error(`${field} must not contain a line break`);
  }
}
function isSafeNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}
function serializeLines(order, values) {
  return order.map((field) => {
    const value = values[field];
    assertLineValue(field, value);
    return `${field}${KV}${value}`;
  }).join(LINE);
}
function parseLines(order, text) {
  const lines = text.split(LINE);
  if (lines.length !== order.length)
    return null;
  const out = {};
  for (let i = 0; i < order.length; i += 1) {
    const line = lines[i];
    const prefix = `${order[i]}${KV}`;
    if (!line.startsWith(prefix) || line.includes("\r"))
      return null;
    out[order[i]] = line.slice(prefix.length);
  }
  return out;
}
async function secretKeyId(secret) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(secret));
  return toHex2(new Uint8Array(digest));
}
async function importRawEd25519PublicKey(publicKeyB64Url) {
  const raw = b64urlDecode(publicKeyB64Url);
  if (raw === null || raw.length !== 32)
    return null;
  try {
    return await crypto.subtle.importKey("raw", raw, { name: ED25519 }, false, [
      "verify"
    ]);
  } catch {
    return null;
  }
}
async function ed25519Verify(publicKeyB64Url, signatureB64Url, message) {
  const key = await importRawEd25519PublicKey(publicKeyB64Url);
  const signature = b64urlDecode(signatureB64Url);
  if (key === null || signature === null || signature.length !== 64) {
    return false;
  }
  return crypto.subtle.verify(ED25519, key, signature, new TextEncoder().encode(message));
}
var PLATFORM_CERTIFICATE_FIELDS = [
  "fs-certificate",
  "purpose",
  "kid",
  "public-key",
  "not-before",
  "not-after",
  "root-kid"
];
var CERTIFICATE_VERSION = "1";
var PURPOSES = ["request", "webhook"];
function parsePlatformCertificate(wire) {
  const parts = wire.split(".");
  if (parts.length !== 2)
    return null;
  const textBytes = b64urlDecode(parts[0]);
  if (textBytes === null)
    return null;
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(textBytes);
  } catch {
    return null;
  }
  const fields = parseLines(PLATFORM_CERTIFICATE_FIELDS, text);
  if (fields === null || fields["fs-certificate"] !== CERTIFICATE_VERSION) {
    return null;
  }
  const purpose = fields.purpose;
  const notBefore = /^(0|[1-9][0-9]*)$/.test(fields["not-before"]) ? Number(fields["not-before"]) : NaN;
  const notAfter = /^(0|[1-9][0-9]*)$/.test(fields["not-after"]) ? Number(fields["not-after"]) : NaN;
  if (!PURPOSES.includes(purpose) || !KID.test(fields.kid) || !KID.test(fields["root-kid"]) || !isSafeNonNegativeInteger(notBefore) || !isSafeNonNegativeInteger(notAfter)) {
    return null;
  }
  return {
    claims: {
      purpose,
      kid: fields.kid,
      publicKey: fields["public-key"],
      notBefore,
      notAfter,
      rootKid: fields["root-kid"]
    },
    text,
    signature: parts[1]
  };
}
async function verifyPlatformCertificate(input) {
  const codes = REQUEST_SIGNING_V2_ERROR_CODES;
  const parsed = parsePlatformCertificate(input.certificate);
  if (parsed === null)
    return { ok: false, code: codes.certificateInvalid };
  const root = input.roots.find((r) => r.kid === parsed.claims.rootKid);
  if (root === void 0)
    return { ok: false, code: codes.unknownPlatformRoot };
  if (!await ed25519Verify(root.publicKey, parsed.signature, parsed.text)) {
    return { ok: false, code: codes.certificateInvalid };
  }
  if (parsed.claims.purpose !== input.purpose) {
    return { ok: false, code: codes.certificateInvalid };
  }
  if (await importRawEd25519PublicKey(parsed.claims.publicKey) === null) {
    return { ok: false, code: codes.certificateInvalid };
  }
  const { notBefore, notAfter } = parsed.claims;
  const skew = REQUEST_SIGNING_V2_CLOCK_SKEW_SECONDS;
  if (notAfter <= notBefore || notAfter - notBefore > PLATFORM_CERTIFICATE_MAX_LIFETIME_SECONDS || input.now < notBefore - skew || input.now > notAfter + skew) {
    return { ok: false, code: codes.certificateExpired };
  }
  return { ok: true, claims: parsed.claims };
}
function canonicalizeKeyIds(keyIds) {
  if (keyIds.length === 0 || keyIds.length > REQUEST_SIGNING_V2_MAX_KEY_IDS) {
    throw new Error(`keyIds must list 1 to ${REQUEST_SIGNING_V2_MAX_KEY_IDS} key ids`);
  }
  const sorted = [...keyIds].sort();
  for (let i = 0; i < sorted.length; i += 1) {
    if (!HEX_64.test(sorted[i]))
      throw new Error("malformed key id");
    if (i > 0 && sorted[i] === sorted[i - 1])
      throw new Error("duplicate key id");
  }
  return sorted.join(",");
}
function parseKeyIdsHeader(value) {
  const ids = value.split(",");
  try {
    return canonicalizeKeyIds(ids) === value ? ids : null;
  } catch {
    return null;
  }
}
var WEBHOOK_SIGNING_FIELDS_V2 = [
  "fs-webhook",
  "webhook-id",
  "timestamp",
  "business-id",
  "environment-id",
  "event-type",
  "body-hash",
  "key-ids",
  "certificate-kid"
];
function buildWebhookSigningStringV2(input) {
  if (!isSafeNonNegativeInteger(input.timestamp)) {
    throw new Error("timestamp must be a non-negative integer");
  }
  if (!HEX_64.test(input.bodyHash))
    throw new Error("malformed bodyHash");
  if (!KID.test(input.certificateKid))
    throw new Error("malformed certificateKid");
  return serializeLines(WEBHOOK_SIGNING_FIELDS_V2, {
    "fs-webhook": "2",
    "webhook-id": input.webhookId,
    timestamp: String(input.timestamp),
    "business-id": input.businessId,
    "environment-id": input.environmentId,
    "event-type": input.eventType,
    "body-hash": input.bodyHash,
    "key-ids": canonicalizeKeyIds(input.keyIds),
    "certificate-kid": input.certificateKid
  });
}
async function verifyWebhookV2(input) {
  const codes = REQUEST_SIGNING_V2_ERROR_CODES;
  const certificate = await verifyPlatformCertificate({
    certificate: input.certificate,
    roots: input.roots,
    purpose: "webhook",
    now: input.now
  });
  if (!certificate.ok)
    return certificate;
  if (input.signed.certificateKid !== certificate.claims.kid) {
    return { ok: false, code: codes.badSignature };
  }
  let canonical;
  try {
    canonical = buildWebhookSigningStringV2(input.signed);
  } catch {
    return { ok: false, code: codes.badSignature };
  }
  if (!await ed25519Verify(certificate.claims.publicKey, input.signature, canonical)) {
    return { ok: false, code: codes.badSignature };
  }
  const age = input.now - input.signed.timestamp;
  if (age > REQUEST_SIGNING_V2_WINDOW_SECONDS + REQUEST_SIGNING_V2_CLOCK_SKEW_SECONDS || age < -REQUEST_SIGNING_V2_CLOCK_SKEW_SECONDS) {
    return { ok: false, code: codes.expiredSignature };
  }
  if (input.recomputedBodyHash !== input.signed.bodyHash) {
    return { ok: false, code: codes.bodyHashMismatch };
  }
  if (!input.signed.keyIds.includes(input.ownKeyId)) {
    return { ok: false, code: codes.keyNotAuthorized };
  }
  return { ok: true, signed: input.signed };
}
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
var hashBody2 = hashBody;
var PINNED_PLATFORM_ROOTS = [
  ...PLATFORM_ROOT_KEYS.stage,
  ...PLATFORM_ROOT_KEYS.production
];
var secretKeyId2 = secretKeyId;
var parseKeyIdsHeader2 = parseKeyIdsHeader;
async function checkWebhookV2(input) {
  const result = await verifyWebhookV2(input);
  if (result.ok) return { ok: true };
  return { ok: false, code: result.code };
}

// src/webhooks/index.ts
async function verifyWebhook(input) {
  try {
    return await verifyWebhookFor(
      input,
      await secretKeyId2(input.secretKey),
      input.roots ?? PINNED_PLATFORM_ROOTS
    );
  } catch {
    return refusal(WebhookVerificationReason.NO_MATCHING_SIGNATURE, "error");
  }
}
function refusal(reason, detail) {
  return { ok: false, reason, detail };
}
function headerOf(headers, name) {
  if (headers instanceof Headers) return headers.get(name) ?? void 0;
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== wanted) continue;
    if (Array.isArray(value)) return value[0];
    return value;
  }
  return void 0;
}
var V2_WEBHOOK_REASONS = {
  expired_signature: WebhookVerificationReason.TIMESTAMP_OUT_OF_TOLERANCE
};
async function verifyWebhookFor(input, ownKeyId, roots) {
  const h = WEBHOOK_SIGNING_HEADER_NAMES;
  const signature = headerOf(input.headers, h.signature);
  const certificate = headerOf(input.headers, h.certificate);
  const id = headerOf(input.headers, h.webhookId);
  const timestampRaw = headerOf(input.headers, h.timestamp);
  const keyIdsRaw = headerOf(input.headers, h.keyIds);
  if (!signature || !certificate || !id || !timestampRaw || !keyIdsRaw) {
    return refusal(
      WebhookVerificationReason.MISSING_HEADERS,
      WebhookVerificationReason.MISSING_HEADERS
    );
  }
  if (!/^\d{1,12}$/.test(timestampRaw)) {
    return refusal(WebhookVerificationReason.INVALID_TIMESTAMP, "timestamp");
  }
  const keyIds = parseKeyIdsHeader2(keyIdsRaw);
  if (!keyIds) {
    return refusal(WebhookVerificationReason.MISSING_HEADERS, "key_ids");
  }
  const claims = envelopeClaims(input.body);
  if (!claims) {
    return refusal(
      WebhookVerificationReason.NO_MATCHING_SIGNATURE,
      "malformed_body"
    );
  }
  let bytes = input.body;
  if (typeof bytes === "string") bytes = new TextEncoder().encode(bytes);
  const bodyHash = await hashBody2(bytes);
  const timestamp = Number(timestampRaw);
  const result = await checkWebhookV2({
    signed: {
      webhookId: id,
      timestamp,
      businessId: claims.businessId,
      environmentId: claims.environmentId ?? "",
      eventType: claims.type,
      bodyHash,
      keyIds,
      certificateKid: certificateKidOf(certificate)
    },
    signature,
    certificate,
    recomputedBodyHash: bodyHash,
    ownKeyId,
    roots,
    now: (input.now ?? Date.now)() / 1e3
  });
  if (!result.ok) {
    return refusal(
      V2_WEBHOOK_REASONS[result.code] ?? WebhookVerificationReason.NO_MATCHING_SIGNATURE,
      result.code
    );
  }
  return { ok: true, id, timestamp, ...claims };
}
function envelopeClaims(body) {
  let parsed;
  try {
    parsed = JSON.parse(bodyText(body));
  } catch {
    return null;
  }
  if (parsed === null || typeof parsed !== "object") return null;
  const event = parsed;
  const environmentId = event.environmentId ?? null;
  if (typeof event.businessId !== "string" || typeof event.type !== "string" || environmentId !== null && typeof environmentId !== "string") {
    return null;
  }
  return { businessId: event.businessId, environmentId, type: event.type };
}
function certificateKidOf(certificate) {
  try {
    const text = base64UrlText(certificate.split(".")[0] ?? "");
    return /^kid:(.*)$/m.exec(text)?.[1] ?? "";
  } catch {
    return "";
  }
}
var EVENT_TYPES = new Set(
  Object.values(WebhookEventType)
);
function isWebhookEventType(value) {
  return typeof value === "string" && EVENT_TYPES.has(value);
}
var WebhookSettlement = {
  PROCESSED: WebhookClaimState.PROCESSED,
  RELEASE: "release"
};
var WEBHOOK_MAX_BODY_BYTES = 1024 * 1024;
var WEBHOOK_REJECTED = "rejected";
function statusBodyFor(outcome) {
  switch (outcome.kind) {
    case WEBHOOK_REJECTED:
      return { error: outcome.rejection.reason };
    case ErrorCode.HANDLER_ERROR:
    case ErrorCode.STORE_UNAVAILABLE:
    case ErrorCode.IN_FLIGHT:
      return { error: outcome.kind, id: outcome.id };
    default:
      return { ok: true, kind: outcome.kind, id: outcome.id };
  }
}
function errorText(error) {
  if (error instanceof Error) return error.message;
  return String(error);
}
function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { [HTTP_HEADER_NAMES.contentType]: JSON_CONTENT_TYPE }
  });
}
function bodySize(body) {
  if (typeof body === "string") return new TextEncoder().encode(body).length;
  return body.byteLength;
}
function bodyText(body) {
  if (typeof body === "string") return body;
  return new TextDecoder().decode(body);
}
async function readBoundedRequestBody(request, limit) {
  const declared = request.headers.get(HTTP_HEADER_NAMES.contentLength);
  if (declared !== null && /^\d+$/.test(declared) && Number(declared) > limit) {
    return null;
  }
  if (!request.body) return new Uint8Array(0);
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel().catch(() => void 0);
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return out;
}
function readRawBody(req) {
  const raw = req.rawBody;
  if (raw !== void 0) return raw;
  if (typeof req.body === "string") return req.body;
  if (req.body instanceof Uint8Array) return req.body;
  return null;
}
function createWebhookHandler(options) {
  const secretKey = options.secretKey;
  if (typeof secretKey !== "string" || !Object.values(SECRET_KEY_PREFIXES).some(
    (prefix) => secretKey.startsWith(prefix) && secretKey.length > prefix.length
  )) {
    throw invalidConfiguration(
      "createWebhookHandler: pass `secretKey`, this backend's FS_SECRET_KEY"
    );
  }
  const keyId = secretKeyId2(secretKey);
  const roots = options.roots ?? PINNED_PLATFORM_ROOTS;
  const now = options.now ?? (() => Date.now());
  const store = options.nonceStore;
  const maxBodyBytes = options.maxBodyBytes ?? WEBHOOK_MAX_BODY_BYTES;
  const logger = options.logger ?? consoleLogger;
  const runObserver = (fn, arg) => {
    if (!fn) return;
    try {
      const result = fn(arg);
      if (result != null && typeof result.then === "function") {
        void result.catch(() => {
        });
      }
    } catch {
    }
  };
  const notifyRejected = (rejection) => runObserver(options.onRejected, rejection);
  async function handle(input) {
    if (bodySize(input.body) > maxBodyBytes) {
      const rejection = {
        reason: ErrorCode.PAYLOAD_TOO_LARGE,
        limitBytes: maxBodyBytes
      };
      notifyRejected(rejection);
      return { status: 413, kind: WEBHOOK_REJECTED, rejection };
    }
    const verified = await verifyWebhookFor(
      { body: input.body, headers: input.headers, now },
      await keyId,
      roots
    );
    if (!verified.ok) {
      const rejection = { reason: verified.reason };
      if (verified.detail) rejection.detail = verified.detail;
      notifyRejected(rejection);
      let status = 401;
      if (verified.reason === WebhookVerificationReason.MISSING_HEADERS) {
        status = 400;
      }
      return { status, kind: WEBHOOK_REJECTED, rejection };
    }
    let parsed;
    try {
      parsed = JSON.parse(bodyText(input.body));
    } catch {
      const rejection = { reason: ErrorCode.INVALID_JSON };
      notifyRejected(rejection);
      return { status: 400, kind: WEBHOOK_REJECTED, rejection };
    }
    const envelope = parsed;
    if (!envelope || typeof envelope !== "object" || typeof envelope.id !== "string" || typeof envelope.type !== "string") {
      const rejection = {
        reason: ErrorCode.INVALID_ENVELOPE,
        detail: "body must be an object with string `id` and `type`"
      };
      notifyRejected(rejection);
      return { status: 400, kind: WEBHOOK_REJECTED, rejection };
    }
    if (envelope.id !== verified.id) {
      const rejection = {
        reason: ErrorCode.INVALID_ENVELOPE,
        detail: "body `id` does not match the signed webhook-id header"
      };
      notifyRejected(rejection);
      return { status: 400, kind: WEBHOOK_REJECTED, rejection };
    }
    const type = envelope.type;
    const id = envelope.id;
    const warnFailed = (what, error) => safeWarn(
      () => logger.warn(
        `[farthershore] webhook ${id} (${type}): ${what} failed: ${errorText(error)}`
      )
    );
    const delivery = {
      webhookId: id,
      signedAt: new Date(verified.timestamp * 1e3)
    };
    if (isWebhookEventType(type)) {
      const problem = envelopeShapeProblem(envelope);
      if (problem) {
        const rejection = {
          reason: ErrorCode.INVALID_ENVELOPE,
          detail: problem
        };
        notifyRejected(rejection);
        return { status: 400, kind: WEBHOOK_REJECTED, rejection };
      }
    }
    let token;
    if (store) {
      let claim;
      try {
        claim = await store.claim(id);
      } catch (error) {
        warnFailed("nonceStore.claim", error);
        return { status: 503, kind: ErrorCode.STORE_UNAVAILABLE, id, type };
      }
      if (claim.outcome === WebhookClaimState.PROCESSED) {
        runObserver(options.onDuplicate, { id, type });
        return { status: 200, kind: WebhookOutcome.DUPLICATE, id, type };
      }
      if (claim.outcome === WebhookClaimState.IN_FLIGHT) {
        return { status: 503, kind: ErrorCode.IN_FLIGHT, id, type };
      }
      if (claim.outcome === WebhookClaimState.FRESH && typeof claim.token === "string") {
        token = claim.token;
      }
    }
    const settle = async (outcome) => {
      if (!store || token === void 0) return;
      try {
        await store.settle(id, token, outcome);
      } catch (error) {
        warnFailed("nonceStore.settle", error);
      }
    };
    if (!isWebhookEventType(type)) {
      try {
        await options.onUnknown?.({ id, type, body: parsed });
      } catch (error) {
        warnFailed("onUnknown", error);
      }
      await settle(WebhookSettlement.PROCESSED);
      return { status: 200, kind: WebhookOutcome.UNKNOWN_TYPE, id, type };
    }
    const handler = options.on[type];
    if (!handler) {
      await settle(WebhookSettlement.PROCESSED);
      return { status: 200, kind: WebhookOutcome.IGNORED, id, type };
    }
    try {
      const event = envelope;
      await handler(
        {
          ...event,
          environment: {
            ...event.environment,
            isProduction: event.environmentId === null
          }
        },
        delivery
      );
    } catch (error) {
      await settle(WebhookSettlement.RELEASE);
      warnFailed("handler", error);
      return { status: 500, kind: ErrorCode.HANDLER_ERROR, id, type, error };
    }
    await settle(WebhookSettlement.PROCESSED);
    return { status: 200, kind: WebhookOutcome.HANDLED, id, type };
  }
  return {
    handle,
    async fetch(request) {
      const body = await readBoundedRequestBody(request, maxBodyBytes);
      if (body === null) {
        const rejection = {
          reason: ErrorCode.PAYLOAD_TOO_LARGE,
          limitBytes: maxBodyBytes
        };
        notifyRejected(rejection);
        return jsonResponse({ error: rejection.reason }, 413);
      }
      const outcome = await handle({ body, headers: request.headers });
      return jsonResponse(statusBodyFor(outcome), outcome.status);
    },
    express() {
      return async (req, res) => {
        const body = readRawBody(req);
        if (body === null) {
          const rejection = {
            reason: ErrorCode.RAW_BODY_UNAVAILABLE,
            detail: "raw body unavailable \u2014 mount express.raw({ type: '*/*' }) before this handler or set req.rawBody"
          };
          notifyRejected(rejection);
          res.status(400).json({ error: rejection.reason, detail: rejection.detail });
          return;
        }
        const outcome = await handle({ body, headers: req.headers });
        res.status(outcome.status).json(statusBodyFor(outcome));
      };
    }
  };
}
function envelopeShapeProblem(envelope) {
  if (typeof envelope.createdAt !== "string" || envelope.createdAt.length === 0) {
    return "`createdAt` must be an ISO-8601 string";
  }
  if (Number.isNaN(Date.parse(envelope.createdAt))) {
    return "`createdAt` is not a parseable timestamp";
  }
  if (typeof envelope.businessId !== "string" || envelope.businessId.length === 0) {
    return "`businessId` must be a non-empty string";
  }
  if (envelope.environmentId !== null && typeof envelope.environmentId !== "string") {
    return "`environmentId` must be a string or null";
  }
  if (typeof envelope.data !== "object" || envelope.data === null || Array.isArray(envelope.data)) {
    return "`data` must be an object";
  }
  const environment = envelope.environment;
  if (!environment || typeof environment !== "object" || environment.id !== envelope.environmentId || typeof environment.slug !== "string" || !environment.slug || typeof environment.name !== "string" || !environment.name || !ENVIRONMENT_KINDS.has(environment.kind) || environment.branch !== null && typeof environment.branch !== "string" || environment.kind === EnvironmentKind.PRODUCTION !== (environment.id === null)) {
    return "`environment` must be a matching environment label";
  }
  const data = envelope.data;
  if (envelope.type === WebhookEventType.WEBHOOK_TEST) {
    if (typeof data.businessId !== "string" || typeof data.sentAt !== "string") {
      return "`webhook.test` data must carry `businessId` and `sentAt`";
    }
    return null;
  }
  const expected = DATA_FIELD_TYPES[envelope.type];
  for (const [key, kind] of Object.entries(expected)) {
    const value = data[key];
    if (value === void 0) continue;
    if (!DATA_FIELD_CHECKS[kind](value)) {
      return `\`data.${key}\` must be ${kind}`;
    }
  }
  return null;
}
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
function base64UrlText(value) {
  const base64 = value.replaceAll("-", "+").replaceAll("_", "/");
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}
export {
  DATA_FIELD_TYPES,
  DataFieldKind,
  ErrorCode,
  WEBHOOK_EVENT_HEADER,
  WEBHOOK_EVENT_NAMES,
  WEBHOOK_ID_HEADER,
  WEBHOOK_MAX_BODY_BYTES,
  WEBHOOK_REJECTED,
  WEBHOOK_SIGNATURE_HEADER,
  WEBHOOK_TIMESTAMP_HEADER,
  WebhookClaimState,
  WebhookEventType,
  WebhookOutcome,
  WebhookSettlement,
  WebhookVerificationReason,
  createWebhookHandler,
  isFartherShoreError,
  isWebhookEventType,
  readBoundedRequestBody,
  verifyWebhook
};
