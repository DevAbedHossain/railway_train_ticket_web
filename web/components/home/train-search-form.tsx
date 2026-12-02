"use client"

import { useSyncExternalStore, useState, type FormEvent, type ReactNode } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeftRight, ChevronDown, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const stations = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Cox's Bazar",
  "Bogura",
  "Dinajpur",
  "Mymensingh",
  "Cumilla",
  "Feni",
  "Benapole",
  "Parbatipur",
  "Panchagarh",
  "Jamalpur",
]

export type TrainSearchParams = {
  from: string
  to: string
  date: string
  passengers: string
}

type TrainSearchFormProps = {
  onSearch?: (params: TrainSearchParams) => void
  /** Prefill (e.g. from the /find-trains query string); invalid values are ignored. */
  initial?: Partial<TrainSearchParams>
}

const MAX_PASSENGERS = 8
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function validPassengers(value: string | undefined): string | null {
  const count = Number(value)
  return Number.isInteger(count) && count >= 1 && count <= MAX_PASSENGERS ? String(count) : null
}

function nonEmpty(value: string | undefined): string | null {
  return value && value.trim() !== "" ? value.trim() : null
}

const panelShadow =
  "shadow-[0_1px_2px_rgba(16,28,44,0.04),0_20px_44px_-28px_rgba(16,28,44,0.30)]"

function toLocalDateString(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function addOneDay(dateString: string) {
  const [year, month, day] = dateString.split("-").map(Number)
  return toLocalDateString(new Date(year, month - 1, day + 1))
}

function subscribeToNothing() {
  return () => {}
}

/**
 * Local calendar date, resolved on the client only so the server
 * and client render the same markup on hydration.
 */
function useLocalToday() {
  return useSyncExternalStore(
    subscribeToNothing,
    () => toLocalDateString(new Date()),
    () => ""
  )
}

function Field({
  label,
  htmlFor,
  className,
  children,
}: {
  label: string
  htmlFor: string
  className?: string
  children: ReactNode
}) {
  return (
    <div
      className={cn(
        "min-w-0 px-5 py-4 transition-colors",
        "focus-within:bg-primary/[0.04] focus-within:ring-2 focus-within:ring-inset focus-within:ring-ring/60",
        className
      )}
    >
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-medium text-muted-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClasses =
  "w-full min-w-0 bg-transparent text-sm font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground"

/**
 * Station picker. A native <select> always lists every station — unlike the
 * former <input list> + <datalist>, which the browser filters by the current
 * text, so after one pick only that station was offered again.
 * A value not in the list (e.g. from a shared URL) is kept as an extra option.
 */
function StationSelect({
  id,
  name,
  value,
  onChange,
}: {
  id: string
  name: string
  value: string
  onChange: (value: string) => void
}) {
  const options = stations.includes(value) ? stations : [value, ...stations]

  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn(inputClasses, "cursor-pointer appearance-none truncate pr-6")}
      >
        {options.map((station) => (
          <option key={station} value={station}>
            {station}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}

export default function TrainSearchForm({ onSearch, initial }: TrainSearchFormProps) {
  const router = useRouter()
  const [from, setFrom] = useState(nonEmpty(initial?.from) ?? "Dhaka")
  const [to, setTo] = useState(nonEmpty(initial?.to) ?? "Chattogram")
  const [pickedDate, setPickedDate] = useState<string | null>(
    initial?.date && DATE_PATTERN.test(initial.date) ? initial.date : null
  )
  const [passengers, setPassengers] = useState(validPassengers(initial?.passengers) ?? "1")
  const [announcement, setAnnouncement] = useState("")

  const today = useLocalToday()
  const date = pickedDate ?? (today ? addOneDay(today) : "")

  function handleSwap() {
    setFrom(to)
    setTo(from)
    setAnnouncement(`Origin and destination swapped. Now traveling from ${to} to ${from}.`)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const params = { from, to, date, passengers }
    if (onSearch) {
      onSearch(params)
      return
    }

    // Default: open the detailed search page with the criteria in the URL
    // (param names follow GET /api/v1/trains: origin, destination, departureDate).
    const query = new URLSearchParams({
      origin: from,
      destination: to,
      departureDate: date,
      passengers,
    })
    router.push(`/find-trains?${query.toString()}`)
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Search trains"
      className={cn(
        "overflow-hidden rounded-2xl border border-border bg-card",
        panelShadow
      )}
    >
      <div className="flex flex-col lg:flex-row">
        <div className="relative flex flex-col lg:flex-[1.6] lg:flex-row">
          <Field label="From" htmlFor="from" className="flex-1">
            <StationSelect id="from" name="from" value={from} onChange={setFrom} />
          </Field>
          <Field
            label="To"
            htmlFor="to"
            className="flex-1 border-t border-border lg:border-t-0 lg:border-l"
          >
            <StationSelect id="to" name="to" value={to} onChange={setTo} />
          </Field>
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap origin and destination"
            className={cn(
              "absolute top-1/2 left-1/2 z-10 flex size-9 -translate-x-1/2 -translate-y-1/2",
              "items-center justify-center rounded-full border border-border bg-card text-muted-foreground",
              "shadow-sm transition-colors outline-none",
              "hover:border-primary/40 hover:text-primary",
              "focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            )}
          >
            <ArrowLeftRight aria-hidden className="size-4" />
          </button>
        </div>

        <Field
          label="Departure"
          htmlFor="departure"
          className="border-t border-border lg:border-t-0 lg:border-l lg:flex-[1]"
        >
          <input
            id="departure"
            name="departure"
            type="date"
            value={date}
            min={today || undefined}
            onChange={(event) => setPickedDate(event.target.value)}
            className={cn(inputClasses, "[color-scheme:light] dark:[color-scheme:dark]")}
          />
        </Field>

        <Field
          label="Passengers"
          htmlFor="passengers"
          className="border-t border-border lg:border-t-0 lg:border-l lg:flex-[0.7]"
        >
          <div className="relative">
            <select
              id="passengers"
              name="passengers"
              value={passengers}
              onChange={(event) => setPassengers(event.target.value)}
              className={cn(inputClasses, "cursor-pointer appearance-none pr-6")}
            >
              {Array.from({ length: MAX_PASSENGERS }, (_, index) => index + 1).map((count) => (
                <option key={count} value={String(count)}>
                  {count} {count === 1 ? "passenger" : "passengers"}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 text-muted-foreground"
            />
          </div>
        </Field>

        <div className="border-t border-border p-3 lg:flex lg:items-stretch lg:border-t-0 lg:border-l lg:p-0">
          <Button
            type="submit"
            className="h-11 w-full gap-2 rounded-lg px-6 font-semibold lg:h-auto lg:w-auto lg:rounded-none lg:px-7"
          >
            <Search aria-hidden className="size-4" />
            Search Trains
          </Button>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </form>
  )
}
