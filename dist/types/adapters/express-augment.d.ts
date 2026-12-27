import type { FartherShoreRequestContext } from "../core/verifyRequest.js";
declare global {
    namespace Express {
        interface Request {
            /** The verified context; set by `fs.middleware()`. */
            fartherShore?: FartherShoreRequestContext;
            /** The bytes that were verified, when the middleware read the body. */
            rawBody?: Uint8Array;
        }
    }
}
export {};
