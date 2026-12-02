import type { Metadata } from "next"
import { ShieldCheck } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import DashboardNav from "@/components/dashboard/dashboard-nav"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Dashboard | RAILWAY",
  description: "Staff dashboard for train, booking and user management.",
}

/**
 * SCR-013–SCR-017 shell: navbar + sidebar + content area.
 *
 * TODO(authorization): the dashboard and its routes are not access-restricted
 * yet (instructed); role-based protection (PERM-006/007/009/010) comes later.
 */
export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-muted/30">
      <Navbar />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-5 py-8 sm:px-6 lg:flex-row">
        <aside className="w-full shrink-0 lg:w-64">
          <Card size="sm" className="gap-4">
            <CardContent className="p-4">
              <div className="mb-3 flex items-center justify-between px-1">
                <p className="text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  Staff Menu
                </p>
                <Badge variant="outline">
                  <ShieldCheck aria-hidden className="size-3" />
                  Open
                </Badge>
              </div>
              <DashboardNav />
            </CardContent>
          </Card>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  )
}
