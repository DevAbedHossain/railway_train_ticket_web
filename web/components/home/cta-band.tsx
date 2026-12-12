import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import stationTracks from "@/public/images/station-tracks.jpg"

/** Closing call to action over a station photo. */
export default function CtaBand() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="px-5 pb-16 sm:px-6 sm:pb-20"
    >
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-navy">
        <Image
          src={stationTracks}
          alt=""
          fill
          placeholder="blur"
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="-z-10 object-cover"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-navy/85" />
        <div className="flex flex-col items-start gap-6 px-6 py-12 sm:px-12 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2
              id="cta-heading"
              className="font-heading text-3xl font-extrabold tracking-tight text-balance text-white sm:text-4xl"
            >
              Ready for your next trip?
            </h2>
            <p className="mt-3 text-slate-300">
              Find a train, pick your seats and pay in minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/find-trains"
              className={buttonVariants({
                size: "lg",
                className: "h-11 gap-2 px-5 font-semibold",
              })}
            >
              Find your train
              <ArrowRight aria-hidden className="size-4" />
            </Link>
            <Link
              href="/sign-up"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "h-11 border-white/30 bg-transparent px-5 font-semibold text-white hover:bg-white/10 hover:text-white dark:bg-transparent",
              })}
            >
              Create free account
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
