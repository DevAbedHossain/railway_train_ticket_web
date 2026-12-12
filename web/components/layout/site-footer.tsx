import Link from "next/link"
import { Clock, Mail, MapPin, Phone, TrainFront } from "lucide-react"
import { contactDetails, publicNavLinks } from "@/lib/site-content"

const legalLinks = [
  { href: "/terms", label: "Terms of Service" },
  { href: "/privacy", label: "Privacy Policy" },
] as const

const accountLinks = [
  { href: "/sign-in", label: "Sign In" },
  { href: "/sign-up", label: "Create Account" },
  { href: "/dashboard/my-bookings", label: "My Bookings" },
] as const

const linkClasses =
  "rounded text-sm text-slate-300 transition-colors outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-signal/70"

/** Site-wide footer for the public pages. Contact details are dummy content. */
export default function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-signal/70"
          >
            <TrainFront aria-hidden className="size-6 text-signal" />
            <span className="font-heading text-lg font-extrabold tracking-[0.02em] text-white">
              RAILWAY
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">
            Search intercity trains across Bangladesh, book tickets for everyone
            travelling, and pay securely in Taka.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold text-white">Explore</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {publicNavLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Account">
          <h2 className="text-sm font-semibold text-white">Account</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {accountLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold text-white">Contact</h2>
          <ul className="mt-4 flex flex-col gap-3 text-sm">
            <li className="flex gap-3">
              <Mail
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-signal"
              />
              <a
                href={`mailto:${contactDetails.email}`}
                className={linkClasses}
              >
                {contactDetails.email}
              </a>
            </li>
            <li className="flex gap-3">
              <Phone
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-signal"
              />
              <a href={contactDetails.phoneHref} className={linkClasses}>
                {contactDetails.phone}
              </a>
            </li>
            <li className="flex gap-3">
              <MapPin
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-signal"
              />
              <span>{contactDetails.address}</span>
            </li>
            <li className="flex gap-3">
              <Clock
                aria-hidden
                className="mt-0.5 size-4 shrink-0 text-signal"
              />
              <span>{contactDetails.hours}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} RAILWAY. Payments by SSLCommerz.
            Photos: Wikimedia Commons contributors —{" "}
            <Link href="/about#photo-credits" className={linkClasses}>
              credits
            </Link>
            .
          </p>
          <ul className="flex gap-5">
            {legalLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
