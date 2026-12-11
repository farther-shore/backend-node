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
  [ErrorCode.INVALID_CONFIGURATION]: null
};
function statusForCode(code) {
  return ERROR_CODE_STATUS[code];
}
var Transport = {
  RESPONSE_HEADERS: "in_band",
  POST_STREAM: "post_stream"
};
var SECRET_KEY_ENV = "FS_SECRET_KEY";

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

// src/core/errors.ts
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
      this.status = statusForCode(code);
    } else {
      this.status = options.status;
    }
    if (options.limitDescriptor !== void 0) {
      this.limitDescriptor = options.limitDescriptor;
    }
    if (options.details !== void 0) {
      this.details = options.details;
    }
  }
};

// src/response-metering.ts
var RESPONSE_METERING_HEADERS = RUNTIME_RESPONSE_METERING_CONTRACT.headers;
var METERING_PAYLOAD_HEADER = RESPONSE_METERING_HEADERS.payload;
var METERING_SIGNATURE_HEADER = RESPONSE_METERING_HEADERS.signature;
var METERING_TOKEN_HEADER = RESPONSE_METERING_HEADERS.token;
var MeteringError = class extends FartherShoreError {
  constructor(code, message) {
    super(code, message);
    this.name = "MeteringError";
  }
};
async function signPayload(payload, token) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(token),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, bytesOf(payload));
  return base64url(new Uint8Array(signature));
}
function bytesOf(payload) {
  if (typeof payload === "string") return new TextEncoder().encode(payload);
  return new Uint8Array(payload);
}
function base64url(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// src/core/units-consumed.ts
var MAX_UNITS_CONSUMED_ENTRIES = 16;
var SCALE = 9;
var MAX_WHOLE_DIGITS = 9;
var UNIT_KEY_RE = /^[A-Za-z0-9_-]{1,128}$/;
var DECIMAL_RE = /^(0|[1-9][0-9]{0,8})(?:\.([0-9]{1,9}))?$/;
var RESERVED_KEYS = new Set(
  Object.getOwnPropertyNames(Object.prototype).concat("prototype")
);
function invalid(message) {
  return new MeteringError(ErrorCode.INVALID_UNITS_CONSUMED, message);
}
function isUnitsConsumedKey(key) {
  return UNIT_KEY_RE.test(key) && !RESERVED_KEYS.has(key);
}
function isUnitsConsumedDecimal(value) {
  return typeof value === "string" && DECIMAL_RE.test(value);
}
function validateUnitsConsumed(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw invalid(
      'unitsConsumed must be an object of decimal strings, e.g. { credits: "12.5" }'
    );
  }
  const entries = Object.entries(input).sort(
    ([a], [b]) => compareKeys(a, b)
  );
  if (entries.length === 0) {
    throw invalid("unitsConsumed must name at least one usage unit");
  }
  if (entries.length > MAX_UNITS_CONSUMED_ENTRIES) {
    throw invalid(
      `unitsConsumed may name at most ${MAX_UNITS_CONSUMED_ENTRIES} usage units`
    );
  }
  const out = {};
  for (const [key, value] of entries) {
    if (!isUnitsConsumedKey(key)) {
      throw invalid(
        `unitsConsumed key ${JSON.stringify(key)} must be a usage unit key (1-128 letters, digits, underscores or hyphens)`
      );
    }
    if (!isUnitsConsumedDecimal(value)) {
      throw invalid(
        `unitsConsumed.${key} must be a non-negative decimal string with at most ${MAX_WHOLE_DIGITS} whole and ${SCALE} fractional digits (e.g. "12.5"); numbers are refused so no amount is rounded`
      );
    }
    out[key] = value;
  }
  return out;
}
function toSubUnits(value) {
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * 10n ** BigInt(SCALE) + BigInt(fraction.padEnd(SCALE, "0"));
}
function fromSubUnits(subUnits) {
  const base = 10n ** BigInt(SCALE);
  const fraction = (subUnits % base).toString().padStart(SCALE, "0").replace(/0+$/, "");
  const whole = (subUnits / base).toString();
  if (fraction === "") return whole;
  return `${whole}.${fraction}`;
}
function sumUnitsConsumed(...maps) {
  const totals = /* @__PURE__ */ new Map();
  for (const map of maps) {
    for (const [key, value] of Object.entries(map ?? {})) {
      totals.set(key, (totals.get(key) ?? 0n) + toSubUnits(value));
    }
  }
  if (totals.size === 0) return void 0;
  if (totals.size > MAX_UNITS_CONSUMED_ENTRIES) {
    throw invalid(
      `one request may report at most ${MAX_UNITS_CONSUMED_ENTRIES} usage units`
    );
  }
  const out = {};
  for (const key of [...totals.keys()].sort()) {
    const total = fromSubUnits(totals.get(key));
    if (!DECIMAL_RE.test(total)) {
      throw invalid(
        `unitsConsumed.${key} total exceeds ${MAX_WHOLE_DIGITS} whole digits`
      );
    }
    out[key] = total;
  }
  return out;
}
function compareKeys(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

// src/core/report.ts
var MEASUREMENTS_VERSION = 1;
var KEY_RE = /^[a-z0-9_]{1,64}$/;
var DIMENSION_VALUE_RE = /^[\w.:-]{1,128}$/;
function createReportFn(channels) {
  let stampedMeasurements = [];
  let stampedUnits;
  const hasStamped = () => stampedMeasurements.length > 0 || stampedUnits !== void 0;
  let inBandTail = Promise.resolve();
  let postStreamFinalized = false;
  let pendingPostStreamBatch = null;
  const deliverPostStream = async (reported, units) => {
    if (pendingPostStreamBatch) {
      if (pendingPostStreamBatch.measurements.length > 0 && reported.some(
        (measurement) => !dimsEqual(
          pendingPostStreamBatch.measurements[0]?.dims,
          measurement.dims
        )
      )) {
        return {
          ok: false,
          transport: Transport.POST_STREAM,
          reason: "dims conflict with this request's pending post-stream batch: the request receipt rates under ONE dims tuple"
        };
      }
      pendingPostStreamBatch.unitsConsumed = sumUnitsConsumed(
        pendingPostStreamBatch.unitsConsumed,
        units
      );
      pendingPostStreamBatch.measurements.push(...reported);
      return pendingPostStreamBatch.flush;
    }
    if (postStreamFinalized) {
      return {
        ok: false,
        transport: Transport.POST_STREAM,
        reason: "the served request already used its post-stream callback; report multiple meters in ONE call \u2014 ctx.report([a, b]) \u2014 or before the flush"
      };
    }
    if (hasStamped()) {
      return {
        ok: false,
        transport: Transport.POST_STREAM,
        reason: "this request already reported in-band; every report on one request must share the stamped aggregate (before the response is sent)"
      };
    }
    postStreamFinalized = true;
    const batch = {
      measurements: [...reported],
      unitsConsumed: units,
      flush: void 0
    };
    batch.flush = new Promise((resolve) => setTimeout(resolve, 0)).then(
      async () => {
        pendingPostStreamBatch = null;
        const delivery = {
          measurements: batch.measurements
        };
        if (batch.unitsConsumed) {
          delivery.unitsConsumed = batch.unitsConsumed;
        }
        const result = await channels.postStream(delivery);
        if (result.ok) {
          return { ok: true, transport: Transport.POST_STREAM };
        }
        return postStreamFailure(result);
      }
    );
    pendingPostStreamBatch = batch;
    return batch.flush;
  };
  const tryInBand = (reported, units) => {
    const run = inBandTail.then(async () => {
      const sink = channels.responseSink;
      if (!sink || !channels.request || !sink.canStampHeaders()) return null;
      if (postStreamFinalized) return null;
      if (stampedMeasurements.length > 0 && reported.some(
        (measurement) => !dimsEqual(stampedMeasurements[0].dims, measurement.dims)
      )) {
        return null;
      }
      const measurements = [...stampedMeasurements, ...reported];
      const unitsConsumed = sumUnitsConsumed(stampedUnits, units);
      const payload = buildInBandPayload(
        channels.request,
        measurements,
        unitsConsumed
      );
      const headers = await channels.computeHeaders(payload);
      if (Object.keys(headers).length === 0 || !sink.canStampHeaders()) {
        return null;
      }
      sink.stampHeaders(headers);
      stampedMeasurements = measurements;
      stampedUnits = unitsConsumed;
      return { ok: true, transport: Transport.RESPONSE_HEADERS };
    });
    inBandTail = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  };
  return async (input) => {
    const inputs = reportInputs(input);
    if (inputs.length === 0) {
      throw new MeteringError(
        ErrorCode.INVALID_METER_KEY,
        "report([]) is empty: a batched report needs at least one measurement"
      );
    }
    const measurements = inputs.filter((entry) => !isUnitsOnly(entry)).map(validateMeasurement);
    const units = sumUnitsConsumed(...inputs.map(validatedUnitsOf));
    for (const measurement of measurements) {
      if (!dimsEqual(measurements[0].dims, measurement.dims)) {
        throw new MeteringError(
          ErrorCode.INVALID_METER_VALUE,
          "a batched report carries ONE dims tuple: the request receipt rates under (route, dims), so mixed dims are unratable \u2014 report each dims tuple on its own request"
        );
      }
    }
    const inBand = await tryInBand(measurements, units);
    if (inBand) return inBand;
    return deliverPostStream(measurements, units);
  };
}
function postStreamFailure(result) {
  const failure = {
    ok: false,
    transport: Transport.POST_STREAM,
    reason: result.reason ?? "post-stream delivery failed"
  };
  if (result.code) failure.code = result.code;
  if (result.message) failure.message = result.message;
  if (result.status !== void 0) failure.status = result.status;
  return failure;
}
function reportInputs(input) {
  if (Array.isArray(input)) return input;
  return [input];
}
function validatedUnitsOf(entry) {
  if (entry.unitsConsumed === void 0) return void 0;
  return validateUnitsConsumed(entry.unitsConsumed);
}
function rawDimsUnitsOf(measurement) {
  let total = 0;
  for (const value of Object.values(measurement.values)) total += value;
  return { [measurement.meter]: total };
}
function buildInBandPayload(request, measurements, unitsConsumed) {
  const rawDimsUnits = {};
  for (const measurement of measurements) {
    for (const [meter, units] of Object.entries(rawDimsUnitsOf(measurement))) {
      rawDimsUnits[meter] = (rawDimsUnits[meter] ?? 0) + units;
    }
  }
  const payload = {
    method: request.method.toUpperCase(),
    path: request.path
  };
  if (measurements.length > 0) {
    payload.rawDimsUnits = rawDimsUnits;
    payload.measurementsVersion = MEASUREMENTS_VERSION;
    payload.measurements = measurements;
  }
  if (unitsConsumed) payload.unitsConsumed = unitsConsumed;
  return payload;
}
function isUnitsOnly(input) {
  return input !== null && typeof input === "object" && input.unitsConsumed !== void 0 && input.meter === void 0 && input.values === void 0 && input.dims === void 0;
}
function dimsEqual(left, right) {
  const l = Object.entries(left ?? {}).sort(byKey);
  const r = Object.entries(right ?? {}).sort(byKey);
  if (l.length !== r.length) return false;
  return l.every(([k, v], i) => r[i][0] === k && r[i][1] === v);
}
function byKey([a], [b]) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
function validateMeasurement(input) {
  if (!input || typeof input !== "object") {
    throw invalidKey(
      "report() requires a { meter, values } or { unitsConsumed } object"
    );
  }
  const measurement = {
    meter: assertKey(input.meter, "meter"),
    values: assertValues(input.values)
  };
  if (input.dims !== void 0) {
    const dims = assertDims(input.dims);
    if (Object.keys(dims).length > 0) measurement.dims = dims;
  }
  return measurement;
}
function assertValues(values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    throw invalidKey("report() requires a values object");
  }
  const entries = Object.entries(values).sort(byKey);
  if (entries.length === 0) {
    throw invalidKey("report() requires at least one measure in values");
  }
  const out = {};
  for (const [measure, value] of entries) {
    assertKey(measure, "measure");
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
      throw new MeteringError(
        ErrorCode.INVALID_METER_VALUE,
        `values.${measure} must be a non-negative safe integer`
      );
    }
    out[measure] = value;
  }
  return out;
}
function assertDims(dims) {
  if (!dims || typeof dims !== "object" || Array.isArray(dims)) {
    throw invalidKey("report() dims must be an object of dimension selectors");
  }
  const entries = Object.entries(dims).sort(byKey);
  const out = {};
  for (const [dimension, value] of entries) {
    assertKey(dimension, "dimension");
    if (typeof value !== "string" || !DIMENSION_VALUE_RE.test(value)) {
      throw invalidKey(
        `dims.${dimension} must be a 1-128 character selector value`
      );
    }
    out[dimension] = value;
  }
  return out;
}
function assertKey(value, label) {
  if (typeof value !== "string" || !KEY_RE.test(value)) {
    throw invalidKey(
      `${label} key ${JSON.stringify(value)} must be 1-64 lowercase alphanumeric characters or underscores`
    );
  }
  return value;
}
function invalidKey(message) {
  return new MeteringError(ErrorCode.INVALID_METER_KEY, message);
}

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
var HTTP_HEADER_NAMES = {
  accept: "accept",
  allow: "allow",
  authorization: "authorization",
  contentLength: "content-length",
  contentType: "content-type",
  retryAfter: "retry-after"
};
var JSON_CONTENT_TYPE = "application/json";
var BEARER_PREFIX = "Bearer ";
var MAX_BODY_BYTES = 10 * 1024 * 1024;

// src/core/deadline.ts
var DEADLINE_MS = {
  /** Boot-blocking; generous because it runs once and gates startup. */
  bootstrap: 1e4,
  /** On the inbound verification path — must not hold a request open. */
  jwks: 5e3,
  /** Signing-secret lookup on the webhook receipt path. */
  webhookSecrets: 5e3,
  /** Background economic report, retried by the caller. */
  metering: 1e4,
  /** Background attested usage callback. */
  postStreamUsage: 1e4,
  /** Best-effort heartbeat; never blocks anything. */
  health: 5e3,
  /** Boot-time route drift report; fail-open at the caller. */
  report: 1e4
};
var DeadlineExceededError = class extends Error {
  operation;
  constructor(operation, timeoutMs) {
    super(`${operation} exceeded its ${timeoutMs}ms deadline`);
    this.name = "TimeoutError";
    this.operation = operation;
  }
};
async function fetchWithDeadline(fetchImpl, input, init, operation, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEADLINE_MS[operation];
  const timeout = AbortSignal.timeout(timeoutMs);
  let signal = timeout;
  if (options.callerSignal) {
    signal = AbortSignal.any([options.callerSignal, timeout]);
  }
  try {
    return await fetchImpl(input, { ...init, signal });
  } catch (cause) {
    if (options.callerSignal?.aborted) throw cause;
    if (timeout.aborted) throw new DeadlineExceededError(operation, timeoutMs);
    throw cause;
  }
}

// src/core/trim-trailing-slashes.ts
function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value[end - 1] === "/") end -= 1;
  return value.slice(0, end);
}

// src/core/post-stream-usage.ts
var METER_KEY_RE = /^[a-z0-9_]{1,64}$/;
function deliveryErrorMessage(status, code, platformMessage) {
  if (!code) return `metering endpoint returned ${status}`;
  if (!platformMessage) return `metering endpoint returned ${status} ${code}`;
  return `metering endpoint returned ${status} ${code}: ${platformMessage}`;
}
var PostStreamDeliveryError = class extends Error {
  constructor(status, code, platformMessage) {
    super(deliveryErrorMessage(status, code, platformMessage));
    this.status = status;
    this.code = code;
    this.platformMessage = platformMessage;
    this.name = "PostStreamDeliveryError";
  }
  status;
  code;
  platformMessage;
};
var PostStreamUsageClient = class {
  config;
  endpoint;
  fetchImpl;
  newNonce;
  logger;
  sleep;
  retryDelaysMs;
  maxRetryDelayMs;
  constructor(options) {
    this.config = options.config;
    this.endpoint = resolveEndpoint(options.config.endpoint, options.coreUrl);
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.newNonce = options.newNonce ?? (() => crypto.randomUUID());
    this.logger = options.logger ?? ((message) => console.warn(message));
    this.sleep = options.sleep ?? sleep;
    this.retryDelaysMs = options.retryDelaysMs ?? [100, 250, 500];
    this.maxRetryDelayMs = options.maxRetryDelayMs ?? 1e4;
  }
  async reportUsage(input) {
    try {
      if (!this.config.enabled) throw new Error("metering is not enabled");
      if (!input.requestId) throw new Error("requestId is required");
      if (!input.subscriptionId) throw new Error("subscriptionId is required");
      const event = {
        requestId: input.requestId,
        subscriptionId: input.subscriptionId,
        nonce: this.newNonce(),
        // The token's `allowedMeters` scope is enforced on BOTH lanes
        // independently (P0-1): `meters` is the flat METER-keyed projection
        // (the billed lane), so its keys must be in scope regardless of
        // whether the measurement lane is also present; `measurements[].meter`
        // is scoped in validateMeasurements below.
        meters: validateAndSortUsage(input.meters, "meters", this.config, true)
      };
      if (input.unitsConsumed) {
        event.unitsConsumed = validateUnitsConsumed(input.unitsConsumed);
      }
      if (input.measureContext) {
        event.measureContext = input.measureContext;
      }
      if (input.measurementsVersion !== void 0) {
        event.measurementsVersion = input.measurementsVersion;
      }
      if (input.measurements) {
        event.measurements = this.validateMeasurements(input.measurements);
      }
      const body = JSON.stringify(event);
      const headerSignature = await signPayload(body, this.config.credential);
      for (let attempt = 0; ; attempt += 1) {
        let response;
        try {
          response = await fetchWithDeadline(
            this.fetchImpl,
            input.reportUrl || this.endpoint,
            {
              method: "POST",
              headers: {
                [HTTP_HEADER_NAMES.authorization]: `${BEARER_PREFIX}${this.config.credential}`,
                [HTTP_HEADER_NAMES.contentType]: JSON_CONTENT_TYPE,
                [HTTP_HEADER_NAMES.accept]: JSON_CONTENT_TYPE,
                [RUNTIME_RESPONSE_METERING_CONTRACT.headers.signature]: headerSignature
              },
              body
            },
            "postStreamUsage"
          );
        } catch (cause) {
          const delayMs2 = this.retryDelayForAttempt(
            this.retryDelaysMs,
            attempt,
            null
          );
          if (delayMs2 === null) throw cause;
          await this.sleep(delayMs2);
          continue;
        }
        if (response.ok) return { ok: true };
        const platformError = await readPlatformError(response);
        let delayMs = null;
        if (isRetryableStatus(response.status)) {
          delayMs = this.retryDelayForAttempt(
            this.retryDelaysMs,
            attempt,
            retryAfterMs(response.headers)
          );
        }
        if (delayMs === null) {
          throw new PostStreamDeliveryError(
            response.status,
            platformError.code,
            platformError.message
          );
        }
        await this.sleep(delayMs);
      }
    } catch (error) {
      let reason = String(error);
      if (error instanceof Error) reason = error.message;
      this.logger(`post-stream usage report skipped: ${reason}`);
      if (error instanceof PostStreamDeliveryError) {
        const failure = {
          ok: false,
          reason,
          status: error.status
        };
        if (error.code) failure.code = error.code;
        if (error.platformMessage) failure.message = error.platformMessage;
        return failure;
      }
      return { ok: false, reason };
    }
  }
  /** Enforce the token's meter scope + per-event bounds on the measurement lane. */
  validateMeasurements(measurements) {
    const allowed = this.config.allowedMeters;
    for (const measurement of measurements) {
      if (allowed.length > 0 && !allowed.includes(measurement.meter)) {
        throw new Error(
          `meter '${measurement.meter}' is not in the token's allowedMeters`
        );
      }
      for (const [measure, value] of Object.entries(measurement.values)) {
        if (this.config.perEventMax > 0 && value > this.config.perEventMax) {
          throw new Error(
            `measure '${measure}' value ${value} exceeds the per-event max ${this.config.perEventMax}`
          );
        }
      }
    }
    return measurements;
  }
  retryDelayForAttempt(schedule, attempt, retryAfterMs2) {
    const fallback = schedule[attempt];
    if (fallback === void 0) return null;
    if (retryAfterMs2 === null) return fallback;
    return Math.min(retryAfterMs2, this.maxRetryDelayMs);
  }
};
async function readPlatformError(response) {
  try {
    const body = await response.json();
    const platformError = {};
    if (typeof body.error?.code === "string") {
      platformError.code = body.error.code;
    }
    if (typeof body.error?.message === "string") {
      platformError.message = body.error.message;
    }
    return platformError;
  } catch {
    return {};
  }
}
function isRetryableStatus(status) {
  return status === 429 || status >= 500 && status <= 599;
}
function retryAfterMs(headers) {
  const raw = headers.get(HTTP_HEADER_NAMES.retryAfter);
  if (!raw) return null;
  const seconds = Number(raw);
  if (Number.isFinite(seconds) && seconds >= 0) return seconds * 1e3;
  const dateMs = Date.parse(raw);
  if (!Number.isFinite(dateMs)) return null;
  return Math.max(0, dateMs - Date.now());
}
function sleep(delayMs) {
  return new Promise((resolve) => setTimeout(resolve, delayMs));
}
function validateAndSortUsage(usage, label, config, enforceMeterScope) {
  const entries = Object.entries(usage).sort(([a], [b]) => compareKeys2(a, b));
  for (const [meter, qty] of entries) {
    if (!METER_KEY_RE.test(meter)) {
      throw new Error(
        `${label} key '${meter}' must be lowercase alphanumeric with underscores`
      );
    }
    if (!Number.isFinite(qty) || qty < 0) {
      throw new Error(`${label}.${meter} must be a non-negative finite number`);
    }
    if (enforceMeterScope && config.allowedMeters.length > 0 && !config.allowedMeters.includes(meter)) {
      throw new Error(`meter '${meter}' is not in the token's allowedMeters`);
    }
    if (enforceMeterScope && config.perEventMax > 0 && qty > config.perEventMax) {
      throw new Error(
        `meter '${meter}' qty ${qty} exceeds the per-event max ${config.perEventMax}`
      );
    }
  }
  return Object.fromEntries(entries);
}
function resolveEndpoint(endpoint, coreUrl) {
  if (/^https?:\/\//.test(endpoint)) return endpoint;
  if (!coreUrl) return endpoint;
  return `${trimTrailingSlashes(coreUrl)}${endpoint}`;
}
function compareKeys2(a, b) {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}
export {
  PostStreamUsageClient,
  createReportFn,
  rawDimsUnitsOf
};
