import Link from "next/link"
import { ArrowRight, Clock, TrainFront } from "lucide-react"
import SectionHeading from "@/components/marketing/section-heading"
import type { RouteSummary } from "@/lib/route-summary"
import { searchResultsHref } from "@/lib/search-query"
import { formatBdt } from "@/lib/train-format"

/** Busiest routes from the live catalog; each card opens the search results. */
export default function PopularRoutes({
  routes,
}: {
  routes: readonly RouteSummary[]
}) {
  if (routes.length === 0) return null

  return (
    <section
      aria-labelledby="routes-heading"
      className="bg-card py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            id="routes-heading"
            eyebrow="Popular routes"
            title="Where people are travelling"
            lead="Live from today’s timetable — fares start from the lowest ticket on each route."
          />
          <Link
            href="/find-trains"
            className="inline-flex items-center gap-1.5 rounded-lg text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 dark:text-blue-400"
          >
            See all trains
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {routes.map((route) => (
            <li key={`${route.origin}-${route.destination}`}>
              <Link
                href={searchResultsHref({
                  origin: route.origin,
                  destination: route.destination,
                  passengers: 1,
                })}
                className="group flex h-full flex-col rounded-2xl border border-border bg-background p-5 transition-colors outline-none hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring/60"
              >
                <div className="flex items-center gap-2 font-heading text-lg font-bold text-foreground">
                  {route.origin}
                  <ArrowRight
                    aria-hidden
                    className="size-4 text-muted-foreground"
                  />
                  {route.destination}
                </div>
                <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <TrainFront aria-hidden className="size-4" />
                    {route.trainCount}{" "}
                    {route.trainCount === 1 ? "train" : "trains"}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock aria-hidden className="size-4" />
                    First at {route.firstDeparture}
                  </span>
                </div>
                <div className="mt-5 flex items-end justify-between border-t border-border pt-4">
                  <span className="text-sm text-muted-foreground">
                    from{" "}
                    <span className="font-heading text-xl font-extrabold text-foreground">
                      {formatBdt(route.fromFareMinor)}
                    </span>
                  </span>
                  <span className="text-sm font-semibold text-primary group-hover:underline dark:text-blue-400">
                    View trains
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
