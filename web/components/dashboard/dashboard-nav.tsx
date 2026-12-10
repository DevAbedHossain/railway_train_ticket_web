"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  MessageSquare,
  ClipboardList,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { authClient } from "@/lib/auth-client"
import { rolesAllowedFor } from "@/lib/roles"
import { cn } from "@/lib/utils"

/**
 * Staff navigation (SCR-013–SCR-017, USE_CASES.md).
 *
 * Links are filtered by the session's persisted role using the shared policy
 * in `lib/roles.ts` — the same map the server page guards use, so hiding a
 * link and blocking its route can never disagree. The server guard is the
 * real protection; this only keeps unauthorized entries out of the menu.
 */
const links = [
  { href: "/dashboard", label: "Overview", exact: true, icon: LayoutDashboard },
  { href: "/dashboard/trains", label: "Trains", exact: false, icon: TrainFront },
  { href: "/dashboard/bookings", label: "All Bookings", exact: false, icon: ClipboardList },
  { href: "/dashboard/my-bookings", label: "My Bookings", exact: false, icon: Ticket },
  { href: "/dashboard/users", label: "Users & Roles", exact: false, icon: Users },
  { href: "/dashboard/chat", label: "Assistant", exact: false, icon: MessageSquare },
] as const

export default function DashboardNav() {
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const role = session?.user?.role

  const visibleLinks = links.filter((link) =>
    rolesAllowedFor(link.href)?.includes(role as never)
  )

  if (isPending) {
    return (
      <div className="flex flex-col gap-2" aria-hidden>
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  if (visibleLinks.length === 0) {
    return null
  }

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {visibleLinks.map((link) => {
        const isActive = link.exact
          ? pathname === link.href
          : pathname === link.href || pathname.startsWith(`${link.href}/`)
        const Icon = link.icon

        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium outline-none transition-colors",
              "focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset",
              isActive
                ? "bg-primary/10 font-semibold text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground"
            )}
          >
            <Icon aria-hidden className="size-4 shrink-0" />
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
