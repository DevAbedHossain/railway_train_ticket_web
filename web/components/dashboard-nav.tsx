"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  ClipboardList,
  TrainFront,
  Users,
} from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * Admin/staff navigation (SCR-013–SCR-017, USE_CASES.md).
 * Individual pages are built one by one later — the links exist now.
 */
const links = [
  { href: "/dashboard", label: "Overview", exact: true, icon: LayoutDashboard },
  { href: "/dashboard/trains", label: "Trains", exact: false, icon: TrainFront },
  { href: "/dashboard/bookings", label: "All Bookings", exact: false, icon: ClipboardList },
  { href: "/dashboard/users", label: "Users & Roles", exact: false, icon: Users },
] as const

export default function DashboardNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {links.map((link) => {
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
