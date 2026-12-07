import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Ticket } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "Train Tickets | RAILWAY Dashboard",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

/** Tickets booked on one train (Operator/Admin). Data loading comes later. */
export default async function TrainTicketsPage({
  params,
}: {
  params: Promise<{ trainId: string }>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  await requireDashboardRoute(`/dashboard/trains/${trainId}/tickets`)

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/trains"
        className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-2" })}
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to trains
      </Link>

      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Operations
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Train Tickets
        </h1>
      </header>

      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <Ticket aria-hidden className="size-10 text-muted-foreground" />
          <p className="font-semibold text-foreground">No tickets to show yet</p>
          <p className="text-sm text-muted-foreground">
            Tickets booked on this train will appear here.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
