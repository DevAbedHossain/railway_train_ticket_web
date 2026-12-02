"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowRight, LogIn, X } from "lucide-react"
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
  COACHES,
  SEATS_PER_COACH,
  coachRows,
  isWindowSeat,
  seatId,
  seatLabel,
  type CoachId,
} from "@/lib/seat-layout"
import { authHref } from "@/lib/redirect"
import { formatBdt } from "@/lib/train-format"
import { cn } from "@/lib/utils"

/**
 * SCR-003 seat map + booking summary (ADR-0011, Proposed — UI only).
 *
 * - Coach tabs (Ka, Kha, Ga, Gha), 5 rows of 2 + 3 seats per coach.
 * - Unavailable seats (booked/held) are disabled; available seats toggle.
 * - The user picks exactly `passengers` seats; Continue stays disabled until
 *   then.
 *
 * Until the seats endpoint exists, `unavailableSeatIds` is empty. Selected
 * seats travel in the URL only for display; the booking API must never trust
 * them (it will read seats from a server-side hold).
 */
export type Viewer = "guest" | "passenger" | "staff"

const ROW_GRID = "grid grid-cols-[repeat(2,2.75rem)_1.25rem_repeat(3,2.75rem)] gap-1.5 sm:grid-cols-[repeat(2,3.25rem)_2rem_repeat(3,3.25rem)] sm:gap-2"

export default function SeatSelector({
  fareMinor,
  passengers,
  remainingSeats,
  unavailableSeatIds,
  viewer,
  roleName,
  bookingHref,
}: {
  /** Human role label for the signed-in user (e.g. "Admin"). */
  roleName?: string
  fareMinor: number
  passengers: number
  /** Advisory count from the train (capacity − confirmed). */
  remainingSeats: number
  unavailableSeatIds: string[]
  viewer: Viewer
  /** Booking page URL (with the search criteria) — seats are appended. */
  bookingHref: string
}) {
  const [coach, setCoach] = useState<CoachId>("KA")
  const [selected, setSelected] = useState<string[]>([])
  const [notice, setNotice] = useState<string | null>(null)

  const soldOut = remainingSeats <= 0
  const notEnoughSeats = !soldOut && remainingSeats < passengers
  // Anyone may try the map; only Continue is gated by role (PERM-004).
  const interactive = !soldOut && !notEnoughSeats

  const unavailable = useMemo(() => new Set(unavailableSeatIds), [unavailableSeatIds])
  const rows = useMemo(() => coachRows(), [])

  function availableIn(coachId: CoachId): number {
    if (soldOut) return 0
    let count = 0
    for (let n = 1; n <= SEATS_PER_COACH; n++) {
      if (!unavailable.has(seatId(coachId, n))) count++
    }
    return count
  }

  function toggle(id: string) {
    if (!interactive || unavailable.has(id)) return
    if (selected.includes(id)) {
      setNotice(null)
      setSelected(selected.filter((s) => s !== id))
      return
    }
    if (selected.length >= passengers) {
      setNotice(
        `You can pick ${passengers} ${passengers === 1 ? "seat" : "seats"}. Remove one to choose another.`
      )
      return
    }
    setNotice(null)
    setSelected([...selected, id])
  }

  const complete = selected.length === passengers
  const continueHref = `${bookingHref}&seats=${encodeURIComponent(selected.join(","))}`

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      {/* Seat map */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Choose your seats</CardTitle>
          <CardDescription>
            {`Select ${passengers} ${passengers === 1 ? "seat" : "seats"}, one per passenger. Tap a seat again to remove it.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {/* Coach tabs */}
          <div role="tablist" aria-label="Coaches" className="grid grid-cols-4 gap-2">
            {COACHES.map((c) => {
              const active = c.id === coach
              const picked = selected.filter((s) => s.startsWith(`${c.id}-`)).length
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  id={`coach-tab-${c.id}`}
                  aria-selected={active}
                  aria-controls="coach-panel"
                  onClick={() => setCoach(c.id)}
                  className={cn(
                    "relative flex flex-col items-center rounded-lg border px-2 py-2 text-sm transition-colors outline-none",
                    "focus-visible:ring-2 focus-visible:ring-ring/60",
                    active
                      ? "border-primary bg-primary/5 font-semibold text-foreground"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  <span>Coach {c.label}</span>
                  <span
                    className={cn(
                      "text-[11px] font-normal",
                      availableIn(c.id) === 0 ? "text-destructive" : "text-muted-foreground"
                    )}
                  >
                    {availableIn(c.id) === 0 ? "Full" : `${availableIn(c.id)} free`}
                  </span>
                  {picked > 0 ? (
                    <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-semibold text-primary-foreground">
                      {picked}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          {/* Coach body */}
          <div
            id="coach-panel"
            role="tabpanel"
            aria-labelledby={`coach-tab-${coach}`}
            className="flex justify-center"
          >
            <div className="rounded-2xl border border-border bg-muted/30 p-4 sm:p-5">
              <p className="mb-3 text-center text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                ▲ Front of coach
              </p>
              <div className="flex flex-col gap-2">
                {rows.map((row, index) => (
                  <div key={index} className={ROW_GRID}>
                    {row.left.map((n) => (
                      <Seat
                        key={n}
                        id={seatId(coach, n)}
                        coach={coach}
                        number={n}
                        state={stateOf(seatId(coach, n))}
                        onToggle={toggle}
                      />
                    ))}
                    <span aria-hidden className="flex items-center justify-center text-[10px] text-muted-foreground/60">
                      {index === 2 ? "aisle" : ""}
                    </span>
                    {row.right.map((n) => (
                      <Seat
                        key={n}
                        id={seatId(coach, n)}
                        coach={coach}
                        number={n}
                        state={stateOf(seatId(coach, n))}
                        onToggle={toggle}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Legend */}
          <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <LegendItem className="border-border bg-card">Available</LegendItem>
            <LegendItem className="border-primary bg-primary">Selected</LegendItem>
            <LegendItem className="border-transparent bg-muted">Booked / held</LegendItem>
            <li className="flex items-center gap-1.5">
              <span aria-hidden className="size-1.5 rounded-full bg-primary/60" />
              Window
            </li>
          </ul>
        </CardContent>
      </Card>

      {/* Summary */}
      <Card className="h-fit lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle className="text-base">Your selection</CardTitle>
          <CardDescription>{formatBdt(fareMinor)} per passenger</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Seats</span>
              <span className="font-semibold text-foreground">
                {selected.length} / {passengers}
              </span>
            </div>
            {selected.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-1.5">
                {selected.map((id) => (
                  <li key={id}>
                    <Badge variant="secondary" className="h-6 gap-1 pr-1">
                      {seatLabel(id)}
                      <button
                        type="button"
                        onClick={() => toggle(id)}
                        aria-label={`Remove seat ${seatLabel(id)}`}
                        className="rounded-full p-0.5 hover:bg-foreground/10"
                      >
                        <X aria-hidden className="size-3" />
                      </button>
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs text-muted-foreground">No seats selected yet.</p>
            )}
          </div>

          <div aria-live="polite">
            {notice ? <p className="text-xs font-medium text-amber-600">{notice}</p> : null}
          </div>

          <Separator />

          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Total for {passengers}</span>
            <span className="font-heading text-2xl font-extrabold text-foreground">
              {formatBdt(fareMinor * passengers)}
            </span>
          </div>

          {soldOut ? (
            <Button disabled size="lg" className="h-11 w-full">
              Sold out
            </Button>
          ) : notEnoughSeats ? (
            <>
              <Button disabled size="lg" className="h-11 w-full">
                Not enough seats
              </Button>
              <p className="text-xs text-muted-foreground">
                Only {remainingSeats} {remainingSeats === 1 ? "seat is" : "seats are"} left. Search
                again with fewer passengers.
              </p>
            </>
          ) : viewer === "staff" ? (
            <>
              <Button disabled size="lg" className="h-11 w-full">
                Continue to booking
              </Button>
              <p className="text-xs text-muted-foreground">
                You&apos;re signed in as{" "}
                <span className="font-semibold text-foreground">{roleName ?? "staff"}</span>. Only
                passenger accounts can book tickets — sign out and sign in with a passenger account
                to continue.
              </p>
            </>
          ) : complete ? (
            <>
              <Link
                href={
                  viewer === "guest"
                    ? authHref("/sign-in", continueHref)
                    : continueHref
                }
                className={buttonVariants({ size: "lg", className: "h-11 w-full gap-2 font-semibold" })}
              >
                {viewer === "guest" ? <LogIn aria-hidden className="size-4" /> : null}
                Continue to booking
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              {viewer === "guest" ? (
                <p className="text-xs text-muted-foreground">
                  You&apos;ll sign in or create an account first, then come straight back to
                  booking with these seats.
                </p>
              ) : null}
            </>
          ) : (
            <>
              <Button disabled size="lg" className="h-11 w-full gap-2">
                Continue to booking
                <ArrowRight aria-hidden className="size-4" />
              </Button>
              <p className="text-xs text-muted-foreground">
                Select {passengers - selected.length} more{" "}
                {passengers - selected.length === 1 ? "seat" : "seats"} to continue.
              </p>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )

  function stateOf(id: string): SeatState {
    if (soldOut || unavailable.has(id)) return "unavailable"
    if (selected.includes(id)) return "selected"
    return interactive ? "available" : "readonly"
  }
}

type SeatState = "available" | "selected" | "unavailable" | "readonly"

function Seat({
  id,
  coach,
  number,
  state,
  onToggle,
}: {
  id: string
  coach: CoachId
  number: number
  state: SeatState
  onToggle: (id: string) => void
}) {
  const windowSeat = isWindowSeat(number)
  const status =
    state === "selected" ? "selected" : state === "unavailable" ? "unavailable" : "available"

  return (
    <button
      type="button"
      disabled={state === "unavailable" || state === "readonly"}
      aria-pressed={state === "selected"}
      aria-label={`Seat ${seatLabel(id)}${windowSeat ? ", window" : ""}, ${status}`}
      onClick={() => onToggle(id)}
      className={cn(
        "relative flex aspect-square flex-col items-center justify-center rounded-lg border leading-none transition-colors outline-none",
        "focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-1",
        state === "available" &&
          "border-border bg-card text-foreground hover:border-primary hover:bg-primary/10",
        state === "selected" && "border-primary bg-primary text-primary-foreground shadow-sm",
        state === "unavailable" &&
          "cursor-not-allowed border-transparent bg-muted text-muted-foreground/50 line-through",
        state === "readonly" && "cursor-default border-border bg-card text-muted-foreground"
      )}
    >
      <span
        className={cn(
          "text-[9px] font-medium tracking-wide sm:text-[10px]",
          state === "selected" ? "text-primary-foreground/80" : "text-muted-foreground"
        )}
      >
        {coach}
      </span>
      <span className="mt-0.5 text-sm font-bold">{number}</span>
      {windowSeat ? (
        <span
          aria-hidden
          className={cn(
            "absolute top-1 right-1 size-1.5 rounded-full",
            state === "selected" ? "bg-primary-foreground/70" : "bg-primary/60"
          )}
        />
      ) : null}
    </button>
  )
}

function LegendItem({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <span aria-hidden className={cn("size-4 rounded border", className)} />
      {children}
    </li>
  )
}
