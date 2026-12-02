import type { Metadata } from "next"
import { Construction } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "All Bookings | RAILWAY Dashboard",
}

/** SCR-016 placeholder — implemented in its own step later. */
export default async function DashboardBookingsPage() {
  // PERM-006: OPERATOR or ADMIN only (AC-UC-012-02 denies a Passenger).
  await requireDashboardRoute("/dashboard/bookings")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Operations
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          All Bookings
        </h1>
      </header>

      <Alert>
        <Construction aria-hidden className="size-4" />
        <AlertTitle>Coming later</AlertTitle>
        <AlertDescription>
          Read-only booking administration (SCR-016) will be implemented here in a
          later step.
        </AlertDescription>
      </Alert>
    </div>
  )
}
