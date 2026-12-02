import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import { buttonVariants } from "@/components/ui/button"
import {
  parseSearchQuery,
  trainDetailsHref,
  type RawSearchParams,
} from "@/lib/search-query"
import { getSessionUser } from "@/lib/session"

export const metadata: Metadata = {
  title: "Book Tickets | RAILWAY",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

/**
 * SCR-006 — Passenger Info / booking (placeholder).
 *
 * Guarded now so the flow is correct before the form exists:
 * - no session → /sign-in (AC-UC-004-03)
 * - not a Passenger → back to the train details (PERM-004)
 *
 * The booking form itself comes in a later step. The UI guard is not a
 * security boundary: the booking API must re-check the session and role.
 */
export default async function BookTrainPage({
  params,
  searchParams,
}: {
  params: Promise<{ trainId: string }>
  searchParams: Promise<RawSearchParams>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  const query = parseSearchQuery(await searchParams)
  const detailsHref = trainDetailsHref(trainId, query)

  const user = await getSessionUser()
  if (user === null) redirect("/sign-in")
  if (user.role !== "PASSENGER") redirect(detailsHref)

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-4xl px-5 py-8 sm:px-6">
        <Link
          href={detailsHref}
          className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 gap-2" })}
        >
          <ArrowLeft aria-hidden className="size-4" />
          Back to train details
        </Link>
      </main>
    </>
  )
}
