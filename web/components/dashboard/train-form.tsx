"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { LoaderCircle } from "lucide-react"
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
 * UC-011 / SCR-015 — Operator/Admin train form (create or update).
 *
 * Fields mirror the approved `CreateTrainRequest` / `UpdateTrainRequest`
 * contracts (openapi.yaml): name, number, origin, destination,
 * departureTime, arrivalTime and fare (BDT). `capacity` and `confirmedCount`
 * are server-owned — capacity is shown as the fixed value 100 and is never an
 * input (AC-UC-011-01/03, PERM-008, BINV-001).
 *
 * Pass `train` to switch from POST (create) to PATCH (update); both submit
 * behind an OPERATOR/ADMIN session that the server re-checks.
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

/** Existing train values seeded into the form for update mode. */
type EditableTrain = TrainDraft & { id: string }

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

/** Success body: the `TrainDetail` projection returned by POST/PATCH. */
type SavedTrain = {
  id: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
}

function isSavedTrain(value: unknown): value is SavedTrain {
  if (typeof value !== "object" || value === null) return false
  const v = value as Record<string, unknown>
  return (["id", "name", "number", "origin", "destination", "departureTime"] as const).every(
    (key) => typeof v[key] === "string"
  )
}

function messageForFailure(status: number, body: ApiErrorEnvelope | null): string {
  if (status === 401) return "Your session has expired. Sign in again."
  if (status === 403) {
    return body?.error?.code === "CAPACITY_CHANGE_FORBIDDEN"
      ? "Capacity is fixed at 100 by the server and cannot be sent."
      : "Your role does not allow this action."
  }
  if (status === 404) return "This train no longer exists."
  if (status === 415) return "Unexpected request format. Reload the page."
  if (body?.error?.message) return body.error.message
  if (status >= 500) return "Server error. Please try again."
  return "Could not save the train. Check the fields and try again."
}

export default function TrainForm({ train }: { train?: EditableTrain }) {
  const router = useRouter()
  const isUpdate = train !== undefined
  const initialDraft: TrainDraft = train
    ? {
        name: train.name,
        number: train.number,
        origin: train.origin,
        destination: train.destination,
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        fareBdt: train.fareBdt,
      }
    : emptyDraft

  const [draft, setDraft] = useState<TrainDraft>(initialDraft)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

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
      const response = await fetch(
        isUpdate ? `/api/v1/trains/${train.id}` : "/api/v1/trains",
        {
          method: isUpdate ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        }
      )
      const body: unknown = await response.json().catch(() => null)
      const saved = isSavedTrain(body) ? body : null

      if (!response.ok || saved === null) {
        const envelope = (body as ApiErrorEnvelope | null) ?? null
        const fieldIssues = (envelope?.error?.issues ?? []).filter(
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
        setFormError(messageForFailure(response.status, envelope))
        return
      }

      setFormError(null)

      // Saved: confirm with a toast, then go back to the All Trains list.
      toast.success(`Train "${saved.name}" ${isUpdate ? "updated" : "created"}`, {
        description: `${saved.origin} → ${saved.destination} · dep ${saved.departureTime} · ${saved.number}`,
      })
      if (!isUpdate) setDraft(emptyDraft)
      router.push("/dashboard/trains")
      router.refresh()
    } catch {
      setFormError("Could not reach the server. Check your connection and retry.")
    } finally {
      setSubmitting(false)
    }
  }

  function handleReset() {
    setDraft(initialDraft)
    setErrors({})
    setFormError(null)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>{isUpdate ? "Update Train" : "New Train"}</CardTitle>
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
                  isUpdate ? "Save Changes" : "Create Train"
                )}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
