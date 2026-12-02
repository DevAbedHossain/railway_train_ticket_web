import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { toNodeHandler } from "better-auth/node";
import { client, db } from "../../config/db.ts";

/**
 * Better Auth instance (ADR-0005, T-006).
 *
 * - Email/password credentials only; no email verification in MVP.
 * - `role` is a server-owned additional field: `input: false` means a
 *   client-supplied role is never accepted, and `defaultValue` forces
 *   `PASSENGER` on every self-registration (AC-UC-001-01/02).
 * - The MongoDB adapter receives the `MongoClient` so sign-up, sign-in and
 *   session writes run inside adapter transactions (TRANSACTION_STRATEGY.md).
 */
export const auth = betterAuth({
    appName: "RAILWAY",
    baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5000",
    trustedOrigins: getClientOrigins(),
    database: mongodbAdapter(db, { client }),
    emailAndPassword: {
        enabled: true,
        // Library default (8) stated explicitly so the client can mirror it.
        // Final field rules stay with PLAN-D-09 / AMB-006.
        minPasswordLength: 8,
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: true,
                defaultValue: "PASSENGER",
                input: false,
                returned: true,
            },
        },
    },
});

/** The web origin(s) that may call the auth endpoints through the proxy. */
function getClientOrigins(): string[] {
    return (process.env.CLIENT_ORIGINS || "http://localhost:3000")
        .split(",")
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0);
}

/** Express handler for the delegated `/api/auth/*` endpoints. */
export const authHandler = toNodeHandler(auth);
