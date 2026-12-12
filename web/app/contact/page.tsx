import type { Metadata } from "next"
import Link from "next/link"
import { Clock, Mail, MapPin, Phone, type LucideIcon } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import SiteFooter from "@/components/layout/site-footer"
import PageHeader from "@/components/marketing/page-header"
import { buttonVariants } from "@/components/ui/button"
import { contactDetails } from "@/lib/site-content"

export const metadata: Metadata = {
  title: "Contact Us | RAILWAY",
  description: "Get in touch with RAILWAY support by email or phone.",
}

type Channel = {
  icon: LucideIcon
  title: string
  body: string
  value: string
  href?: string
}

/** DUMMY contact details (lib/site-content.ts). */
const channels: Channel[] = [
  {
    icon: Mail,
    title: "Email",
    body: "Best for booking questions. Include your booking ID.",
    value: contactDetails.email,
    href: `mailto:${contactDetails.email}`,
  },
  {
    icon: Phone,
    title: "Phone",
    body: `Call or WhatsApp us. Hotline: ${contactDetails.hotline}.`,
    value: contactDetails.phone,
    href: contactDetails.phoneHref,
  },
  {
    icon: MapPin,
    title: "Office",
    body: "Visits by appointment only.",
    value: contactDetails.address,
  },
  {
    icon: Clock,
    title: "Support hours",
    body: "We reply to emails within one working day.",
    value: contactDetails.hours,
  },
]

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main>
        <PageHeader
          eyebrow="Contact"
          title="We’re here to help"
          lead="Questions about a booking, a payment or your account? Reach our support team using any of the options below."
        />

        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 sm:py-20">
          <ul className="grid gap-5 sm:grid-cols-2">
            {channels.map(({ icon: Icon, title, body, value, href }) => (
              <li
                key={title}
                className="flex gap-4 rounded-2xl border border-border bg-card p-6"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Icon aria-hidden className="size-5 text-primary" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-heading text-lg font-bold text-foreground">
                    {title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{body}</p>
                  {href ? (
                    <a
                      href={href}
                      className="mt-3 inline-block rounded font-semibold break-all text-primary underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/60 dark:text-blue-400"
                    >
                      {value}
                    </a>
                  ) : (
                    <p className="mt-3 font-semibold text-foreground">
                      {value}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Before you write to us
              </h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                <li>
                  Have your booking ID ready — it is shown in My Bookings.
                </li>
                <li>
                  For payment questions, add the date and the amount you paid.
                </li>
                <li>
                  Never share your card PIN, OTP or password with anyone,
                  including us.
                </li>
              </ul>
            </div>
            <div className="flex flex-col items-start justify-center gap-4 rounded-2xl border border-border bg-card p-6">
              <h2 className="font-heading text-lg font-bold text-foreground">
                Looking for a quick answer?
              </h2>
              <p className="text-sm text-muted-foreground">
                Most questions about booking, payment and seats are answered in
                our FAQ.
              </p>
              <Link
                href="/faq"
                className={buttonVariants({ variant: "outline" })}
              >
                Browse the FAQ
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
