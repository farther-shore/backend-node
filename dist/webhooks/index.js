import { createRequire as __createRequire } from "node:module";const require=__createRequire(import.meta.url);

// ../contracts/dist/webhooks/standard-webhooks.js
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
var WEBHOOK_ID_HEADER = "webhook-id";
var WEBHOOK_TIMESTAMP_HEADER = "webhook-timestamp";
var WEBHOOK_SIGNATURE_HEADER = "webhook-signature";
var WEBHOOK_SIGNATURE_VERSION = "v1";
var WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS = 300;
var WEBHOOK_SECRET_PREFIX = "fswh_";
function webhookSecretKeyBytes(secret) {
  const key = secret.startsWith(WEBHOOK_SECRET_PREFIX) ? Buffer.from(secret.slice(WEBHOOK_SECRET_PREFIX.length), "base64") : secret.startsWith("whsec_") ? Buffer.from(secret.slice("whsec_".length), "base64") : Buffer.from(secret, "utf8");
  if (key.length === 0) {
    throw new Error("webhook secret resolves to an empty signing key \u2014 the configured secret must be a non-empty fswh_ value");
  }
  return key;
}
function webhookSignedContent(id, timestamp, body) {
  return `${id}.${timestamp}.${body}`;
}
function readHeader(headers, name) {
  if (typeof headers.get === "function") {
    return headers.get(name) ?? void 0;
  }
  const record = headers;
  const direct = record[name] ?? record[name.toLowerCase()];
  if (direct !== void 0)
    return Array.isArray(direct) ? direct[0] : direct;
  const lower = name.toLowerCase();
  for (const key of Object.keys(record)) {
    if (key.toLowerCase() === lower) {
      const value = record[key];
      return Array.isArray(value) ? value[0] : value;
    }
  }
  return void 0;
}
function parseWebhookSignatureHeader(header) {
  const macs = [];
  for (const entry of header.split(" ")) {
    if (entry.length === 0)
      continue;
    const comma = entry.indexOf(",");
    if (comma <= 0)
      continue;
    if (entry.slice(0, comma) !== WEBHOOK_SIGNATURE_VERSION)
      continue;
    macs.push(entry.slice(comma + 1));
  }
  return macs;
}
function verifyWebhook(input) {
  const id = readHeader(input.headers, WEBHOOK_ID_HEADER);
  const timestampRaw = readHeader(input.headers, WEBHOOK_TIMESTAMP_HEADER);
  const signatureRaw = readHeader(input.headers, WEBHOOK_SIGNATURE_HEADER);
  if (!id || !timestampRaw || !signatureRaw) {
    return { ok: false, reason: "missing_headers" };
  }
  if (!/^\d{1,12}$/.test(timestampRaw)) {
    return { ok: false, reason: "invalid_timestamp" };
  }
  const timestamp = Number(timestampRaw);
  const nowSeconds = Math.floor((input.now ?? Date.now)() / 1e3);
  const tolerance = input.toleranceSeconds ?? WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS;
  if (Math.abs(nowSeconds - timestamp) > tolerance) {
    return { ok: false, reason: "timestamp_out_of_tolerance" };
  }
  const body = typeof input.body === "string" ? input.body : Buffer.from(input.body).toString("utf8");
  const presented = parseWebhookSignatureHeader(signatureRaw).map((mac) => Buffer.from(mac, "base64"));
  for (const secret of input.secrets) {
    let keyBytes;
    try {
      keyBytes = webhookSecretKeyBytes(secret);
    } catch {
      continue;
    }
    const expected = Buffer.from(createHmac("sha256", keyBytes).update(webhookSignedContent(id, timestamp, body)).digest("base64"), "base64");
    for (const candidate of presented) {
      if (candidate.length === expected.length && timingSafeEqual(candidate, expected)) {
        return { ok: true, id, timestamp };
      }
    }
  }
  return { ok: false, reason: "no_matching_signature" };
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
var WEBHOOK_HEADER_NAMES = {
  id: "webhook-id",
  timestamp: "webhook-timestamp",
  signature: "webhook-signature",
  event: "x-fs-webhook-event"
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
var WEBHOOK_ID_HEADER2 = WEBHOOK_HEADER_NAMES.id;
var WEBHOOK_TIMESTAMP_HEADER2 = WEBHOOK_HEADER_NAMES.timestamp;
var WEBHOOK_SIGNATURE_HEADER2 = WEBHOOK_HEADER_NAMES.signature;
var WEBHOOK_EVENT_HEADER = WEBHOOK_HEADER_NAMES.event;
var WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS2 = 300;
var WEBHOOK_SECRET_PREFIX2 = "fswh_";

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
function invalidConfiguration(message) {
  return new FartherShoreError(ErrorCode.INVALID_CONFIGURATION, message);
}

// src/webhooks/index.ts
function verifyWebhook2(input) {
  return verifyWebhook(input);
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
function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { [HTTP_HEADER_NAMES.contentType]: JSON_CONTENT_TYPE }
  });
}
function bodySize(body) {
  if (typeof body === "string") return Buffer.byteLength(body, "utf8");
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
  const secrets = [];
  if (options.secret) secrets.push(options.secret);
  secrets.push(...options.secrets ?? []);
  if (secrets.length === 0) {
    throw invalidConfiguration(
      "createWebhookHandler: pass `secret` (or `secrets`) \u2014 the endpoint's fswh_ signing secret"
    );
  }
  for (const secret of secrets) {
    try {
      webhookSecretKeyBytes(secret);
    } catch {
      throw invalidConfiguration(
        "createWebhookHandler: a configured signing secret is empty or malformed \u2014 expected a non-empty fswh_ secret"
      );
    }
  }
  const now = options.now ?? (() => Date.now());
  const store = options.nonceStore;
  const maxBodyBytes = options.maxBodyBytes ?? WEBHOOK_MAX_BODY_BYTES;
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
    const verified = verifyWebhook({
      body: input.body,
      headers: input.headers,
      secrets,
      now
    });
    if (!verified.ok) {
      const rejection = { reason: verified.reason };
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
      } catch {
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
      } catch {
      }
    };
    if (!isWebhookEventType(type)) {
      try {
        await options.onUnknown?.({ id, type, body: parsed });
      } catch {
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
export {
  DATA_FIELD_TYPES,
  DataFieldKind,
  ErrorCode,
  WEBHOOK_EVENT_HEADER,
  WEBHOOK_EVENT_NAMES,
  WEBHOOK_ID_HEADER2 as WEBHOOK_ID_HEADER,
  WEBHOOK_MAX_BODY_BYTES,
  WEBHOOK_REJECTED,
  WEBHOOK_SECRET_PREFIX2 as WEBHOOK_SECRET_PREFIX,
  WEBHOOK_SIGNATURE_HEADER2 as WEBHOOK_SIGNATURE_HEADER,
  WEBHOOK_TIMESTAMP_HEADER2 as WEBHOOK_TIMESTAMP_HEADER,
  WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS2 as WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS,
  WebhookClaimState,
  WebhookEventType,
  WebhookOutcome,
  WebhookSettlement,
  WebhookVerificationReason,
  createWebhookHandler,
  isWebhookEventType,
  readBoundedRequestBody,
  verifyWebhook2 as verifyWebhook
};
