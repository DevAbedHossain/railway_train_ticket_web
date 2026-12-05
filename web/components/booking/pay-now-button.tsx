"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CreditCard, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

/**
 * SCR-007 — Pay Now. The SSLCommerz hand-off is not wired yet; this button
 * is the entry point it will use (with `bookingId`).
 */
export default function PayNowButton({ bookingId }: { bookingId: string }) {
  const [paying, setPaying] = useState(false)

  function handlePay() {
    if (paying) return
    setPaying(true)
    // TODO(payment): start SSLCommerz checkout for `bookingId` and redirect.
    toast.info("Payment is not connected yet", {
      description: `Booking ${bookingId} is saved as unpaid.`,
    })
    setPaying(false)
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
