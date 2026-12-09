import { cookies } from "next/headers"

/** Server-side read of GET /api/v1/admin/stats (Admin only). */

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:5000"

export type AdminStats = {
  bookingsByStatus: Record<string, number>
  ticketsSold: number
  revenue: { amountMinor: number; currency: "BDT" }
  last7Days: { date: string; count: number }[]
  topTrains: { trainId: string; name: string; number: string; tickets: number }[]
  occupancy: { trains: number; capacity: number; confirmed: number; percent: number }
  usersByRole: Record<string, number>
}

/** null = not an Admin, unauthenticated, or API unreachable. */
export async function fetchAdminStats(): Promise<AdminStats | null> {
  const cookieHeader = (await cookies()).toString()
  if (cookieHeader === "") return null

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/admin/stats`, {
      cache: "no-store",
      headers: { Accept: "application/json", cookie: cookieHeader },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const data = (payload as { data?: AdminStats } | null)?.data
    return data && typeof data.ticketsSold === "number" ? data : null
  } catch {
    return null
  }
}
