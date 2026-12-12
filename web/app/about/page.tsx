import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import PageHeader from "@/components/marketing/page-header"
import SectionHeading from "@/components/marketing/section-heading"
import { buttonVariants } from "@/components/ui/button"
import { imageCredits } from "@/lib/site-content"
import stationPlatform from "@/public/images/station-platform.jpg"
import stationTracks from "@/public/images/station-tracks.jpg"

export const metadata: Metadata = {
  title: "About Us | RAILWAY",
  description:
    "RAILWAY makes booking intercity train tickets in Bangladesh simple: search, book for your group and pay securely.",
}

const values = [
  {
    icon: Sparkles,
    title: "Simple",
    body: "Search without an account and book in a few clear steps.",
  },
  {
    icon: Scale,
    title: "Honest",
    body: "One clear fare per ticket and an exact message if a train sells out.",
  },
  {
    icon: ShieldCheck,
    title: "Secure",
    body: "Payments run through SSLCommerz; card details never touch our servers.",
  },
  {
    icon: HeartHandshake,
    title: "Helpful",
    body: "A support team you can reach every day by email or phone.",
  },
] as const

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHeader
          eyebrow="About us"
          title="Making train travel in Bangladesh easier to book"
          lead="RAILWAY brings timetables, fares and seat availability for intercity trains into one place — so you can plan a trip and pay for everyone travelling in minutes."
          image={stationTracks}
        />

        <section aria-labelledby="story-heading" className="py-16 sm:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-2">
            <div>
              <SectionHeading
                id="story-heading"
                eyebrow="Our story"
                title="Less queueing, more travelling"
              />
              <div className="mt-6 flex flex-col gap-4 leading-relaxed text-muted-foreground">
                <p>
                  Millions of journeys in Bangladesh start at a railway station
                  — and too many of them start with uncertainty: which train,
                  how much, are there seats left, did my payment go through?
                </p>
                <p>
                  RAILWAY was built to answer those questions up front. You can
                  compare trains on your route before signing in, book tickets
                  for your whole group with one passenger name per ticket, and
                  pay in Taka through a trusted gateway.
                </p>
                <p>
                  Behind the scenes, train operators keep schedules and fares up
                  to date, and every confirmed booking is checked against the
                  seats actually available at the moment you pay.
                </p>
              </div>
            </div>
            <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-border">
              <Image
                src={stationPlatform}
                alt="Passengers on the platform beside a green intercity train at Parbotipur station"
                fill
                placeholder="blur"
                sizes="(min-width: 1024px) 540px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="values-heading"
          className="bg-card py-16 sm:py-20"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <SectionHeading
              id="values-heading"
              eyebrow="What we stand for"
              title="Our values"
              align="center"
            />
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {values.map(({ icon: Icon, title, body }) => (
                <li
                  key={title}
                  className="rounded-2xl border border-border bg-background p-6"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                    <Icon aria-hidden className="size-5 text-primary" />
                  </span>
                  <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="py-16 sm:py-20">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Have a question for us?
              </h2>
              <p className="mt-2 text-muted-foreground">
                Read the FAQ or get in touch with our support team.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className={buttonVariants({
                  size: "lg",
                  className: "h-11 gap-2 px-5",
                })}
              >
                Contact us
                <ArrowRight aria-hidden className="size-4" />
              </Link>
              <Link
                href="/faq"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "h-11 px-5",
                })}
              >
                Read the FAQ
              </Link>
            </div>
          </div>
        </section>

        <section
          id="photo-credits"
          aria-labelledby="credits-heading"
          className="scroll-mt-20 border-t border-border py-12"
        >
          <div className="mx-auto max-w-6xl px-5 sm:px-6">
            <h2
              id="credits-heading"
              className="font-heading text-lg font-bold text-foreground"
            >
              Photo credits
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Photos from Wikimedia Commons, resized for the web.
            </p>
            <ul className="mt-4 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {imageCredits.map((credit) => (
                <li key={credit.file}>
                  <a
                    href={credit.source}
                    className="rounded font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {credit.title}
                  </a>{" "}
                  by {credit.artist},{" "}
                  <a
                    href={credit.licenseUrl}
                    className="rounded underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60"
                  >
                    {credit.license}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
