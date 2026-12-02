import Link from "next/link"
import { ArrowRight, ClipboardList, TrainFront, Users } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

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
    href: "/dashboard/users",
    title: "Users & Roles",
    description: "Create users and switch Passenger / Operator / Admin.",
    icon: Users,
  },
] as const

export default function DashboardOverviewPage() {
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
          Each section is built one by one. Pick a section to get started.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {shortcuts.map((shortcut) => {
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
    </div>
  )
}
