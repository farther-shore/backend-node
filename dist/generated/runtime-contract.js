import { createRequire as __createRequire } from "node:module";const require=__createRequire(import.meta.url);

// src/generated/runtime-contract.ts
var RUNTIME_ERROR_CODES = {
  missingSignature: "missing_signature",
  malformedSignature: "malformed_signature",
  unknownKeyId: "unknown_key_id",
  jwksUnavailable: "jwks_unavailable",
  badSignature: "bad_signature",
  bodyHashMismatch: "body_hash_mismatch",
  routeMismatch: "route_mismatch",
  clockSkew: "clock_skew",
  expiredSignature: "expired_signature",
  replayedNonce: "replayed_nonce",
  bodyTooLarge: "body_too_large",
  environmentMismatch: "environment_mismatch",
  environmentUnknown: "environment_unknown",
  missingToken: "missing_token",
  invalidToken: "invalid_token",
  contextUnverified: "context_unverified",
  memberSubjectRequired: "member_subject_required",
  serviceSubjectRequired: "service_subject_required",
  surfaceNotAllowed: "surface_not_allowed"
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
    environmentVariable: "FS_SECRET_KEY",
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
    missingToken: "missing_token",
    invalidMeterKey: "invalid_meter_key",
    invalidMeterValue: "invalid_meter_value",
    invalidUnitsConsumed: "invalid_units_consumed"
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
