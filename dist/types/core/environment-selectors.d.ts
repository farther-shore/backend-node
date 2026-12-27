import type { RuntimeEnvironmentLabel } from "../runtime-types.js";
/** What a preview can be called: its name, its slug or its id. */
export type EnvironmentNames = Pick<RuntimeEnvironmentLabel, "id" | "slug" | "name">;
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
     * One preview environment, by its name, slug or id. It never selects
     * production or a wildcard, whatever name is given.
     */
    preview(name: string): EnvironmentSelector;
}>;
