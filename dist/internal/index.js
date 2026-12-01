import { createRequire as __createRequire } from "node:module";const require=__createRequire(import.meta.url);

// src/generated/runtime-contract.ts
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

// src/response-metering.ts
var RESPONSE_METERING_HEADERS = RUNTIME_RESPONSE_METERING_CONTRACT.headers;
var RESPONSE_METERING_ERROR_CODES = RUNTIME_RESPONSE_METERING_CONTRACT.errors;
var METERING_PAYLOAD_HEADER = RESPONSE_METERING_HEADERS.payload;
var METERING_SIGNATURE_HEADER = RESPONSE_METERING_HEADERS.signature;
var METERING_TOKEN_HEADER = RESPONSE_METERING_HEADERS.token;
var DEFAULT_TOKEN_ENV = RUNTIME_RESPONSE_METERING_CONTRACT.token.environmentVariable;
var MeteringError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.name = "MeteringError";
    this.code = code;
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
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    typeof payload === "string" ? new TextEncoder().encode(payload) : new Uint8Array(payload)
  );
  return base64url(new Uint8Array(signature));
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
  return new MeteringError(
    RESPONSE_METERING_ERROR_CODES.invalidUnitsConsumed,
    message
  );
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
    ([a], [b]) => a < b ? -1 : a > b ? 1 : 0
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
  return fraction === "" ? whole : `${whole}.${fraction}`;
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
          transport: "post_stream",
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
        transport: "post_stream",
        reason: "the served request already used its post-stream callback; report multiple meters in ONE call \u2014 ctx.report([a, b]) \u2014 or before the flush"
      };
    }
    if (hasStamped()) {
      return {
        ok: false,
        transport: "post_stream",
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
        const result = await channels.postStream({
          measurements: batch.measurements,
          ...batch.unitsConsumed ? { unitsConsumed: batch.unitsConsumed } : {}
        });
        return result.ok ? { ok: true, transport: "post_stream" } : {
          ok: false,
          transport: "post_stream",
          reason: result.reason ?? "post-stream delivery failed",
          // Carry the platform's own diagnosis to the caller verbatim.
          ...result.code ? { code: result.code } : {},
          ...result.message ? { message: result.message } : {},
          ...result.status !== void 0 ? { status: result.status } : {}
        };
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
      return { ok: true, transport: "in_band" };
    });
    inBandTail = run.then(
      () => void 0,
      () => void 0
    );
    return run;
  };
  return async (input) => {
    const inputs = Array.isArray(input) ? input : [input];
    if (inputs.length === 0) {
      throw new MeteringError(
        RESPONSE_METERING_ERROR_CODES.invalidMeterKey,
        "report([]) is empty: a batched report needs at least one measurement"
      );
    }
    const measurements = inputs.flatMap(
      (entry) => isUnitsOnly(entry) ? [] : [validateMeasurement(entry)]
    );
    const units = sumUnitsConsumed(
      ...inputs.map(
        (entry) => entry.unitsConsumed === void 0 ? void 0 : validateUnitsConsumed(entry.unitsConsumed)
      )
    );
    for (const measurement of measurements) {
      if (!dimsEqual(measurements[0].dims, measurement.dims)) {
        throw new MeteringError(
          RESPONSE_METERING_ERROR_CODES.invalidMeterValue,
          "a batched report carries ONE dims tuple: the request receipt rates under (route, dims), so mixed dims are unratable \u2014 report each dims tuple on its own request"
        );
      }
    }
    const inBand = await tryInBand(measurements, units);
    if (inBand) return inBand;
    return deliverPostStream(measurements, units);
  };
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
  return {
    method: request.method.toUpperCase(),
    path: request.path,
    // A consumption-only report carries no measurement lane at all.
    ...measurements.length > 0 ? {
      rawDimsUnits,
      measurementsVersion: MEASUREMENTS_VERSION,
      measurements
    } : {},
    ...unitsConsumed ? { unitsConsumed } : {}
  };
}
function isUnitsOnly(input) {
  return input !== null && typeof input === "object" && input.unitsConsumed !== void 0 && input.meter === void 0 && input.values === void 0 && input.dims === void 0;
}
function dimsEqual(left, right) {
  const l = Object.entries(left ?? {}).sort(([a], [b]) => a < b ? -1 : 1);
  const r = Object.entries(right ?? {}).sort(([a], [b]) => a < b ? -1 : 1);
  if (l.length !== r.length) return false;
  return l.every(([k, v], i) => r[i][0] === k && r[i][1] === v);
}
function validateMeasurement(input) {
  if (!input || typeof input !== "object") {
    throw invalidKey(
      "report() requires a { meter, values } or { unitsConsumed } object"
    );
  }
  const meter = assertKey(input.meter, "meter");
  const values = assertValues(input.values);
  const dims = input.dims === void 0 ? void 0 : assertDims(input.dims);
  return {
    meter,
    values,
    ...dims && Object.keys(dims).length > 0 ? { dims } : {}
  };
}
function assertValues(values) {
  if (!values || typeof values !== "object" || Array.isArray(values)) {
    throw invalidKey("report() requires a values object");
  }
  const entries = Object.entries(values).sort(
    ([a], [b]) => a < b ? -1 : a > b ? 1 : 0
  );
  if (entries.length === 0) {
    throw invalidKey("report() requires at least one measure in values");
  }
  const out = {};
  for (const [measure, value] of entries) {
    assertKey(measure, "measure");
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
      throw new MeteringError(
        RESPONSE_METERING_ERROR_CODES.invalidMeterValue,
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
  const entries = Object.entries(dims).sort(
    ([a], [b]) => a < b ? -1 : a > b ? 1 : 0
  );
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
  return new MeteringError(
    RESPONSE_METERING_ERROR_CODES.invalidMeterKey,
    message
  );
}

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
  const signal = options.callerSignal ? AbortSignal.any([options.callerSignal, timeout]) : timeout;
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
var PostStreamDeliveryError = class extends Error {
  constructor(status, code, platformMessage) {
    super(
      code ? `metering endpoint returned ${status} ${code}` + (platformMessage ? `: ${platformMessage}` : "") : `metering endpoint returned ${status}`
    );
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
      const unsigned = {
        requestId: input.requestId,
        subscriptionId: input.subscriptionId,
        nonce: this.newNonce(),
        // The token's `allowedMeters` scope is enforced on BOTH lanes
        // independently (P0-1): `meters` is the flat METER-keyed projection
        // (the billed lane), so its keys must be in scope regardless of
        // whether the measurement lane is also present; `measurements[].meter`
        // is scoped in validateMeasurements below.
        meters: validateAndSortUsage(input.meters, "meters", this.config, true),
        ...input.unitsConsumed ? { unitsConsumed: validateUnitsConsumed(input.unitsConsumed) } : {},
        ...input.measureContext ? { measureContext: input.measureContext } : {},
        ...input.measurementsVersion !== void 0 ? { measurementsVersion: input.measurementsVersion } : {},
        ...input.measurements ? { measurements: this.validateMeasurements(input.measurements) } : {}
      };
      const event = unsigned;
      const body = JSON.stringify(event);
      const headerSignature = await signPayload(body, this.config.credential);
      for (let attempt = 0; ; attempt += 1) {
        let response;
        try {
          response = await fetchWithDeadline(
            this.fetchImpl,
            this.endpoint,
            {
              method: "POST",
              headers: {
                authorization: `Bearer ${this.config.credential}`,
                "content-type": "application/json",
                accept: "application/json",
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
        const delayMs = isRetryableStatus(response.status) ? this.retryDelayForAttempt(
          this.retryDelaysMs,
          attempt,
          retryAfterMs(response.headers)
        ) : null;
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
      const reason = error instanceof Error ? error.message : String(error);
      this.logger(`post-stream usage report skipped: ${reason}`);
      if (error instanceof PostStreamDeliveryError) {
        return {
          ok: false,
          reason,
          status: error.status,
          ...error.code ? { code: error.code } : {},
          ...error.platformMessage ? { message: error.platformMessage } : {}
        };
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
    return {
      ...typeof body.error?.code === "string" ? { code: body.error.code } : {},
      ...typeof body.error?.message === "string" ? { message: body.error.message } : {}
    };
  } catch {
    return {};
  }
}
function isRetryableStatus(status) {
  return status === 429 || status >= 500 && status <= 599;
}
function retryAfterMs(headers) {
  const raw = headers.get("retry-after");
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
  const entries = Object.entries(usage).sort(
    ([a], [b]) => a < b ? -1 : a > b ? 1 : 0
  );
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
export {
  PostStreamUsageClient,
  createReportFn,
  rawDimsUnitsOf
};
