"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Armchair, CreditCard, LoaderCircle, Mail, UserRound } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { seatLabel } from "@/lib/seat-layout"
import { formatBdt } from "@/lib/train-format"

/**
 * SCR-006 — Passenger Information and Payment Review (UC-005).
 *
 * One name field per ticket (FR-010, BINV-005); quantity equals the seats
 * picked on SCR-003 (ADR-0011, Proposed). Contact details come from the
 * signed-in account and are read-only — the confirmation email goes there.
 *
 * Submit validates and builds the approved `CreateBookingRequest` body
 * (`{ trainId, quantity, passengerNames }`, openapi.yaml) and POSTs it to
 * /api/v1/bookings, which saves an unpaid (PENDING_PAYMENT) booking and
 * returns its `bookingId`; the user is then sent to /payment/{bookingId}.
 */

/** Approved request body for POST /api/v1/bookings (openapi CreateBookingRequest). */
export type CreateBookingRequest = {
  trainId: string
  quantity: number
  passengerNames: string[]
}

/** 201 body of POST /api/v1/bookings. */
type CreateBookingResponse = {
  bookingId: string
  booking: { id: string; status: string; quantity: number }
}

/** Standard API error envelope (API_DESIGN.md 5.3/5.4). */
type ApiErrorEnvelope = {
  error?: { code?: string; message?: string; issues?: { path: string; message: string }[] }
}

function messageForFailure(status: number, envelope: ApiErrorEnvelope | null): string {
  if (status === 401) return "Your session has expired. Sign in again to book."
  if (status === 403) return "Only passenger accounts can book tickets."
  if (status === 404) return "This train is no longer available."
  return envelope?.error?.message ?? "Could not save the booking. Please try again."
}

/** Name formatting rules are deferred (AMB-012); only a sanity length cap here. */
const MAX_NAME_LENGTH = 100

function validateName(value: string): string | null {
  const name = value.trim()
  if (name === "") return "Enter the passenger's full name."
  if (name.length > MAX_NAME_LENGTH) return `Use at most ${MAX_NAME_LENGTH} characters.`
  return null
}

export default function BookingForm({
  trainId,
  seats,
  fareMinor,
  account,
}: {
  trainId: string
  /** Seat ids picked on SCR-003; one passenger name per seat. */
  seats: string[]
  fareMinor: number
  account: { name: string; email: string }
}) {
  const router = useRouter()
  const quantity = seats.length
  const [names, setNames] = useState<string[]>(() => seats.map(() => ""))
  const [errors, setErrors] = useState<(string | null)[]>(() => seats.map(() => null))
  const [travelling, setTravelling] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  /** Id returned by POST /api/v1/bookings once the booking is saved. */
  const [bookingId, setBookingId] = useState<string | null>(null)

  function updateName(index: number, value: string) {
    setNames((current) => current.map((name, i) => (i === index ? value : name)))
    setErrors((current) => current.map((error, i) => (i === index ? null : error)))
    setFormError(null)
  }

  /** "I'm travelling" copies the account name into passenger 1. */
  function toggleTravelling(checked: boolean) {
    setTravelling(checked)
    updateName(0, checked ? account.name : "")
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    // One booking per form; a saved booking is not resubmitted.
    if (submitting || bookingId !== null) return

    const found = names.map(validateName)
    setErrors(found)

    const invalid = found.filter((error) => error !== null).length
    if (invalid > 0) {
      setFormError(
        `Please complete ${invalid} passenger ${invalid === 1 ? "name" : "names"} before continuing.`
      )
      // Move focus to the first field with an error.
      const firstIndex = found.findIndex((error) => error !== null)
      document.getElementById(`passenger-${firstIndex}`)?.focus()
      return
    }

    // AC-UC-005-03: exactly one name per ticket.
    const passengerNames = names.map((name) => name.trim())
    if (passengerNames.length !== quantity) {
      setFormError("Each ticket needs exactly one passenger name.")
      return
    }

    const payload: CreateBookingRequest = { trainId, quantity, passengerNames }

    setSubmitting(true)
    try {
      // Saves the booking as PENDING_PAYMENT (unpaid), then moves to the
      // payment review page (SCR-007) with the returned booking id.
      const response = await fetch("/api/v1/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      })
      const body: unknown = await response.json().catch(() => null)
      const savedId = (body as CreateBookingResponse | null)?.bookingId

      if (!response.ok || typeof savedId !== "string") {
        setFormError(messageForFailure(response.status, body as ApiErrorEnvelope | null))
        return
      }

      setBookingId(savedId)
      toast.success("Booking saved", {
        description: "Review your booking and pay to confirm your tickets.",
      })
      // SCR-007: review the saved booking and pay.
      router.push(`/payment/${savedId}`)
    } catch {
      setFormError("Could not reach the server. Check your connection and retry.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="flex flex-col gap-6">
        <div aria-live="polite">
          {formError ? (
            <Alert variant="destructive">
              <AlertTitle>Booking details incomplete</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
        </div>

        {/* Passengers */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Passenger details</CardTitle>
            <CardDescription>
              Enter one full name per ticket, as it should appear on the ticket.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <label className="flex w-fit cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={travelling}
                onChange={(event) => toggleTravelling(event.target.checked)}
                className="size-4 accent-primary"
              />
              I&apos;m travelling — use my name for passenger 1
            </label>

            <ol className="flex flex-col gap-4">
              {seats.map((seat, index) => (
                <li
                  key={seat}
                  className="rounded-xl border border-border p-4"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                      <span className="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs text-primary">
                        {index + 1}
                      </span>
                      Passenger {index + 1}
                    </p>
                    <Badge variant="secondary" className="h-6 gap-1">
                      <Armchair aria-hidden className="size-3" />
                      Seat {seatLabel(seat)}
                    </Badge>
                  </div>

                  <Label htmlFor={`passenger-${index}`} className="mb-1.5 block text-sm font-medium">
                    Full name
                  </Label>
                  <Input
                    id={`passenger-${index}`}
                    name={`passengerNames[${index}]`}
                    type="text"
                    autoComplete={index === 0 ? "name" : "off"}
                    placeholder="e.g. Ayesha Rahman"
                    maxLength={MAX_NAME_LENGTH + 20}
                    value={names[index]}
                    onChange={(event) => updateName(index, event.target.value)}
                    aria-invalid={Boolean(errors[index])}
                    aria-describedby={errors[index] ? `passenger-${index}-error` : undefined}
                    className="h-10"
                  />
                  {errors[index] ? (
                    <p
                      id={`passenger-${index}-error`}
                      className="mt-1.5 text-xs font-medium text-destructive"
                    >
                      {errors[index]}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Contact (read-only, from the account) */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact details</CardTitle>
            <CardDescription>
              Your booking confirmation will be sent to your account email.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                <UserRound aria-hidden className="size-4 text-primary" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Booked by</p>
                <p className="truncate text-sm font-semibold text-foreground">
                  {account.name || "—"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10">
                <Mail aria-hidden className="size-4 text-primary" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="truncate text-sm font-semibold text-foreground">{account.email}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fare summary */}
      <Card className="h-fit lg:sticky lg:top-24">
        <CardHeader>
          <CardTitle className="text-base">Fare summary</CardTitle>
          <CardDescription>All prices in BDT</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Fare per ticket</span>
            <span className="font-medium text-foreground">{formatBdt(fareMinor)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tickets</span>
            <span className="font-medium text-foreground">× {quantity}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {seats.map((seat) => (
              <Badge key={seat} variant="outline" className="h-6">
                {seatLabel(seat)}
              </Badge>
            ))}
          </div>

          <Separator />

          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-foreground">Total</span>
            <span className="font-heading text-2xl font-extrabold text-foreground">
              {formatBdt(fareMinor * quantity)}
            </span>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={submitting || bookingId !== null}
            className="mt-2 h-11 w-full gap-2 font-semibold"
          >
            {submitting ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <CreditCard aria-hidden className="size-4" />
            )}
            {bookingId !== null ? "Booking saved" : "Continue to payment"}
          </Button>
          {bookingId !== null ? (
            <p className="text-xs font-medium text-foreground">
              Booking ID: <span className="font-mono">{bookingId}</span> · Status: unpaid
            </p>
          ) : null}
          <p className="text-xs text-muted-foreground">
            Seats are confirmed only after payment succeeds. Availability can change until then.
          </p>
        </CardContent>
      </Card>
    </form>
  )
}
