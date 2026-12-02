/**
 * Server-side train reads for the dashboard (SCR-014 list, detail, edit).
 *
 * The API is the source of truth; these helpers only fetch and normalize the
 * two shapes it returns (raw documents from `GET /api/v1/trains`, the
 * `TrainDetail` projection from `GET /api/v1/trains/{trainId}`).
 */

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:5000"

/** A train as returned by the catalog endpoints. */
export type DashboardTrain = {
  _id?: string
  id?: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency?: string }
  capacity?: number
  confirmedCount?: number
  /** Present on the TrainDetail projection (`GET /trains/{id}`). */
  remainingSeats?: number
  createdBy?: string
  createdByName?: string
  createdByEmail?: string
  createdAt?: string
  updatedAt?: string
}

/** `_id` on list documents, `id` on TrainDetail — normalize to one key. */
export function trainIdOf(train: DashboardTrain): string | null {
  const id = train.id ?? train._id
  return typeof id === "string" && id !== "" ? id : null
}

/** Advisory remaining seats from either API shape. */
export function remainingSeatsOf(train: DashboardTrain): number {
  if (typeof train.remainingSeats === "number") return Math.max(0, train.remainingSeats)
  return Math.max(0, (train.capacity ?? 100) - (train.confirmedCount ?? 0))
}

export function fareOf(train: DashboardTrain): string {
  const amount = Number(train.fare?.amountMinor ?? 0)
  return `${(amount / 100).toFixed(2)} BDT`
}

/** Optional route filter for `GET /api/v1/trains` (exact match on the server). */
export type TrainFilter = {
  origin?: string
  destination?: string
}

/**
 * Catalog list — the whole catalog without a filter, or only the trains on
 * the given route. null when the API is unreachable or rejects the filter.
 */
export async function fetchTrains(filter: TrainFilter = {}): Promise<DashboardTrain[] | null> {
  const query = new URLSearchParams()
  if (filter.origin?.trim()) query.set("origin", filter.origin.trim())
  if (filter.destination?.trim()) query.set("destination", filter.destination.trim())
  const suffix = query.size > 0 ? `?${query.toString()}` : ""

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/trains${suffix}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const data = (payload as { data?: unknown } | null)?.data
    return Array.isArray(data) ? (data as DashboardTrain[]) : null
  } catch {
    return null
  }
}

/** One train by id (null = not found or API unreachable). */
export async function fetchTrainById(trainId: string): Promise<DashboardTrain | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/trains/${trainId}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    return payload as DashboardTrain | null
  } catch {
    return null
  }
}
