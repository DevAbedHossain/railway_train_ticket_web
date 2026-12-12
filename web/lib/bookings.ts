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

/** The signed-in user's bookings (null = unauthenticated or API unreachable). */
export async function fetchMyBookings(): Promise<BookingDetail[] | null> {
  return fetchBookings("")
}

/** Every booking, for Operator/Admin (null = denied or API unreachable). */
export async function fetchAllBookings(): Promise<BookingDetail[] | null> {
  return fetchBookings("")
}

/** Bookings on one train, for Operator/Admin (null = denied or API unreachable). */
export async function fetchTrainBookings(trainId: string): Promise<BookingDetail[] | null> {
  return fetchBookings(`?trainId=${encodeURIComponent(trainId)}`)
}

async function fetchBookings(query: string): Promise<BookingDetail[] | null> {
  const cookieHeader = (await cookies()).toString()
  if (cookieHeader === "") return null

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings${query}`, {
      cache: "no-store",
      headers: { Accept: "application/json", cookie: cookieHeader },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const data = (payload as { data?: unknown } | null)?.data
    return Array.isArray(data) ? (data as BookingDetail[]) : null
  } catch {
    return null
  }
}

/** One booking by id (null = not found, not the caller's, or API unreachable). */
export async function fetchBookingById(bookingId: string): Promise<BookingDetail | null> {
  const cookieHeader = (await cookies()).toString()
  if (cookieHeader === "") return null

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/bookings/${bookingId}`, {
      cache: "no-store",
      headers: { Accept: "application/json", cookie: cookieHeader },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const booking = payload as BookingDetail | null
    return booking && typeof booking.id === "string" ? booking : null
  } catch {
    return null
  }
}
