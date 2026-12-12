import type { Metadata } from "next"
import LegalPage, { type LegalSection } from "@/components/marketing/legal-page"
import { contactDetails } from "@/lib/site-content"

export const metadata: Metadata = {
  title: "Terms of Service | RAILWAY",
}

/** DUMMY terms — must be replaced after legal review. */
const sections: LegalSection[] = [
  {
    heading: "Using RAILWAY",
    paragraphs: [
      "RAILWAY lets you search intercity train schedules and buy tickets online. By creating an account or making a booking you agree to these terms.",
      "You must give accurate account details and keep your password private. You are responsible for bookings made from your account.",
    ],
  },
  {
    heading: "Bookings and passengers",
    paragraphs: [
      "Each ticket carries one passenger name. Make sure every name matches the person travelling.",
      "A booking is saved as unpaid until payment succeeds. Seats are not reserved for unpaid bookings.",
    ],
  },
  {
    heading: "Payment",
    paragraphs: [
      "Fares are shown in Bangladeshi Taka (BDT). Payments are processed by SSLCommerz under its own terms.",
      "A booking is confirmed only after the payment gateway reports a successful payment and seats are still available.",
    ],
  },
  {
    heading: "Sold-out trains and refunds",
    paragraphs: [
      "If a train sells out before your payment completes, the booking is not confirmed and you will be told that your money will be refunded within 48 hours.",
      "Online cancellation, changes and refunds of confirmed bookings are not currently available.",
    ],
  },
  {
    heading: "Contact",
    paragraphs: [
      `Questions about these terms can be sent to ${contactDetails.email}.`,
    ],
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      lead="The rules for using RAILWAY to search and book train tickets."
      updated="12 December 2026"
      sections={sections}
    />
  )
}
