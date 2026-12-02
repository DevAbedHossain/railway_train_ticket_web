import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  Info,
  LogIn,
  TrainFront,
  Users,
} from "lucide-react"
import Navbar from "@/components/layout/navbar"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  bookingHref,
  formatTravelDate,
  parseSearchQuery,
  searchResultsHref,
  type RawSearchParams,
} from "@/lib/search-query"
import { getSessionUser } from "@/lib/session"
import { arrivesNextDay, durationOf, formatBdt } from "@/lib/train-format"
import { fetchTrainById, remainingSeatsOf } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Train Details | RAILWAY",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

function Detail({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof CalendarDays
  label: string
  value: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Icon aria-hidden className="size-4 text-primary" />
      </span>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  )
}

/**
 * SCR-003 — Train Details and Availability (UC-004).
 *
 * Shows the selected train (AC-UC-004-01/02: name/number, route, times in
 * Bangladesh time, fare in BDT, advisory remaining seats) and the options the
 * user chose in the search (date, passengers). No seat, coach or class is
 * shown (AC-UC-004-05).
 *
 * Actions:
 * - Back to results → the exact previous search (criteria carried in the URL).
 * - Continue to booking → Passenger only (PERM-004). A Guest is sent to sign
 *   in first (AC-UC-004-03); Operator/Admin cannot book.
 */
export default async function TrainDetailsPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<RawSearchParams>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  const query = parseSearchQuery(await searchParams)
  const [train, user] = await Promise.all([fetchTrainById(trainId), getSessionUser()])
  if (train === null) notFound()

  const fareMinor = Number(train.fare?.amountMinor ?? 0)
  const remainingSeats = remainingSeatsOf(train)
  const soldOut = remainingSeats <= 0
  const notEnoughSeats = !soldOut && remainingSeats < query.passengers
  const duration = durationOf(train.departureTime, train.arrivalTime)
  const overnight = arrivesNextDay(train.departureTime, train.arrivalTime)
  const backHref = searchResultsHref(query)

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-6">
        <Link
          href={backHref}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 gap-2" })}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to results
        </Link>

        <header className="mt-4 flex flex-wrap items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
            <TrainFront aria-hidden className="size-5 text-primary" />
          </span>
          <div>
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              {train.name}
            </h1>
            <p className="text-sm text-muted-foreground">Train no. {train.number}</p>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_20rem]">
          {/* Journey */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Journey</CardTitle>
              <CardDescription>Times are in Bangladesh time (Asia/Dhaka).</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-heading text-3xl font-extrabold text-foreground">
                    {train.departureTime}
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">{train.origin}</p>
                </div>
                <div className="flex flex-1 flex-col items-center gap-1 text-xs text-muted-foreground">
                  {duration ? (
                    <span className="flex items-center gap-1">
                      <Clock aria-hidden className="size-3" />
                      {duration}
                    </span>
                  ) : null}
                  <span aria-hidden className="h-px w-full bg-border" />
                  <span>{overnight ? "Arrives next day" : "Same day"}</span>
                </div>
                <div className="text-right">
                  <p className="font-heading text-3xl font-extrabold text-foreground">
                    {train.arrivalTime}
                    {overnight ? (
                      <sup className="ml-0.5 text-xs font-semibold text-muted-foreground">+1</sup>
                    ) : null}
                  </p>
                  <p className="text-sm font-medium text-muted-foreground">{train.destination}</p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <Detail
                  icon={CalendarDays}
                  label="Travel date"
                  value={query.departureDate ? formatTravelDate(query.departureDate) : "Not selected"}
                />
                <Detail
                  icon={Users}
                  label="Passengers"
                  value={`${query.passengers} ${query.passengers === 1 ? "passenger" : "passengers"}`}
                />
              </div>
            </CardContent>
          </Card>

          {/* Fare + action */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="text-base">Fare</CardTitle>
              <CardDescription>
                {formatBdt(fareMinor)} per passenger
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted-foreground">
                  Total for {query.passengers}
                </span>
                <span className="font-heading text-2xl font-extrabold text-foreground">
                  {formatBdt(fareMinor * query.passengers)}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Seats left</span>
                <Badge
                  variant={soldOut ? "destructive" : "outline"}
                  className={notEnoughSeats ? "border-amber-500 text-amber-600" : undefined}
                >
                  {soldOut ? "Sold out" : `${remainingSeats} of ${train.capacity ?? 100}`}
                </Badge>
              </div>

              <Separator />

              {soldOut ? (
                <Button disabled size="lg" className="h-11 w-full">
                  Sold out
                </Button>
              ) : user === null ? (
                <Link
                  href="/sign-in"
                  className={buttonVariants({ size: "lg", className: "h-11 w-full gap-2 font-semibold" })}
                >
                  <LogIn aria-hidden className="size-4" />
                  Sign in to book
                </Link>
              ) : user.role === "PASSENGER" ? (
                <Link
                  href={bookingHref(trainId, query)}
                  className={buttonVariants({ size: "lg", className: "h-11 w-full gap-2 font-semibold" })}
                >
                  Continue to booking
                  <ArrowRight aria-hidden className="size-4" />
                </Link>
              ) : (
                <>
                  <Button disabled size="lg" className="h-11 w-full">
                    Continue to booking
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Only passenger accounts can book tickets.
                  </p>
                </>
              )}

              <Link
                href={backHref}
                className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 w-full gap-2" })}
              >
                <ArrowLeft aria-hidden className="size-4" />
                Back to results
              </Link>
            </CardContent>
          </Card>
        </div>

        <Alert className="mt-6">
          <Info aria-hidden className="size-4" />
          <AlertTitle>Seats are not held</AlertTitle>
          <AlertDescription>
            Remaining seats are advisory. Your seats are only confirmed once payment succeeds.
            {notEnoughSeats
              ? ` Only ${remainingSeats} ${remainingSeats === 1 ? "seat is" : "seats are"} left for ${query.passengers} passengers.`
              : null}
          </AlertDescription>
        </Alert>
      </main>
    </>
  )
}
