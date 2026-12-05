import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, ArrowRight, TrainFront, UserRound } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import PayNowButton from "@/components/booking/pay-now-button"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Toaster } from "@/components/ui/sonner"
import { fetchBookingById } from "@/lib/bookings"
import { authHref } from "@/lib/redirect"
import { getSessionUser } from "@/lib/session"
import { arrivesNextDay, formatBdt } from "@/lib/train-format"
import { fetchTrainById } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Review & Pay | RAILWAY",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

/**
 * SCR-007 — Payment review. The Passenger reviews the saved (unpaid)
 * booking and starts payment.
 *
 * Guards (UI only — the API scopes the booking to the session owner and
 * returns 404 for anyone else's booking):
 * - no session → sign in, then return here
 * - not a Passenger → home
 * - booking missing / not theirs → 404
 *
 * The total is fare × quantity for display only; the amount actually paid is
 * recorded by the server when payment succeeds.
 */
export default async function PaymentPage({
  params,
}: {
  params: Promise<{ bookingId: string }>
}) {
  const { bookingId } = await params
  if (!OBJECT_ID.test(bookingId)) notFound()

  const user = await getSessionUser()
  if (user === null) redirect(authHref("/sign-in", `/payment/${bookingId}`))
  if (user.role !== "PASSENGER") redirect("/")

  const booking = await fetchBookingById(bookingId)
  if (booking === null) notFound()

  const train = await fetchTrainById(booking.trainId)
  const fareMinor = Number(train?.fare?.amountMinor ?? 0)
  const isUnpaid = booking.status === "PENDING_PAYMENT"

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6">
        <Link
          href={`/trains/${booking.trainId}`}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 gap-2" })}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to train details
        </Link>

        <header className="mt-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Payment
          </p>
          <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Review your booking
          </h1>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="flex flex-col gap-6">
            {/* Train */}
            <Card>
              <CardContent className="flex flex-wrap items-center gap-x-8 gap-y-4 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                    <TrainFront aria-hidden className="size-5 text-primary" />
                  </span>
                  <div>
                    <p className="font-semibold text-foreground">{train?.name ?? "Train"}</p>
                    {train ? (
                      <p className="text-xs text-muted-foreground">Train no. {train.number}</p>
                    ) : null}
                  </div>
                </div>

                {train ? (
                  <div className="flex items-center gap-3 text-sm">
                    <div>
                      <p className="font-heading text-lg font-extrabold text-foreground">
                        {train.departureTime}
                      </p>
                      <p className="text-muted-foreground">{train.origin}</p>
                    </div>
                    <ArrowRight aria-hidden className="size-4 text-muted-foreground" />
                    <div>
                      <p className="font-heading text-lg font-extrabold text-foreground">
                        {train.arrivalTime}
                        {arrivesNextDay(train.departureTime, train.arrivalTime) ? (
                          <sup className="ml-0.5 text-xs font-semibold text-muted-foreground">
                            +1
                          </sup>
                        ) : null}
                      </p>
                      <p className="text-muted-foreground">{train.destination}</p>
                    </div>
                  </div>
                ) : null}

                <p className="text-xs text-muted-foreground sm:ml-auto">Bangladesh time</p>
              </CardContent>
            </Card>

            {/* Passengers */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Passengers</CardTitle>
                <CardDescription>
                  {booking.quantity} {booking.quantity === 1 ? "ticket" : "tickets"}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {booking.tickets.map((ticket, index) => (
                  <div key={index} className="flex items-center gap-3 text-sm">
                    <UserRound aria-hidden className="size-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Passenger {index + 1}</span>
                    <span className="font-medium text-foreground">{ticket.passengerName}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Summary */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Payment summary</CardTitle>
              <CardDescription className="break-all">
                Booking ID: <span className="font-mono">{booking.id}</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge variant={isUnpaid ? "outline" : "secondary"}>
                  {isUnpaid ? "Unpaid" : booking.status.replace("_", " ").toLowerCase()}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {formatBdt(fareMinor)} × {booking.quantity}
                </span>
                <span className="text-foreground">{formatBdt(fareMinor * booking.quantity)}</span>
              </div>
              <Separator />
              <div className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-foreground">Total</span>
                <span className="font-heading text-2xl font-extrabold text-foreground">
                  {formatBdt(fareMinor * booking.quantity)}
                </span>
              </div>

              {isUnpaid ? (
                <>
                  <PayNowButton bookingId={booking.id} />
                  <p className="text-xs text-muted-foreground">
                    Seats are confirmed only after payment succeeds. Availability can change until
                    then.
                  </p>
                </>
              ) : (
                <Link href="/" className={buttonVariants({ variant: "outline" })}>
                  Back to home
                </Link>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Toaster position="top-right" richColors />
    </>
  )
}
