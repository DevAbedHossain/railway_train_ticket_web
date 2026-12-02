import type { NextFunction, Request, Response } from "express";
import { auth } from "./auth.ts";

/**
 * Server-side authorization (UC-014, PERM-001–PERM-013).
 *
 * The session is read from the Better Auth cookie and the role comes from the
 * persisted account — never from anything the request supplies. Errors use the
 * approved envelope and codes: 401 UNAUTHENTICATED, 403 FORBIDDEN
 * (API_DESIGN.md error-code table).
 */

/** The three approved roles (USE_CASES.md UC-013 E2, CON-010). */
export type Role = "PASSENGER" | "OPERATOR" | "ADMIN";

/** Node headers → fetch-style Headers for Better Auth's API handlers. */
function toHeaders(req: Request): Headers {
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined) continue;
        headers.set(key, Array.isArray(value) ? value.join(", ") : value);
    }
    return headers;
}

/** Returns the persisted role for the request's session, or null if unauthenticated. */
export async function currentRole(req: Request): Promise<string | null> {
    try {
        const result = await auth.api.getSession({ headers: toHeaders(req) });
        const role = result?.user?.role;
        return typeof role === "string" && role !== "" ? role : null;
    } catch {
        return null;
    }
}

function deny(res: Response, status: number, code: string, message: string): void {
    const requestId = typeof res.locals?.requestId === "string" ? res.locals.requestId : "req_unknown";
    res.status(status).send({ error: { code, message, requestId } });
}

/**
 * Express guard: requires an authenticated session whose persisted role is in
 * `allowed` (AC-UC-013-03, AC-UC-012-02, UC-014 E1).
 */
export function requireRole(...allowed: Role[]) {
    return async (req: Request, res: Response, next: NextFunction) => {
        const role = await currentRole(req);

        if (role === null) {
            deny(res, 401, "UNAUTHENTICATED", "A valid session is required.");
            return;
        }

        if (!allowed.includes(role as Role)) {
            deny(res, 403, "FORBIDDEN", "Your role does not allow this capability.");
            return;
        }

        next();
    };
}
