import type { Metadata } from "next"
import { Construction } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export const metadata: Metadata = {
  title: "Trains | RAILWAY Dashboard",
}

/** SCR-014/SCR-015 placeholder — implemented in its own step later. */
export default function DashboardTrainsPage() {
  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Fleet
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Trains
        </h1>
      </header>

      <Alert>
        <Construction aria-hidden className="size-4" />
        <AlertTitle>Coming later</AlertTitle>
        <AlertDescription>
          Train creation and editing (SCR-014 / SCR-015) will be implemented here
          in a later step.
        </AlertDescription>
      </Alert>
    </div>
  )
}
