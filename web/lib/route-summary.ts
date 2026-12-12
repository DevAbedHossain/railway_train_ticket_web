import type { DashboardTrain } from "@/lib/trains"

/** One origin → destination pair, summarised from the live catalog. */
export type RouteSummary = {
  origin: string
  destination: string
  trainCount: number
  /** Lowest fare on the route, in paisa. */
  fromFareMinor: number
  firstDeparture: string
}

/** Groups trains by route; busiest routes first, then alphabetically. */
export function summariseRoutes(
  trains: readonly DashboardTrain[]
): RouteSummary[] {
  const routes = new Map<string, RouteSummary>()

  for (const train of trains) {
    const key = `${train.origin}→${train.destination}`
    const fare = Number(train.fare?.amountMinor ?? 0)
    const current = routes.get(key)

    if (!current) {
      routes.set(key, {
        origin: train.origin,
        destination: train.destination,
        trainCount: 1,
        fromFareMinor: fare,
        firstDeparture: train.departureTime,
      })
      continue
    }

    current.trainCount += 1
    current.fromFareMinor = Math.min(current.fromFareMinor, fare)
    if (train.departureTime < current.firstDeparture)
      current.firstDeparture = train.departureTime
  }

  return [...routes.values()].sort(
    (a, b) =>
      b.trainCount - a.trainCount ||
      a.origin.localeCompare(b.origin) ||
      a.destination.localeCompare(b.destination)
  )
}

/** The route from `origin` to `destination`, if any train runs it. */
export function findRoute(
  routes: readonly RouteSummary[],
  origin: string,
  destination: string
): RouteSummary | undefined {
  return routes.find(
    (route) => route.origin === origin && route.destination === destination
  )
}
