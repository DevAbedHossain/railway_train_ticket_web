"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { authHref } from "@/lib/redirect"
import { cn } from "@/lib/utils"

const inputClasses = cn(
  "w-full min-w-0 rounded-lg border border-border bg-background px-3.5 py-2.5",
  "text-sm font-semibold text-foreground outline-none transition-colors",
  "placeholder:font-normal placeholder:text-muted-foreground",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40",
  "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/40"
)

const labelClasses = "mb-1.5 block text-xs font-medium text-muted-foreground"

/**
 * FLOW-AUTH-01 / AC-UC-002-01: route by the role the server persisted on
 * the account — never by anything the client decides.
 *
 * All three roles currently share the staff dashboard (SCR-013) as their
 * landing page; passenger home vs staff landing split comes with the
 * per-role pages later.
 */
function destinationForRole(role: string | undefined) {
  // TODO: split passenger home vs staff landing (SCR-013) per role later.
  void role
  return "/dashboard"
}

function signInErrorMessage(error: { code?: string; message?: string }) {
  switch (error.code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "Email or password is incorrect."
    case "INVALID_EMAIL":
      return "Enter a valid email address."
    case "INVALID_ORIGIN":
    case "MISSING_OR_NULL_ORIGIN":
      return "Sign in is unavailable right now. Please try again later."
    default:
      return error.message || "Sign in failed. Please try again."
  }
}

/**
 * `redirectTo` is an already-sanitized same-site path (lib/redirect.ts), e.g.
 * the booking page a guest started from. When present, every role goes there
 * after sign-in; pages it leads to re-check the role (the booking page sends
 * non-Passengers back to the train details).
 */
export default function SignInForm({ redirectTo = null }: { redirectTo?: string | null }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const values = new FormData(event.currentTarget)
    const email = String(values.get("email") ?? "").trim()
    const password = String(values.get("password") ?? "")

    setError(null)
    if (!email || !password) {
      setError("Enter your email and password.")
      return
    }

    setPending(true)
    try {
      const { data, error: authError } = await authClient.signIn.email({
        email,
        password,
      })

      if (authError) {
        setError(signInErrorMessage(authError))
        return
      }

      router.push(redirectTo ?? destinationForRole(data?.user?.role))
      router.refresh()
    } catch {
      setError("Could not reach the server. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div aria-live="assertive">
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm font-medium text-destructive"
          >
            {error}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor="email" className={labelClasses}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={inputClasses}
        />
      </div>

      <div>
        <label htmlFor="password" className={labelClasses}>
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            placeholder="Enter your password"
            className={cn(inputClasses, "pr-11")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset"
          >
            {showPassword ? (
              <EyeOff aria-hidden className="size-4" />
            ) : (
              <Eye aria-hidden className="size-4" />
            )}
          </button>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="h-11 w-full gap-2 px-6 font-semibold"
      >
        {pending ? (
          <>
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
            Signing in…
          </>
        ) : (
          "Sign In"
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        New to RAILWAY?{" "}
        <Link
          href={authHref("/sign-up", redirectTo)}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </form>
  )
}
