import type { Metadata } from "next"
import Navbar from "@/components/layout/navbar"
import DashboardNav from "@/components/dashboard/dashboard-nav"
import { Card, CardContent } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"

export const metadata: Metadata = {
  title: "Dashboard | RAILWAY Dashboard",
  description: "Staff dashboard for train, booking and user management.",
}

/**
 * SCR-013–SCR-017 shell: navbar + sidebar + content area.
 *
 * Each page is guarded server-side by `requireDashboardRoute` (UC-014,
 * PERM-006/007/009) and the sidebar only shows links the session's role allows.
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
              <p className="mb-3 px-1 text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                Staff Menu
              </p>
              <DashboardNav />
            </CardContent>
          </Card>
        </aside>

        <main className="min-w-0 flex-1">{children}</main>
      </div>

      {/* Toast host for dashboard actions (train creation, etc.). */}
      <Toaster position="top-right" richColors />
    </div>
  )
}
