import { FartherShoreError } from "../core/errors.js";
/**
 * Returns whether `NODE_ENV` is `production` (ignoring case and surrounding
 * whitespace). The testing tools use it to refuse to run in production.
 *
 * @param env Environment variables to check. Defaults to `process.env`.
 * @returns `true` when `NODE_ENV` is `production`.
 *
 * @example
 * ```ts
 * import { isProductionEnv } from "@farthershore/backend/testing";
 *
 * isProductionEnv({ NODE_ENV: "Production" }); // true
 * isProductionEnv({ NODE_ENV: "test" }); // false
 * ```
 *
 * @category Testing
 */
export declare function isProductionEnv(env?: Record<string, string | undefined>): boolean;
/**
 * Thrown when a dev runtime is created in a process where
 * `NODE_ENV=production`. Dev mode mints throwaway signing keys and signed
 * identities, so it must never run in production.
 *
 * @example
 * ```ts
 * import { DevModeInProductionError, createDevRuntime } from "@farthershore/backend/testing";
 *
 * try {
 *   createDevRuntime({ mode: "simulated" });
 * } catch (error) {
 *   if (error instanceof DevModeInProductionError) process.exit(1);
 *   throw error;
 * }
 * ```
 *
 * @category Errors
 */
export declare class DevModeInProductionError extends FartherShoreError {
    constructor(context: string);
}
/**
 * Throws when `NODE_ENV=production`. Call it at the top of your own test
 * fixtures or dev-only tooling so they can never run in production.
 *
 * @param context A name for the caller, included in the error message.
 * @param env Environment variables to check. Defaults to `process.env`.
 * @throws {DevModeInProductionError} When `NODE_ENV` is `production`.
 *
 * @example
 * ```ts
 * import { assertNotProduction } from "@farthershore/backend/testing";
 *
 * export function seedTestData(): void {
 *   assertNotProduction("seedTestData");
 *   // ...insert fixtures
 * }
 * ```
 *
 * @category Testing
 */
export declare function assertNotProduction(context: string, env?: Record<string, string | undefined>): void;
