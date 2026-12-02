import type { Metadata } from "next"
import Navbar from "@/components/layout/navbar"

export const metadata: Metadata = {
  title: "Train Details | RAILWAY",
}

/**
 * SCR-003 — Train Details and Availability (placeholder).
 *
 * Opened from a search result's "Select" with `?passengers=` and
 * `?departureDate=`. Details and "continue to booking" come in a later step.
 */
export default function TrainDetailsPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-6" />
    </>
  )
}
