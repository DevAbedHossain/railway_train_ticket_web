import type { Metadata } from "next"
import TrainForm from "@/components/dashboard/train-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { Construction } from "lucide-react"

export const metadata: Metadata = {
  title: "Trains | RAILWAY Dashboard",
}

/**
 * SCR-014 — train creation (UC-011, PERM-007: OPERATOR or ADMIN only).
 *
 * The form posts to `POST /api/v1/trains`, which persists the train with the
 * authenticated creator (`createdBy`). The train list and edit view (SCR-015)
 * come in a later step.
 */
export default async function DashboardTrainsPage() {
  await requireDashboardRoute("/dashboard/trains")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Catalog
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Trains
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create a train by providing its schedule and fare. Capacity always stays
          at 100.
        </p>
      </header>

      <TrainForm />

      <Alert>
        <Construction aria-hidden className="size-4" />
        <AlertTitle>Coming later</AlertTitle>
        <AlertDescription>
          The train list and edit/delete view (SCR-015) will be implemented in a
          later step.
        </AlertDescription>
      </Alert>
    </div>
  )
}
