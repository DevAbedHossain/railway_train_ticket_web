"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, LoaderCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { authClient } from "@/lib/auth-client"
import { authHref } from "@/lib/redirect"
import { cn } from "@/lib/utils"

/** Mirrors `minPasswordLength` in api/src/modules/identity/auth.ts. */
const MIN_PASSWORD_LENGTH = 8

const inputClasses = cn(
  "w-full min-w-0 rounded-lg border border-border bg-background px-3.5 py-2.5",
  "text-sm font-semibold text-foreground outline-none transition-colors",
  "placeholder:font-normal placeholder:text-muted-foreground",
  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40",
  "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/40"
)

const labelClasses = "mb-1.5 block text-xs font-medium text-muted-foreground"

function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string
  htmlFor: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClasses}>
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

function signUpErrorMessage(error: { code?: string; message?: string }) {
  switch (error.code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "An account with this email already exists. Try signing in instead."
    case "PASSWORD_TOO_SHORT":
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
    case "PASSWORD_TOO_LONG":
      return "Password is too long."
    case "INVALID_EMAIL":
      return "Enter a valid email address."
    case "INVALID_PASSWORD":
      return "That password is not accepted. Please choose another one."
    case "INVALID_ORIGIN":
    case "MISSING_OR_NULL_ORIGIN":
      return "Registration is unavailable right now. Please try again later."
    default:
      return error.message || "Registration failed. Please try again."
  }
}

/**
 * `redirectTo` is an already-sanitized same-site path (lib/redirect.ts). New
 * accounts are always PASSENGER, so a guest who started booking continues
 * straight to the booking page.
 */
export default function SignUpForm({ redirectTo = null }: { redirectTo?: string | null }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const values = new FormData(event.currentTarget)
    const name = String(values.get("name") ?? "").trim()
    const email = String(values.get("email") ?? "").trim()
    const password = String(values.get("password") ?? "")
    const confirmPassword = String(values.get("confirmPassword") ?? "")

    setError(null)

    if (!name) {
      setError("Enter your full name.")
      return
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`)
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.")
      return
    }

    setPending(true)
    try {
      // The server assigns the role; any `role` value sent from here is ignored.
      const { error: authError } = await authClient.signUp.email({
        name,
        email,
        password,
      })

      if (authError) {
        setError(signUpErrorMessage(authError))
        return
      }

      // Back to where the guest started (e.g. booking), else the dashboard.
      router.push(redirectTo ?? "/dashboard")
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

      <Field label="Full name" htmlFor="name">
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="e.g. Ayesha Rahman"
          className={inputClasses}
        />
      </Field>

      <Field label="Email" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={inputClasses}
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
      >
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            placeholder="Create a password"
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
      </Field>

      <Field label="Confirm password" htmlFor="confirmPassword">
        <input
          id="confirmPassword"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          placeholder="Repeat your password"
          className={inputClasses}
        />
      </Field>

      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="h-11 w-full gap-2 px-6 font-semibold"
      >
        {pending ? (
          <>
            <LoaderCircle aria-hidden className="size-4 animate-spin" />
            Creating account…
          </>
        ) : (
          "Create Account"
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={authHref("/sign-in", redirectTo)}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  )
}
