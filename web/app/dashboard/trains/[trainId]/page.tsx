import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, Pencil } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { fetchTrainById, fareOf } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Train Details | RAILWAY Dashboard",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-sm font-medium text-foreground">{value}</dd>
    </div>
  )
}

/**
 * Train detail view (SCR-014 → "view details"). Read-only: the edit form
 * lives at `/dashboard/trains/{id}/edit` (SCR-015).
 *
 * Operators may only read trains they created (product rule); anyone else is
 * redirected back to the list before any data renders.
 */
export default async function TrainDetailPage({
  params,
}: {
  params: Promise<{ trainId: string }>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  const user = await requireDashboardRoute(`/dashboard/trains/${trainId}`)
  const train = await fetchTrainById(trainId)
  if (train === null) notFound()

  if (user.role === "OPERATOR" && train.createdBy !== user.id) {
    redirect("/dashboard/trains")
  }

  const confirmed = train.confirmedCount ?? 0
  const capacity = train.capacity ?? 100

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
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
              Catalog
            </p>
            <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {train.name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {train.number} · {train.origin} → {train.destination}
            </p>
          </div>
          <Link
            href={`/dashboard/trains/${trainId}/edit`}
            className={buttonVariants({ variant: "default", className: "gap-2 font-semibold" })}
          >
            <Pencil aria-hidden className="size-4" />
            Update Train
          </Link>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Schedule &amp; fare</CardTitle>
            <CardDescription>Bangladesh local time, fixed fare per train.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Field label="Origin" value={train.origin} />
              <Field label="Destination" value={train.destination} />
              <Field label="Departure" value={<span className="font-mono">{train.departureTime}</span>} />
              <Field label="Arrival" value={<span className="font-mono">{train.arrivalTime}</span>} />
              <Field label="Fare" value={fareOf(train)} />
              <Field label="Timezone" value="Asia/Dhaka" />
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Seats</CardTitle>
            <CardDescription>Capacity is fixed at 100 for every train (PERM-008).</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <Field label="Capacity" value={`${capacity} (fixed)`} />
              <Field
                label="Remaining (advisory)"
                value={`${Math.max(0, capacity - confirmed)} seats`}
              />
              <Field
                label="Confirmed tickets"
                value={
                  <Badge variant={confirmed > 0 ? "secondary" : "outline"}>
                    {confirmed}
                  </Badge>
                }
              />
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Record</CardTitle>
          <CardDescription>
            Created by and audit timestamps stored with the train.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field
              label="Created by"
              value={
                train.createdByName ? (
                  <>
                    <span className="block font-medium">{train.createdByName}</span>
                    <span className="block text-xs font-normal text-muted-foreground">
                      {train.createdByEmail}
                    </span>
                  </>
                ) : (
                  <span className="text-muted-foreground">pre-existing seed</span>
                )
              }
            />
            <Field
              label="Created at"
              value={
                <span className="font-mono text-xs">
                  {train.createdAt ? new Date(train.createdAt).toLocaleString("en-GB") : "—"}
                </span>
              }
            />
            <Field
              label="Last updated"
              value={
                <span className="font-mono text-xs">
                  {train.updatedAt ? new Date(train.updatedAt).toLocaleString("en-GB") : "—"}
                </span>
              }
            />
            <Field label="Train id" value={<code className="font-mono text-xs">{trainId}</code>} />
          </dl>
        </CardContent>
      </Card>

      <Separator />
    </div>
  )
}
