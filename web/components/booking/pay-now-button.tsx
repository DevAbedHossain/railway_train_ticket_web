"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CreditCard, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * SCR-007 — Pay Now. POSTs `{ bookingId }` to /api/v1/payments/init and
 * sends the browser to the SSLCommerz gateway URL it returns.
 *
 * NOTE: the server only logs `bookingId` for now (amount/tran_id are still
 * hard-coded there).
 */
export default function PayNowButton({ bookingId }: { bookingId: string }) {
  const [paying, setPaying] = useState(false)

  async function handlePay() {
    if (paying) return
    setPaying(true)
    try {
      const response = await fetch("/api/v1/payments/init", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ bookingId }),
      })
      const body: unknown = await response.json().catch(() => null)
      const result = body as { success?: unknown; url?: unknown; message?: unknown } | null
      const url = result?.url

      // Redirect only when the server reports success and returns a URL.
      if (!response.ok || result?.success !== true || typeof url !== "string" || url === "") {
        toast.error("Could not start payment", {
          description:
            typeof result?.message === "string"
              ? result.message
              : `Booking ${bookingId} is still unpaid. Please try again.`,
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
