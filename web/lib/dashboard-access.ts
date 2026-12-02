import { redirect } from "next/navigation"
import { getSessionUser, type SessionUser } from "@/lib/session"
import { canAccessRoute, rolesAllowedFor, type Role } from "@/lib/roles"

/**
 * Route guards for the dashboard pages (UC-014, server-side).
 *
 * These run in Server Components before any page content renders, so an
 * unauthorized visitor never sees restricted UI or data:
 *
 * - no session           → `/sign-in` (AC-UC-002-03)
 * - role not allowed     → `/dashboard` (the section simply does not exist
 *                          for that role; E1 of the relevant UCs)
 *
 * The role is the persisted one returned by the API — never a client claim.
 */

/** Requires any signed-in role. */
export async function requireDashboardUser(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")
  return user
}

/** Requires one of the roles allowed for this exact pathname. */
export async function requireDashboardRoute(pathname: string): Promise<SessionUser> {
  const user = await requireDashboardUser()

  const allowed: readonly Role[] | undefined = rolesAllowedFor(pathname)
  if (!allowed || !canAccessRoute(pathname, user.role)) {
    redirect("/dashboard")
  }

  return user
}
