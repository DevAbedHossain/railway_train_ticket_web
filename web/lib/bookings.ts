import { cookies } from "next/headers"

/**
 * Server-side booking reads. The session cookie is forwarded to the API,
 * which scopes a Passenger to their own bookings (openapi getBooking).
 */

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:5000"

export type BookingStatus = "PENDING_PAYMENT" | "CONFIRMED" | "PAID_UNCONFIRMED"

/** openapi Booking projection returned by GET /api/v1/bookings/{bookingId}. */
export type BookingDetail = {
  id: string
  userId: string
  trainId: string
  status: BookingStatus
  quantity: number
  tickets: { passengerName: string }[]
  bookingReference: string | null
  totalPaid?: { amountMinor: number; currency: string } | null
  createdAt: string
  updatedAt: string
}

/** openapi Pagination (API_DESIGN.md 5.5). */
export type Pagination = {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  hasNext: boolean
}

/** openapi PaginatedBookingResponse. */
export type BookingPage = {
  data: BookingDetail[]
  pagination: Pagination
}

/** API maximum page size; used when a caller needs the complete list. */
const MAX_PAGE_SIZE = 100

/** The signed-in user's bookings (null = unauthenticated or API unreachable). */
export async function fetchMyBookings(): Promise<BookingDetail[] | null> {
  return fetchEveryBooking({})
}

/** Bookings on one train, for Operator/Admin (null = denied or API unreachable). */
export async function fetchTrainBookings(
  trainId: string
): Promise<BookingDetail[] | null> {
  return fetchEveryBooking({ trainId })
}

/**
 * One page of bookings — the server does the paging (null = denied, invalid
 * params, or API unreachable). Operator/Admin see all bookings.
 */
export async function fetchBookingPage(
  page: number,
  pageSize: number
): Promise<BookingPage | null> {
  return fetchBookingPageWith({
    page: String(page),
    pageSize: String(pageSize),
  })
}

/** Walks every page so screens that need the full list keep working. */
async function fetchEveryBooking(
  filter: Record<string, string>
): Promise<BookingDetail[] | null> {
  const all: BookingDetail[] = []
  for (let page = 1; ; page++) {
    const result = await fetchBookingPageWith({
      ...filter,
      page: String(page),
      pageSize: String(MAX_PAGE_SIZE),
    })
    if (result === null) return null
    all.push(...result.data)
    if (!result.pagination.hasNext) return all
  }
}

async function fetchBookingPageWith(
  params: Record<string, string>
): Promise<BookingPage | null> {
  const cookieHeader = (await cookies()).toString()
  if (cookieHeader === "") return null

  try {
    const query = new URLSearchParams(params).toString()
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings?${query}`, {
      cache: "no-store",
      headers: { Accept: "application/json", cookie: cookieHeader },
    })
    if (!response.ok) return null

    const payload = (await response
      .json()
      .catch(() => null)) as Partial<BookingPage> | null
    if (!payload || !Array.isArray(payload.data) || !payload.pagination)
      return null
    return { data: payload.data, pagination: payload.pagination }
  } catch {
    return null
  }
}

/** One booking by id (null = not found, not the caller's, or API unreachable). */
export async function fetchBookingById(
  bookingId: string
): Promise<BookingDetail | null> {
  const cookieHeader = (await cookies()).toString()
  if (cookieHeader === "") return null

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/bookings/${bookingId}`,
      {
        cache: "no-store",
        headers: { Accept: "application/json", cookie: cookieHeader },
      }
    )
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const booking = payload as BookingDetail | null
    return booking && typeof booking.id === "string" ? booking : null
  } catch {
    return null
  }
}
