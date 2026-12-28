/** Warn only after custody/outcomes settle; builder logging must never change an SDK outcome. */
export declare function safeWarn(emit: () => unknown): void;
/**
 * A name a builder supplied, for a warning: in double quotes, on one line,
 * and cut to its first 64 characters.
 */
export declare function quoted(name: unknown): string;
