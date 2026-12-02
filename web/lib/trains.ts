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

export function fareOf(train: DashboardTrain): string {
  const amount = Number(train.fare?.amountMinor ?? 0)
  return `${(amount / 100).toFixed(2)} BDT`
}

/** Full catalog list; null when the API is unreachable. */
export async function fetchTrains(): Promise<DashboardTrain[] | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/trains`, {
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
