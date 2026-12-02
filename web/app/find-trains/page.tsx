import type { Metadata } from "next"
import Navbar from "@/components/layout/navbar"
import TrainSearchForm from "@/components/home/train-search-form"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { fetchTrains } from "@/lib/trains"

export const metadata: Metadata = {
  title: "Find Trains | RAILWAY",
}

type SearchParams = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/**
 * SCR-001/SCR-002 — detailed train search.
 *
 * Shows the same search box as the home page, prefilled from the query string
 * (`origin`, `destination`, `departureDate`, `passengers`). Submitting it
 * updates the URL and reloads the data. For now every search loads the whole
 * catalog and shows only the total count; filtering and results come later.
 */
export default async function FindTrainsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const initial = {
    from: first(params.origin),
    to: first(params.destination),
    date: first(params.departureDate),
    passengers: first(params.passengers),
  }

  // Step 1: load the full catalog (no filters yet) and show the total.
  // null = API unreachable, distinct from an empty catalog.
  const trains = await fetchTrains()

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
                The train service did not respond. Refresh the page to try again.
              </AlertDescription>
            </Alert>
          ) : (
            <p className="text-sm text-muted-foreground">
              <span className="font-heading text-2xl font-extrabold text-foreground">
                {trains.length}
              </span>{" "}
              {trains.length === 1 ? "train" : "trains"} available
            </p>
          )}
        </section>
      </main>
    </>
  )
}
