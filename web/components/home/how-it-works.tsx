import { BadgeCheck, CreditCard, Search, UsersRound } from "lucide-react"
import SectionHeading from "@/components/marketing/section-heading"

/** The real booking flow, in the order the app runs it. */
const steps = [
  {
    icon: Search,
    title: "Search your route",
    body: "Pick where you are travelling from and to. Compare departure and arrival times, fares and remaining seats — no account needed.",
  },
  {
    icon: UsersRound,
    title: "Choose seats and names",
    body: "Sign in, choose your seats and enter one passenger name per ticket. Book for yourself, family or friends in one go.",
  },
  {
    icon: CreditCard,
    title: "Pay securely",
    body: "Pay in Taka through SSLCommerz with a card, mobile banking or internet banking.",
  },
  {
    icon: BadgeCheck,
    title: "Get confirmed",
    body: "As soon as your payment succeeds, your booking shows as Confirmed in My Bookings.",
  },
] as const

export default function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading
          id="how-heading"
          eyebrow="How it works"
          title="From search to seat in four steps"
          align="center"
        />

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, body }, index) => (
            <li
              key={title}
              className="relative rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                  <Icon aria-hidden className="size-5 text-primary" />
                </span>
                <span
                  aria-hidden
                  className="font-heading text-3xl font-extrabold text-border"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-bold text-foreground">
                <span className="sr-only">Step {index + 1}: </span>
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
