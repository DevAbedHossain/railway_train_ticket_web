import Image, { type StaticImageData } from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import SectionHeading from "@/components/marketing/section-heading"
import { findRoute, type RouteSummary } from "@/lib/route-summary"
import { searchResultsHref } from "@/lib/search-query"
import { formatBdt } from "@/lib/train-format"
import chattogram from "@/public/images/chattogram.jpg"
import khulna from "@/public/images/khulna.jpg"
import rajshahi from "@/public/images/rajshahi.jpg"
import sylhet from "@/public/images/sylhet.jpg"

const ORIGIN = "Dhaka"

const destinations: {
  city: string
  tagline: string
  image: StaticImageData
  alt: string
}[] = [
  {
    city: "Chattogram",
    tagline: "Port city by the Bay of Bengal",
    image: chattogram,
    alt: "A fisherman rowing a wooden boat at Patenga sea beach, Chattogram",
  },
  {
    city: "Sylhet",
    tagline: "Rolling tea gardens and hills",
    image: sylhet,
    alt: "Rows of green tea bushes under shade trees at Malnichora Tea Garden, Sylhet",
  },
  {
    city: "Rajshahi",
    tagline: "Silk city on the Padma",
    image: rajshahi,
    alt: "Sunset over the Padma River near Rajshahi with small boats on the water",
  },
  {
    city: "Khulna",
    tagline: "Gateway to the Sundarbans",
    image: khulna,
    alt: "Rooftop view across the city of Khulna",
  },
]

/** Photo cards for the main destinations from Dhaka, with live fares. */
export default function Destinations({
  routes,
}: {
  routes: readonly RouteSummary[]
}) {
  return (
    <section aria-labelledby="destinations-heading" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          id="destinations-heading"
          eyebrow="Destinations"
          title="Discover Bangladesh by rail"
          lead={`Popular getaways from ${ORIGIN}, each a single train ride away.`}
        />

        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {destinations.map(({ city, tagline, image, alt }) => {
            const route = findRoute(routes, ORIGIN, city)
            return (
              <li key={city}>
                <Link
                  href={searchResultsHref({
                    origin: ORIGIN,
                    destination: city,
                    passengers: 1,
                  })}
                  className="group relative block aspect-4/3 overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:aspect-3/4"
                >
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 270px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                  />
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-linear-to-t from-navy via-navy/30 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-xl font-extrabold">
                        {city}
                      </h3>
                      <ArrowUpRight
                        aria-hidden
                        className="size-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </div>
                    <p className="mt-1 text-sm text-slate-200">{tagline}</p>
                    {route ? (
                      <p className="mt-3 text-sm font-semibold text-signal">
                        {route.trainCount}{" "}
                        {route.trainCount === 1 ? "train" : "trains"} · from{" "}
                        {formatBdt(route.fromFareMinor)}
                      </p>
                    ) : null}
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
