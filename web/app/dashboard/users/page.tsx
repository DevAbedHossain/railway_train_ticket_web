import type { Metadata } from "next"
import UserRoleManager from "@/components/user-role-manager"

export const metadata: Metadata = {
  title: "Users & Roles | RAILWAY Dashboard",
}

export default function DashboardUsersPage() {
  return <UserRoleManager />
}
