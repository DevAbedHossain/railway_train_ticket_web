/**
 * Dashboard role policy — the single place that maps routes to the roles the
 * approved permission matrix allows (SRS.md section 2.2):
 *
 * - PERM-006 view all bookings → OPERATOR, ADMIN
 * - PERM-007 create/update trains → OPERATOR, ADMIN
 * - PERM-009 manage users and roles → ADMIN
 * - own booking history (UC-010) → PASSENGER (`/dashboard/my-bookings`)
 *
 * `/dashboard` (staff landing shell, SCR-013) is open to any signed-in role;
 * Passengers see it with no staff links (chosen product decision — no
 * restricted data lives on it).
 *
 * Used by both the server page guards (`lib/dashboard-access.ts`) and the
 * sidebar (`components/dashboard/dashboard-nav.tsx`) so they can never drift.
 */
export const ROLES = ["PASSENGER", "OPERATOR", "ADMIN"] as const

export type Role = (typeof ROLES)[number]

/** Human labels for the three approved roles (UC-013). */
export const roleLabels: Record<Role, string> = {
  PASSENGER: "Passenger",
  OPERATOR: "Operator",
  ADMIN: "Admin",
}

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value)
}

export function roleLabel(value: unknown): string {
  return isRole(value) ? roleLabels[value] : String(value)
}

/** Route → roles allowed to open it. Every dashboard route must appear here. */
export const dashboardRouteRoles: Record<string, readonly Role[]> = {
  "/dashboard": ROLES,
  "/dashboard/trains": ["OPERATOR", "ADMIN"],
  "/dashboard/trains/new": ["OPERATOR", "ADMIN"],
  "/dashboard/trains/[trainId]": ["OPERATOR", "ADMIN"],
  "/dashboard/trains/[trainId]/edit": ["OPERATOR", "ADMIN"],
  "/dashboard/trains/[trainId]/tickets": ["OPERATOR", "ADMIN"],
  "/dashboard/bookings": ["OPERATOR", "ADMIN"],
  "/dashboard/my-bookings": ["PASSENGER"],
  "/dashboard/users": ["ADMIN"],
  "/dashboard/chat": ROLES,
}

/**
 * Maps a concrete path to its route key so dynamic pages can be guarded with
 * the real URL: `/dashboard/trains/6b0f…/edit` → `/dashboard/trains/[trainId]/edit`.
 * Anything that is not a valid 24-hex id stays unmatched and is denied.
 */
function routeKey(pathname: string): string {
  return pathname.replace(/\/[0-9a-f]{24}(?=\/|$)/gi, "/[trainId]")
}

/** Sections a role may see in the sidebar (undefined = route not guardable). */
export function rolesAllowedFor(pathname: string): readonly Role[] | undefined {
  return dashboardRouteRoles[pathname] ?? dashboardRouteRoles[routeKey(pathname)]
}

export function canAccessRoute(pathname: string, role: unknown): boolean {
  const allowed = rolesAllowedFor(pathname)
  if (!allowed) return false
  return isRole(role) && allowed.includes(role)
}
