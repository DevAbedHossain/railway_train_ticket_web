"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CreditCard, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * SCR-007 — Pay Now. Calls GET /api/v1/payments/init and sends the browser
 * to the SSLCommerz gateway URL it returns.
 *
 * NOTE: the server's init route does not take `bookingId` yet (hard-coded
 * amount/tran_id); it is passed along once the server side is updated.
 */
export default function PayNowButton({ bookingId }: { bookingId: string }) {
  const [paying, setPaying] = useState(false)

  async function handlePay() {
    if (paying) return
    setPaying(true)
    try {
      const response = await fetch("/api/v1/payments/init", {
        headers: { Accept: "application/json" },
      })
      const body: unknown = await response.json().catch(() => null)
      const result = body as { success?: unknown; url?: unknown } | null
      const url = result?.url

      // Redirect only when the server reports success and returns a URL.
      if (!response.ok || result?.success !== true || typeof url !== "string" || url === "") {
        toast.error("Could not start payment", {
          description: `Booking ${bookingId} is still unpaid. Please try again.`,
        })
        setPaying(false)
        return
      }

      // Hand off to the SSLCommerz hosted checkout; keep the spinner while leaving.
      window.location.assign(url)
    } catch {
      toast.error("Could not reach the server", {
        description: "Check your connection and try again.",
      })
      setPaying(false)
    }
  }

  return (
    <Button
      type="button"
      size="lg"
      onClick={handlePay}
      disabled={paying}
      className="mt-2 h-11 w-full gap-2 font-semibold"
    >
      {paying ? (
        <LoaderCircle aria-hidden className="size-4 animate-spin" />
      ) : (
        <CreditCard aria-hidden className="size-4" />
      )}
      Pay now
    </Button>
  )
}
