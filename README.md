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

> **Status: `0.36.0`.** Pre-1.0: a minor release may break the API, so pin an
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

- Node.js 22.12 or later.
- A framework is optional. There are adapters for Express 4 and 5, Fastify 5,
  Koa 2 and 3, Hono 4, a bare `node:http` server and any host that speaks the
  Fetch API (`Request` in, `Response` out). Each framework is an optional peer
  dependency: install only the one you use.

## Installation

```sh
npm install @farthershore/backend
```

The package ships ES modules and TypeScript declarations. A CommonJS app can
load every entry point with `require()`. Its entry
points:

| Import                                  | What it holds                                                     | Loads on     |
| --------------------------------------- | ----------------------------------------------------------------- | ------------ |
| `@farthershore/backend`                 | The client, the verified request, usage, errors and vocabulary.   | Any runtime  |
| `@farthershore/backend/fetch`           | The adapter for `Request`/`Response` hosts.                       | Any runtime  |
| `@farthershore/backend/hono`            | Hono middleware.                                                  | Any runtime  |
| `@farthershore/backend/webhooks`        | A standalone webhook receiver that needs only the secret key.     | Any runtime  |
| `@farthershore/backend/express`         | The Express adapter on its own.                                   | Node.js only |
| `@farthershore/backend/express/augment` | Types only: adds `req.fartherShore` to Express's request type.    | Node.js only |
| `@farthershore/backend/fastify`         | The Fastify plugin.                                               | Node.js only |
| `@farthershore/backend/koa`             | Koa middleware.                                                   | Node.js only |
| `@farthershore/backend/node`            | The adapter for a bare `node:http` server.                        | Node.js only |
| `@farthershore/backend/testing`         | A stand-in platform, signed test callers and test webhooks.       | Node.js only |
| `@farthershore/backend/tunnel`          | The embedded tunnel runner, for a backend with no public address. | Node.js only |

The entry points marked "any runtime" import no Node.js module, so they also
load on Bun, Deno and worker runtimes. Route
comparison (`fs.ready(app)`) and the embedded tunnel are loaded only when you
use them, and need Node.js.

The tunnel's binary comes as an optional dependency for your platform. If you
do not use the embedded tunnel, `npm install --omit=optional` leaves it out.

## Quick start

Set your business's secret key in the environment. It is the only value the
SDK needs.

```sh
export FS_SECRET_KEY=fsrt_live_...
```

```ts
import express from "express";
import { initFromEnv } from "@farthershore/backend";

const fs = initFromEnv(); // reads the secret key from FS_SECRET_KEY
const app = express();

app.use(fs.middleware()); // before any body parser: it reads the body itself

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

The signature covers the exact bytes of the body, so the middleware reads the
body itself, up to the platform's 10 MiB limit, and verifies it before
anything parses it. Your handler then gets a parsed `req.body` (JSON, form or
text) and the verified bytes as `req.rawBody`. A larger body is refused with
`413` and `{"error":"body_too_large"}`; malformed JSON with `400` and
`{"error":"invalid_json"}`. An upload or event stream (`multipart/form-data`,
`application/octet-stream`, `text/event-stream`) is left unread for your
handler to stream.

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
With `environment` alone, so is every request when the name fits more than one
preview: use the preview's id.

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

To break usage down in analytics by something you do not price by, add
`properties: { region: "eu", cached: true }`. Properties are booleans or text
of up to 64 bytes on one line, up to 3 on a measurement, and need no
declaration. They need a `meter` and `values`: a report of units only is still
counted, but leaves its properties out with a logged warning.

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

### Analytics events

Usage is what you bill. An event is anything else worth counting: an export, a
search, a failed import. Track it from a handler and chart it later. Events are
never billed and need no declaration in your business.

```ts
await ctx.track("report.exported", { format: "pdf", pages: 12 });
```

A name is lowercase words joined by dots. The properties describe the event:
up to 8 values, each a number, a boolean or up to 64 bytes of text on one line,
under names of lowercase letters, digits and `_`. Group and filter by text; sum
numbers.

`ctx.track()` can never break a request. It does not throw and its promise
does not reject: an event or a property that cannot be recorded is left out,
and a warning in your logs says which and why.

The SDK sends the event to Farther Shore in the background. Your response
never waits for it. Nothing about the response changes that: the event is
sent whether or not the request reports usage, when the handler fails, and
when the caller has gone away. `fs.flush()` and `fs.shutdown()` wait for
every event, awaited or not. On a host that freezes your code once it has
answered, pass its `waitUntil` to the adapter or `await fs.flush()` in a
`finally` before you return, so a handler that throws still delivers its
events: see [Serverless and worker hosts](#concurrency-and-deployment).

Work with no request behind it, such as a nightly job, tracks with `fs.track()`
and the two values you saved from the customer's request, as background usage
does:

```ts
declare const job: {
  id: string;
  subscriberId: string;
  reportUrl: string;
  finishedAt: Date;
};

await fs.track({
  subscriberId: job.subscriberId, // ctx.signedContext.subscriberId
  reportUrl: job.reportUrl, // ctx.reportUrl
  name: "export.finished",
  properties: { format: "csv", rows: 1200 },
  dedupeKey: job.id, // a retried job records the event once
  at: job.finishedAt,
});
```

A `dedupeKey` is the same on every retry: the same name and key for the same
customer records it once. Two customers can use the same key. With a key, also
pass `at`, the time the event happened, so a retry on a later day is not
counted again on that day. `at` is a `Date`, or milliseconds since 1970.
`ctx.track()` takes both in its third argument:

```ts
declare const upload: { id: string; receivedAt: Date };

await ctx.track(
  "import.finished",
  { rows: 1200 },
  { dedupeKey: upload.id, at: upload.receivedAt },
);
```

Only events from production are kept: a preview's events are discarded
without a warning. An event appears in analytics about a minute after it is
tracked:

```sh
farthershore analytics catalog fields my-business
farthershore analytics query my-business --metric "event_count(name=report.exported)" --by property.format --grain none --last 7d
```

The first command lists every event and property you sent, each with a query
that charts it. A breakdown or a filter by a property hides groups with fewer
than five customers.

## Webhooks

Pass handlers to the client, and the middleware receives Farther Shore's
webhooks at `/_fs/webhooks` (`WEBHOOK_PATH`). There is no signing secret to
store.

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
when a handler throws, so the platform retries. A handler, `onUnknown` or
`nonceStore` that fails is written to the `logger` with the delivery id, the
event type and the error's message.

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

Every adapter does the same five things: it proves the signature from the
headers and only then reads the body, up to the 10 MiB limit, verifies the
request fail-closed, hands you the verified context and
removes every inbound `x-fs-*` header, puts reported usage on the response
headers while they are open, and settles an open stream meter when the response
closes. Each also answers platform webhooks on `/_fs/webhooks`. All of them
pass the same conformance cases, against the real framework.

| Framework            | Import                          | Where the verified context is                 |
| -------------------- | ------------------------------- | --------------------------------------------- |
| Express 4 and 5      | `fs.middleware()`, `fs.handler` | `ctx` in `fs.handler`, and `req.fartherShore` |
| Fastify 5            | `@farthershore/backend/fastify` | `request.fartherShore`                        |
| Koa 2 and 3          | `@farthershore/backend/koa`     | `ctx.state.fartherShore`                      |
| Hono 4               | `@farthershore/backend/hono`    | `c.get("fartherShore")`                       |
| `Request`/`Response` | `@farthershore/backend/fetch`   | `ctx` in the handler                          |
| `node:http`          | `@farthershore/backend/node`    | `ctx` in the handler                          |

Mount the adapter before any body parser. Usage reported and awaited before
the response starts rides the response headers with no network call. Those
headers include `x-fs-metering-token`, which carries your secret key to the
gateway; the gateway removes it before your customer sees the response. If
you log response headers, redact every `x-fs-*` header.

### Express

`fs.middleware()` verifies every request and serves `/_fs/webhooks`.
`fs.handler(cb)` and `fs.handler({ permission }, cb)` run `cb` only for a
verified caller.

Mount no body parser before the middleware: it reads the body itself and sets
`req.body` and `req.rawBody`. A parser mounted after it, such as
`express.json()`, finds the body already parsed and does nothing. If a parser
must run first, have it keep the raw bytes (`express.raw({ type: "*/*", limit:
"10mb" })`, or `express.json({ verify })` setting `req.rawBody`); a body that
was parsed with no bytes kept cannot be verified and is refused with
`400 raw_body_unavailable`. So is a request whose headers declare a body
(`Content-Length` above zero, or `Transfer-Encoding`) when something read it
first and left no bytes, and a `Request` whose body was already used. A body
sent over HTTP/2 with no length and read before the middleware cannot be told
from no body at all, which is one more reason to mount the middleware first.

Usage a handler reported before it failed is dropped: when a handler throws
anything but one of the SDK's errors before its response has started, the
caller gets a `5xx`, not a result, so the usage on the response headers and an
open stream meter are discarded. An SDK error (a refused permission) and an
error your app raised with a `4xx` status keep the usage. In Express this
covers handlers wrapped in `fs.handler`. Events the handler tracked are sent
all the same: they are never billed.

For a typed `req.fartherShore` outside `fs.handler`, import the types once:

```ts
import "@farthershore/backend/express/augment";
```

### Fastify

```ts
import Fastify from "fastify";
import { initFromEnv, requirePrincipal } from "@farthershore/backend";
import { createFastifyPlugin } from "@farthershore/backend/fastify";

const fs = initFromEnv();
const app = Fastify({ bodyLimit: 10 * 1024 * 1024 }); // Fastify's default is 1 MiB
app.register(createFastifyPlugin(fs));

app.post("/v1/widgets", async (request) => {
  const ctx = requirePrincipal(request.fartherShore ?? undefined, {
    permission: "widgets:write",
  });
  await ctx.report({ meter: "widgets", values: { created: 1 } });
  return { org: ctx.principal.org.id };
});
```

The plugin applies to the whole app, whichever scope registers it. It hands
Fastify the bytes it verified, so your schemas, content type parsers and error
handler work as before. `app.close()` also runs `fs.shutdown()`.

### Koa

```ts
import Koa from "koa";
import { initFromEnv, requirePrincipal } from "@farthershore/backend";
import { createKoaMiddleware } from "@farthershore/backend/koa";

const fs = initFromEnv();
const app = new Koa();
app.use(createKoaMiddleware(fs));

app.use(async (ctx) => {
  const verified = requirePrincipal(ctx.state.fartherShore);
  await verified.report({ meter: "widgets", values: { created: 1 } });
  ctx.body = { org: verified.principal.org.id, input: ctx.request.body };
});
```

### Hono

```ts
import { Hono } from "hono";
import { initFromEnv, requirePrincipal } from "@farthershore/backend";
import {
  createHonoMiddleware,
  type FartherShoreVariables,
} from "@farthershore/backend/hono";

const fs = initFromEnv();
const app = new Hono<{ Variables: FartherShoreVariables }>();
app.use(createHonoMiddleware(fs));

app.post("/v1/widgets", async (c) => {
  const ctx = requirePrincipal(c.get("fartherShore"));
  await ctx.report({ meter: "widgets", values: { created: 1 } });
  return c.json({ org: ctx.principal.org.id });
});
```

### Fetch hosts: Next.js route handlers, workers, Bun, Deno

```ts
import { after } from "next/server";
import { initFromEnv } from "@farthershore/backend";
import { createFetchHandler } from "@farthershore/backend/fetch";

const fs = initFromEnv();

export const POST = createFetchHandler(
  fs,
  { permission: "widgets:write", waitUntil: (work) => after(() => work) },
  async (ctx, request) => {
    const input = await request.json();
    await ctx.report({ meter: "widgets", values: { created: 1 } });
    return Response.json({ org: ctx.principal.org.id, input });
  },
);
```

The handler also takes the host's execution context as a second argument, so
a worker can pass its own: `fetch: (request, env, ctx) => handle(request, ctx)`.

### A bare `node:http` server

```ts
import { createServer } from "node:http";
import { initFromEnv } from "@farthershore/backend";
import { createNodeHandler } from "@farthershore/backend/node";

const fs = initFromEnv();

createServer(
  createNodeHandler(fs, async (ctx, req, res) => {
    await ctx.report({ meter: "widgets", values: { created: 1 } });
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ org: ctx.principal.org.id, input: req.body }));
  }),
).listen(3000);
```

### NestJS

NestJS runs on Express by default, so use the Express middleware. Turn off
Nest's own body parser: the middleware reads the body and sets `req.body`.

```ts
// main.ts
import { NestFactory } from "@nestjs/core";
import { initFromEnv } from "@farthershore/backend";
import { AppModule } from "./app.module";

export const fs = initFromEnv();

const app = await NestFactory.create(AppModule, { bodyParser: false });
app.use(fs.middleware());
app.enableShutdownHooks();
await app.listen(3000);
```

```ts
// farther-shore.decorator.ts
import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import { requirePrincipal } from "@farthershore/backend";

/** The verified caller: `@FartherShoreCtx() ctx` in a controller method. */
export const FartherShoreCtx = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    requirePrincipal(context.switchToHttp().getRequest().fartherShore),
);
```

Map the SDK's errors in an exception filter, or they become a `500`:

```ts
import {
  Catch,
  type ArgumentsHost,
  type ExceptionFilter,
} from "@nestjs/common";
import { FartherShoreError } from "@farthershore/backend";

@Catch(FartherShoreError)
export class FartherShoreFilter implements ExceptionFilter {
  catch(error: FartherShoreError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse();
    res.status(error.status ?? 500).json({ error: error.code });
  }
}
```

Call `fs.shutdown()` from an `OnApplicationShutdown` provider. On the Fastify
platform, register `createFastifyPlugin(fs)` on the adapter's instance instead.

### AWS Lambda

Turn the event into a `Request` and use the Fetch adapter. A function URL or
an HTTP API event gives you the raw path and query, which the signature covers:

```ts
import { initFromEnv } from "@farthershore/backend";
import { createFetchHandler } from "@farthershore/backend/fetch";

const fs = initFromEnv({ nonceStore: sharedNonces }); // see Serverless below

const handle = createFetchHandler(fs, async (ctx, request) => {
  await ctx.report({ meter: "widgets", values: { created: 1 } });
  return Response.json({ org: ctx.principal.org.id });
});

export async function handler(event) {
  let body = event.body || undefined;
  if (body && event.isBase64Encoded) body = Buffer.from(body, "base64");
  try {
    const response = await handle(
      new Request(
        `https://${event.requestContext.domainName}${event.rawPath}?${event.rawQueryString}`,
        {
          method: event.requestContext.http.method,
          headers: event.headers,
          body,
        },
      ),
    );
    return {
      statusCode: response.status,
      headers: Object.fromEntries(response.headers),
      body: await response.text(),
    };
  } finally {
    // Lambda freezes once this returns or throws: deliver what was tracked.
    await fs.flush();
  }
}
```

### Any other framework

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

This verifies the request and nothing more. Everything else an adapter does is
then yours:

- Call `fs.proveSignature({ method, path, query, headers })` before you read
  the body, so a sender without a valid signature cannot make you buffer one.
- Read no more than 10 MiB of body, and leave uploads and event streams
  unread, passing `streamingExempt: true`.
- Do not let handlers read inbound `x-fs-*` headers: the verified context is
  the only identity to trust.
- Usage is delivered by a network call after the response, not on the
  response headers, unless the second argument to `fs.verifyRequest` gives it
  a way to set them (`responseHeaders`). Pass `waitUntil` there
  too on a host that freezes once it has answered, as a function that calls
  the host's own: `(work) => ctx.waitUntil(work)`.
- End every stream meter yourself, including when the caller disconnects.
- Route `POST /_fs/webhooks` to `fs.webhooks.handleRaw()` or the standalone
  receiver.

## Configuration

Every option is set in code. When `secretKey`, `backend` or `environment` is
not given, `initFromEnv()` reads the environment variable named in its Default
column.

| Option        | Type                            | Default                                   | Purpose                                                                         |
| ------------- | ------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------- |
| `secretKey`   | `string`                        | `FS_SECRET_KEY`                           | The business's secret key, `fsrt_live_…` or `fsrt_test_…`.                      |
| `coreUrl`     | `string`                        | the production Farther Shore API          | The Farther Shore API. Set it only to test against another one.                 |
| `fetchImpl`   | `typeof fetch`                  | the global `fetch`                        | How the SDK calls the Farther Shore API.                                        |
| `logger`      | `Logger` (`{ warn(message) }`)  | one `console.warn` line each              | Where the SDK writes its warnings.                                              |
| `nonceStore`  | `NonceStore`                    | in memory, this process only              | Where accepted request ids are remembered, for replay protection.               |
| `backend`     | `string`                        | `FS_BACKEND`, else the key's own          | The one backend this process serves. Needs `environment` too.                   |
| `environment` | `string \| EnvironmentSelector` | `FS_ENVIRONMENT`, else all the key serves | The one environment this process serves.                                        |
| `basePath`    | `string`                        | none                                      | The path of this backend's origin, such as `/api`, when your host passes it on. |
| `webhooks`    | `RuntimeWebhookOptions`         | none                                      | Webhook handlers, observers and `nonceStore`.                                   |
| `metering`    | `{ enabled?: boolean }`         | enabled                                   | `false` stops delivering late and background usage reports.                     |
| `instanceId`  | `string`                        | none                                      | Names this replica in the health status it reports.                             |
| `env`         | `Record<string, string>`        | `process.env`                             | Where `FS_SECRET_KEY` is read from, for tests.                                  |

`initFromEnv()` makes no network call. It throws a `FartherShoreError` for a
missing or malformed key (`missing_token`, `invalid_token`) or an option it
cannot honour (`invalid_configuration`). The client loads its configuration on
the first request; call `await fs.ready(app)` at startup to load it eagerly.
Write `basePath` as it appears in the URL, percent-encoded: `/caf%C3%A9`.

The client refreshes its configuration on a schedule. When the platform cannot
be reached, it goes on with the one it has for five minutes after the refresh
was due. A request the cached configuration can serve waits two seconds at most
for a newer one, and after a failure the next refresh is tried 30 seconds
later. When the platform refuses the secret key, or answers for another
deployment, that is no outage: every request is refused until a refresh
succeeds.

The SDK never prints except through `logger`. It warns when a request is
refused (the detail stays out of the response body), when usage could not be
delivered, when your webhook code fails and when `fs.ready(app)` cannot compare
your routes.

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
| `jwks_unavailable`            | 401    | The configuration could not be loaded.                                         |
| `bad_signature`               | 401    | The signature or its certificate does not verify; `details.reason` says which. |
| `body_hash_mismatch`          | 401    | The body is not the one the gateway signed, or could not be read.              |
| `route_mismatch`              | 401    | The request is for another business or backend.                                |
| `clock_skew`                  | 401    | No longer returned; see `expired_signature`.                                   |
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
| `webhook_secrets_unavailable` | 503    | No longer returned: webhooks need no signing secret.                           |
| `webhook_secret_missing`      | 503    | No longer returned: webhooks need no signing secret.                           |
| `method_not_allowed`          | 405    | A webhook delivery was not a `POST`.                                           |
| `payload_too_large`           | 413    | A webhook body is over 1 MiB.                                                  |
| `raw_body_unavailable`        | 400    | The request or webhook body was read before the SDK saw it.                    |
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
- **Events.** Flush the client, then read the fake platform's tracked events.
  `rt.tracked` lists each event your code sent once, with its `subscriberId`
  and, for an event of a request, its `requestId`:
  ```ts
  await rt.fs.flush();
  expect(rt.tracked).toMatchObject([
    { name: "report.exported", properties: { format: "pdf" } },
  ]);
  ```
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
It holds the configuration and the replay cache.

**Many replicas.** The client keeps nothing a replica cannot rebuild, so any
replica can serve any request. Two things are per process unless you share
them:

- **Replay protection.** Each signed request is accepted once. The default
  store remembers request ids in this process only, so a captured request
  could be replayed once against each other replica within its 60-second
  window. Pass a `nonceStore` every replica shares. It must remember each id
  for 70 seconds (the window plus the clock-skew allowance on both sides); a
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
      const stored = await setIfAbsent(`fs:nonce:${id}`, 70); // SET key 1 NX EX 70
      return !stored;
    },
  };
  ```

- **Webhook de-duplication.** Share a webhook `nonceStore` the same way, or
  make handlers safe to repeat.

**Serverless and worker hosts.** Three things differ on a host that runs one
invocation at a time and may freeze or discard the process between them:

- **Replay protection must be shared.** Every cold start has an empty
  in-process store, so pass a shared `nonceStore` as above.
- **Tracked events and usage reported after the response need a
  keep-alive.** `await ctx.report()` before you return and the usage rides the
  response headers. Usage reported later (a stream's meter, for one) and
  every tracked event are delivered in the background. On a host that freezes
  your code once it has answered, pass the host's `waitUntil` to the Fetch
  adapter; the Hono adapter takes it from the execution context by itself.
  Without it the host can freeze before they are delivered. Where the host
  has no such hook (AWS Lambda, for one), `await fs.flush()` in a `finally`
  as the last step before you return, so a handler that throws still delivers
  its events. It waits for the events and the usage being delivered when it
  is called, without waiting for the response or for anything started later,
  and leaves `fs` open for the next invocation. `fs.flush({ timeoutMs })`
  bounds the wait (30 seconds by default) and resolves `false` if deliveries
  were still in flight.
- **Which entry points load.** The main entry, `/fetch`, `/hono` and
  `/webhooks` import no Node.js module. The others need Node.js.

**Probes and shutdown.**

- Liveness: any route mounted before the middleware, such as `/healthz`.
- Readiness: `await fs.ready(app)` loads the configuration, reconciles the
  routes the app serves and reports the replica ready. Express 5 hides
  the path a router is mounted under, so an app with routes on one is not
  compared: declare routes on the app with their full path if you want that.
  `fs.health()` returns the local health report.
- Shutdown: stop the HTTP server first, then `await fs.shutdown()`, which
  delivers buffered usage and reports the replica stopping.

## Versioning and support

The package follows [semantic versioning](https://semver.org). While it is
below `1.0.0`, a minor release may break the API; every break is listed in
[CHANGELOG.md](CHANGELOG.md). Pin an exact version or a patch range and
upgrade deliberately. Fixes go to the newest minor release only. The package
supports Node.js 22.12 and every newer release.

## Contributing, security and license

This package is published from Farther Shore's main source tree, so please
open an issue rather than a pull request. Do not report a suspected
vulnerability in a public issue: report it privately to Farther Shore.

The SDK reads no environment variable but the secret key, never prints except
through its `logger`, and spells no wire value inline: every code, header and
value set is a constant. Licensed under the MIT License; see
[LICENSE](LICENSE).
