import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import TrainForm from "@/components/dashboard/train-form"
import { buttonVariants } from "@/components/ui/button"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { fetchTrainById } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Update Train | RAILWAY Dashboard",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

/**
 * SCR-015 — edit an existing train (UC-011, PERM-007).
 *
 * The form PATCHes `/api/v1/trains/{id}` with schedule fields and fare only;
 * capacity stays 100 server-side. Operators may edit only trains they
 * created (product rule) — enforced here and again by the API.
 */
export default async function EditTrainPage({
  params,
}: {
  params: Promise<{ trainId: string }>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  const user = await requireDashboardRoute(`/dashboard/trains/${trainId}/edit`)
  const train = await fetchTrainById(trainId)
  if (train === null) notFound()

  if (user.role === "OPERATOR" && train.createdBy !== user.id) {
    redirect("/dashboard/trains")
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <Link
          href="/dashboard/trains"
          className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 gap-2" })}
        >
          <ArrowLeft aria-hidden className="size-4" />
          All Trains
        </Link>
        <p className="mt-4 text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Catalog
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Update Train
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Only schedule and fare can change — capacity always stays at 100.
        </p>
      </header>

      <TrainForm
        train={{
          id: trainId,
          name: train.name,
          number: train.number,
          origin: train.origin,
          destination: train.destination,
          departureTime: train.departureTime,
          arrivalTime: train.arrivalTime,
          fareBdt: (Number(train.fare?.amountMinor ?? 0) / 100).toFixed(2),
        }}
      />
    </div>
  )
}
