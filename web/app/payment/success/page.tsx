import type { Metadata } from "next"
import Link from "next/link"
import { CircleCheck } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment Successful | RAILWAY",
}

/** Shown after SSLCommerz reports a successful payment. */
export default function PaymentSuccessPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 py-16 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <CircleCheck aria-hidden className="size-12 text-primary" />
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
              Payment successful
            </h1>
            <p className="text-sm text-muted-foreground">
              Thank you. Your payment was received. Your booking details will be sent to your
              account email.
            </p>
            <div className="mt-2 flex gap-3">
              <Link href="/dashboard/my-bookings" className={buttonVariants()}>
                View my bookings
              </Link>
              <Link href="/" className={buttonVariants({ variant: "outline" })}>
                Back to home
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </>
  )
}
