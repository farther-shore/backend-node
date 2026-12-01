export type ShutdownHook = () => Promise<void> | void;
/** LIFO registry of shutdown hooks, each isolated from sibling failures. */
export declare class ShutdownManager {
    private readonly hooks;
    private done;
    register(hook: ShutdownHook): void;
    get isShutDown(): boolean;
    /** Run all hooks in reverse order, isolating failures. Safe to call more
     *  than once: only the first call runs the hooks. */
    shutdown(): Promise<void>;
}
