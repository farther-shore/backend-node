/**
 * Names the single environment for the `environment` init option. Create one
 * with `environment.production()` or `environment.preview(name)`; it cannot be
 * written as a plain object literal.
 */
export declare class EnvironmentSelector {
    private constructor();
}
/**
 * Selectors for the singular `environment` init option.
 *
 * ```ts
 * import { environment, initFromEnv } from "@farthershore/backend";
 *
 * // Production only.
 * export const fs = initFromEnv({
 *   backend: "api",
 *   environment: environment.production(),
 * });
 * ```
 */
export declare const environment: Readonly<{
    /** The production environment. */
    production(): EnvironmentSelector;
    /**
     * One preview environment, by its slug or its id. It never selects
     * production or a wildcard, whatever name is given.
     */
    preview(name: string): EnvironmentSelector;
}>;
