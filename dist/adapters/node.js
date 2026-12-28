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
function statusForCode(code) {
  return ERROR_CODE_STATUS[code];
}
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
var PUBLIC_ERROR_CODES = new Set(
  Object.values(ErrorCode)
);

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

// src/adapters/internal/shared.ts
var JSON_SUFFIX = "+json";
var FORM_CONTENT_TYPE = "application/x-www-form-urlencoded";
var TEXT_PREFIX = "text/";
function refusalFor(code) {
  return { status: statusForCode(code), body: { error: code } };
}
function isTypedError(error) {
  return isSdkErrorFromAnyBundle(error) && error.status !== null;
}
function refusalOf(error) {
  return {
    status: error.status,
    body: { error: error.code, ...error.details ?? {} }
  };
}
function verificationRefusal(error, options, logger, request) {
  let refusal = refusalFor(ErrorCode.BAD_SIGNATURE);
  let message = ErrorCode.BAD_SIGNATURE;
  if (isTypedError(error)) refusal = refusalOf(error);
  if (error instanceof Error && error.message) message = error.message;
  const report = options.onVerificationError ?? ((detail) => {
    logger.warn(
      `[farthershore] request rejected (${detail.code}): ${detail.message}`
    );
  });
  safeWarn(() => {
    report({
      code: refusal.body.error,
      // Handed to the server-side hook or logger, never to the caller.
      message,
      status: refusal.status,
      method: request.method,
      path: request.path
    });
  });
  return refusal;
}
function splitTarget(raw) {
  const qIndex = raw.indexOf("?");
  if (qIndex === -1) return { path: raw, query: "" };
  return { path: raw.slice(0, qIndex), query: raw.slice(qIndex + 1) };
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
function joinChunks(chunks, size) {
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}
function tooLarge(code, maxBytes) {
  return new FartherShoreError(
    code,
    `request body exceeds the ${maxBytes}-byte limit`
  );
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
var SERVER_ERROR = 500;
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
var NOT_RECORDED = "not_recorded";
function meterSettler(ctx, logger) {
  return () => {
    void settleStreamMeter(ctx).then(
      (result) => {
        if (result && !result.ok && !result.deliveryAttempted) {
          safeWarn(
            () => logger.warn(`stream usage was not recorded: ${NOT_RECORDED}`)
          );
        }
      },
      (error) => {
        let code = NOT_RECORDED;
        if (error instanceof FartherShoreError) code = String(error.code);
        safeWarn(() => logger.warn(`stream usage was not recorded: ${code}`));
      }
    );
  };
}

// src/adapters/node.ts
var POST = "POST";
var DEFAULT_METHOD = "GET";
async function readRawBody(stream, maxBytes = MAX_BODY_BYTES) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.byteLength;
    if (size > maxBytes) throw tooLarge(ErrorCode.BODY_TOO_LARGE, maxBytes);
    chunks.push(chunk);
  }
  return joinChunks(chunks, size);
}
function isUnread(req) {
  return typeof req[Symbol.asyncIterator] === "function" && req.readableEnded !== true && req.readableDidRead !== true;
}
function headerValue(headers, name) {
  const value = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0];
  return value;
}
function stripPlatformHeaders(req) {
  for (const name of Object.keys(req.headers)) {
    if (name.toLowerCase().startsWith(FS_HEADER_PREFIX)) {
      delete req.headers[name];
    }
  }
  const raw = req.rawHeaders;
  if (!Array.isArray(raw)) return;
  const cleaned = [];
  for (let i = 0; i < raw.length; i += 2) {
    const key = raw[i];
    const value = raw[i + 1];
    if (typeof key !== "string" || value === void 0) continue;
    if (key.toLowerCase().startsWith(FS_HEADER_PREFIX)) continue;
    cleaned.push(key, value);
  }
  req.rawHeaders = cleaned;
}
function sendRefusal(res, refusal) {
  if (res.headersSent === true) return;
  res.statusCode = refusal.status;
  res.setHeader(HTTP_HEADER_NAMES.contentType, JSON_CONTENT_TYPE);
  res.end(JSON.stringify(refusal.body));
}
async function verifyNodeRequest(fs, input) {
  const { req, res } = input;
  const { path, query } = splitTarget(input.target ?? req.url ?? "/");
  const contentType = headerValue(req.headers, HTTP_HEADER_NAMES.contentType);
  const streamingExempt = isStreamingExemptContentType(contentType);
  let rawBody = null;
  let consumed = false;
  if (!streamingExempt) {
    if (input.capturedBody !== void 0) {
      rawBody = input.capturedBody;
    } else {
      let stream = input.bodyStream;
      if (stream === void 0 && isUnread(req)) {
        stream = req;
      }
      if (stream !== void 0) {
        await fs.proveSignature({
          method: req.method ?? DEFAULT_METHOD,
          path,
          query,
          headers: req.headers
        });
        rawBody = await readRawBody(stream);
        consumed = true;
      }
      if (stream === void 0 && holdsParsedBody(input.parsedBody)) {
        throw parsedBodyRefusal();
      }
    }
    if (!consumed && isEmpty(rawBody) && declaresBody(req.headers)) {
      throw parsedBodyRefusal();
    }
  }
  const sink = nodeResponseSink(
    res,
    input.setHeader,
    input.removeHeader ?? ((name) => res.removeHeader?.(name))
  );
  const ctx = await fs.verifyRequest(
    {
      method: req.method ?? DEFAULT_METHOD,
      path,
      query,
      headers: req.headers,
      body: rawBody,
      streamingExempt
    },
    { responseHeaders: sink.headers }
  );
  res.on?.("close", meterSettler(ctx, fs.logger));
  stripPlatformHeaders(req);
  const abandon = () => {
    if (res.headersSent === true) return;
    sink.drop();
    abandonUsage(ctx);
  };
  return { ctx, rawBody, consumed, contentType, abandon };
}
function nodeResponseSink(res, setHeader, removeHeader) {
  const stamped = /* @__PURE__ */ new Set();
  return {
    headers: {
      canStampHeaders: () => res.headersSent !== true,
      onFinish: (listener) => {
        res.on?.("close", listener);
      },
      stampHeaders: (headers) => {
        for (const [name, value] of Object.entries(headers)) {
          setHeader(name, value);
          stamped.add(name);
        }
      }
    },
    drop: () => {
      for (const name of stamped) removeHeader(name);
      stamped.clear();
    }
  };
}
function isEmpty(body) {
  return body === null || body.byteLength === 0;
}
async function handleNodeWebhook(fs, req, res, path, bodyStream) {
  if (fs.publicPath(path) !== WEBHOOK_PATH) return false;
  if (req.method !== POST) {
    res.setHeader(HTTP_HEADER_NAMES.allow, POST);
    sendRefusal(res, refusalFor(ErrorCode.METHOD_NOT_ALLOWED));
    return true;
  }
  let stream = bodyStream;
  if (stream === void 0 && isUnread(req)) {
    stream = req;
  }
  if (stream === void 0) {
    sendRefusal(res, refusalFor(ErrorCode.RAW_BODY_UNAVAILABLE));
    return true;
  }
  const max = fs.webhooks.maxBodyBytes;
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.byteLength;
    if (size > max) throw tooLarge(ErrorCode.PAYLOAD_TOO_LARGE, max);
    chunks.push(chunk);
  }
  const response = await fs.webhooks.handleRaw({
    body: joinChunks(chunks, size),
    headers: req.headers
  });
  sendRefusal(res, {
    status: response.status,
    body: await response.json()
  });
  return true;
}
function createNodeHandler(fs, optionsOrHandler, maybeHandler) {
  let options = {};
  let handler = maybeHandler;
  if (typeof optionsOrHandler === "function") handler = optionsOrHandler;
  else options = optionsOrHandler;
  if (typeof handler !== "function") {
    throw new TypeError("createNodeHandler requires a handler callback");
  }
  const callback = handler;
  return async (req, res) => {
    const { path } = splitTarget(req.url ?? "/");
    let verified;
    try {
      if (await handleNodeWebhook(fs, req, res, path)) return;
      verified = await verifyNodeRequest(fs, {
        req,
        res,
        setHeader: (name, value) => res.setHeader(name, value),
        ...capturedByHost(req)
      });
    } catch (error) {
      sendRefusal(
        res,
        verificationRefusal(error, options, fs.logger, {
          method: req.method ?? "",
          path
        })
      );
      return;
    }
    try {
      const guard = {};
      if (options.permission !== void 0)
        guard.permission = options.permission;
      const ctx = requirePrincipal(verified.ctx, guard);
      const augmented = req;
      if (verified.consumed && verified.rawBody) {
        augmented.rawBody = verified.rawBody;
        augmented.body = parseCapturedBody(
          verified.contentType,
          verified.rawBody
        );
      }
      await callback(ctx, augmented, res);
    } catch (error) {
      const refusal = handlerRefusal(error, options, fs);
      if (res.writableEnded === true) return;
      if (res.headersSent === true) {
        res.destroy?.();
        return;
      }
      if (refusal.status >= SERVER_ERROR) verified.abandon();
      sendRefusal(res, refusal);
    }
  };
}
function handlerRefusal(error, options, fs) {
  if (isTypedError(error)) return refusalOf(error);
  if (error instanceof SyntaxError) return refusalFor(ErrorCode.INVALID_JSON);
  const report = options.onError ?? ((cause) => {
    fs.logger.warn(`[farthershore] handler failed: ${String(cause)}`);
  });
  try {
    report(error);
  } catch {
  }
  return refusalFor(ErrorCode.INTERNAL_ERROR);
}
function capturedByHost(req) {
  const host = req;
  if (host.rawBody instanceof Uint8Array) return { capturedBody: host.rawBody };
  if (typeof host.rawBody === "string") {
    return { capturedBody: new TextEncoder().encode(host.rawBody) };
  }
  if (isUnread(req)) return {};
  const body = host.body;
  if (body === void 0 || body === null) return { capturedBody: null };
  if (typeof body === "string") {
    return { capturedBody: new TextEncoder().encode(body) };
  }
  if (body instanceof Uint8Array) return { capturedBody: body };
  return { parsedBody: body };
}
export {
  createNodeHandler,
  handleNodeWebhook,
  headerValue,
  isUnread,
  readRawBody,
  sendRefusal,
  stripPlatformHeaders,
  verifyNodeRequest
};
