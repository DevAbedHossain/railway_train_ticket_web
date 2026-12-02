/**
 * The train-search criteria carried in the URL across the passenger flow:
 * /find-trains (SCR-002) → /trains/{id} (SCR-003) → /book/{id} (SCR-006).
 *
 * Carrying them on every link lets each page return to the exact previous
 * search ("Back to results") without any client state.
 */
export type SearchQuery = {
  origin?: string
  destination?: string
  departureDate?: string
  passengers: number
}

export type RawSearchParams = Record<string, string | string[] | undefined>

export const MAX_PASSENGERS = 8
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function first(value: string | string[] | undefined): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value
  const trimmed = raw?.trim()
  return trimmed ? trimmed : undefined
}

/** Reads and sanitizes the criteria; invalid values are dropped. */
export function parseSearchQuery(params: RawSearchParams): SearchQuery {
  const date = first(params.departureDate)
  const count = Number(first(params.passengers))
  return {
    origin: first(params.origin),
    destination: first(params.destination),
    departureDate: date && DATE_PATTERN.test(date) ? date : undefined,
    passengers: Number.isInteger(count) && count >= 1 && count <= MAX_PASSENGERS ? count : 1,
  }
}

/** Query string (without "?") for the given criteria. */
export function toSearchString(query: SearchQuery): string {
  const params = new URLSearchParams()
  if (query.origin) params.set("origin", query.origin)
  if (query.destination) params.set("destination", query.destination)
  if (query.departureDate) params.set("departureDate", query.departureDate)
  params.set("passengers", String(query.passengers))
  return params.toString()
}

export function searchResultsHref(query: SearchQuery): string {
  return `/find-trains?${toSearchString(query)}`
}

export function trainDetailsHref(trainId: string, query: SearchQuery): string {
  return `/trains/${trainId}?${toSearchString(query)}`
}

export function bookingHref(trainId: string, query: SearchQuery): string {
  return `/book/${trainId}?${toSearchString(query)}`
}

/** "Thu, 3 Dec 2026" for a YYYY-MM-DD date (calendar date, no timezone shift). */
export function formatTravelDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}
