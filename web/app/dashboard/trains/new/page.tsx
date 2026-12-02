import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import TrainForm from "@/components/dashboard/train-form"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "New Train | RAILWAY Dashboard",
}

/**
 * SCR-014 — train creation (UC-011, PERM-007: OPERATOR or ADMIN only).
 * The form posts to `POST /api/v1/trains`, then toasts and returns to the
 * All Trains list.
 */
export default async function NewTrainPage() {
  await requireDashboardRoute("/dashboard/trains/new")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <Link
          href="/dashboard/trains"
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "-ml-2 gap-2",
          })}
        >
          <ArrowLeft aria-hidden className="size-4" />
          All Trains
        </Link>
        <p className="mt-4 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Catalog
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          New Train
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Capacity always stays at 100 — only schedule and fare are saved.
        </p>
      </header>

      <TrainForm />
    </div>
  )
}
