import { createRequire as __createRequire } from "node:module";const require=__createRequire(import.meta.url);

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
export {
  RUNTIME_BODY_HASH_CONTRACT,
  RUNTIME_ERROR_CODES,
  RUNTIME_RESPONSE_METERING_CONTRACT,
  isStreamingExemptContentType
};
