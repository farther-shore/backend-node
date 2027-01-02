# Changelog — @farthershore/backend

All notable changes to the runtime backend SDK are documented here. This SDK
versions independently from the frontend and business SDKs. Pre-1.0: minor
versions may include breaking changes.

## [Unreleased]

## [0.36.1] - 2027-01-01

Fixes to the embedded tunnel (`@farthershore/backend/tunnel`). Nothing else changed.

- `status()` and `healthString()` no longer say the tunnel is connected after it has lost every connection. They go back to `spawned` until a connection returns.
- When the tunnel program is missing or cannot run on this machine, the runner stops once, with an error that says how to fix it. It restarted forever. With `failClosed: true`, `start()` rejects with that error.
- An explicit `binaryPath` is always the program that runs. The installed one was used instead when both existed, so `expectedBinarySha256` could be checked against the wrong file.
- Each line the tunnel program logs starts with `[connector]`.

## [0.36.0] - 2026-12-28

- `ctx.track(name, properties, options)` records an analytics event for the request's customer: `await ctx.track("report.exported", { format: "pdf", pages: 12 })`. Events are never billed and need no declaration. It never throws: what cannot be recorded is left out and a warning says why.
- The SDK sends the event to Farther Shore in the background. Your response never waits for it, and nothing about the response changes it: the event is sent whether or not the request reports usage, when the handler fails, and when the caller has gone away. The usage a failed handler reported is dropped, as before.
- `fs.track({ subscriberId, reportUrl, name, properties, at, dedupeKey })` records an event that no request caused, such as a finished job. Save `ctx.signedContext.subscriberId` and `ctx.reportUrl` from the customer's request for it.
- A `dedupeKey` is the customer's own: the same name and key for the same customer records the event once, and two customers can use the same key. An empty key is no key. With a key, also pass `at`, the time the event happened, so a retry on a later day is not counted again on that day. `at` is a `Date`, or milliseconds since 1970.
- `fs.flush()` and `fs.shutdown()` wait for every tracked event, awaited or not. On a host that freezes your code once it has answered, pass its `waitUntil` to the adapter or `await fs.flush()` in a `finally` before you return, so a handler that throws still delivers its events: each event is handed to `waitUntil` as `track()` is called.
- `fs.flush()` waits for what was being delivered when it was called, and for nothing started later, so it can be awaited inside a handler without waiting on other requests. It waited until nothing at all was in flight, which under steady traffic could last until its timeout. `fs.shutdown()` still waits until nothing is in flight.
- A name printed in a warning, the event's or a property's, is in double quotes, on one line, and cut to its first 64 characters.
- `rt.tracked` in `@farthershore/backend/testing` lists each event your code sent once, with its `subscriberId` and, for `ctx.track()`, its `requestId`. `await rt.fs.flush()` before reading it.
- `EventProperties`, `TrackOptions`, `TrackFn` and `TrackInput` are exported types.
- `report()` takes `properties`: up to three text or boolean values per measurement, stored for analytics and never rated. `fs.reportBackgroundUsage()` takes them too. They need a `meter` and `values`: a report of units only does not accept them, and from JavaScript it is still counted and a warning says its properties were left out.
- Usage reported after a response names its customer, route and plan, and when it was reported, so it appears in analytics on the right day and plan even when it is retried.
- `createFetchHandler` and `verifyFetchRequest` call the host's `waitUntil` on the execution context they were given, so `handle(request, ctx)` works on a worker. They called a copy of it, which a worker refuses: usage reported after the response lost its keep-alive, and nothing was logged.
- A delivery the platform refuses is logged as `the platform returned HTTP <status> <code>`, with the platform's own error code when it gives one. It read `metering endpoint returned <status>`, followed by the code and the platform's message.

## [0.35.0] - 2026-12-25

- Adapters for Fastify (`@farthershore/backend/fastify`), Koa (`/koa`), Hono (`/hono`), a bare `node:http` server (`/node`) and any `Request`/`Response` host such as a Next.js route handler or a worker (`/fetch`). Each framework is an optional peer dependency. Every adapter passes the same conformance cases against the real framework, Express 4 and 5 included.
- **Breaking:** the Express middleware reads the request body itself, up to the platform's 10 MiB limit, and sets `req.body` and `req.rawBody`. Remove `express.raw()` from in front of it, or raise its `limit` to `"10mb"`: with the default limit, bodies over 100 kB were refused before they could be verified. A body over 10 MiB is refused with `413 body_too_large`, and malformed JSON with `400 invalid_json`.
- **Breaking:** `CloudflaredSupervisor`, `nodeSpawn` and `REDACTED_TOKEN` are exported from `@farthershore/backend/tunnel`, not the main entry point. Their types are still exported from it.
- Every adapter proves the signature from the headers before it reads the body, so a request without a valid signature is refused with `401` whatever its size and is never buffered. `fs.proveSignature()` does the same for your own adapter, and refuses with the codes `fs.verifyRequest()` gives.
- `fs.flush()` waits for usage still being delivered and leaves the runtime open. Await it before you return on a host that freezes the process and has no keep-alive hook to pass as `waitUntil`. `fs.flush({ timeoutMs })` bounds the wait (30 seconds by default) and resolves `false` if deliveries were still in flight. `fs.shutdown()` now waits for the same deliveries.
- The main entry point, `/fetch`, `/hono` and `/webhooks` import no Node.js module and use no `Buffer`, so they load on runtimes other than Node.js. The embedded tunnel and route comparison are loaded only when used.
- **Breaking:** Node.js 22.12 or later is required (`engines.node`). Every entry point can be loaded with `require()`.
- **Breaking:** the `responseSink` option of `fs.verifyRequest()` is renamed `responseHeaders`. The object it takes is unchanged.
- `fs.handler()` and the other adapters' handler wrappers answer an SDK error with its status whichever entry point raised it. A handler that threw a `FartherShoreError` from `@farthershore/backend` under the `@farthershore/backend/testing` runtime was answered `500`, while production answered the error's own status.
- `fs.verifyRequest(input, { waitUntil })` hands usage delivered after the response to the host's keep-alive hook, so a host that freezes once it has answered does not drop it. `VerifyRequestHostOptions` and `ResponseHeaders` are exported types.
- `fs.handler()` no longer writes a second response when a handler throws one of the SDK's errors after the response has started. The error goes to Express's `next()`. It was an unhandled rejection, which stops the process on current Node.js.
- `onVerificationError` receives the full path without the query. Under a mounted router it received the path with the mount removed, and the query string with it.
- A body that a parser mounted before the Express, Koa or `node:http` adapter parsed, with no raw bytes kept, is refused with `400 raw_body_unavailable`, and the log says a parser ran first. A request signed as having no body was verified against nothing, so a body added on the way reached the handler.
- The Express and `node:http` adapters prove the signature before reading any body, including one sent with no declared length.
- `createNodeHandler` cuts the response off when a handler throws after the response has started. It was left open until the host timed it out.
- The Fetch and Hono adapters check a JSON body's syntax only once it has verified, so a body changed on the way is `401 body_hash_mismatch` and no longer `400 invalid_json`.
- Every adapter drops the usage a handler reported before it failed with an unhandled error, when the response had not started: the usage on the response headers and an open stream meter are discarded, and nothing is delivered afterwards. An SDK error raised in the handler, and an error your app raised with a `4xx` status, keep it: the Fetch and Hono adapters now put that usage on the refusal. In Express this covers handlers wrapped in `fs.handler`.
- A request whose headers declare a body that something read before the Express, Koa or `node:http` adapter, leaving no bytes, is refused with `400 raw_body_unavailable`. So is a parsed number or boolean with no raw bytes kept (`express.json({ strict: false })`), and a Fetch or Hono `Request` whose body was already used, which was `401 body_hash_mismatch`.
- `createNodeHandler` leaves the connection alone when a handler throws after it has ended its response. It destroyed the socket, which closed a keep-alive connection.
- `@farthershore/backend/express/augment` adds `req.fartherShore` and `req.rawBody` to Express's request type.
- `initFromEnv({ basePath: "/api" })` serves a backend whose origin has a path, such as `https://example.com/api`. The gateway signs the path your customer called, so every request, webhook and usage report was refused when your host passed the prefix on. `fs.publicPath(path)` gives a custom adapter the path without it. A character outside printable ASCII is written percent-encoded, as in the URL.
- `SignatureRefusalReason` names the values a signature refusal's `details.reason` can hold.
- The README's shared replay store keeps request ids for 70 seconds, which is what the 60-second signature window needs.
- The signature window counts fractions of a second. A request signed five seconds ahead of your clock could be replayed for up to a second after its id was forgotten.
- A timestamp or environment version that is not written as a plain whole number, such as `1e9`, is refused as `malformed_signature`.
- `environment.preview(name)` also accepts the preview's name, such as `pr-42`. It matched the id and the generated slug only, so a runtime bound to a preview by its name refused every request. Without `backend`, a name that fits more than one preview now selects none, and its requests are refused with `environment_mismatch`.
- When the platform cannot be reached, a cached configuration keeps working for five minutes after its refresh was due. It was dropped as soon as a scheduled refresh failed. A request the cached configuration can serve now waits two seconds at most for a newer one, and after a failure the next refresh waits 30 seconds. A successful answer that is not a valid configuration, such as a proxy's HTML page, counts as a failed refresh.
- When the platform refuses the secret key, or answers for another deployment, every request is refused until a refresh succeeds, even while the cached configuration is fresh. Another deployment's configuration is never stored, so one wrong answer no longer blocks the process until its next scheduled refresh.
- In `verifyRequest()`'s dependencies, `refreshRouteSet` is called with `{ servable }`, which says whether the request can be served without the refresh. A `FartherShoreError` it throws for such a request refuses it.
- A webhook handler, `onUnknown` or `nonceStore` that fails is logged with the delivery id, the event type and the error's message. `createWebhookHandler()` takes a `logger`; `fs.webhooks` uses the client's.
- `fs.ready(app)` no longer reports missing routes when it cannot list all of them, as with a router mounted on Express 5. It logs that the comparison was skipped, confirms the routes it can list, and answers `inSync: false`. `reflectRoutesDetailed()` also counts nested routers, mounted apps and pattern paths in `unreflectable`.
- `createDevRuntime({ basePath })` tests an app that is served under a path. Personas sign the path without it, as the gateway does.
- The README describes the `backend` and `environment` options, the variables they default to, and webhooks without a signing secret.

## [0.34.0] - 2026-12-18

- `fs.reportBackgroundUsage()` reports usage that no request caused, such as a running sandbox or stored data. The answer says whether the customer's work should stop (`BackgroundUsageStopReason`) and what is left of their balance. It needs no startup call.
- `createDevRuntime()` records background usage, and `backgroundUsageReply` lets a test tell your backend to stop.

## [0.33.1] - 2026-12-11

- The `@farthershore/backend/internal` declarations compile on their own again: its `createReportFn` is typed as `report()` alone, so stripped internal types no longer leak into the published files.

## [0.33.0] - 2026-12-11

- Use `isFartherShoreError()` from the same entry point that threw the error to narrow its public error code.
- Post-stream usage delivery now reports its outcome before calling the warning handler.

## [0.32.0] - 2026-12-10

Requests and webhooks are verified with platform signatures v2 only. This
release and the platform release that sends v2 only must ship together:
0.31.x cannot verify a v2-only request or webhook, and 0.32.0 cannot verify
the old signatures.

### Breaking

- `verifyRequest()` checks the gateway's certificate against the platform
  roots this release pins (current and next), the signature, a 60 second
  window with 5 seconds of clock skew, that the request names this secret
  key's id, the body hash and the signed business, backend and environment.
  Its deps take `keyId` (from `secretKeyId(FS_SECRET_KEY)`) instead of
  `jwks`; `clockSkewSeconds` and `replayWindowSeconds` are gone.
- `JwksClient`, `buildCanonicalSigningString`, `signCanonicalString`,
  `verifyCanonicalSignature`, `RUNTIME_CLOCK_SKEW_SECONDS` and
  `RUNTIME_REPLAY_WINDOW_SECONDS` are removed. New: `secretKeyId`,
  `PINNED_PLATFORM_ROOTS`, `REQUEST_SIGNING_HEADER_NAMES`,
  `WEBHOOK_SIGNING_HEADER_NAMES`, `SIGNATURE_WINDOW_SECONDS` and
  `SIGNATURE_CLOCK_SKEW_SECONDS`.
- Webhooks: `createWebhookHandler()` takes `secretKey` (this backend's
  `FS_SECRET_KEY`) instead of `secret`/`secrets`, and `verifyWebhook()` is
  async and takes `secretKey`. A delivery must name this key's id. `fswh_`
  endpoint secrets, Standard Webhooks headers, `WEBHOOK_SECRET_PREFIX` and
  `WEBHOOK_TIMESTAMP_TOLERANCE_SECONDS` are gone; `WEBHOOK_ID_HEADER`,
  `WEBHOOK_TIMESTAMP_HEADER` and `WEBHOOK_SIGNATURE_HEADER` name the
  `x-fs-webhook-*` headers. `fs.webhooks` no longer fetches signing secrets.
- A refused signature keeps its error code; `details.reason` carries the
  precise v2 reason (for example `key_not_authorized` or
  `unknown_platform_root`).
- Testing: `memoryJwks`, `unreachableJwks` and `DEV_JWKS_URL` are removed.
  `makeSignedRequest()` signs v2 under a test root; trust it with
  `TEST_ROOTS` and `TEST_KEY_ID`. `signWebhookForTesting()` is async and
  takes `secretKey`; configure the handler with `roots: TEST_ROOTS`.

### Changed

- Late usage reported after the response goes to the report URL the
  gateway signed into the request.

## [0.31.2] - 2026-12-06

- Refresh validation code in the testing entry point. Runtime verification and reporting protocols are unchanged.

## [0.31.1] - 2026-12-04

### Fixed

- A malformed permission token now means nothing: a requirement such as `a:` (empty verb), `*:read` (starred subject) or the empty string is denied, and a malformed or non-string grant satisfies nothing. The same rule now holds in every SDK.

## [0.31.0] - 2026-12-02

### Added — one shared vocabulary, and the same runtime surface as Go, Python and Rust

- Typed constants for every fixed word the backend SDKs share, exported from
  the root: `ErrorCode` (all 38 codes), `statusForCode`, `Transport`,
  `SubjectKind`, `MemberVia`, `CredentialKind`, `EnvironmentKind`,
  `ReplayMode`, `WebhookClaimState`, `WebhookVerificationReason`,
  `WebhookOutcome`, `WebhookEventType`, `SECRET_KEY_ENV` and `WEBHOOK_PATH`.
  A test pins them to `conformance/vocabulary.json`.
- `requirePrincipal(ctx, { permission? })` narrows a verified context to one
  with a caller: `401 principal_required`, or `403 permission_denied` when the
  caller lacks the permission. `fs.handler()` uses it.
- `ctx.meterStream()` returns a stream meter with `add`, `end` and `abort`: it
  sums usage added while a response streams and reports it once. The Express
  middleware ends a meter still open when the response closes.
- A `logger` option (`{ warn(message, fields?) }`, default `console.warn`) on
  `initFromEnv()` and `createDevRuntime()`; `fs.logger` exposes it.
- `createLocalDevRuntime({ environments?, tracePath?, logger? })` in
  `/testing` builds the local dev runtime in code.

### Changed — BREAKING

- Every error the SDK raises is a `FartherShoreError`.
  `FartherShorePermissionError` and `MeteringError` now extend it, and an
  option the SDK cannot honour throws `FartherShoreError` with code
  `invalid_configuration` instead of `TypeError` or `Error`. `error.status` is
  `null` for codes that are never an HTTP answer (the usage and startup codes).
  The constructor takes `(code, message, { cause?, status?, limitDescriptor?,
details? })`; the status comes from `statusForCode` unless given.
- `FS_DEV_MODE` is gone: `initFromEnv()` no longer builds the dev runtime from
  the environment. Call `createLocalDevRuntime()` from `/testing` instead. The
  dev trace path is its `tracePath` option.
- `createDevRuntimeFromEnv` and `devModeFromEnv` are removed: you opt in by
  importing `/testing`. `createDevRuntime` and `createLocalDevRuntime` still
  throw `DevModeInProductionError` (now a `FartherShoreError` with code
  `invalid_configuration`) when `NODE_ENV=production`.
- A failure to load the configuration is answered with its code's status from
  the shared table: a rejected secret key is 401 `invalid_token` (it was the
  platform's 401 or 403), and any other failure is its code's status, usually
  401 `jwks_unavailable` (it was the platform's own status, such as 409 or
  502).
- Renamed: `FS_SECRET_KEY_ENV` and `DEFAULT_TOKEN_ENV` → `SECRET_KEY_ENV`;
  `ReportTransport` → `Transport`; `ReplayProtectionMode` → `ReplayMode`;
  `FartherShoreErrorCode` → `ErrorCode`; `isWebhookEnvelopeType` →
  `isWebhookEventType`; `WebhookEnvelopeType` → `WebhookEventType`.
- Removed: `SDK_LOCAL_ERROR_CODES`, `RESPONSE_METERING_ERROR_CODES` (use
  `ErrorCode`), `WEBHOOK_TEST_EVENT` (use `WebhookEventType.WEBHOOK_TEST`) and
  `WebhookVerifyFailure` (use `WebhookVerificationReason`).
- `createWebhookHandler(...).express()` answers a body that was already
  parsed (no raw bytes) with `400 raw_body_unavailable` (was
  `invalid_envelope`), and the middleware answers a webhook body over the
  limit with `413 payload_too_large` (was `body_too_large`).
- `fs.handler()` answers only errors that carry an HTTP status; it passes any
  other error to Express's error handler.

### Fixed — a backend added while the runtime runs is served after one refresh

A request signed for a backend id this runtime has not loaded yet, such as a
new preview deployment bound to the same origin, was refused with
`route_mismatch` until the next periodic refresh, up to 5 minutes. It now
triggers one rate-limited configuration refresh, as an unknown route does,
and is served if the refreshed configuration includes it. The check runs
only after the signature verifies, so a request with a bad signature never
causes a refresh; it is now refused with `bad_signature` rather than
`route_mismatch`. The refresh is shared by the request's backend, environment
and route checks: a route it brings is served even when that route's own
refresh was already used within the rate-limit window.

## [0.30.0] - 2026-11-30

### Added — limit a runtime to one environment or several

`initFromEnv({ environments: [...] })` takes selectors from the new
`environment` export: `environment.production()`, `environment.preview(name)`
for one preview by its slug or id, and `environment.allPreviews()`. A request
or webhook for any other environment is refused with `environment_mismatch`.
Without the option nothing changes: the runtime serves every environment its
secret key serves. The option only narrows that. An empty list, a plain
string or a look-alike object throws when the runtime is created.

## [0.29.0] - 2026-11-28

### Fixed — BREAKING (types): webhook deliveries Core sends now verify

`createWebhookHandler` rejected some deliveries that Core had signed
(`invalid_envelope`, `data.<key> must be …`), so their handlers never ran:

- `usage.threshold_reached` `threshold` is the crossed level's key as a
  string (e.g. `"0.8"`), not a number.
- `subscription.created` / `subscription.updated` `compiledPlanId` may be
  `null` (no plan pinned yet).
- `entitlement.changed` `lineageId` may be `null` (a plan with no lineage).

The `WebhookEventData` types change to match. Saving an automation rule now
refuses an `emit_webhook_event` payload whose typed keys have the wrong type
(e.g. a numeric `subscriptionId`). A rule saved earlier with such a payload
still sends it, and the handler still rejects that delivery: save the rule
again with the right types.

## [0.28.0] - 2026-11-27

### Changed — BREAKING: `blockingConstraintId` is no longer in the deny envelope

The `_fs` deny envelope type (`FsDenyEnvelope`) no longer has
`blockingConstraintId`: a limit deny does not name the platform rule that
refused the request. `limitClass`, `metric` and `decisionId` are unchanged.
Remove any read of the field; nothing else in this SDK's surface changed.

## [0.27.0] - 2026-11-23

### Changed — BREAKING: `X-Fs-Context` is no longer a signed token

The caller context the gateway sends in `X-Fs-Context` is now
`fsctx.<base64url JSON>.v1`, not a JWT. Its exact bytes are bound into the request signature that
`verifyRequest` already checks, so no second signature or secret is needed.
`ctx.principal`, `ctx.permissions` and `ctx.roles` are unchanged.

- Removed `verifyContext` and the `contextSecrets` option. `FS_CONTEXT_SECRETS`
  is no longer read; you can delete it from your environment.
- `decodeContextClaims` accepts only the `fsctx.<claims>.v1` envelope the
  gateway now sends; a JWT `X-Fs-Context` from an earlier gateway is refused.
  Upgrade order: the gateway release ships first (it is the platform's), then
  move your backend to 0.27.0. If an older backend set `FS_CONTEXT_SECRETS`,
  remove it before the gateway release, or that backend refuses the new
  header.
- Testing: removed `signContextToken`, `TEST_CONTEXT_SECRET`,
  `TEST_CONTEXT_KID` and the `contextSecret` / `contextKid` fields of
  `DevSignerKeys` and the persona client options. Use the new
  `encodeContextToken(claims)` and pass the result as `contextToken` to
  `makeSignedRequest`.

### Fixed

- `redactValue` now redacts a whole `fsk_` or `fsc_` value, including any part
  after a dot.

## [0.26.0] - 2026-11-21

### Fixed

Known webhook environment ids must match the current environment label exactly
(id, slug, name, kind, and branch), otherwise the receiver rejects with
`environment_mismatch`. After the bounded refresh, historical labels may only
use a non-production kind and must not reuse a current environment's slug or
branch. Both endpoint and receiving key must still cover the kind.

## [0.25.0] - 2026-11-18

### Fixed

- Deliver signed cleanup webhooks for deleted preview environments when both the
  signing endpoint and receiving key cover the signed environment kind. Unknown
  webhook environments trigger one bounded bootstrap refresh. Environment-specific
  keys still require an exact id; unknown request environments still fail closed.

### Added — per-request environments

- Every verified request exposes required `ctx.environment` with `id`, `slug`,
  `name`, `kind`, `branch`, and `isProduction`. One process and one scoped key can
  choose the database for each request, including public routes.
- Webhook handlers receive the same label as required `event.environment`.
- Environment headers are signature-bound. Unknown environments trigger one
  bounded bootstrap refresh, then fail with `environment_unknown` (401).

### Changed — BREAKING: request and webhook verification

Request signatures require the environment header and canonical field; bootstrap
responses require covered environment labels. Webhook envelopes require a matching
label. Upgrade your signing fixtures with the SDK; there is no old-wire acceptance.

### Removed — BREAKING: backend quotes

A pricing family can no longer be priced by a backend quote, so the SDK's quote
surface is gone. Give the offering a per-call cost instead
(`work: { cost: "reported", unit }`) and report `unitsConsumed`.

- `fs.handler({ pricing: "backend_quote" }, cb)` and the `QuotePricedResponse`,
  `QuotePricedHandler` and `QuotePricedHandlerOptions` types. `HandlerOptions`
  no longer has a `pricing` member.
- `quote` on `ctx.report()` (`MeasurementReportInput`, `UnitsReportInput`), the
  `QuoteInput` and `QuoteProposal` types, and the `invalid_quote` error code
  (`RESPONSE_METERING_ERROR_CODES.invalidQuote`).
- `quote` on `ResponseMeteringUsagePayload` and `RuntimePostStreamUsageEvent`.
  The dev gateway refuses a post-stream callback that carries it, as the
  platform does.
- The `usage.quote_unbilled` webhook event and its data type.

### Added — `balance.low` and `balance.exhausted` webhook events

- `createWebhookHandler` routes and types two new events about a customer's
  balance of the business usage unit: `balance.low` (it fell below a fifth of
  what it held after its last grant, top-up or new period) and
  `balance.exhausted` (it reached zero or below). Each fires once per
  crossing and again only after the balance is refilled. Data: `customerId`,
  `unitKind`, `unitCode`, `unitName`, and decimal-string `available`,
  `threshold` and `occurredAt`.

### Changed — BREAKING: `creditUnitsConsumed` is now `unitsConsumed`

- `ctx.report()` accepts `unitsConsumed: { "<unitKey>": "<decimal>" }` — what
  the call consumed of the business usage unit, for an offering whose cost is
  reported. Keys are `usd` or the credit unit's key; values are exact
  non-negative decimal strings (at most 9 whole and 9 fractional digits, at
  most 16 units). It may ride beside a measurement or alone:
  `ctx.report({ unitsConsumed: { credits: "12.5" } })`. Reports on one request
  sum exactly into the signed aggregate.
- The signed `x-fs-metering` payload, the post-stream callback and
  `ResponseMeteringUsagePayload` / `RuntimePostStreamUsageEvent` carry
  `unitsConsumed` (decimal strings) in place of `creditUnitsConsumed`
  (numbers). There is no compatibility alias.
- New `MeteringError` code `invalid_units_consumed` for a malformed map. New
  types `MeasurementReportInput`, `UnitsReportInput` and `UnitsConsumed`.

### Removed

- Bootstrap responses must contain `backendIds`, including the primary backend,
  and the route-surface `lock`; older Core responses no longer fall back to
  single-backend verification or omit the startup lock.
- Post-stream callbacks use only the `x-fs-metering-sig` header attestation. The
  in-body `signature` field is removed from emitted events and public types.
- The special ten-minute retry schedule for older Core's request-not-found 422
  response is removed. Transport failures, 429 and 5xx retain bounded retries.

## [0.25.0] - 2026-11-06

- **Breaking:** Rename runtime-token APIs and options to secret keys (`secretKey`, `secretKeyKind`, `SECRET_KEY_*`, `FS_SECRET_KEY_ENV`). Only `FS_SECRET_KEY` configures the environment credential; the former environment name is no longer read. Issued `fsrt_` keys remain valid.

### Added — one-key webhook receiver (FAR-1676)

- `FS_SECRET_KEY` now initializes the SDK directly. Set a backend URL and this
  key to receive verified events at `/_fs/webhooks`; no separate signing-secret
  configuration is required.
- `initFromEnv({ webhooks: { on } })` registers typed handlers. The Express
  middleware serves the reserved path before gateway request verification;
  custom servers call `fs.webhooks.handle(request)`.
- Each request fetches the signing secrets Core permits the key to read, and a
  signature miss refetches once for rotation. The signed payload environment
  must be accepted by the key. Receipt remains stateless across serverless
  instances, with no dedupe store by default; handlers receive
  `delivery.webhookId` for application-owned idempotency.
- Explicit `webhooks.secret` / `webhooks.secrets` override fetched secrets.

### Changed — BREAKING: webhook receipt keeps no state

The SDK may run on a serverless host, so correctness can no longer rest on
its process memory.

- `createWebhookHandler` no longer deduplicates by default. Every verified
  delivery runs its handler; the signature and the ±5-minute signed-timestamp
  window (each retry and redelivery is re-signed) are what reject a replay.
- Handlers receive a second argument, `delivery: { webhookId, signedAt }`.
  `webhookId` is stable across every retry and redelivery of one event: make
  the handler idempotent on it in your own store.
- `nonceStore` stays, opt-in: pass a store backed by your database or Redis
  to have the handler claim the id first and acknowledge one already
  processed (`onDuplicate` fires only then).

### Removed

- `MemoryWebhookNonceStore`, `WEBHOOK_DEDUPE_TTL_MS`,
  `WEBHOOK_DEDUPE_MAX_ENTRIES` and `WEBHOOK_INFLIGHT_LEASE_MS` — the in-memory
  default they configured is gone.

### Fixed — a key verifies only requests for its own environments

`verifyRequest` now rejects, with `environment_mismatch`, a signed request
whose environment is outside the runtime key's scope. One shared deployment
serves several environments under one backend id, so before this a key for one
preview environment accepted a signed production request. The bound comes from
bootstrap's new `environment.accepts` (exported as
`RuntimeEnvironmentAccepts`) and is checked per request, with no state kept
between requests. A key that serves only some environments also rejects
requests that carry no signed environment. The business's default key (scope
`all`) accepts everything, as before. A bootstrap that omits `accepts` fails
closed: only a key whose scope is explicitly `all` accepts every environment,
and any other key rejects every signed request. There is no fallback that
guesses a bound for an older Core. The `@farthershore/backend/testing` dev
gateway's bootstrap now carries `scope: "all"` and its `accepts`.

## [0.24.0] - 2026-10-14

### Removed — BREAKING: every request-verification opt-out

Gateway request signing is mandatory. Every request is verified against the
gateway's Ed25519 signature, fail-closed, with no way to turn it off:

- `initFromEnv({ verification: { enabled } })` is removed. Passing a
  `verification` option now throws at startup instead of being ignored.
- `fs.middleware({ always: false })` is removed; the middleware always
  verifies, whatever the bootstrapped `verification.required` flag says.
  Passing `always` now throws when the middleware is created.
- `fs.verificationRequired()` is removed.
- `@farthershore/backend/testing`: the `passthrough` dev mode is removed
  (`DevMode` is `"simulated"`, and `VerificationOutcome` drops
  `"passthrough"`). `FS_DEV_MODE=passthrough` now throws instead of booting.
  The passthrough template is gone; the simulated template is now
  `templates/2-simulated-authz.test.ts`.

### Fixed

- The README Fetch quick start passed `url.search` (leading `?` included) to
  `fs.verifyRequest`, so any request with a query string failed with
  `bad_signature`. It now passes `url.search.slice(1)`, as do the same
  examples in the platform docs and the CLI README. `VerifyRequestInput.query`
  is documented as the bytes after the `?`, and a `bad_signature` whose query
  starts with `?` names the likely cause in its (log-only) message. The query
  is deliberately not normalized, so `/x?a` and `/x??a` stay distinct.

## [0.23.0] - 2026-10-08

### Removed — BREAKING: the legacy metering event type

The platform's metering endpoint accepts one body: the attested post-stream
usage report `ctx.report()` sends after `res.end()`. The older per-event body
(`event_id`, `meter`, `qty`, …) is no longer accepted, so its type and the dev
fakes that modelled it are gone:

- `RuntimeMeteringEvent` is no longer exported from the package root.
- `@farthershore/backend/testing`: `DevGateway.meterEvents`, the
  `DevGatewayOptions.onMeterEvent` callback, `DevUsageSink.recordMeterEvent()`
  and the `"meter"` variant of `DevUsageEvent` are removed, and
  `MeteringTraceEntry.source` is always `"response"`. The dev gateway now
  answers any metering body other than a post-stream report with
  `400 { "error": "invalid_metering_event" }`, as the platform does.
  `reset()` on the dev runtime also clears `DevGateway.reportUsageEvents`.

Nothing in this SDK sent the removed body, so reporting code needs no change.
Drop any test assertion on the removed fields.

## [0.22.0] - 2026-10-03

### Added — product permissions that roles never reviewed are allowed

When a business adds a product permission, subscribers whose roles were
written before it existed inherit the product-evolution default of allow. The
gateway now signs those permissions into the verified context as
`unassignedProductPermissions` instead of rewriting every subscriber's grants.

- `FartherShoreSignedContext` and `FartherShoreRequestContext` gain
  `unassignedProductPermissions?: string[]`, populated by `verifyRequest`.
- `hasPermission` / `requirePermission` accept a key that either the
  `permissions` claim or `unassignedProductPermissions` satisfies, so an
  in-handler check agrees with the gateway's `permission` constraint.
  Platform and account permissions are never included, and an absent
  `permissions` claim still denies.

### Docs

- Report a meter under its current name. After a rename
  (`fs.meter("llm_tokens", { id: "tokens" })`) report `llm_tokens`; the old
  key is rejected like an undeclared meter. Usage history, limits and pricing
  follow the stable `id`. (`ReportInput.meter`, README,
  `docs/response-metering-wire.md`.)
- The README documents `x-request-id` and `x-fs-transaction-id` for
  correlating a request from caller to backend log.

## [0.21.2] - 2026-09-14

### Fixed — an async job's usage is no longer lost when it beats its receipt

`ctx.report(...)` from a background job routinely reaches the platform BEFORE
the served request's gateway receipt does. Older cores answer that with
`422 post_stream_request_not_found`. This SDK treated it as retryable but gave
it the general ~850ms schedule (4 attempts), so a fast job's measurement was
dropped for good — the delivery result said only
`metering endpoint returned 422`, with no way to see why short of wrapping
`fetch`.

- `post_stream_request_not_found` now has its OWN backoff schedule, ~10 minutes
  total (0.5s -> 1s -> 2s -> 4s -> 8s -> 15s -> 30s -> 60s x 9), counted
  separately from the general retry budget so an interleaved 5xx cannot consume
  it. Override with `requestNotFoundRetryDelaysMs`. Current cores accept and
  park such a callback instead of rejecting it; this keeps older cores correct
  while that rolls out.
- A failed delivery now surfaces the platform's own diagnosis. `ReportResult`
  and `ReportUsageResult` carry `code`, `message` and `status` alongside
  `reason` when the failure came back in a response body, and the warning line
  names the code and message instead of just the status.

## [0.21.1] - 2026-09-14

### Fixed — a route added by a green apply is reachable at once (HOLE G1)

A green env apply that ADDS a route reached the gateway immediately, but the SDK
validated the gateway's signed route id against `knownRouteIds` from a bootstrap
cached for `refreshAfterSeconds` (default 3600). So the gateway forwarded
perfectly-signed requests for the new route and this SDK answered
`401 route_mismatch` to every one of them for up to an hour. Removals had no
such lag (the gateway simply stops forwarding), so the asymmetry only ever bit
the builder who had just shipped something — and `401` made it look like a
broken credential.

- A request whose signature, timestamp and replay checks all PASS but whose
  route id is unknown to the cached bootstrap now forces ONE bootstrap refresh
  and re-validates. The route is rejected only if it is still unknown after
  that. A refresh failure never demotes a route the cached set already knows.
- The refresh is rate limited per unknown id (one per 30s, at most 64 tracked
  ids, least-recently-admitted evicted) so a flood of bogus ids cannot turn this
  into a lever against core. It is reachable ONLY after the Ed25519 signature
  verifies: an unsigned, forged, stale or body-tampered request triggers no
  bootstrap at all.
- The route-set gate now runs after the signature check and BEFORE the nonce is
  consumed, so a request rejected while this process was behind can be retried
  verbatim once it catches up.
- A signed `policyVersion` that disagrees with the cached bootstrap's is a
  second, exact refresh trigger. It is dormant against today's gateway, which
  signs an empty policy version (`forward-upstream.ts` reads
  `backend.policyVersion ?? ''` and the edge-snapshot projection never carries
  the column), and an empty version is read as "not stated" rather than as a
  mismatch. It becomes live with no SDK change once the edge artifact carries
  the value.

### Changed — `route_unknown` (403) replaces `route_mismatch` (401) for an unknown route

**Breaking for anyone switching on the code.** A valid signature naming a route
this process does not serve is not an authentication failure — the caller proved
who it is. It is now `403 { "error": "route_unknown", "routeId": "<id>" }`,
which an operator can tell apart from a real auth failure at a glance.
`route_mismatch` (401) still covers a business-id or backend-id claim that does
not match this deployment.

`route_unknown` is deliberately NOT in `RUNTIME_ERROR_CODES`: that set mirrors
the language-neutral gateway↔backend protocol contract, and this is a
backend→caller response code the gateway never emits. It lives in
`SDK_LOCAL_ERROR_CODES`, and `FartherShoreError.code` is typed
`FartherShoreErrorCode = RuntimeErrorCode | SdkLocalErrorCode`.
`FartherShoreError` also gained an optional `details` bag of scalar strings that
the Express adapter merges into the `{ error }` response body.

### Added

- `@farthershore/backend/runtime` exports `isStreamingExemptContentType()` — the
  content-type half of the platform's single body-hash rule. The Express adapter
  and the Node API template now both call it instead of re-deriving the
  predicate locally, and it is pinned against the canonical contracts source.

### Fixed

- Gateway-signed `multipart/form-data` uploads under the 10 MB cap no longer
  fail verification with `401 body_hash_mismatch`. The SDK always exempted those
  requests by CONTENT TYPE (verifying the `STREAM` sentinel), while the gateway
  exempted by SIZE only and signed a sha256 of the raw bytes. Both sides now
  apply one shared rule; no SDK behaviour change was needed.

- `fs.ready(app?)` now sends a best-effort `ready` heartbeat after a successful
  bootstrap, so a replacement replica promptly restores the backend's reported
  health after a rolling deployment.

## [0.21.0] - 2026-09-05

### Added — `@farthershore/backend/webhooks`: consuming platform webhooks is first class

The platform now signs every builder webhook with the open
[Standard Webhooks](https://www.standardwebhooks.com) format
(`webhook-id` / `webhook-timestamp` / `webhook-signature: v1,<base64>` over
`${id}.${timestamp}.${body}`, ±300 s) and delivers a typed envelope
`{ id, type, createdAt, businessId, environmentId, data }`. The new subpath
consumes it:

- `createWebhookHandler({ secret | secrets, on, onUnknown?, onRejected?, onDuplicate?, nonceStore? })`
  verifies the signature over the raw body (any `v1,` entry, so the
  platform's 24 h dual-signing after a rotation just works), rejects stale /
  future timestamps, deduplicates on `webhook-id` via a bounded delivery-id
  lease store (claim before the handler, settle after — distinct from the
  request verifier's nonce cache), parses the envelope, and routes to
  typed per-event handlers. Unknown event types and duplicates are
  acknowledged 2xx; a thrown handler is a 500 (the platform retries) and the
  delivery id is released so that retry runs the handler again.
- `.express()` (mount after `express.raw()`) and `.fetch` (Request → Response)
  adapters; `handle()` is the framework-neutral core.
- `verifyWebhook({ body, headers, secrets })` — the bare primitive.
- Typed `WebhookEnvelope<T>` / `WebhookEventData` / `WEBHOOK_EVENT_NAMES`
  (7 subscribable events + the synthetic `webhook.test`).
- `signWebhookForTesting()` in `@farthershore/backend/testing` builds a
  platform-identical signed delivery for receiver tests. Conformance is
  proven both ways against the reference `standardwebhooks` library.

### Removed — BREAKING: eleven unused constants from `@farthershore/backend/runtime`

The `runtime` subpath previously re-stated the wire protocol as prose constant
blobs, emitted by a codegen step from a `fern/runtime-contract.json` mirror.
That mirror and its codegen are deleted; the constants nothing imported went
with them, because they duplicated — and had drifted from — types this package
already declares correctly.

Removed: `RUNTIME_CONTRACT_VERSION`, `RUNTIME_TOKEN_ENV`,
`RUNTIME_TOKEN_CONTRACT`, `RUNTIME_BOOTSTRAP_CONTRACT`,
`RUNTIME_SIGNING_CONTRACT`, `RUNTIME_CANONICAL_FIELDS`, `RUNTIME_HEADERS`,
`RUNTIME_REPLAY_CONTRACT`, `RUNTIME_METERING_CONTRACT`,
`RUNTIME_HEALTH_CONTRACT`, `RUNTIME_TRANSPORT_CONTRACT`.

**Replacements — all already exported from the package root (`.`), typed rather
than stringly-described:**

| removed                      | use instead                                                                                                                                                                                                                                                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RUNTIME_BOOTSTRAP_CONTRACT` | the `RuntimeBootstrapResponse` type                                                                                                                                                                                                                                                                                          |
| `RUNTIME_TOKEN_ENV`          | `FS_RUNTIME_TOKEN_ENV`                                                                                                                                                                                                                                                                                                       |
| `RUNTIME_HEADERS`            | `RUNTIME_HEADER_NAMES`                                                                                                                                                                                                                                                                                                       |
| `RUNTIME_REPLAY_CONTRACT`    | `RUNTIME_CLOCK_SKEW_SECONDS`, `RUNTIME_REPLAY_WINDOW_SECONDS`                                                                                                                                                                                                                                                                |
| `RUNTIME_CANONICAL_FIELDS`   | `buildCanonicalSigningString()` — exported at runtime, with the load-bearing field order baked in; the order is also specified in metering-runtime-spec §3. (`CanonicalSigningInput` types that function's input but is erased at runtime and carries no order, so it is NOT a replacement for callers that read the array.) |
| `RUNTIME_SIGNING_CONTRACT`   | metering-runtime-spec §3 + `docs/superpowers/specs/fixtures/signing-vectors.json`                                                                                                                                                                                                                                            |
| `RUNTIME_METERING_CONTRACT`  | metering-runtime-spec §8; for the post-stream callback, `postStreamUsageSchema` in `apps/core/src/routes/runtime.ts`                                                                                                                                                                                                         |
| `RUNTIME_HEALTH_CONTRACT`    | the `RuntimeHealthReport` type                                                                                                                                                                                                                                                                                               |
| `RUNTIME_TRANSPORT_CONTRACT` | the `TransportMode` type                                                                                                                                                                                                                                                                                                     |
| `RUNTIME_CONTRACT_VERSION`   | no replacement — it versioned the deleted mirror, not the wire                                                                                                                                                                                                                                                               |
| `RUNTIME_TOKEN_CONTRACT`     | `RUNTIME_TOKEN_PREFIXES`, `RUNTIME_TOKEN_OPERATIONS`                                                                                                                                                                                                                                                                         |

`RUNTIME_ERROR_CODES`, `RuntimeErrorCode`, `RUNTIME_BODY_HASH_CONTRACT` and
`RUNTIME_RESPONSE_METERING_CONTRACT` are UNCHANGED — they are imported by real
code, and every field of them with a canonical owner in
`@farthershore/contracts` is now pinned to it by
`src/generated/runtime-contract-parity.test.ts`.

### Changed — BREAKING: the reporting surface is now ONE verb (FAR-907)

- **`ctx.report({ meter, values, dims?, quote? })`** on the verified context is
  the only reporting surface. Backends report **measurements, never money**;
  the platform owns what they cost.

  - **Transport is an implementation detail.** Before the response is sent the
    measurement rides signed in-band `x-fs-metering` headers (no network call);
    after `res.end()`, or from a background job holding the context, it goes
    over the attested post-stream channel with the SAME served identity. The
    builder never chooses.
  - **No identity ceremony.** Subscription/served identity is read off the
    already-signed context, so the UNBILLED-by-forgotten-`subscriptionId`
    failure mode is structurally unreachable. `report()` on a context the
    runtime did not produce throws an error naming the fix.
  - **`quote`** is the one bounded money channel: a PROPOSED rate input
    (`{ currency, amountNanos }`) for a `backendQuoted` pricing rule. Core
    clamps it to the repo-authored bounds; the SDK rejects only malformed input.

- **Removed (hard cut, no shims):** `withUsage`, `createUsage`, `UsageReporter`,
  `MeteringOptions`, `UsageMap`, `MeteringClient` (+ options/`MeterOptions`),
  `fs.meter()`, `fs.reportUsage()`, `ctx.reportUsage()`, and the
  `PostStreamUsageClient` public surface. The post-stream transport survives as
  private machinery behind `report()`. `computeMeteringHeaders()` stays as the
  framework-neutral wire recipe for non-JS backends.

- **Wire (additive):** the signed metering payload and the post-stream event
  gain `measurementsVersion: 1`, `measurements: [{ meter, values, dims? }]`, and
  `quote` (non-negative — a quote is a proposed rate, never a credit).
  `rawDimsUnits` / `meters` remain the flat structural projection the existing
  settlement path reads, keyed by the METER id with the sum of the
  measurement's measure values as its quantity (the gateway masks this lane by
  the route's declared meter ids, so measure-keyed entries would be silently
  discarded — UNBILLED). The runtime token's `allowedMeters` scope is enforced
  on BOTH lanes independently: every `meters` key AND every
  `measurements[].meter` must be in scope.

## [0.20.0] - 2026-08-07

### Changed

- **An injected shared nonce store now fails closed on outage.** If you supply
  `nonceStore`, a throw from it rejects the request instead of falling through
  to "not a replay" — otherwise knocking that store over would switch
  one-time-use enforcement off entirely. No effect on the default in-memory
  cache, which cannot fail this way.

  `fs.replayProtection()` reports whether enforcement is `"shared"`
  (cross-replica) or `"single-instance"` (this process), for boot logging.

  Replay protection remains **zero-config**: the signature's ~305s time window
  is the always-on defense and needs nothing from you. A shared store is purely
  an opt-in upgrade for builders who want one-time-use enforced across replicas
  rather than within each one. (FAR-760)

### Security

- **A stale JWKS key set is no longer trusted forever.** The client held the
  last successful fetch indefinitely, so during a prolonged Core/JWKS outage a
  revoked signing key kept verifying. Stale-while-revalidate now has a ceiling:
  fresh (<5m) → soft-stale (<15m, still served if refresh fails) → hard-stale
  (fail closed). Adds an `onObservation` hook reporting
  `fresh` / `soft_stale` / `hard_stale` / `cold`. (FAR-759)

### Fixed

- **Every outbound SDK call now has a deadline.** Bootstrap, JWKS refresh,
  metering flush, post-stream usage, the health heartbeat and the drift report
  all awaited without an `AbortSignal`; a half-open connection could wedge
  request verification, boot, readiness, or usage reporting indefinitely.
  Caller cancellation composes with the SDK deadline, timeouts are classifiable,
  and parsed response bodies are byte-bounded. (FAR-785)

## [0.19.0]

### Added

- One runtime token can now serve EVERY environment of a business. Bootstrap
  reports `backendIds` — every backend the token may serve — and the SDK checks
  the gateway's signed backend id for MEMBERSHIP of that set instead of equality
  with a single id.

  A process holds exactly one `FS_RUNTIME_TOKEN`, so an environment-scoped token
  forced a SEPARATE deployment per environment: pointing a backend at a preview
  environment meant repointing, and breaking, production. A business-scoped
  token (`farthershore backend tokens create <biz>`, no `--env`) now serves them
  all from one deployment; `--env <name>` still pins a token to one environment
  when you want that guarantee.

  Still fail-closed and still bounded by the business — this widens across
  ENVIRONMENTS, never across businesses. Additive: an older core omits
  `backendIds` and the single-id equality check still applies.

## [0.18.0]

### Added

- `createExpressMiddleware` accepts `onVerificationError`, called when
  verification REJECTS a request with the diagnostic detail the response body
  deliberately withholds (`{ code, message, status, method, path }`).

  The wire body stays `{ error: <code> }` — several distinct causes share one
  code (`route_mismatch` covers a business mismatch, a backend mismatch, AND an
  unserved route id) and the specifics must not leak to an unauthenticated
  caller. Previously they were discarded entirely, leaving the operator no way
  to tell which cause fired even in their own logs. Defaults to a one-line
  `console.warn`; pass a function to route it into a structured logger, or
  `() => {}` to silence it. A throwing reporter cannot turn a 401 into a 500.

## [0.17.0]

### Changed — BREAKING

- `RUNTIME_TOKEN_CAPABILITIES` is renamed `RUNTIME_TOKEN_OPERATIONS`, and the
  type `RuntimeTokenCapability` is renamed `RuntimeTokenOperation`. The values
  are operations, not capabilities, and the old names contradicted the runtime
  contract they mirror. Update imports; no behaviour change.

### Added

- `credentialKind()` and `isPortalSession()` — route-surface credential-kind
  derivation from the signed principal. No new claim is required; both are
  derived from what the gateway already signs.

## [0.16.0]

Consumer-principal runtime. Every verified request now carries a typed
principal, request verification binds the signed context into the signature, and
the verified context is the **single, guaranteed, non-optional** source of
identity — verification is strict by default and inbound `x-fs-*` headers are
stripped before a handler runs.

### Breaking

- The Ed25519 request-signature canonical string now includes `context-hash`
  (SHA-256 of the signed `X-Fs-Context`) as a bound field. The platform gateway
  signs with it, so a backend on an older SDK verifies against the previous
  canonical string and **rejects every request**. Upgrade this SDK in lockstep
  with the platform deploy; a mismatch fails loud with a generic `bad_signature`
  rejection (the recomputed canonical string no longer matches the signature),
  not silently.
- `verifyContext` accepts context-token version `cv: 2` only (RFC-9068/8693-style
  `sub` / `client_id` / `act` claims); `cv: 1` tokens are rejected.
- `verifyRequest` is fail-closed: the `contextVerification` option and the
  unsigned `x-fs-permissions` / `x-fs-roles` header fallback are removed. A
  presented `X-Fs-Context` that is malformed or not `cv: 2` is a `401`.
- **`ctx.principal` is derived from the Ed25519-vouched context — no HS256
  context secret required.** The `X-Fs-Context` token's SHA-256 is bound into the
  verified request signature, so once the request signature checks out the token
  content is gateway-vouched and the principal is produced regardless of whether
  a context secret is configured (with request signing on by default, that means
  every identity-bearing request resolves a principal). The `contextSecrets` /
  `FS_CONTEXT_SECRETS` HS256 keyring is now **optional defense-in-depth**: when
  configured, a presented token must ALSO pass HS256 or the request is a `401`;
  when unset, the request-signature binding is sufficient. A request the gateway
  signed with no context is a legitimate identity-less request (no principal),
  not a rejection.
- **`fs.middleware()` is STRICT BY DEFAULT.** The `always` option now defaults to
  `true`: every request is verified fail-closed and its verified context becomes
  a **guaranteed, non-optional** presence on `req.fartherShore`. The old
  pre-keystone default (pass through until bootstrap requires verification) is
  gone — pass `always: false` to explicitly defer to bootstrap's
  `verification.required` flag (an advanced escape hatch for a backend that
  consumes no identity).
- **Identity is single-sourced from the verified context.** After verification,
  the middleware **STRIPS every inbound `x-fs-*` header** from the request
  (`req.headers` and `req.rawHeaders`) before the handler runs, so a spoofable
  plaintext identity/metering header (e.g. a direct caller's `x-fs-org-id` /
  `x-fs-actor-*` / `x-fs-permissions`) is physically unreadable by a handler —
  the verified `req.fartherShore` context is the only identity that remains.

### Added

- `ctx.principal` — the verified consumer principal
  (`{ org, subject: member | service }`) on every request context.
- `requireMember(ctx)` / `requireService(ctx)` — narrow-or-throw helpers for
  subject-gated handlers.
- `fs.handler((ctx, req, res) => …)` / `createExpressHandler` — wrap a route
  handler so it runs only with a GUARANTEED verified context: `ctx` is a
  non-optional `FartherShoreRequestContext` (read `ctx.principal` /
  `requireMember(ctx)` with no optional-chaining), else it fails closed with a
  `401`. A thrown `FartherShoreError` / `FartherShorePermissionError` is mapped
  to its typed status.
- `MeteringOptions.requestId` — thread the verified `ctx.requestId` into
  `withUsage()` / `createUsage()`. The inbound `x-fs-request-id` header is now
  stripped, so pass the verified id explicitly for dev-mode usage association.
