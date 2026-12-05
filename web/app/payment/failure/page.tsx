import type { Metadata } from "next"
import Link from "next/link"
import { CircleX } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment Failed | RAILWAY",
}

/** Shown when the SSLCommerz payment fails. */
export default function PaymentFailurePage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 py-16 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <CircleX aria-hidden className="size-12 text-destructive" />
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
              Payment failed
            </h1>
            <p className="text-sm text-muted-foreground">
              Your payment was not completed and no tickets were booked. You can search again and
              try another payment.
            </p>
            <div className="mt-2 flex gap-3">
              <Link href="/find-trains" className={buttonVariants()}>
                Find trains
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
