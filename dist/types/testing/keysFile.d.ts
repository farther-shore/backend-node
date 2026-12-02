import type { DevMode } from "./traceSink.js";
import type { DevSignerKeys } from "./signers.js";
import { type PersonaDefinition, type PersonaRequest } from "./personas.js";
export declare const DEFAULT_KEYS_FILE = ".farthershore/dev-keys.json";
/** The on-disk shape of the dev-keys handoff file. */
export type DevKeysFile = {
    version: 1;
    mode: DevMode;
    keys: DevSignerKeys;
    businessId: string;
    backendId: string;
    /** Persona definitions in effect for this dev session. */
    personas: Record<string, PersonaDefinition>;
};
/**
 * Writes a dev keys file with owner-only (`0600`) permissions, creating its
 * directory if needed. Dev mode writes this file for you at startup; you only
 * need this to hand keys to another process yourself.
 *
 * @param path Where to write the file, such as `.farthershore/dev-keys.json`.
 * @param contents The keys, ids, and personas to store.
 *
 * @example
 * ```ts
 * import {
 *   buildPersonaMap,
 *   createDevRuntime,
 *   writeDevKeysFile,
 * } from "@farthershore/backend/testing";
 *
 * const rt = createDevRuntime({ mode: "simulated" });
 * writeDevKeysFile("/tmp/dev-keys.json", {
 *   version: 1,
 *   mode: rt.mode,
 *   keys: rt.keys,
 *   businessId: rt.gateway.businessId,
 *   backendId: rt.gateway.backendId,
 *   personas: Object.fromEntries(buildPersonaMap()),
 * });
 * ```
 *
 * @category Testing
 */
export declare function writeDevKeysFile(path: string, contents: DevKeysFile): void;
/**
 * Reads and parses a dev keys file written by a service running in dev mode.
 * The contents are not validated.
 *
 * @param path The file to read. Defaults to `.farthershore/dev-keys.json`.
 * @returns The parsed keys file.
 * @throws {Error} When the file cannot be read or is not valid JSON.
 *
 * @example
 * ```ts
 * import { readDevKeysFile } from "@farthershore/backend/testing";
 *
 * const file = readDevKeysFile();
 * console.log(file.mode, file.businessId, Object.keys(file.personas));
 * ```
 *
 * @category Testing
 */
export declare function readDevKeysFile(path?: string): DevKeysFile;
/**
 * Creates a persona client from the dev keys file a running service wrote, so
 * a test runner in a separate process can send signed requests to it.
 *
 * Start your service with `createLocalDevRuntime()`; it writes
 * `.farthershore/dev-keys.json`. Your tests then read that file and call the
 * service as any persona.
 *
 * @param path The keys file. Defaults to `.farthershore/dev-keys.json`.
 * @param options Optional `fetch` used by `asPersona(name).fetch()`.
 * @returns `asPersona(name)`, the persona map, and the parsed file.
 * @throws {Error} When the file cannot be read or parsed.
 *
 * @example
 * ```ts
 * import { personaClientFromKeysFile } from "@farthershore/backend/testing";
 *
 * const client = personaClientFromKeysFile();
 *
 * const owner = await client.asPersona("owner").fetch("http://localhost:3000/v1/widgets");
 * const anonymous = await client.asPersona("anonymous").fetch("http://localhost:3000/v1/widgets");
 * console.log(owner.status, anonymous.status);
 * ```
 *
 * @category Testing
 */
export declare function personaClientFromKeysFile(path?: string, options?: {
    /** `fetch` used by `asPersona(name).fetch()`. Defaults to the global `fetch`. */
    fetchImpl?: typeof fetch;
}): {
    asPersona(name: string): PersonaRequest;
    personas: Map<string, PersonaDefinition>;
    file: DevKeysFile;
};
