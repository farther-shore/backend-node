/** Consumption keyed by usage-unit key: `{ "<unitKey>": "<decimal>" }`. */
export type UnitsConsumed = Record<string, string>;
/** Most units one report may name. */
export declare const MAX_UNITS_CONSUMED_ENTRIES = 16;
/** True when `key` is a valid usage-unit report key. */
export declare function isUnitsConsumedKey(key: string): boolean;
/** True when `value` is a valid exact decimal amount string. */
export declare function isUnitsConsumedDecimal(value: unknown): value is string;
/**
 * Validate an authored `unitsConsumed` map into its wire form (keys sorted).
 * Throws `invalid_units_consumed` on anything malformed.
 */
export declare function validateUnitsConsumed(input: unknown): UnitsConsumed;
/**
 * Exact sum of validated maps, keyed per unit (sorted). One request may report
 * in several calls; the signed aggregate carries the total.
 */
export declare function sumUnitsConsumed(...maps: readonly (UnitsConsumed | undefined)[]): UnitsConsumed | undefined;
