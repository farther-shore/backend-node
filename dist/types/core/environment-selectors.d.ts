/**
 * Names environments for the `environments` init option. Create one with
 * `environment.production()`, `environment.preview(name)` or
 * `environment.allPreviews()`; it cannot be written as a literal.
 */
export declare class EnvironmentSelector {
    private constructor();
}
/**
 * Selectors for the `environments` init option.
 *
 * ```ts
 * import { environment, initFromEnv } from "@farthershore/backend";
 *
 * // Production only.
 * export const fs = initFromEnv({ environments: [environment.production()] });
 * ```
 */
export declare const environment: Readonly<{
    /** The production environment. */
    production(): EnvironmentSelector;
    /**
     * One preview environment, by its slug or its id. It never selects
     * production, whatever name is given.
     */
    preview(name: string): EnvironmentSelector;
    /** Every environment other than production. */
    allPreviews(): EnvironmentSelector;
}>;
