import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  Armchair,
  ArrowLeft,
  CalendarDays,
  Clock,
  Info,
  TrainFront,
  Users,
} from "lucide-react"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import SeatSelector, { type Viewer } from "@/components/search/seat-selector"
import {
  bookingHref,
  formatTravelDate,
  parseSearchQuery,
  searchResultsHref,
  type RawSearchParams,
} from "@/lib/search-query"
import { getSessionUser } from "@/lib/session"
import { roleLabel } from "@/lib/roles"
import { arrivesNextDay, durationOf } from "@/lib/train-format"
import { bookedSeatIds } from "@/lib/seat-layout"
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
 * user chose in the search (date, passengers), then the seat map.
 *
 * NOTE: the seat map follows ADR-0011 (Proposed), which supersedes
 * AC-UC-004-05 / FR-027 once accepted. Seats are not stored yet, so confirmed
 * tickets are placed on the first seats in layout order (`bookedSeatIds`) to
 * keep the coach counts equal to "Seats left" until the seats endpoint lands.
 *
 * Actions:
 * - Back to results → the exact previous search (criteria carried in the URL).
 * - Continue to booking → Passenger only (PERM-004), after picking one seat
 *   per passenger. A Guest is sent to sign in first (AC-UC-004-03);
 *   Operator/Admin see a read-only map.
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
  const [train, user] = await Promise.all([
    fetchTrainById(trainId),
    getSessionUser(),
  ])
  if (train === null) notFound()

  const fareMinor = Number(train.fare?.amountMinor ?? 0)
  const remainingSeats = remainingSeatsOf(train)
  const capacity = train.capacity ?? 100
  // Map the confirmed count onto seats so coach "free" totals match "Seats left".
  const unavailableSeatIds = bookedSeatIds(capacity - remainingSeats)
  const soldOut = remainingSeats <= 0
  const notEnoughSeats = !soldOut && remainingSeats < query.passengers
  const duration = durationOf(train.departureTime, train.arrivalTime)
  const overnight = arrivesNextDay(train.departureTime, train.arrivalTime)
  const backHref = searchResultsHref(query)
  const viewer: Viewer =
    user === null ? "guest" : user.role === "PASSENGER" ? "passenger" : "staff"

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-6">
        <Link
          href={backHref}
          className={buttonVariants({
            variant: "ghost",
            size: "sm",
            className: "-ml-2 gap-2",
          })}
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
            <p className="text-sm text-muted-foreground">
              Train no. {train.number}
            </p>
          </div>
        </header>

        {/* Journey */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Journey</CardTitle>
            <CardDescription>
              Times are in Bangladesh time (Asia/Dhaka).
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <div>
                <p className="font-heading text-3xl font-extrabold text-foreground">
                  {train.departureTime}
                </p>
                <p className="text-sm font-medium text-muted-foreground">
                  {train.origin}
                </p>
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
                    <sup className="ml-0.5 text-xs font-semibold text-muted-foreground">
                      +1
                    </sup>
                  ) : null}
                </p>
                <p className="text-sm font-medium text-muted-foreground">
                  {train.destination}
                </p>
              </div>
            </div>

            <Separator />

            <div className="grid gap-4 sm:grid-cols-3">
              <Detail
                icon={CalendarDays}
                label="Travel date"
                value={
                  query.departureDate
                    ? formatTravelDate(query.departureDate)
                    : "Not selected"
                }
              />
              <Detail
                icon={Users}
                label="Passengers"
                value={`${query.passengers} ${query.passengers === 1 ? "passenger" : "passengers"}`}
              />
              <Detail
                icon={Armchair}
                label="Seats left"
                value={
                  <Badge
                    variant={soldOut ? "destructive" : "outline"}
                    className={
                      notEnoughSeats
                        ? "border-amber-500 text-amber-600"
                        : undefined
                    }
                  >
                    {soldOut ? "Sold out" : `${remainingSeats} of ${capacity}`}
                  </Badge>
                }
              />
            </div>
          </CardContent>
        </Card>

        <div className="mt-6">
          <SeatSelector
            fareMinor={fareMinor}
            passengers={query.passengers}
            remainingSeats={remainingSeats}
            unavailableSeatIds={unavailableSeatIds}
            viewer={viewer}
            roleName={user ? roleLabel(user.role) : undefined}
            bookingHref={bookingHref(trainId, query)}
          />
        </div>

        <Alert className="mt-6">
          <Info aria-hidden className="size-4" />
          <AlertTitle>Seats are advisory</AlertTitle>
          <AlertDescription>
            Seat availability can change until payment succeeds. Your seats are
            only confirmed once payment is complete.
          </AlertDescription>
        </Alert>
      </main>
      <SiteFooter />
    </>
  )
}
