import { type EventProperties, type TrackOptions } from "./product-event-factory.js";
export type { EventProperties, TrackOptions } from "./product-event-factory.js";
/**
 * Record that something happened for the request's customer, for analytics:
 * `ctx.track("report.exported", { format: "pdf", pages: 12 })`. It is never
 * billed and needs no declaration in your business.
 *
 * It never throws and its promise never rejects, so it cannot break a
 * request: an event or a property that cannot be recorded is left out, and a
 * warning in your logs says which and why.
 *
 * The SDK sends the event to Farther Shore in the background. Your response
 * never waits for it, and you do not have to await it: `fs.flush()`,
 * `fs.shutdown()` and your host's `waitUntil` wait for the send.
 *
 * A name is lowercase words joined by dots: `report.exported`. Pass
 * `{ dedupeKey, at }` and the same name and key for the same customer records
 * it once.
 *
 * @category Analytics
 */
export type TrackFn = (name: string, properties?: EventProperties, options?: TrackOptions) => Promise<void>;
