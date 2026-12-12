import Image from "next/image"
import {
  History,
  Lock,
  ReceiptText,
  Ticket,
  TimerReset,
  UsersRound,
} from "lucide-react"
import SectionHeading from "@/components/marketing/section-heading"
import intercityCoach from "@/public/images/intercity-coach.jpg"

/** Only capabilities the product actually has. */
const features = [
  {
    icon: UsersRound,
    title: "Group bookings",
    body: "Several named passengers in one booking and one payment.",
  },
  {
    icon: TimerReset,
    title: "Up-to-date seats",
    body: "Remaining seats on every train, with the final check at payment.",
  },
  {
    icon: ReceiptText,
    title: "Transparent fares",
    body: "One clear fare per ticket in Taka — the total is shown before you pay.",
  },
  {
    icon: Lock,
    title: "Secure checkout",
    body: "Payments run through SSLCommerz; we never see your card details.",
  },
  {
    icon: History,
    title: "Booking history",
    body: "Every booking, its passengers and status in one place.",
  },
  {
    icon: Ticket,
    title: "Clear outcomes",
    body: "You always know whether a booking is unpaid, confirmed or needs a refund.",
  },
] as const

export default function Features() {
  return (
    <section
      aria-labelledby="features-heading"
      className="bg-card py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:grid-cols-2">
        <div className="relative order-2 aspect-4/3 overflow-hidden rounded-2xl border border-border lg:order-1">
          <Image
            src={intercityCoach}
            alt="Side of a Bangladesh Railway intercity coach in green and yellow livery"
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 540px, 100vw"
            className="object-cover"
          />
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            id="features-heading"
            eyebrow="Why RAILWAY"
            title="Built for how Bangladesh travels by train"
            lead="Everything you need to plan a trip home, a business run to Chattogram or a weekend in Sylhet."
          />
          <ul className="mt-8 grid gap-x-6 gap-y-6 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-signal/15">
                  <Icon aria-hidden className="size-4 text-signal" />
                </span>
                <div>
                  <h3 className="font-semibold text-foreground">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
