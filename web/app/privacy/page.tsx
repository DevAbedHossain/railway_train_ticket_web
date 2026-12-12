import type { Metadata } from "next"
import LegalPage, { type LegalSection } from "@/components/marketing/legal-page"
import { contactDetails } from "@/lib/site-content"

export const metadata: Metadata = {
  title: "Privacy Policy | RAILWAY",
}

/** DUMMY privacy policy — must be replaced after legal review. */
const sections: LegalSection[] = [
  {
    heading: "What we collect",
    paragraphs: [
      "Account details: your name, email address and password (stored securely as a hash).",
      "Booking details: the train, the passenger names you enter, the number of tickets and the booking status.",
    ],
  },
  {
    heading: "Payment information",
    paragraphs: [
      "Card and mobile banking details are entered on the SSLCommerz payment page and are never stored by RAILWAY. We keep the transaction ID and the amount paid.",
    ],
  },
  {
    heading: "How we use it",
    paragraphs: [
      "To create and show your bookings, confirm payments, send booking confirmations and answer support requests.",
      "We do not sell your personal data.",
    ],
  },
  {
    heading: "Cookies",
    paragraphs: [
      "We use a session cookie to keep you signed in. It is required for booking and is removed when you sign out.",
    ],
  },
  {
    heading: "Your choices",
    paragraphs: [
      `To ask about, correct or delete your data, contact ${contactDetails.email}.`,
    ],
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      lead="What information RAILWAY keeps, why, and the choices you have."
      updated="12 December 2026"
      sections={sections}
    />
  )
}
