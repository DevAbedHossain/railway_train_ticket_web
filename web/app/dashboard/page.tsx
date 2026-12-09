import Link from "next/link"
import { ArrowRight, ClipboardList, Info, Ticket, TrainFront, Users } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import AdminStats from "@/components/dashboard/admin-stats"
import { requireDashboardUser } from "@/lib/dashboard-access"
import { canAccessRoute, roleLabel } from "@/lib/roles"

/**
 * Staff landing (SCR-013). Open to any signed-in role, but the shortcut cards
 * are filtered with the same policy as the sidebar (`lib/roles.ts`), so a
 * Passenger sees no staff entry points (PERM-006/007/009).
 */
const shortcuts = [
  {
    href: "/dashboard/trains",
    title: "Trains",
    description: "Create and maintain trains with fixed capacity.",
    icon: TrainFront,
  },
  {
    href: "/dashboard/bookings",
    title: "All Bookings",
    description: "Read-only view of every booking in the system.",
    icon: ClipboardList,
  },
  {
    href: "/dashboard/my-bookings",
    title: "My Bookings",
    description: "Your ticket bookings and their payment status.",
    icon: Ticket,
  },
  {
    href: "/dashboard/users",
    title: "Users & Roles",
    description: "Create users and switch Passenger / Operator / Admin.",
    icon: Users,
  },
] as const

export default async function DashboardOverviewPage() {
  const user = await requireDashboardUser()
  const visibleShortcuts = shortcuts.filter((shortcut) =>
    canAccessRoute(shortcut.href, user.role)
  )

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Staff Landing
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Signed in as {user.name || user.email} · {roleLabel(user.role)}
        </p>
      </header>

      {visibleShortcuts.length === 0 ? (
        <Alert>
          <Info aria-hidden className="size-4" />
          <AlertTitle>No staff tools for your role</AlertTitle>
          <AlertDescription>
            Your account is a Passenger, so train, booking and user management
            are not available here. Search trains and manage your own bookings
            from the main site.
          </AlertDescription>
        </Alert>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleShortcuts.map((shortcut) => {
            const Icon = shortcut.icon
            return (
              <Card key={shortcut.href}>
                <CardHeader>
                  <span className="mb-2 flex size-9 items-center justify-center rounded-lg bg-primary/10">
                    <Icon aria-hidden className="size-4 text-primary" />
                  </span>
                  <CardTitle className="text-base">{shortcut.title}</CardTitle>
                  <CardDescription>{shortcut.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link
                    href={shortcut.href}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "gap-2",
                    })}
                  >
                    Open
                    <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Admin-only summary; the API also enforces ADMIN. */}
      {user.role === "ADMIN" ? <AdminStats /> : null}
    </div>
  )
}
