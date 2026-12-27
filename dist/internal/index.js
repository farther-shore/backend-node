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
var Transport = {
  RESPONSE_HEADERS: "in_band",
  POST_STREAM: "post_stream"
};
var SECRET_KEY_ENV = "FS_SECRET_KEY";
var PRODUCT_EVENTS_VERSION = 1;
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
var ProductEventErrorCode = {
  INVALID_EVENT_ID: "invalid_event_id",
  INVALID_EVENT_NAME: "invalid_event_name",
  INVALID_EVENT_PROPERTY: "invalid_event_property",
  INVALID_EVENT_TIME: "invalid_event_time",
  TOO_MANY_EVENTS: "too_many_events",
  EVENTS_TOO_LARGE: "events_too_large",
  MISSING_CUSTOMER: "missing_customer",
  INVALID_SIGNATURE: "invalid_signature",
  INVALID_BATCH: "invalid_batch"
};
var PRODUCT_EVENTS_SIGNED_WINDOW_MS = (60 + 5) * 1e3;
var PRODUCT_EVENT_ID_DOMAIN = "farthershore:product-event-id:v1\n";
var PRODUCT_EVENT_BASE32 = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
var PRODUCT_COSTS_VERSION = 1;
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
var ProductCostErrorCode = {
  INVALID_SIGNATURE: "invalid_signature",
  INVALID_COST_CATEGORY: "invalid_cost_category",
  INVALID_COST_QUANTITY: "invalid_cost_quantity",
  INVALID_COST_AMOUNT: "invalid_cost_amount",
  INVALID_COST_CURRENCY: "invalid_cost_currency",
  TOO_MANY_COSTS: "too_many_costs",
  COSTS_TOO_LARGE: "costs_too_large",
  INVALID_COST_ID: "invalid_event_id",
  INVALID_COST_TIME: "invalid_event_time",
  MISSING_CUSTOMER: "missing_customer",
  INVALID_BATCH: "invalid_batch"
};
var PRODUCT_COST_ID_DOMAIN = "farthershore:product-cost-id:v1\n";
var MAX_USAGE_MEASUREMENTS = 50;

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
var PUBLIC_ERROR_CODES = new Set(
  Object.values(ErrorCode)
);

// src/product-analytics-id.ts
function encodeId(value) {
  let result = "";
  for (let i = 0; i < 26; i += 1) {
    result = PRODUCT_EVENT_BASE32[Number(value & 31n)] + result;
    value >>= 5n;
  }
  return result;
}
async function deriveProductAnalyticsId(domain, name, dedupeKey) {
  const digest = new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(domain + JSON.stringify([name, dedupeKey]))
    )
  );
  let value = 0n;
  for (const byte of digest.slice(0, 16)) value = value << 8n | BigInt(byte);
  return encodeId(value);
}

// src/product-event-factory.ts
var ProductEventError = class extends FartherShoreError {
  constructor(code, message) {
    super(code, message);
    this.name = "ProductEventError";
  }
};
function fail(code, message) {
  throw new ProductEventError(code, message);
}
function productEventBytes(value) {
  return new TextEncoder().encode(JSON.stringify(value)).length;
}
function record(value) {
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}
function exact(value, keys) {
  if (Object.keys(value).some((key) => !keys.includes(key)))
    fail(
      ProductEventErrorCode.INVALID_BATCH,
      "Unexpected event field: use only the documented event fields."
    );
}
function time(value) {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    fail(
      ProductEventErrorCode.INVALID_EVENT_TIME,
      "Event time must be a nonnegative safe integer in epoch milliseconds."
    );
}
function nameValid(name) {
  if (typeof name !== "string" || name.length > PRODUCT_EVENT_LIMITS.nameChars || !/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*$/.test(name))
    fail(
      ProductEventErrorCode.INVALID_EVENT_NAME,
      `Event name must use lowercase dot-separated names, at most ${PRODUCT_EVENT_LIMITS.nameChars} UTF-16 characters; for example report.exported.`
    );
}
function propertiesValid(value) {
  if (!record(value))
    fail(
      ProductEventErrorCode.INVALID_EVENT_PROPERTY,
      "Event properties must be a flat object of string, finite number or boolean values."
    );
  for (const [key, item] of Object.entries(value)) {
    if (!key || key.trim() !== key || key.length > PRODUCT_EVENT_LIMITS.propertyKeyChars)
      fail(
        ProductEventErrorCode.INVALID_EVENT_PROPERTY,
        `Property keys must be trimmed, nonempty and at most ${PRODUCT_EVENT_LIMITS.propertyKeyChars} UTF-16 characters; shorten the key.`
      );
    if (typeof item === "string") {
      if (item.length > PRODUCT_EVENT_LIMITS.propertyStringChars)
        fail(
          ProductEventErrorCode.INVALID_EVENT_PROPERTY,
          `Property strings must be at most ${PRODUCT_EVENT_LIMITS.propertyStringChars} UTF-16 characters; shorten the value.`
        );
    } else if (typeof item !== "boolean" && (typeof item !== "number" || !Number.isFinite(item)))
      fail(
        ProductEventErrorCode.INVALID_EVENT_PROPERTY,
        "Event properties accept only strings, finite numbers and booleans; flatten nested values."
      );
  }
  if (productEventBytes(value) > PRODUCT_EVENT_LIMITS.propertiesBytes)
    fail(
      ProductEventErrorCode.INVALID_EVENT_PROPERTY,
      `Event properties exceed ${PRODUCT_EVENT_LIMITS.propertiesBytes} serialized UTF-8 bytes; remove or shorten properties.`
    );
}
function validateProductEvent(value, batch = false) {
  if (!record(value)) fail(ProductEventErrorCode.INVALID_BATCH, "Each event must be an object.");
  const keys = ["id", "name", "at", "properties"];
  if (batch) keys.push("customer");
  exact(value, keys);
  if (typeof value.id !== "string" || !/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(value.id))
    fail(
      ProductEventErrorCode.INVALID_EVENT_ID,
      "Event id must have ULID shape; use track() or events.sign() to generate it."
    );
  nameValid(value.name);
  if (value.at !== void 0) time(value.at);
  if (value.properties !== void 0) propertiesValid(value.properties);
  if (batch && (typeof value.customer !== "string" || !value.customer || value.customer.trim() !== value.customer))
    fail(
      ProductEventErrorCode.MISSING_CUSTOMER,
      "Batch events require a nonempty trimmed customer subscriber ID."
    );
}
function validateInBandProductEvents(value) {
  if (!record(value))
    fail(ProductEventErrorCode.INVALID_BATCH, "Expected a versioned events envelope.");
  exact(value, ["eventsVersion", "events"]);
  if (value.eventsVersion !== PRODUCT_EVENTS_VERSION || !Array.isArray(value.events))
    fail(ProductEventErrorCode.INVALID_BATCH, "Use eventsVersion 1 and an events array.");
  validateEventArray(value.events, PRODUCT_EVENT_LIMITS.inBandCount);
  if (productEventBytes(value.events) > PRODUCT_EVENT_LIMITS.inBandBytes)
    fail(
      ProductEventErrorCode.EVENTS_TOO_LARGE,
      `Response events exceed ${PRODUCT_EVENT_LIMITS.inBandBytes} serialized UTF-8 bytes; send a separate signed batch instead.`
    );
}
function validateEventArray(value, count, batch = false) {
  if (value.length > count)
    fail(
      ProductEventErrorCode.TOO_MANY_EVENTS,
      `At most ${count} events are allowed; split events into smaller signed batches.`
    );
  for (const event of value) validateProductEvent(event, batch);
}
async function deriveProductEventId(name, dedupeKey) {
  nameValid(name);
  if (typeof dedupeKey !== "string")
    fail(
      ProductEventErrorCode.INVALID_EVENT_ID,
      "dedupeKey must be a string; reuse the same key for retries."
    );
  return deriveProductAnalyticsId(PRODUCT_EVENT_ID_DOMAIN, name, dedupeKey);
}
function createProductEventFactory() {
  let lastTime = -1;
  let random = 0n;
  return async (name, properties, options = {}) => {
    nameValid(name);
    if (properties !== void 0) propertiesValid(properties);
    const { at, dedupeKey } = options;
    if (at !== void 0) time(at);
    const snapshot = properties && { ...properties };
    let id;
    if (dedupeKey !== void 0)
      id = await deriveProductEventId(name, dedupeKey);
    else {
      const now = Math.max(Date.now(), lastTime);
      if (now === lastTime) {
        random += 1n;
        if (random >= 1n << 80n)
          fail(
            ProductEventErrorCode.INVALID_EVENT_ID,
            "ULID randomness exhausted in one millisecond; retry after the clock advances."
          );
      } else {
        random = 0n;
        for (const byte of crypto.getRandomValues(new Uint8Array(10)))
          random = random << 8n | BigInt(byte);
      }
      lastTime = now;
      id = encodeId(BigInt(now) << 80n | random);
    }
    const event = { id, name };
    if (at !== void 0) event.at = at;
    if (snapshot !== void 0) event.properties = snapshot;
    return event;
  };
}

// src/product-costs.ts
var ProductCostError = class extends FartherShoreError {
  constructor(code, message) {
    super(code, message);
    this.name = "ProductCostError";
  }
};
function fail2(code, message) {
  throw new ProductCostError(code, message);
}
function categoryValid(value) {
  if (typeof value !== "string" || value.length > PRODUCT_COST_LIMITS.categoryChars || !/^[a-z][a-z0-9_]*(?:\.[a-z][a-z0-9_]*)*$/.test(value))
    fail2(
      ProductCostErrorCode.INVALID_COST_CATEGORY,
      "Cost category must use lowercase dotted segments, at most 64 UTF-16 characters; for example inference.tokens."
    );
}
function validateProductCost(value, batch = false) {
  if (!record(value)) fail2(ProductCostErrorCode.INVALID_BATCH, "Each cost must be an object.");
  const keys = [
    "id",
    "category",
    "provider",
    "model",
    "quantities",
    "amount",
    "currency",
    "at"
  ];
  if (batch) keys.push("customer", "requestId");
  if (Object.keys(value).some((key) => !keys.includes(key)))
    fail2(ProductCostErrorCode.INVALID_BATCH, "Use only the documented cost fields.");
  if (typeof value.id !== "string" || !/^[0-7][0-9A-HJKMNP-TV-Z]{25}$/.test(value.id))
    fail2(
      ProductCostErrorCode.INVALID_COST_ID,
      "Cost id must have ULID shape; use cost() or events.sign() to generate it."
    );
  categoryValid(value.category);
  for (const key of ["provider", "model"]) {
    const item = value[key];
    if (item !== void 0 && (typeof item !== "string" || !item || item.trim() !== item || item.length > PRODUCT_COST_LIMITS.providerChars))
      fail2(
        ProductCostErrorCode.INVALID_BATCH,
        "Cost provider and model must be nonempty trimmed strings, at most 128 UTF-16 characters."
      );
  }
  if (value.at !== void 0 && (typeof value.at !== "number" || !Number.isSafeInteger(value.at) || value.at < 0))
    fail2(
      ProductCostErrorCode.INVALID_COST_TIME,
      "Cost time must be a nonnegative safe integer in epoch milliseconds."
    );
  if (value.quantities !== void 0) {
    if (!record(value.quantities) || Object.keys(value.quantities).length < 1 || Object.keys(value.quantities).length > PRODUCT_COST_LIMITS.quantityCount)
      fail2(
        ProductCostErrorCode.INVALID_COST_QUANTITY,
        "Supply one to four named cost quantities."
      );
    for (const [key, item] of Object.entries(value.quantities))
      if (key.length > PRODUCT_COST_LIMITS.quantityKeyChars || !/^[a-z][a-z0-9_]*$/.test(key) || typeof item !== "number" || !Number.isFinite(item) || item < 0)
        fail2(
          ProductCostErrorCode.INVALID_COST_QUANTITY,
          "Cost quantities require lowercase snake_case keys and finite nonnegative values."
        );
  }
  if (value.amount !== void 0) {
    if (typeof value.amount !== "string")
      fail2(ProductCostErrorCode.INVALID_COST_AMOUNT, "Cost amount must be a decimal string.");
    costAmountMicros(value.amount);
  }
  if (value.amount === void 0 !== (value.currency === void 0) || value.currency !== void 0 && (typeof value.currency !== "string" || !/^[A-Z]{3}$/.test(value.currency)))
    fail2(
      ProductCostErrorCode.INVALID_COST_CURRENCY,
      "Supply a three-letter uppercase currency exactly when supplying an amount."
    );
  if (value.amount === void 0 && value.quantities === void 0)
    fail2(
      ProductCostErrorCode.INVALID_COST_QUANTITY,
      "Supply quantities, an amount with currency, or both."
    );
  if (batch && (typeof value.customer !== "string" || !value.customer || value.customer.trim() !== value.customer))
    fail2(
      ProductCostErrorCode.MISSING_CUSTOMER,
      "Batch costs require a nonempty trimmed customer subscriber ID."
    );
  if (batch && value.requestId !== void 0 && (typeof value.requestId !== "string" || value.requestId.length > PRODUCT_COST_LIMITS.requestIdChars))
    fail2(
      ProductCostErrorCode.INVALID_BATCH,
      "Cost requestId must be a string of at most 128 UTF-16 characters."
    );
}
function validateCostArray(value, count, batch = false) {
  if (!Array.isArray(value)) fail2(ProductCostErrorCode.INVALID_BATCH, "Supply a costs array.");
  if (value.length > count)
    fail2(
      ProductCostErrorCode.TOO_MANY_COSTS,
      `At most ${count} costs are allowed; split costs into smaller signed batches.`
    );
  for (const cost of value) validateProductCost(cost, batch);
}
function validateInBandProductCosts(value) {
  if (value.costsVersion !== PRODUCT_COSTS_VERSION)
    fail2(ProductCostErrorCode.INVALID_BATCH, "Use costsVersion 1.");
  validateCostArray(value.costs, PRODUCT_COST_LIMITS.inBandCount);
  if (productEventBytes(value.costs) > PRODUCT_COST_LIMITS.inBandBytes)
    fail2(
      ProductCostErrorCode.COSTS_TOO_LARGE,
      `Response costs exceed ${PRODUCT_COST_LIMITS.inBandBytes} serialized UTF-8 bytes; send a separate signed batch instead.`
    );
}
async function deriveProductCostId(category, dedupeKey) {
  categoryValid(category);
  if (typeof dedupeKey !== "string")
    fail2(
      ProductCostErrorCode.INVALID_COST_ID,
      "dedupeKey must be a string; reuse the same key for retries."
    );
  return deriveProductAnalyticsId(PRODUCT_COST_ID_DOMAIN, category, dedupeKey);
}
function createProductCostFactory() {
  const create = createProductEventFactory();
  return async (category, options) => {
    categoryValid(category);
    if (!record(options) || Object.keys(options).some(
      (key) => ![
        "provider",
        "model",
        "quantities",
        "amount",
        "currency",
        "at",
        "dedupeKey"
      ].includes(key)
    ))
      fail2(ProductCostErrorCode.INVALID_BATCH, "Supply the documented cost options.");
    const { dedupeKey, ...fields } = options;
    const cost = {
      id: "00000000000000000000000000",
      category,
      ...fields
    };
    validateProductCost(cost);
    if (fields.quantities !== void 0)
      cost.quantities = { ...fields.quantities };
    if (dedupeKey !== void 0)
      cost.id = await deriveProductCostId(category, dedupeKey);
    else cost.id = (await create(category)).id;
    return cost;
  };
}
function costAmountMicros(amount) {
  if (!/^(0|[1-9][0-9]*)(\.[0-9]{1,6})?$/.test(amount))
    fail2(
      ProductCostErrorCode.INVALID_COST_AMOUNT,
      "Supply a nonnegative decimal with at most six fractional digits."
    );
  const [whole, fraction = ""] = amount.split(".");
  const micros = BigInt(whole) * 1000000n + BigInt(fraction.padEnd(6, "0"));
  if (micros > BigInt(Number.MAX_SAFE_INTEGER))
    fail2(
      ProductCostErrorCode.INVALID_COST_AMOUNT,
      "Cost amount in micros must fit in a safe integer."
    );
  return Number(micros);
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
var MAX_BODY_BYTES = 10 * 1024 * 1024;
var STREAMING_EXEMPT_CONTENT_TYPES = [
  "text/event-stream",
  "application/octet-stream",
  "multipart/form-data"
];
var STREAMING_EXEMPT_CONTENT_TYPE_SET = new Set(STREAMING_EXEMPT_CONTENT_TYPES);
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
var STREAMING_EXEMPT_CONTENT_TYPE_SET2 = new Set(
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
var noop = () => {
};
var REPORTER_TRANSITIONS = {
  open: { stamp: "stamped", enqueue: "post_stream_pending", finish: "open" },
  stamped: { stamp: "stamped", finish: "stamped", discard: "open" },
  post_stream_pending: { flush: "finalized", finish: "post_stream_pending" },
  finalized: { finish: "finalized" }
};
function createReportFn(channels) {
  let phase = "open";
  const transition = (event) => {
    const next = REPORTER_TRANSITIONS[phase][event];
    if (next) {
      phase = next;
      channels.onPhaseChange?.(phase);
    }
  };
  channels.onPhaseChange?.(phase);
  let stampedCosts = [];
  let stampedEvents = [];
  const createCost = createProductCostFactory();
  const createEvent = createProductEventFactory();
  let stampedMeasurements = [];
  let stampedUnits;
  const hasStamped = () => stampedMeasurements.length > 0 || stampedUnits !== void 0;
  let inBandTail = Promise.resolve();
  let pendingPostStreamBatch = null;
  channels.responseHeaders?.onFinish?.(() => {
    if (!hasStamped()) {
      const abandonedEvents = stampedEvents.length;
      const abandonedCosts = stampedCosts.length;
      stampedEvents = [];
      stampedCosts = [];
      transition("finish");
      for (const [kind, count] of [
        ["events", abandonedEvents],
        ["costs", abandonedCosts]
      ]) {
        if (count) {
          safeWarn(
            () => channels.onWarn?.(
              `analytics ${kind} were not sent: use events.sign() and events.send() for responses without in-band usage.`
            )
          );
        }
      }
    }
    transition("finish");
  });
  const keepAlive = (delivery) => {
    const waitUntil = channels.waitUntil;
    if (!waitUntil) return;
    safeWarn(() => waitUntil(delivery.then(noop, noop)));
  };
  const deliverPostStream = async (reported, units) => {
    if (pendingPostStreamBatch) {
      checkMeasurementCount(
        pendingPostStreamBatch.measurements.length + reported.length
      );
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
    if (phase === "finalized") {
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
    transition("enqueue");
    const batch = {
      measurements: [...reported],
      unitsConsumed: units,
      flush: void 0
    };
    batch.flush = new Promise((resolve, reject) => {
      setTimeout(() => {
        pendingPostStreamBatch = null;
        transition("flush");
        const delivery = {
          measurements: batch.measurements
        };
        if (batch.unitsConsumed) delivery.unitsConsumed = batch.unitsConsumed;
        void Promise.resolve().then(() => channels.postStream(delivery)).then((result) => {
          if (result.ok) {
            resolve({ ok: true, transport: Transport.POST_STREAM });
            return;
          }
          resolve(postStreamFailure(result));
          const code = result.code || "delivery_failed";
          safeWarn(
            () => channels.onWarn?.(`post_stream usage delivery failed: ${code}`)
          );
        }, reject);
      }, 0);
    });
    pendingPostStreamBatch = batch;
    keepAlive(batch.flush);
    return batch.flush;
  };
  const tryInBand = (reported, units) => {
    const run = inBandTail.then(async () => {
      const sink = channels.responseHeaders;
      if (!sink || !channels.request || !sink.canStampHeaders()) return null;
      if (phase === "post_stream_pending" || phase === "finalized") return null;
      if (stampedMeasurements.length > 0 && reported.some(
        (measurement) => !dimsEqual(stampedMeasurements[0].dims, measurement.dims)
      )) {
        return null;
      }
      checkMeasurementCount(stampedMeasurements.length + reported.length);
      const measurements = [...stampedMeasurements, ...reported];
      const unitsConsumed = sumUnitsConsumed(stampedUnits, units);
      const payload = buildInBandPayload(
        channels.request,
        measurements,
        unitsConsumed
      );
      if (stampedEvents.length > 0) {
        payload.eventsVersion = PRODUCT_EVENTS_VERSION;
        payload.events = stampedEvents;
      }
      if (stampedCosts.length > 0) {
        payload.costsVersion = PRODUCT_COSTS_VERSION;
        payload.costs = stampedCosts;
      }
      const headers = await channels.computeHeaders(payload);
      if (Object.keys(headers).length === 0 || !sink.canStampHeaders()) {
        return null;
      }
      sink.stampHeaders(headers);
      stampedMeasurements = measurements;
      stampedUnits = unitsConsumed;
      transition("stamp");
      return { ok: true, transport: Transport.RESPONSE_HEADERS };
    });
    inBandTail = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  };
  const report = async (input) => {
    const inputs = reportInputs(input);
    if (inputs.length === 0) {
      throw new MeteringError(
        ErrorCode.INVALID_METER_KEY,
        "report([]) is empty: a batched report needs at least one measurement"
      );
    }
    const measurements = inputs.filter((entry) => !isUnitsOnly(entry)).map(validateMeasurement);
    checkMeasurementCount(measurements.length);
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
  const stampAnalytics = async (payload, kind) => {
    try {
      const headers = await channels.computeHeaders(payload);
      const sink = channels.responseHeaders;
      if (!sink?.canStampHeaders() || Object.keys(headers).length === 0) {
        throw new Error("headers unavailable");
      }
      sink.stampHeaders(headers);
    } catch {
      const message = "Analytics headers could not be stamped; await track()/cost() before sending the response, check the signing secret, or use events.sign() and events.send().";
      if (kind === "events")
        throw new ProductEventError(
          ProductEventErrorCode.INVALID_BATCH,
          message
        );
      throw new ProductCostError(ProductCostErrorCode.INVALID_BATCH, message);
    }
  };
  const track = (name, properties, options) => {
    const event = createEvent(name, properties, options);
    void event.catch(() => void 0);
    const run = inBandTail.then(async () => {
      const prepared = await event;
      const sink = channels.responseHeaders;
      if (!sink || !channels.request || !sink.canStampHeaders() || phase === "post_stream_pending" || phase === "finalized") {
        throw new ProductEventError(
          ProductEventErrorCode.INVALID_BATCH,
          "track() requires open response headers; use events.sign() and events.send() for responses without in-band usage."
        );
      }
      const next = [...stampedEvents, prepared];
      validateInBandProductEvents({
        eventsVersion: PRODUCT_EVENTS_VERSION,
        events: next
      });
      if (phase === "open") {
        stampedEvents = next;
        return;
      }
      const payload = buildInBandPayload(
        channels.request,
        stampedMeasurements,
        stampedUnits
      );
      payload.eventsVersion = PRODUCT_EVENTS_VERSION;
      payload.events = next;
      if (stampedCosts.length > 0) {
        payload.costsVersion = PRODUCT_COSTS_VERSION;
        payload.costs = stampedCosts;
      }
      await stampAnalytics(payload, "events");
      stampedEvents = next;
      transition("stamp");
    });
    inBandTail = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  };
  const cost = (category, options) => {
    const preparedCost = createCost(category, options);
    void preparedCost.catch(() => void 0);
    const run = inBandTail.then(async () => {
      const prepared = await preparedCost;
      const next = [...stampedCosts, prepared];
      validateInBandProductCosts({
        costsVersion: PRODUCT_COSTS_VERSION,
        costs: next
      });
      const sink = channels.responseHeaders;
      if (!sink || !channels.request || !sink.canStampHeaders() || phase === "post_stream_pending" || phase === "finalized") {
        throw new ProductCostError(
          ProductCostErrorCode.INVALID_BATCH,
          "cost() requires open response headers; use events.sign() and events.send() for responses without in-band usage."
        );
      }
      if (phase === "open") {
        stampedCosts = next;
        return;
      }
      const payload = buildInBandPayload(
        channels.request,
        stampedMeasurements,
        stampedUnits
      );
      payload.costsVersion = PRODUCT_COSTS_VERSION;
      payload.costs = next;
      if (stampedEvents.length > 0) {
        payload.eventsVersion = PRODUCT_EVENTS_VERSION;
        payload.events = stampedEvents;
      }
      await stampAnalytics(payload, "costs");
      stampedCosts = next;
      transition("stamp");
    });
    inBandTail = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  };
  DISCARDS.set(report, () => {
    stampedMeasurements = [];
    stampedUnits = void 0;
    stampedEvents = [];
    stampedCosts = [];
    transition("discard");
  });
  return Object.assign(report, { track, cost });
}
var REGISTRY = /* @__PURE__ */ Symbol.for("@farthershore/backend.stampedUsageDiscards");
var DISCARDS = globalThis[REGISTRY] ??= /* @__PURE__ */ new WeakMap();
function postStreamFailure(result) {
  const failure = {
    ok: false,
    transport: Transport.POST_STREAM,
    reason: result.reason ?? "post-stream delivery failed",
    deliveryAttempted: true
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
  for (const [measure, value] of entries) {
    assertKey(measure, "measure");
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
      throw new MeteringError(
        ErrorCode.INVALID_METER_VALUE,
        `values.${measure} must be a non-negative safe integer`
      );
    }
  }
  return Object.fromEntries(entries);
}
function assertDims(dims) {
  if (!dims || typeof dims !== "object" || Array.isArray(dims)) {
    throw invalidKey("report() dims must be an object of dimension selectors");
  }
  const entries = Object.entries(dims).sort(byKey);
  for (const [dimension, value] of entries) {
    assertKey(dimension, "dimension");
    if (typeof value !== "string" || !DIMENSION_VALUE_RE.test(value)) {
      throw invalidKey(
        `dims.${dimension} must be a 1-128 character selector value`
      );
    }
  }
  return Object.fromEntries(entries);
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
function checkMeasurementCount(count) {
  if (count > MAX_USAGE_MEASUREMENTS) {
    throw new MeteringError(
      ErrorCode.INVALID_METER_VALUE,
      `A request reports at most ${MAX_USAGE_MEASUREMENTS} measurements, received ${count}: combine values into fewer meters or use the stream meter.`
    );
  }
}

// src/core/trim-trailing-slashes.ts
function trimTrailingSlashes(value) {
  let end = value.length;
  while (end > 0 && value[end - 1] === "/") end -= 1;
  return value.slice(0, end);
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
  retryAfter: "retry-after",
  transferEncoding: "transfer-encoding"
};
var JSON_CONTENT_TYPE = "application/json";
var BEARER_PREFIX = "Bearer ";
var MAX_BODY_BYTES2 = 10 * 1024 * 1024;

// src/core/deadline.ts
var DEADLINE_MS = {
  /** Nothing to fall back on, or a route or environment nobody knows yet. */
  bootstrap: 1e4,
  /** A customer's request waits, and the cached configuration can serve it. */
  bootstrapRefresh: 2e3,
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
var MAX_RESPONSE_BYTES = 1048576;
var ResponseTooLargeError = class extends Error {
  constructor(limit) {
    super(`response body exceeded ${limit} bytes and was cancelled`);
    this.name = "ResponseTooLargeError";
  }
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
async function readBoundedText(response, limit = MAX_RESPONSE_BYTES) {
  const body = response.body;
  if (!body) {
    const text = await response.text();
    if (byteLength(text) > limit) throw new ResponseTooLargeError(limit);
    return text;
  }
  const reader = body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (; ; ) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        throw new ResponseTooLargeError(limit);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const joined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(joined);
}
async function readBoundedJson(response, limit = MAX_RESPONSE_BYTES) {
  return JSON.parse(await readBoundedText(response, limit));
}
function byteLength(text) {
  return new TextEncoder().encode(text).byteLength;
}

// src/core/usage-delivery.ts
function deliveryErrorMessage(status, code, platformMessage) {
  if (!code) return `metering endpoint returned ${status}`;
  if (!platformMessage) return `metering endpoint returned ${status} ${code}`;
  return `metering endpoint returned ${status} ${code}: ${platformMessage}`;
}
var UsageDeliveryError = class extends Error {
  constructor(status, code, platformMessage) {
    super(deliveryErrorMessage(status, code, platformMessage));
    this.status = status;
    this.code = code;
    this.platformMessage = platformMessage;
    this.name = "UsageDeliveryError";
  }
  status;
  code;
  platformMessage;
};
async function deliverUsage(url, event, credential, read, options = {}) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const wait = options.sleep ?? sleep;
  const retryDelaysMs = options.retryDelaysMs ?? [100, 250, 500];
  const maxRetryDelayMs = options.maxRetryDelayMs ?? 1e4;
  const body = JSON.stringify(event);
  const signature = await signPayload(body, credential);
  for (let attempt = 0; ; attempt += 1) {
    let delayMs = retryDelaysMs[attempt];
    let response;
    try {
      response = await fetchWithDeadline(
        fetchImpl,
        url,
        {
          method: "POST",
          headers: {
            [HTTP_HEADER_NAMES.authorization]: `${BEARER_PREFIX}${credential}`,
            [HTTP_HEADER_NAMES.contentType]: JSON_CONTENT_TYPE,
            [HTTP_HEADER_NAMES.accept]: JSON_CONTENT_TYPE,
            [RUNTIME_RESPONSE_METERING_CONTRACT.headers.signature]: signature
          },
          body
        },
        "postStreamUsage"
      );
      if (response.ok) return await read(response);
    } catch (cause) {
      if (delayMs === void 0) throw cause;
      await wait(delayMs);
      continue;
    }
    const platformError = await readPlatformError(response);
    if (delayMs === void 0 || !isRetryableStatus(response.status)) {
      throw new UsageDeliveryError(
        response.status,
        platformError.code,
        // public-vocabulary-allow(*.message): the platform's public answer to this builder's own report.
        platformError.message
      );
    }
    const asked = retryAfterMs(response.headers);
    if (asked !== null) delayMs = Math.min(asked, maxRetryDelayMs);
    await wait(delayMs);
  }
}
function deliveryFailure(error) {
  let reason = String(error);
  if (error instanceof Error) reason = error.message;
  const failure = { ok: false, reason };
  if (error instanceof UsageDeliveryError) {
    failure.status = error.status;
    if (error.code) failure.code = error.code;
    if (error.platformMessage) failure.message = error.platformMessage;
  }
  return failure;
}
async function readPlatformError(response) {
  try {
    const body = await readBoundedJson(response);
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

// src/core/post-stream-usage.ts
var METER_KEY_RE = /^[a-z0-9_]{1,64}$/;
var PostStreamUsageClient = class {
  config;
  endpoint;
  newNonce;
  logger;
  delivery;
  constructor(options) {
    this.config = options.config;
    this.endpoint = resolveEndpoint(options.config.endpoint, options.coreUrl);
    this.newNonce = options.newNonce ?? (() => crypto.randomUUID());
    this.logger = options.logger ?? ((message) => console.warn(message));
    this.delivery = options;
  }
  reportUsage(input) {
    return new Promise((resolve, reject) => {
      void this.deliver(input).then((result) => {
        resolve(result);
        if (!result.ok) {
          const code = result.code || "delivery_failed";
          safeWarn(
            () => this.logger(`post_stream usage delivery failed: ${code}`)
          );
        }
      }, reject);
    });
  }
  async deliver(input) {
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
      await deliverUsage(
        input.reportUrl || this.endpoint,
        event,
        this.config.credential,
        // Accepting it is the whole answer.
        async () => void 0,
        this.delivery
      );
      return { ok: true };
    } catch (error) {
      return deliveryFailure(error);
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
};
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

// src/internal/index.ts
var createReportFn2 = createReportFn;
export {
  PostStreamUsageClient,
  createReportFn2 as createReportFn,
  rawDimsUnitsOf
};
