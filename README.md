# @farthershore/backend

The Node.js SDK for an API server that runs behind [Farther Shore](https://farthershore.com).
Farther Shore's gateway authenticates your customers, enforces their plans and
forwards each request to your server with a signature. Inside your server, this
SDK verifies that a request came through the gateway unchanged and was not
replayed, tells you who the caller is and what they may do, reports the usage
the request produced, and receives Farther Shore's webhooks.

The core is framework-neutral and has an Express adapter. The
[platform docs](https://docs.farthershore.com) walk through a service from
install to deploy.

This is the backend SDK: it runs inside your API, on your customers' requests.
It is not a client for the Farther Shore management API.

> **Status: `0.34.0`.** Pre-1.0: a minor release may break the API, so pin an
> exact version or a patch range and upgrade deliberately.

## Contents

- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start](#quick-start)
- [The verified request](#the-verified-request)
- [Reporting usage](#reporting-usage)
- [Webhooks](#webhooks)
- [Frameworks](#frameworks)
- [Configuration](#configuration)
- [Errors](#errors)
- [Testing](#testing)
- [Concurrency and deployment](#concurrency-and-deployment)
- [Versioning and support](#versioning-and-support)
- [Contributing, security and license](#contributing-security-and-license)

## Requirements

- Node.js 22 or later.
- Express 4 or 5 for the Express adapter (an optional peer dependency). The
  core works with any framework that gives you the method, path, query,
  headers and raw body of a request.

## Installation

```sh
npm install @farthershore/backend
```

The package ships ES modules and TypeScript declarations. Its entry points:

| Import                           | What it holds                                                   |
| -------------------------------- | --------------------------------------------------------------- |
| `@farthershore/backend`          | The client, the verified request, usage, errors and vocabulary. |
| `@farthershore/backend/webhooks` | A standalone webhook receiver that needs only a signing secret. |
| `@farthershore/backend/testing`  | A stand-in platform, signed test callers and test webhooks.     |
| `@farthershore/backend/express`  | The Express adapter on its own.                                 |

## Quick start

Set your business's secret key in the environment. It is the only value the
SDK reads from the environment.

```sh
export FS_SECRET_KEY=fsrt_live_...
```

```ts
import express from "express";
import { initFromEnv } from "@farthershore/backend";

const fs = initFromEnv(); // reads the secret key from FS_SECRET_KEY
const app = express();

app.use(express.raw({ type: "*/*" })); // the signature covers the raw body
app.use(fs.middleware());

app.post(
  "/v1/widgets",
  fs.handler({ permission: "widgets:write" }, async (ctx, req, res) => {
    await ctx.report({ meter: "widgets", values: { created: 1 } });
    res.json({ org: ctx.principal.org.id });
  }),
);

await fs.ready(app); // load the configuration, reconcile routes, report ready
app.listen(3000);
process.once("SIGTERM", () => void fs.shutdown());
```

`fs` is the client: create one and share it. `ctx` is the verified request. A
request that did not come through the gateway never reaches the handler: the
middleware answers it with `401` and `{"error":"missing_signature"}`.
Verification cannot be turned off.

## The verified request

`fs.middleware()` verifies every request and attaches the verified context as
`req.fartherShore`. `fs.handler(cb)` passes it to `cb` as `ctx`, with a caller
guaranteed. Outside Express, call `fs.verifyRequest({ method, path, query,
headers, body })` yourself.

| Field           | What it holds                                                                |
| --------------- | ---------------------------------------------------------------------------- |
| `principal`     | The caller: `org.id` plus one `subject`, a member or a service account.      |
| `permissions`   | The caller's permissions. `undefined` holds no permission.                   |
| `roles`         | The caller's role keys, for display and audit.                               |
| `environment`   | The environment the request was made in: `{ id, slug, name, kind, branch }`. |
| `requestId`     | The request's id across the platform, for logs and support.                  |
| `routeId`       | The route the gateway matched.                                               |
| `signedContext` | The subscription, plan and subscriber the request is served under.           |
| `report`        | Reports the usage the request produced.                                      |
| `meterStream`   | Accumulates the usage of a streamed response and reports it once.            |

The plain `x-fs-*` request headers are never trusted, and the middleware
removes them before your handler runs, so the context is the only identity a
handler can read.

### The caller

`ctx.principal.subject.kind` is a `SubjectKind`: a member (a person, signed in
through a portal session or a personal API key) or a service account owned by
the organization.

```ts
import {
  SubjectKind,
  requireMember,
  requirePrincipal,
  type FartherShoreContext,
} from "@farthershore/backend";

export function ownerKey(verified: FartherShoreContext): string {
  const ctx = requirePrincipal(verified); // 401 principal_required without a caller
  if (ctx.principal.subject.kind === SubjectKind.SERVICE) {
    return ctx.principal.subject.serviceAccountId;
  }
  return requireMember(ctx).memberId; // 403 member_subject_required for a service
}
```

### Permissions

A permission is a string such as `widgets:write`. A caller holding `*` holds
every permission, and `widgets:*` holds every `widgets:<verb>`. An absent or
empty permission set holds none.

```ts
import {
  requirePrincipal,
  type FartherShoreContext,
} from "@farthershore/backend";

export function publish(verified: FartherShoreContext): void {
  // 403 permission_denied when the caller lacks the permission.
  requirePrincipal(verified, { permission: "widgets:publish" });
}
```

`fs.handler({ permission }, cb)` runs the same check before `cb`.
`hasPermission(ctx, key)` answers without throwing, and
`routePermission(subject, method)` derives `<subject>:read` or
`<subject>:write` the way the platform does.

### Environments

A secret key can serve production and preview environments. Use
`ctx.environment` to pick per-environment resources such as a database:

```ts
import {
  EnvironmentKind,
  type FartherShoreContext,
} from "@farthershore/backend";

declare const databaseUrls: ReadonlyMap<string, string>;

export function databaseFor(ctx: FartherShoreContext): string {
  const url = databaseUrls.get(ctx.environment.slug);
  if (url === undefined) {
    throw new Error(`no database for ${ctx.environment.slug}`);
  }
  if (ctx.environment.kind === EnvironmentKind.PRODUCTION) {
    // production never falls back to another environment's database
  }
  return url;
}
```

Bind each runtime process to one explicit backend and one concrete environment
by passing `backend` and `environment` (`environment.production()` or
`environment.preview(name)`), or by setting `FS_BACKEND` and `FS_ENVIRONMENT`.
A request for any other environment is refused with `environment_mismatch`.

## Reporting usage

Report what a request consumed against the meters your business declares. Report
measurements, never money: the platform prices them. The gateway already counts
requests, so never report a request count.

```ts
await ctx.report({
  meter: "model_usage",
  values: { input_tokens: 1200, output_tokens: 850 },
  dims: { model: "acme-4" },
});
```

`ctx.report()` picks the transport. Before the response is sent, usage rides
signed response headers and costs no network call. After the response is sent,
it is delivered over a signed request to the platform. The result is `{ ok, transport }`, where `transport` is a
`Transport` value. Malformed usage throws a `MeteringError`; a delivery failure
resolves `{ ok: false, reason }` and never breaks your endpoint.

After the response is sent, a request has one delivery: report several meters
in one call with an array, all with the same `dims`.

```ts
await ctx.report([
  { meter: "model_usage", values: { output_tokens: 512 } },
  { meter: "jobs", values: { jobs: 1 } },
]);
```

### After the response: streaming

For a response produced over time, add usage as it happens and report once:

```ts
import { Transport } from "@farthershore/backend";

declare const upstream: AsyncIterable<{ text: string; tokens: number }>;

const meter = ctx.meterStream();
for await (const chunk of upstream) {
  meter.add({ meter: "model_usage", values: { output_tokens: chunk.tokens } });
  res.write(chunk.text);
}
res.end();
const result = await meter.end();
if (!result.ok && result.transport === Transport.POST_STREAM) {
  fs.logger.warn(`usage not recorded: ${result.reason}`);
}
```

Values for the same meter and measure are summed, and the meter reports once.
`meter.abort()` ends it early and still reports what was added. The Express
middleware ends a meter that is still open when the response closes, so a
caller that disconnects mid-stream is billed for what it received.

### Units only

When a route is priced in your own units rather than a meter, report the units
consumed as decimal strings:

```ts
await ctx.report({ unitsConsumed: { credits: "2.5" } });
```

### Background usage: no request

Some usage has no request behind it: a running sandbox, stored data, a nightly
job. Declare it in your business with `fs.backgroundUsage()`, save who it is
for when the customer starts the work, and report while the work runs:

```ts
declare const sandbox: { id: string; stop(): Promise<void> };

// In the request that starts the sandbox.
const customer = {
  subscriberId: ctx.signedContext!.subscriberId,
  reportUrl: ctx.reportUrl,
};

// Every minute while it runs.
const minute = new Date();
const result = await fs.reportBackgroundUsage({
  source: "sandbox_compute",
  ...customer,
  eventId: `${sandbox.id}:${minute.toISOString()}`,
  occurredAt: minute,
  unitsConsumed: { compute_ms: "60000" },
});
if (result.ok && result.stop) await sandbox.stop();
```

The amount is what `ctx.report()` takes: units, a measurement, or both. It is
drawn from the same balance and counted against the same limits as the
customer's requests. The work has already happened, so a report is counted even
when nothing is left, and `stop` tells you to end the work. `stopReason` is a
`BackgroundUsageStopReason` value. The work can only stop when a report is
answered, so report often.

When `result.ok` is false the usage is not confirmed. With no `result.status`, a
429 or a 5xx, send it again later with the same `eventId` and `occurredAt`,
within 7 days: the same `eventId` never counts twice. Any other status is a
refusal: keep the report and fix its cause first. A client with
`metering: { enabled: false }` sends no report at all, and answers without a
status each time.

## Webhooks

Pass handlers to the client, and the middleware receives Farther Shore's
webhooks at `/_fs/webhooks` (`WEBHOOK_PATH`). The signing secrets are loaded
with the secret key.

```ts
import { WebhookEventType, initFromEnv } from "@farthershore/backend";

declare function provision(
  webhookId: string,
  subscriptionId: string,
): Promise<void>;

const fs = initFromEnv({
  webhooks: {
    on: {
      [WebhookEventType.SUBSCRIPTION_CREATED]: async (event, delivery) => {
        await provision(delivery.webhookId, event.data.subscriptionId);
      },
    },
  },
});
```

The receiver verifies the platform's signature over the raw body: a
certificate under a platform root this SDK pins, a signature by the certified
key, and that the delivery names this secret key's id. It rejects a signature
more than 60 seconds old (with 5 seconds of clock skew), answers `2xx` to
event types it does not know (pass `onUnknown` to log them) and answers `500`
when a handler throws, so the platform retries.

Delivery is at least once: the same event can arrive again with the same
`delivery.webhookId`. Make handlers safe to repeat by keying the effect on that
id, or pass a `nonceStore` that claims and settles each id in your own
database.

To receive webhooks outside `fs.middleware()`, use the standalone receiver with
the same secret key. It makes no network call; the key never leaves the
process:

```ts
import express from "express";
import {
  WebhookEventType,
  createWebhookHandler,
} from "@farthershore/backend/webhooks";

declare const secretKey: string; // FS_SECRET_KEY
declare function flagAccount(subscriptionId: string): Promise<void>;

const webhooks = createWebhookHandler({
  secretKey,
  on: {
    [WebhookEventType.PAYMENT_FAILED]: async (event) => {
      await flagAccount(event.data.subscriptionId);
    },
  },
});

const app = express();
app.post(
  "/webhooks/farthershore",
  express.raw({ type: "*/*" }),
  webhooks.express(),
);
export const POST = webhooks.fetch; // Fetch-style runtimes
```

## Frameworks

### Express

`fs.middleware()` verifies every request and serves `/_fs/webhooks`.
`fs.handler(cb)` and `fs.handler({ permission }, cb)` run `cb` only for a
verified caller. Mount a raw body parser first: the signature covers the exact
bytes, so a JSON parser must run after the middleware.

### Other frameworks

Call `fs.verifyRequest` with the raw request and answer a `FartherShoreError`
with its status:

```ts
import {
  isFartherShoreError,
  initFromEnv,
  requirePrincipal,
} from "@farthershore/backend";

const fs = initFromEnv();

export async function POST(request: Request): Promise<Response> {
  const url = new URL(request.url);
  try {
    const verified = await fs.verifyRequest({
      method: request.method,
      path: url.pathname,
      query: url.search.slice(1),
      headers: request.headers,
      body: new Uint8Array(await request.arrayBuffer()),
    });
    const ctx = requirePrincipal(verified);
    return Response.json({ org: ctx.principal.org.id });
  } catch (error) {
    if (isFartherShoreError(error) && error.status !== null) {
      return Response.json({ error: error.code }, { status: error.status });
    }
    throw error;
  }
}
```

Without the Express adapter, usage reported before the response travels the
same way as usage reported after it. Webhooks go to `fs.webhooks.handleRaw()`
or the standalone receiver.

## Configuration

Every option is set in code. **Only the secret key comes from the
environment**: `initFromEnv()` reads `FS_SECRET_KEY` (`SECRET_KEY_ENV`) when
`secretKey` is not given.

| Option         | Type                           | Default                          | Purpose                                                           |
| -------------- | ------------------------------ | -------------------------------- | ----------------------------------------------------------------- |
| `secretKey`    | `string`                       | `FS_SECRET_KEY`                  | The business's secret key, `fsrt_live_…` or `fsrt_test_…`.        |
| `coreUrl`      | `string`                       | the production Farther Shore API | The Farther Shore API. Set it only to test against another one.   |
| `fetchImpl`    | `typeof fetch`                 | the global `fetch`               | How the SDK calls the Farther Shore API.                          |
| `logger`       | `Logger` (`{ warn(message) }`) | one `console.warn` line each     | Where the SDK writes its warnings.                                |
| `nonceStore`   | `NonceStore`                   | in memory, this process only     | Where accepted request ids are remembered, for replay protection. |
| `environments` | `EnvironmentSelector[]`        | every environment the key serves | Limits the client to some environments.                           |
| `webhooks`     | `RuntimeWebhookOptions`        | none                             | Webhook handlers, `onUnknown`, `nonceStore` and secrets.          |
| `metering`     | `{ enabled?: boolean }`        | enabled                          | `false` stops delivering late and background usage reports.       |
| `instanceId`   | `string`                       | none                             | Names this replica in the health status it reports.               |
| `env`          | `Record<string, string>`       | `process.env`                    | Where `FS_SECRET_KEY` is read from, for tests.                    |

`initFromEnv()` makes no network call. It throws a `FartherShoreError` for a
missing or malformed key (`missing_token`, `invalid_token`) or an option it
cannot honour (`invalid_configuration`). The client loads its configuration on
the first request; call `await fs.ready(app)` at startup to load it eagerly.

The SDK never prints except through `logger`. It warns when a request is
refused (the detail stays out of the response body) and when usage could not
be delivered.

## Errors

Request, permission and metering errors inherit from `FartherShoreError`:

```
FartherShoreError                  code, status (null when never an HTTP answer)
├── FartherShorePermissionError    permission_denied (403), requiredPermission
└── MeteringError                  usage passed to report or a stream meter is malformed
```

Use `isFartherShoreError(error)` to narrow a caught value before branching on
`error.code`. It matches an SDK error whose code is a public `ErrorCode`, and
narrows `error.code` to that union (`PublicErrorCode`). The
`@farthershore/backend/webhooks` and `@farthershore/backend/testing` entry
points are separate bundles with their own error class: check an error they
throw with the `isFartherShoreError` exported from that same entry point.
`statusForCode(code)` returns the status for an `ErrorCode` value. `fs.middleware()` and `fs.handler()` answer an error
with a status as `{"error":"<code>"}`. `fs.handler()` passes any other error
from your callback to Express's error handler. The same codes and statuses are used by every Farther Shore backend
SDK.

```ts
import { ErrorCode, isFartherShoreError } from "@farthershore/backend";

export function isForgedOrAltered(error: unknown): boolean {
  return (
    error instanceof FartherShoreError && error.code === ErrorCode.BAD_SIGNATURE
  );
}
```

| Code                          | Status | Meaning                                                                        |
| ----------------------------- | ------ | ------------------------------------------------------------------------------ |
| `missing_signature`           | 401    | The request carries no gateway signature.                                      |
| `malformed_signature`         | 401    | A signature header is missing or cannot be decoded.                            |
| `unknown_key_id`              | 401    | The request does not name this secret key, so it was not sent to this backend. |
| `jwks_unavailable`            | 401    | The signing verification keys could not be loaded.                             |
| `bad_signature`               | 401    | The signature or its certificate does not verify; `details.reason` says which. |
| `body_hash_mismatch`          | 401    | The body is not the one the gateway signed, or could not be read.              |
| `route_mismatch`              | 401    | The request is for another business or backend.                                |
| `clock_skew`                  | 401    | The signed request timestamp is too far ahead of local clock time.             |
| `expired_signature`           | 401    | The signature is over 60 seconds old, or its certificate expired.              |
| `replayed_nonce`              | 401    | This exact request was already accepted, or the replay store failed.           |
| `body_too_large`              | 413    | The body is over 10 MiB.                                                       |
| `environment_mismatch`        | 401    | The request is for an environment this client or key does not serve.           |
| `environment_unknown`         | 401    | The signed environment is not one of the business's environments.              |
| `missing_token`               | 401    | No secret key was given (thrown by `initFromEnv`).                             |
| `invalid_token`               | 401    | The secret key is malformed, or the platform rejected it.                      |
| `context_unverified`          | 401    | No verified request: the middleware is not mounted, or the caller is invalid.  |
| `principal_required`          | 401    | The request is verified but carries no caller.                                 |
| `member_subject_required`     | 403    | The route is for members, and the caller is a service account.                 |
| `service_subject_required`    | 403    | The route is for service accounts, and the caller is a member.                 |
| `surface_not_allowed`         | 403    | The request came through a surface the route does not allow.                   |
| `route_unknown`               | 403    | Signed correctly, but this backend does not serve the route yet.               |
| `permission_denied`           | 403    | The caller lacks a required permission.                                        |
| `invalid_json`                | 400    | The request body is not the JSON the handler expected.                         |
| `internal_error`              | 500    | The handler failed with an error that is not the SDK's own.                    |
| `webhook_secrets_unavailable` | 503    | Platform webhook verification secrets could not be loaded.                     |
| `webhook_secret_missing`      | 503    | No matching webhook verification secret is configured for this key id.         |
| `method_not_allowed`          | 405    | A webhook delivery was not a `POST`.                                           |
| `payload_too_large`           | 413    | A webhook body is over 1 MiB.                                                  |
| `raw_body_unavailable`        | 400    | A webhook body could not be read as raw bytes.                                 |
| `invalid_envelope`            | 400    | A webhook body is not a valid event.                                           |
| `business_mismatch`           | 401    | A webhook is for another business.                                             |
| `store_unavailable`           | 503    | The webhook `nonceStore` failed, so the delivery is asked again later.         |
| `in_flight`                   | 503    | Another delivery of the event is being handled.                                |
| `handler_error`               | 500    | The webhook handler threw.                                                     |
| `invalid_meter_key`           | none   | A `MeteringError`: a meter, measure or dimension name is invalid.              |
| `invalid_meter_value`         | none   | A `MeteringError`: a value is negative, too large or inconsistent.             |
| `invalid_units_consumed`      | none   | A `MeteringError`: a `unitsConsumed` key or amount is invalid.                 |
| `invalid_background_usage`    | none   | A `FartherShoreError`: a background usage field is missing or malformed.       |
| `invalid_configuration`       | none   | Thrown at startup for an option the SDK cannot honour.                         |

## Testing

`@farthershore/backend/testing` stands in for Farther Shore, so tests need no
network and no real key. `createDevRuntime()` returns a real client wired to an
in-process platform, signed test callers (personas) and assertable usage.

```ts
import { createDevRuntime, definePersona } from "@farthershore/backend/testing";

const rt = createDevRuntime({
  mode: "simulated",
  personas: {
    editor: definePersona({ name: "editor", permissions: ["widgets:write"] }),
  },
});

const headers = await rt
  .asPersona("editor")
  .headers({ method: "POST", path: "/v1/widgets" });
const ctx = await rt.fs.verifyRequest({
  method: "POST",
  path: "/v1/widgets",
  query: "",
  headers,
  body: null,
});
rt.authz.requirePermission(ctx, "widgets:write");
```

- **Callers.** Built-in personas are `owner`, `admin`, `member` and
  `anonymous`; add your own with `definePersona`.
- **Driving an app.** `rt.asPersona(name).fetch(url)` sends a signed request to
  a running app; `.headers()` returns the headers for supertest or your own
  client.
- **Usage and traces.** `rt.usage.byMeter()` sums reported usage;
  `rt.trace.forRequest(id)` says why a request was verified or denied.
  Pass `backgroundUsageReply` to `createDevRuntime()` to set what the platform
  answers a background report, so a test can have one ask for a stop.
- **Webhooks.** `await signWebhookForTesting({ secretKey, type, data })`
  returns a signed delivery to send to a receiver built with
  `roots: TEST_ROOTS`.
- **A local server.** `createLocalDevRuntime({ tracePath })` builds the same
  runtime for a service you run locally and writes its keys to
  `.farthershore/dev-keys.json`, so a test runner in another process can sign
  requests with `personaClientFromKeysFile()`. You call it from your own dev
  entry point; no environment variable switches it on.

## Concurrency and deployment

**Share one client.** Create it once at startup and pass it to every handler.
It holds the configuration, the gateway's public keys and the replay cache.

**Many replicas.** The client keeps nothing a replica cannot rebuild, so any
replica can serve any request. Two things are per process unless you share
them:

- **Replay protection.** Each signed request is accepted once. The default
  store remembers request ids in this process only, so a captured request
  could be replayed once against each other replica within its five-minute
  window. Pass a `nonceStore` every replica shares. It must remember each id
  for 605 seconds (two replay windows plus the clock-skew allowance); a
  shorter retention reopens a replay window. If the store fails, the request
  is refused, never waved through. `fs.replayProtection().mode` is then
  `ReplayMode.SHARED` instead of `ReplayMode.SINGLE_INSTANCE`.

  ```ts
  import type { NonceStore } from "@farthershore/backend";

  // Resolves true when the key was stored, false when it already existed.
  declare function setIfAbsent(
    key: string,
    ttlSeconds: number,
  ): Promise<boolean>;

  export const sharedNonces: NonceStore = {
    // Resolves true for a replay: an id this or another replica already accepted.
    async checkAndRemember(id) {
      const stored = await setIfAbsent(`fs:nonce:${id}`, 605); // SET key 1 NX EX 605
      return !stored;
    },
  };
  ```

- **Webhook de-duplication.** Share a webhook `nonceStore` the same way, or
  make handlers safe to repeat.

**Probes and shutdown.**

- Liveness: any route mounted before the middleware, such as `/healthz`.
- Readiness: `await fs.ready(app)` loads the configuration, reconciles the
  routes the app serves and reports the replica ready. `fs.health()` returns
  the local health report.
- Shutdown: stop the HTTP server first, then `await fs.shutdown()`, which
  delivers buffered usage and reports the replica stopping.

## Versioning and support

The package follows [semantic versioning](https://semver.org). While it is
below `1.0.0`, a minor release may break the API; every break is listed in
[CHANGELOG.md](CHANGELOG.md). Pin an exact version or a patch range and
upgrade deliberately. Fixes go to the newest minor release only. The package
supports Node.js 22 and every newer release.

## Contributing, security and license

This package is published from Farther Shore's main source tree, so please
open an issue rather than a pull request. Do not report a suspected
vulnerability in a public issue: report it privately to Farther Shore.

The SDK reads no environment variable but the secret key, never prints except
through its `logger`, and spells no wire value inline: every code, header and
value set is a constant. Licensed under the MIT License; see
[LICENSE](LICENSE).
