import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft, ArrowRight, CalendarDays, TrainFront } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import BookingForm from "@/components/booking/booking-form"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Toaster } from "@/components/ui/sonner"
import { parseSeatIds } from "@/lib/seat-layout"
import { authHref } from "@/lib/redirect"
import {
  bookingHref,
  formatTravelDate,
  parseSearchQuery,
  trainDetailsHref,
  type RawSearchParams,
} from "@/lib/search-query"
import { getSessionUser } from "@/lib/session"
import { arrivesNextDay } from "@/lib/train-format"
import { fetchTrainById } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Book Tickets | RAILWAY",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

/**
 * SCR-006 — Passenger Information and Payment Review (UC-005).
 *
 * Guards (UI only — the booking API must re-check session and role):
 * - no session → /sign-in?redirect=<this page> (AC-UC-004-03), returning here
 *   with the same search and seats after sign-in/sign-up
 * - not a Passenger → back to the train details (PERM-004)
 * - seats missing or not one per passenger → back to pick seats
 *
 * Seats come from `?seats=KA-3,KA-4` (validated against the layout) and are
 * for display only — the booking API must take seats from a server-side hold
 * (ADR-0011, Proposed), never from the client.
 */
export default async function BookTrainPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<RawSearchParams>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  const rawParams = await searchParams
  const query = parseSearchQuery(rawParams)
  const detailsHref = trainDetailsHref(trainId, query)
  const seats = parseSeatIds(
    Array.isArray(rawParams.seats) ? rawParams.seats[0] : rawParams.seats
  )

  const user = await getSessionUser()
  // Guest: sign in (or sign up) first, then come back to this exact page.
  if (user === null) {
    const self = `${bookingHref(trainId, query)}&seats=${encodeURIComponent(seats.join(","))}`
    redirect(authHref("/sign-in", self))
  }
  if (user.role !== "PASSENGER") redirect(detailsHref)
  // One seat per passenger must be chosen on the details page first.
  if (seats.length !== query.passengers) redirect(detailsHref)

  const train = await fetchTrainById(trainId)
  if (train === null) notFound()

  const overnight = arrivesNextDay(train.departureTime, train.arrivalTime)

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6">
        <Link
          href={detailsHref}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 gap-2" })}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to train details
        </Link>

        <header className="mt-4">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Booking
          </p>
          <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Passenger information
          </h1>
        </header>

        {/* Train summary */}
        <Card className="mt-6">
          <CardContent className="flex flex-wrap items-center gap-x-8 gap-y-4 p-5">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <TrainFront aria-hidden className="size-5 text-primary" />
              </span>
              <div>
                <p className="font-semibold text-foreground">{train.name}</p>
                <p className="text-xs text-muted-foreground">Train no. {train.number}</p>
              </div>
            </div>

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
                  {overnight ? (
                    <sup className="ml-0.5 text-xs font-semibold text-muted-foreground">+1</sup>
                  ) : null}
                </p>
                <p className="text-muted-foreground">{train.destination}</p>
              </div>
            </div>

            {query.departureDate ? (
              <div className="flex items-center gap-2 text-sm">
                <CalendarDays aria-hidden className="size-4 text-primary" />
                <span className="font-medium text-foreground">
                  {formatTravelDate(query.departureDate)}
                </span>
              </div>
            ) : null}

            <p className="text-xs text-muted-foreground sm:ml-auto">Bangladesh time</p>
          </CardContent>
        </Card>

        <div className="mt-6">
          <BookingForm
            trainId={trainId}
            seats={seats}
            fareMinor={Number(train.fare?.amountMinor ?? 0)}
            account={{ name: user.name, email: user.email }}
          />
        </div>
      </main>

      <Toaster position="top-right" richColors />
    </>
  )
}
