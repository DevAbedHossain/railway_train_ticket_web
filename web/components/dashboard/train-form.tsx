"use client"

import { useState, type FormEvent } from "react"
import { CheckCircle2, LoaderCircle } from "lucide-react"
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
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

/**
 * UC-011 / SCR-014 — Operator/Admin train creation form.
 *
 * Fields mirror the approved `CreateTrainRequest` contract (openapi.yaml):
 * name, number, origin, destination, departureTime, arrivalTime and fare
 * (BDT). `capacity` and `confirmedCount` are server-owned — capacity is shown
 * as the fixed value 100 and is never an input (AC-UC-011-01/03, PERM-008,
 * BINV-001). The POST is only reachable by an OPERATOR/ADMIN session; the
 * server enforces that again regardless of what this form does.
 *
 * Station format stays free text (AMB-012).
 */
type TrainDraft = {
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fareBdt: string
}

type CreatedTrain = {
  id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
}

type FieldKey = keyof TrainDraft

const emptyDraft: TrainDraft = {
  name: "",
  number: "",
  origin: "",
  destination: "",
  departureTime: "",
  arrivalTime: "",
  fareBdt: "",
}

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/

const fieldClasses = {
  label: "mb-1.5 block text-sm font-medium text-foreground",
  error: "mt-1.5 text-xs font-medium text-destructive",
} as const

function validate(draft: TrainDraft): Partial<Record<FieldKey, string>> {
  const errors: Partial<Record<FieldKey, string>> = {}

  for (const field of ["name", "number", "origin", "destination"] as const) {
    if (draft[field].trim() === "") errors[field] = "This field is required."
  }

  if (draft.departureTime !== "" && !TIME_PATTERN.test(draft.departureTime)) {
    errors.departureTime = "Use a valid 24-hour time (HH:MM)."
  }
  if (draft.arrivalTime !== "" && !TIME_PATTERN.test(draft.arrivalTime)) {
    errors.arrivalTime = "Use a valid 24-hour time (HH:MM)."
  }

  const fare = Number(draft.fareBdt)
  if (draft.fareBdt.trim() === "") {
    errors.fareBdt = "Fare is required."
  } else if (!Number.isFinite(fare) || fare <= 0) {
    errors.fareBdt = "Enter a fare greater than 0."
  }

  return errors
}

/** Server error envelope: { error: { code, message, requestId, issues? } } */
type ApiIssue = { path: string; code: string; message: string }
type ApiErrorEnvelope = {
  error?: { code?: string; message?: string; issues?: ApiIssue[] }
}

function messageForFailure(status: number, body: ApiErrorEnvelope | null): string {
  if (status === 401) return "Your session has expired. Sign in again."
  if (status === 403) {
    return body?.error?.code === "CAPACITY_CHANGE_FORBIDDEN"
      ? "Capacity is fixed at 100 by the server and cannot be sent."
      : "Your role does not allow this action."
  }
  if (status === 415) return "Unexpected request format. Reload the page."
  if (body?.error?.message) return body.error.message
  if (status >= 500) return "Server error. Please try again."
  return "Could not save the train. Check the fields and try again."
}

export default function TrainForm() {
  const [draft, setDraft] = useState<TrainDraft>(emptyDraft)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [created, setCreated] = useState<CreatedTrain | null>(null)

  function update(field: FieldKey, value: string) {
    setDraft((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setFormError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return

    const found = validate(draft)
    setErrors(found)
    setFormError(null)
    setCreated(null)
    if (Object.keys(found).length > 0) return

    const payload = {
      name: draft.name.trim(),
      number: draft.number.trim(),
      origin: draft.origin.trim(),
      destination: draft.destination.trim(),
      departureTime: draft.departureTime,
      arrivalTime: draft.arrivalTime,
      fare: {
        amountMinor: Math.round(Number(draft.fareBdt) * 100),
        currency: "BDT",
      },
    }

    setSubmitting(true)
    try {
      const response = await fetch("/api/v1/trains", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      })
      const body: (CreatedTrain & ApiErrorEnvelope) | null = await response
        .json()
        .catch(() => null)

      if (!response.ok || !body?.id) {
        const fieldIssues = (body?.error?.issues ?? []).filter(
          (issue) => issue.path in emptyDraft
        )
        if (fieldIssues.length > 0 && response.status === 400) {
          const next: Partial<Record<FieldKey, string>> = {}
          for (const issue of fieldIssues) {
            if (issue.path === "fare") next.fareBdt = issue.message
            else if (issue.path in emptyDraft) {
              next[issue.path as FieldKey] = issue.message
            }
          }
          setErrors(next)
        }
        setFormError(messageForFailure(response.status, body))
        return
      }

      setCreated({
        id: body.id,
        name: body.name,
        number: body.number,
        origin: body.origin,
        destination: body.destination,
        departureTime: body.departureTime,
        arrivalTime: body.arrivalTime,
      })
      setDraft(emptyDraft)
    } catch {
      setFormError("Could not reach the server. Check your connection and retry.")
    } finally {
      setSubmitting(false)
    }
  }

  function handleReset() {
    setDraft(emptyDraft)
    setErrors({})
    setFormError(null)
    setCreated(null)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>New Train</CardTitle>
            <CardDescription>
              Schedule and fare details only — capacity is fixed by the server.
            </CardDescription>
          </div>
          <Badge variant="outline">Capacity: 100 seats (fixed)</Badge>
        </div>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
          <div aria-live="polite">
            {formError ? (
              <Alert variant="destructive">
                <AlertTitle>Train not saved</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="train-name" className={fieldClasses.label}>
                Train name
              </Label>
              <Input
                id="train-name"
                className="h-10"
                name="name"
                type="text"
                placeholder="Dhaka Express"
                value={draft.name}
                onChange={(event) => update("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? <p className={fieldClasses.error}>{errors.name}</p> : null}
            </div>

            <div>
              <Label htmlFor="train-number" className={fieldClasses.label}>
                Train number
              </Label>
              <Input
                id="train-number"
                className="h-10"
                name="number"
                type="text"
                placeholder="EX-101"
                value={draft.number}
                onChange={(event) => update("number", event.target.value)}
                aria-invalid={Boolean(errors.number)}
              />
              {errors.number ? <p className={fieldClasses.error}>{errors.number}</p> : null}
            </div>

            <div>
              <Label htmlFor="train-fare" className={fieldClasses.label}>
                Fare (BDT)
              </Label>
              <Input
                id="train-fare"
                className="h-10"
                name="fareBdt"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                placeholder="850.00"
                value={draft.fareBdt}
                onChange={(event) => update("fareBdt", event.target.value)}
                aria-invalid={Boolean(errors.fareBdt)}
              />
              {errors.fareBdt ? (
                <p className={fieldClasses.error}>{errors.fareBdt}</p>
              ) : (
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Sent as minor units (paisa), e.g. 850.00 → 85000.
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="train-origin" className={fieldClasses.label}>
                Origin
              </Label>
              <Input
                id="train-origin"
                className="h-10"
                name="origin"
                type="text"
                placeholder="Dhaka"
                value={draft.origin}
                onChange={(event) => update("origin", event.target.value)}
                aria-invalid={Boolean(errors.origin)}
              />
              {errors.origin ? <p className={fieldClasses.error}>{errors.origin}</p> : null}
            </div>

            <div>
              <Label htmlFor="train-destination" className={fieldClasses.label}>
                Destination
              </Label>
              <Input
                id="train-destination"
                className="h-10"
                name="destination"
                type="text"
                placeholder="Chattogram"
                value={draft.destination}
                onChange={(event) => update("destination", event.target.value)}
                aria-invalid={Boolean(errors.destination)}
              />
              {errors.destination ? (
                <p className={fieldClasses.error}>{errors.destination}</p>
              ) : null}
            </div>

            <div>
              <Label htmlFor="train-departure" className={fieldClasses.label}>
                Departure time
              </Label>
              <Input
                id="train-departure"
                className="h-10"
                name="departureTime"
                type="time"
                value={draft.departureTime}
                onChange={(event) => update("departureTime", event.target.value)}
                aria-invalid={Boolean(errors.departureTime)}
              />
              {errors.departureTime ? (
                <p className={fieldClasses.error}>{errors.departureTime}</p>
              ) : (
                <p className="mt-1.5 text-xs text-muted-foreground">Bangladesh local time.</p>
              )}
            </div>

            <div>
              <Label htmlFor="train-arrival" className={fieldClasses.label}>
                Arrival time
              </Label>
              <Input
                id="train-arrival"
                className="h-10"
                name="arrivalTime"
                type="time"
                value={draft.arrivalTime}
                onChange={(event) => update("arrivalTime", event.target.value)}
                aria-invalid={Boolean(errors.arrivalTime)}
              />
              {errors.arrivalTime ? (
                <p className={fieldClasses.error}>{errors.arrivalTime}</p>
              ) : (
                <p className="mt-1.5 text-xs text-muted-foreground">Bangladesh local time.</p>
              )}
            </div>
          </div>

          <Separator />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Capacity 100</span> is set by
              the server and cannot be edited (PERM-008).
            </p>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="lg" onClick={handleReset}>
                Reset
              </Button>
              <Button type="submit" size="lg" disabled={submitting} className="h-10 px-5 gap-2 font-semibold">
                {submitting ? (
                  <>
                    <LoaderCircle aria-hidden className="size-4 animate-spin" />
                    Saving…
                  </>
                ) : (
                  "Create Train"
                )}
              </Button>
            </div>
          </div>
        </form>

        {created ? (
          <Alert className="mt-5">
            <CheckCircle2 aria-hidden className="size-4 text-primary" />
            <AlertTitle>Train created</AlertTitle>
            <AlertDescription>
              <p className="mb-1">
                <span className="font-semibold">{created.name}</span> ({created.number}) ·{" "}
                {created.origin} → {created.destination} · dep {created.departureTime} ·
                arr {created.arrivalTime}
              </p>
              <p className="text-xs text-muted-foreground">
                Saved with your Operator/Admin session as the creator. Train id:{" "}
                <code className="font-mono">{created.id}</code>
              </p>
            </AlertDescription>
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  )
}
