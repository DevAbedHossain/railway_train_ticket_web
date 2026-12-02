import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins"

/**
 * Shape of the server auth options' `user.additionalFields` declared in
 * api/src/modules/identity/auth.ts. Duplicated here because `web/` and `api/`
 * are separate TypeScript projects; keep the two in sync.
 */
type ServerAuthOptions = {
  user: {
    additionalFields: {
      role: {
        type: "string"
        required: true
        defaultValue: "PASSENGER"
        input: false
        returned: true
      }
    }
  }
}

/**
 * Better Auth client for the browser.
 *
 * Calls go to `/api/auth/*` on this origin and are proxied to the API server
 * by the rewrite in `next.config.ts`, so the session cookie stays
 * same-origin (SYSTEM_ARCHITECTURE.md section 4.2).
 *
 * `inferAdditionalFields` makes the server-owned `role` visible on typed
 * responses — for reading only; the server ignores any `role` sent back.
 */
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<ServerAuthOptions>()],
})
