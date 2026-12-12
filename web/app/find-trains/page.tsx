import type { Metadata } from "next"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import TrainSearchForm from "@/components/home/train-search-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import TrainResultCard, {
  type TrainResult,
} from "@/components/search/train-result-card"
import {
  parseSearchQuery,
  trainDetailsHref,
  type RawSearchParams,
} from "@/lib/search-query"
import { fetchTrains, trainIdOf } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Find Trains | RAILWAY",
}

/**
 * SCR-001/SCR-002 — detailed train search.
 *
 * Shows the same search box as the home page, prefilled from the query string
 * (`origin`, `destination`, `departureDate`, `passengers`). Submitting it
 * updates the URL and reloads the trains for that origin → destination.
 * Results show the count plus one card per train; "Select" opens SCR-003
 * carrying the whole search, so the details page can link back to it.
 */
export default async function FindTrainsPage({
  searchParams,
}: {
  searchParams: Promise<RawSearchParams>
}) {
  const query = parseSearchQuery(await searchParams)
  const { origin, destination, passengers } = query
  const initial = {
    from: origin,
    to: destination,
    date: query.departureDate,
    passengers: String(passengers),
  }

  // Load the trains on the searched route (no route → whole catalog).
  // departureDate/passengers are not applied yet (no service date, DAMB-001).
  // null = API unreachable, distinct from zero matches.
  const trains = await fetchTrains({ origin, destination })

  // Public projection only — staff fields (creator, raw counters) never render.
  const results: TrainResult[] | null =
    trains === null
      ? null
      : trains.flatMap((train) => {
          const id = trainIdOf(train)
          if (id === null) return []
          const capacity = train.capacity ?? 100
          return [
            {
              id,
              name: train.name,
              number: train.number,
              origin: train.origin,
              destination: train.destination,
              departureTime: train.departureTime,
              arrivalTime: train.arrivalTime,
              fareMinor: Number(train.fare?.amountMinor ?? 0),
              remainingSeats: Math.max(
                0,
                capacity - (train.confirmedCount ?? 0)
              ),
            },
          ]
        })

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-6">
        {/* Remount when the criteria change (e.g. back/forward) so the form re-reads them. */}
        <TrainSearchForm key={JSON.stringify(initial)} initial={initial} />

        <section aria-live="polite" className="mt-8">
          {trains === null ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load trains</AlertTitle>
              <AlertDescription>
                The train service did not respond. Refresh the page to try
                again.
              </AlertDescription>
            </Alert>
          ) : (
            <p className="text-sm text-muted-foreground">
              <span className="font-heading text-2xl font-extrabold text-foreground">
                {trains.length}
              </span>{" "}
              {trains.length === 1 ? "train" : "trains"} found
              {origin || destination ? (
                <>
                  {" "}
                  {origin ? (
                    <>
                      from{" "}
                      <span className="font-semibold text-foreground">
                        {origin}
                      </span>
                    </>
                  ) : null}
                  {origin && destination ? " " : null}
                  {destination ? (
                    <>
                      to{" "}
                      <span className="font-semibold text-foreground">
                        {destination}
                      </span>
                    </>
                  ) : null}
                </>
              ) : null}
            </p>
          )}

          {results && results.length > 0 ? (
            <>
              <ul className="mt-4 flex flex-col gap-3">
                {results.map((train) => (
                  <li key={train.id}>
                    <TrainResultCard
                      train={train}
                      passengers={passengers}
                      selectHref={trainDetailsHref(train.id, query)}
                    />
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                Remaining seats are advisory — seats are only confirmed after
                payment succeeds.
              </p>
            </>
          ) : null}

          {results && results.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              No trains run on this route. Try a different origin or
              destination.
            </p>
          ) : null}
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
