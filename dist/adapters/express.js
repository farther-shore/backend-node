import { createRequire as __createRequire } from "node:module";const require=__createRequire(import.meta.url);

// src/webhooks/types.ts
var WEBHOOK_EVENT_NAMES = [
  "subscription.created",
  "subscription.updated",
  "subscription.canceled",
  "payment.succeeded",
  "payment.failed",
  "entitlement.changed",
  "usage.threshold_reached",
  "balance.low",
  "balance.exhausted",
  "customer.created",
  "customer.deleted",
  "customer.member.added",
  "customer.member.updated",
  "customer.member.removed"
];
var WEBHOOK_TEST_EVENT = "webhook.test";

// src/webhooks/index.ts
var ENVELOPE_TYPES = /* @__PURE__ */ new Set([
  ...WEBHOOK_EVENT_NAMES,
  WEBHOOK_TEST_EVENT
]);
var WEBHOOK_MAX_BODY_BYTES = 1024 * 1024;

// src/core/errors.ts
var FartherShoreError = class extends Error {
  code;
  status;
  /** Present only when this error is a self-minted plan-limit deny (rare; the
   *  backend usually relays the gateway's descriptor-bearing deny instead). */
  limitDescriptor;
  /**
   * Extra scalar fields the adapters merge into the `{ error: <code> }` response
   * body. Kept to strings so the body stays a flat, machine-readable envelope —
   * `route_unknown` uses it to name the `routeId` that was not served, which is
   * the single fact an operator needs to tell a stale cache from a real deny.
   */
  details;
  constructor(code, message, status, limitDescriptor, details) {
    super(message);
    this.name = "FartherShoreError";
    this.code = code;
    this.status = status ?? statusForCode(code);
    if (limitDescriptor !== void 0) {
      this.limitDescriptor = limitDescriptor;
    }
    if (details !== void 0) {
      this.details = details;
    }
  }
};
function statusForCode(code) {
  if (code === "body_too_large") return 413;
  if (code === "surface_not_allowed") return 403;
  if (code === "route_unknown") return 403;
  return 401;
}

// src/core/permissions.ts
var WILDCARD = "*";
var FartherShorePermissionError = class extends Error {
  code = "permission_denied";
  status = 403;
  /** The permission key that was required but not held. */
  requiredPermission;
  constructor(requiredPermission, message) {
    super(message ?? `missing required permission: ${requiredPermission}`);
    this.name = "FartherShorePermissionError";
    this.requiredPermission = requiredPermission;
  }
};
function permissionSatisfies(required, granted) {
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
      return granted.some((permission) => permission.startsWith(prefix));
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
function isStreamingExemptContentType(contentType) {
  if (!contentType) return false;
  const base = contentType.split(";")[0]?.trim().toLowerCase();
  return base !== void 0 && STREAMING_EXEMPT_CONTENT_TYPE_SET.has(base);
}

// src/adapters/express.ts
function createExpressMiddleware(fs, options = {}) {
  if (Object.hasOwn(options, "always")) {
    throw new Error(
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
    if (path === "/_fs/webhooks") {
      if (req.method !== "POST") {
        res.setHeader("allow", "POST");
        res.status(405).json({ error: "method_not_allowed" });
        return;
      }
      const body2 = await webhookRawBody(req, fs.webhooks.maxBodyBytes);
      if (body2 === null) {
        res.status(400).json({ error: "raw_body_unavailable" });
        return;
      }
      const response = await fs.webhooks.handleRaw({
        body: body2,
        headers: req.headers
      });
      res.status(response.status).json(await response.json());
      return;
    }
    const contentType = headerValue(req.headers, "content-type");
    const streamingExempt = isStreamingExempt(contentType);
    const body = streamingExempt ? null : extractRawBody(req);
    const ctx = await fs.verifyRequest(
      {
        method: req.method,
        path,
        query,
        headers: req.headers,
        body,
        streamingExempt
      },
      { responseSink: expressResponseSink(res) }
    );
    req.fartherShore = ctx;
    stripFartherShoreHeaders(req);
    next();
  } catch (error) {
    fail(res, error, options, req);
  }
}
function expressResponseSink(res) {
  return {
    canStampHeaders: () => res.headersSent !== true,
    stampHeaders: (headers) => {
      for (const [name, value] of Object.entries(headers)) {
        res.setHeader(name, value);
      }
    }
  };
}
function fail(res, error, options, req) {
  const code = error instanceof FartherShoreError ? error.code : "bad_signature";
  const status = error instanceof FartherShoreError ? error.status : 401;
  const message = error instanceof Error && error.message ? error.message : code;
  const report = options.onVerificationError ?? ((d) => {
    console.warn(`[farthershore] request rejected (${d.code}): ${d.message}`);
  });
  try {
    report({
      code,
      message,
      status,
      method: req.method ?? "",
      path: req.url ?? ""
    });
  } catch {
  }
  const details = error instanceof FartherShoreError ? error.details ?? {} : {};
  res.status(status).json({ error: code, ...details });
}
function stripFartherShoreHeaders(req) {
  const headers = req.headers;
  for (const name of Object.keys(headers)) {
    if (name.toLowerCase().startsWith("x-fs-")) {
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
      if (key.toLowerCase().startsWith("x-fs-")) continue;
      cleaned.push(key, value);
    }
    withRaw.rawHeaders = cleaned;
  }
}
function createExpressHandler(optionsOrHandler, maybeHandler) {
  const options = typeof optionsOrHandler === "function" ? {} : optionsOrHandler;
  const handler = typeof optionsOrHandler === "function" ? optionsOrHandler : maybeHandler;
  if (typeof handler !== "function") {
    throw new TypeError("fs.handler(options, cb) requires a handler callback");
  }
  return (req, res, next) => {
    const ctx = req.fartherShore;
    if (!ctx) {
      res.status(401).json({ error: "context_unverified" });
      return;
    }
    if (!ctx.principal) {
      res.status(401).json({ error: "principal_required" });
      return;
    }
    if (!ctx.signedContext) {
      res.status(401).json({ error: "context_unverified" });
      return;
    }
    const verified = ctx;
    void Promise.resolve().then(() => {
      if (options.permission !== void 0) {
        requirePermission(verified, options.permission);
      }
      return handler(
        verified,
        req,
        res,
        next
      );
    }).catch((error) => failHandler(res, next, error));
  };
}
function failHandler(res, next, error) {
  if (error instanceof FartherShoreError || error instanceof FartherShorePermissionError) {
    const details = error instanceof FartherShoreError ? error.details ?? {} : {};
    res.status(error.status).json({ error: error.code, ...details });
    return;
  }
  next(error);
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
function extractRawBody(req) {
  const raw = req.rawBody;
  if (raw) return raw instanceof Uint8Array ? raw : new Uint8Array(raw);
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
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.byteLength;
    if (size > maxBodyBytes) {
      throw new FartherShoreError(
        "body_too_large",
        "webhook body exceeds the receiver limit",
        413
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
