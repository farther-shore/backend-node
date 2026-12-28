/**
 * What describes an analytics event: up to 8 values by name. A name is
 * lowercase letters, digits and `_`; a value is a number, a boolean or up to
 * 64 bytes of text on one line. What cannot be stored is left out, and a
 * warning says so.
 *
 * @category Analytics
 */
export type EventProperties = Record<string, string | number | boolean>;
/**
 * Options for `ctx.track()`.
 *
 * @category Analytics
 */
export type TrackOptions = {
    /** When it happened, if not now: a Date, or milliseconds since 1970. */
    at?: Date | number;
    /**
     * The same on every retry: the same name and key for the same customer
     * records the event once. An empty key is no key. With a key, pass `at`
     * too, so a retry on a later day is not counted again on that day.
     */
    dedupeKey?: string;
};
