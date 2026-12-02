import Link from "next/link"
import { ArrowRight, Clock, TrainFront } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/**
 * SCR-002 result row (AC-UC-003-02/03/04): name/number, route, departure and
 * arrival (Bangladesh time), fare in BDT and advisory remaining seats.
 * Selecting opens SCR-003 for exactly this train (AC-UC-004-04).
 *
 * Server component: only the public fields below are rendered, nothing else
 * from the train record reaches the browser.
 */
export type TrainResult = {
  id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fareMinor: number
  remainingSeats: number
}

function toMinutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

/** "5h 30m"; arrival earlier than departure means it arrives the next day. */
function durationOf(departure: string, arrival: string): string | null {
  const start = toMinutes(departure)
  const end = toMinutes(arrival)
  if (start === null || end === null) return null
  const total = (end - start + 24 * 60) % (24 * 60)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return hours > 0 ? `${hours}h${minutes > 0 ? ` ${minutes}m` : ""}` : `${minutes}m`
}

function formatBdt(amountMinor: number): string {
  return `${(amountMinor / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} BDT`
}

export default function TrainResultCard({
  train,
  passengers,
  selectHref,
}: {
  train: TrainResult
  passengers: number
  selectHref: string
}) {
  const duration = durationOf(train.departureTime, train.arrivalTime)
  const overnight =
    (toMinutes(train.arrivalTime) ?? 0) < (toMinutes(train.departureTime) ?? 0)
  const soldOut = train.remainingSeats <= 0
  const fewerThanRequested = !soldOut && train.remainingSeats < passengers

  return (
    <Card>
      <CardContent className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:gap-6">
        {/* Train identity */}
        <div className="flex min-w-0 items-center gap-3 md:w-52">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <TrainFront aria-hidden className="size-5 text-primary" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-semibold text-foreground">{train.name}</p>
            <p className="text-xs text-muted-foreground">Train no. {train.number}</p>
          </div>
        </div>

        {/* Schedule */}
        <div className="flex flex-1 items-center gap-4">
          <div>
            <p className="font-heading text-xl font-extrabold text-foreground">
              {train.departureTime}
            </p>
            <p className="text-sm text-muted-foreground">{train.origin}</p>
          </div>

          <div className="flex flex-1 flex-col items-center gap-1 text-xs text-muted-foreground">
            {duration ? (
              <span className="flex items-center gap-1">
                <Clock aria-hidden className="size-3" />
                {duration}
              </span>
            ) : null}
            <span aria-hidden className="h-px w-full bg-border" />
            <span>Bangladesh time</span>
          </div>

          <div className="text-right">
            <p className="font-heading text-xl font-extrabold text-foreground">
              {train.arrivalTime}
              {overnight ? (
                <sup className="ml-0.5 text-xs font-semibold text-muted-foreground">+1</sup>
              ) : null}
            </p>
            <p className="text-sm text-muted-foreground">{train.destination}</p>
          </div>
        </div>

        {/* Fare, seats, action */}
        <div className="flex items-center justify-between gap-4 border-t border-border pt-4 md:w-56 md:flex-col md:items-end md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <div className="md:text-right">
            <p className="font-heading text-lg font-extrabold text-foreground">
              {formatBdt(train.fareMinor)}
            </p>
            <p className="text-xs text-muted-foreground">per passenger</p>
            <Badge
              variant={soldOut ? "destructive" : "outline"}
              className={cn("mt-2", fewerThanRequested && "border-amber-500 text-amber-600")}
            >
              {soldOut
                ? "Sold out"
                : `${train.remainingSeats} ${train.remainingSeats === 1 ? "seat" : "seats"} left`}
            </Badge>
          </div>

          {soldOut ? (
            <Button disabled size="lg" className="h-10 px-5">
              Sold out
            </Button>
          ) : (
            <Link
              href={selectHref}
              aria-label={`Select ${train.name} (${train.number})`}
              className={buttonVariants({
                size: "lg",
                className: "h-10 gap-2 px-5 font-semibold",
              })}
            >
              Select
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
