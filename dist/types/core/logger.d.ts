/**
 * Receives the SDK's warnings: a rejected request, usage that could not be
 * attached, and similar facts worth a line in your logs. Pass any object with
 * a `warn` method, such as a pino or winston logger, as the `logger` option.
 *
 * @category Server
 */
export interface Logger {
    warn(message: string, fields?: Readonly<Record<string, unknown>>): void;
}
/** The default {@link Logger}: one `console.warn` line per warning. */
export declare const consoleLogger: Logger;
