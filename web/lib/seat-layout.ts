/**
 * Fixed seat layout (ADR-0011, Proposed): 4 coaches × 25 seats = capacity 100.
 * Each coach has 5 rows of 2 + 3 seating with an aisle between. Seat ids look
 * like `KHA-12`.
 *
 * The layout is a pure function of the fixed capacity, so nothing per-seat is
 * stored on the train. Keep in sync with the API once the seats endpoint exists.
 */
export const COACHES = [
  { id: "KA", label: "KA" },
  { id: "KHA", label: "KHA" },
  { id: "GA", label: "GA" },
  { id: "GHA", label: "GHA" },
] as const

export type CoachId = (typeof COACHES)[number]["id"]

export const SEATS_PER_COACH = 25
export const ROWS_PER_COACH = 5
/** Seats left of the aisle, then right of it. */
export const SEATS_LEFT = 2
export const SEATS_RIGHT = 3
const SEATS_PER_ROW = SEATS_LEFT + SEATS_RIGHT

export function seatId(coach: CoachId, number: number): string {
  return `${coach}-${number}`
}

/** Display label: coach name + seat number, e.g. "KHA-12". */
export function seatLabel(id: string): string {
  return id
}

/** Every seat id in layout order: KA-1 … KA-25, KHA-1 … GHA-25. */
export function allSeatIds(): string[] {
  return COACHES.flatMap((c) =>
    Array.from({ length: SEATS_PER_COACH }, (_, i) => seatId(c.id, i + 1))
  )
}

/**
 * Seats to show as booked so the map matches the train's confirmed count.
 *
 * `knownBooked` are real seat ids (from seat assignments/holds, once the API
 * provides them). Confirmed tickets that have no seat id yet — every ticket
 * today, since seats are not stored (ADR-0011 Proposed) — are placed on the
 * first free seats in layout order, filling coaches from the front.
 * Result: per-coach free counts always add up to the train's remaining seats.
 */
export function bookedSeatIds(confirmedCount: number, knownBooked: string[] = []): string[] {
  const booked = new Set(knownBooked)
  let missing = Math.max(0, confirmedCount - booked.size)
  for (const id of allSeatIds()) {
    if (missing === 0) break
    if (booked.has(id)) continue
    booked.add(id)
    missing--
  }
  return [...booked]
}

/**
 * Parses a comma-separated seat list (e.g. from the URL), keeping only ids
 * that exist in the layout, without duplicates, in the given order.
 */
export function parseSeatIds(raw: string | undefined): string[] {
  if (!raw) return []
  const valid = new Set(allSeatIds())
  const seen = new Set<string>()
  for (const part of raw.split(",")) {
    const id = part.trim().toUpperCase()
    if (valid.has(id)) seen.add(id)
  }
  return [...seen]
}

/** Seat numbers per row: [[1,2],[3,4,5]], [[6,7],[8,9,10]], … */
export function coachRows(): { left: number[]; right: number[] }[] {
  return Array.from({ length: ROWS_PER_COACH }, (_, row) => {
    const start = row * SEATS_PER_ROW + 1
    return {
      left: Array.from({ length: SEATS_LEFT }, (_, i) => start + i),
      right: Array.from({ length: SEATS_RIGHT }, (_, i) => start + SEATS_LEFT + i),
    }
  })
}

/** Window seats: outermost on each side. */
export function isWindowSeat(number: number): boolean {
  const position = (number - 1) % SEATS_PER_ROW
  return position === 0 || position === SEATS_PER_ROW - 1
}
