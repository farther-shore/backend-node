/** Reads the `basePath` option. Throws when it is not a path prefix. */
export declare function parseBasePath(value: unknown): string;
/** The path without the base path. One that lacks it is returned unchanged. */
export declare function withoutBasePath(basePath: string, path: string): string;
