import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, CalendarDays, Ticket, TrainFront, UserRound } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { fetchMyBookings, type BookingStatus } from "@/lib/bookings"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { formatBdt } from "@/lib/train-format"
import { fetchTrainById, type DashboardTrain } from "@/lib/trains"

export const metadata: Metadata = {
  title: "My Bookings | RAILWAY Dashboard",
}

const statusLabels: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "Unpaid",
  CONFIRMED: "Confirmed",
  PAID_UNCONFIRMED: "Paid · not confirmed",
}

const statusVariants: Record<BookingStatus, "default" | "secondary" | "outline" | "destructive"> = {
  PENDING_PAYMENT: "outline",
  CONFIRMED: "default",
  PAID_UNCONFIRMED: "destructive",
}

function formatBookedAt(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

/** Passenger booking history (UC-010): the signed-in user's own bookings. */
export default async function MyBookingsPage() {
  // Passenger only; staff use All Bookings.
  await requireDashboardRoute("/dashboard/my-bookings")

  const bookings = await fetchMyBookings()

  // One train lookup per distinct train (for name, route and fare).
  const trainIds = [...new Set((bookings ?? []).map((booking) => booking.trainId))]
  const trains = new Map<string, DashboardTrain | null>(
    await Promise.all(
      trainIds.map(async (id) => [id, await fetchTrainById(id)] as const)
    )
  )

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

      {bookings === null ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load your bookings</AlertTitle>
          <AlertDescription>Please refresh the page or try again later.</AlertDescription>
        </Alert>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <Ticket aria-hidden className="size-10 text-muted-foreground" />
            <p className="font-semibold text-foreground">No bookings yet</p>
            <p className="text-sm text-muted-foreground">Your bookings will appear here.</p>
            <Link href="/find-trains" className={buttonVariants({ className: "mt-2" })}>
              Find trains
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ul className="flex flex-col gap-4">
          {bookings.map((booking) => {
            const train = trains.get(booking.trainId) ?? null
            const fareMinor = Number(train?.fare?.amountMinor ?? 0)

            return (
              <li key={booking.id}>
                <Card>
                  <CardContent className="flex flex-col gap-4 p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                          <TrainFront aria-hidden className="size-5 text-primary" />
                        </span>
                        <div>
                          <p className="font-semibold text-foreground">
                            {train?.name ?? "Train unavailable"}
                          </p>
                          {train ? (
                            <p className="text-xs text-muted-foreground">
                              Train no. {train.number}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <Badge variant={statusVariants[booking.status] ?? "outline"}>
                        {statusLabels[booking.status] ?? booking.status}
                      </Badge>
                    </div>

                    {train ? (
                      <div className="flex items-center gap-3 text-sm">
                        <span className="font-medium text-foreground">
                          {train.departureTime} {train.origin}
                        </span>
                        <ArrowRight aria-hidden className="size-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">
                          {train.arrivalTime} {train.destination}
                        </span>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                      <span className="flex items-center gap-2">
                        <UserRound aria-hidden className="size-4" />
                        {booking.tickets.map((ticket) => ticket.passengerName).join(", ")}
                      </span>
                      <span className="flex items-center gap-2">
                        <CalendarDays aria-hidden className="size-4" />
                        Booked {formatBookedAt(booking.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                      <div className="text-sm">
                        <span className="text-muted-foreground">
                          {booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"} ·{" "}
                        </span>
                        <span className="font-semibold text-foreground">
                          {formatBdt(fareMinor * booking.quantity)}
                        </span>
                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                          {booking.bookingReference ?? booking.id}
                        </p>
                      </div>
                      {booking.status === "PENDING_PAYMENT" ? (
                        <Link
                          href={`/payment/${booking.id}`}
                          className={buttonVariants({ size: "sm" })}
                        >
                          Pay now
                        </Link>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
