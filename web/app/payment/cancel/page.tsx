import type { Metadata } from "next"
import Link from "next/link"
import { CircleSlash } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export const metadata: Metadata = {
  title: "Payment Cancelled | RAILWAY",
}

/** Shown when the user cancels the SSLCommerz payment. */
export default function PaymentCancelPage() {
  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-lg px-5 py-16 sm:px-6">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <CircleSlash aria-hidden className="size-12 text-muted-foreground" />
            <h1 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
              Payment cancelled
            </h1>
            <p className="text-sm text-muted-foreground">
              You cancelled the payment, so no tickets were booked and nothing was charged. You can
              search again whenever you are ready.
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
