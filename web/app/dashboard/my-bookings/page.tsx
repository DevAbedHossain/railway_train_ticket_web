import type { Metadata } from "next"
import Link from "next/link"
import { Ticket } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "My Bookings | RAILWAY Dashboard",
}

/** Passenger booking history (UC-010). Data loading comes in a later step. */
export default async function MyBookingsPage() {
  // Passenger only; staff use All Bookings.
  await requireDashboardRoute("/dashboard/my-bookings")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Passenger
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          My Bookings
        </h1>
      </header>

      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <Ticket aria-hidden className="size-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">No bookings to show yet</p>
          <p className="text-sm text-muted-foreground">Your bookings will appear here.</p>
          <Link href="/find-trains" className={buttonVariants({ className: "mt-2" })}>
            Find trains
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
