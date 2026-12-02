import type { Metadata } from "next"
import UserRoleManager from "@/components/dashboard/user-role-manager"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "Users & Roles | RAILWAY Dashboard",
}

/** UC-013 / PERM-009: ADMIN only (AC-UC-013-03 denies Operator and Passenger). */
export default async function DashboardUsersPage() {
  await requireDashboardRoute("/dashboard/users")

  return <UserRoleManager />
}
