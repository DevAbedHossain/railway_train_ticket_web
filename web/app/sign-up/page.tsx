import type { Metadata } from "next"
import { ShieldCheck, UserRoundCheck } from "lucide-react"
import Navbar from "@/components/layout/navbar"
import { safeRedirect } from "@/lib/redirect"
import SignUpForm from "@/components/auth/sign-up-form"

export const metadata: Metadata = {
  title: "Create Account | RAILWAY",
  description:
    "Register a passenger account to search trains and book tickets.",
}

const panelShadow =
  "shadow-[0_1px_2px_rgba(16,28,44,0.04),0_20px_44px_-28px_rgba(16,28,44,0.30)]"

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string | string[] }>
}) {
  const redirectTo = safeRedirect((await searchParams).redirect)

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-xl px-5 py-12 sm:px-6 lg:py-16">
        <header className="text-center">
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Passenger Registration
          </p>
          <h1 className="font-heading mt-3 text-3xl leading-[1.1] font-extrabold tracking-tight text-foreground sm:text-4xl">
            Create your account
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Sign up to search trains and book tickets. Every account created here
            starts with the <span className="font-semibold text-foreground">Passenger</span>{" "}
            role — staff accounts are created by an administrator.
          </p>
        </header>

        <div
          className={`mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8 ${panelShadow}`}
        >
          {redirectTo ? (
            <p className="mb-6 rounded-lg bg-primary/5 px-4 py-3 text-sm text-foreground">
              Create your account to continue your booking — you&apos;ll return to your selected seats.
            </p>
          ) : null}
          <SignUpForm redirectTo={redirectTo} />
        </div>

        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <li className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <ShieldCheck aria-hidden className="size-4 text-signal" />
            Secure registration
          </li>
          <li className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            <UserRoundCheck aria-hidden className="size-4 text-signal" />
            Server-assigned Passenger role
          </li>
        </ul>
      </main>
    </>
  )
}
