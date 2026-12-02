import type { Metadata } from "next"
import Link from "next/link"
import { Plus, Construction } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "All Trains | RAILWAY Dashboard",
}

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:5000"

/** Shape of a train as returned by `GET /api/v1/trains`. */
type ListedTrain = {
  _id?: string
  id?: string
  name: string
  number: string
  origin: string
  destination: string
  departureTime: string
  arrivalTime: string
  fare: { amountMinor: number; currency?: string }
  capacity?: number
  confirmedCount?: number
  createdByName?: string
  createdByEmail?: string
  createdAt?: string
}

async function loadTrains(): Promise<ListedTrain[] | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/trains`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    })
    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const data = (payload as { data?: unknown } | null)?.data
    return Array.isArray(data) ? (data as ListedTrain[]) : null
  } catch {
    return null
  }
}

/** Display only — money formatting rules are deferred under AMB-012. */
function fareOf(train: ListedTrain): string {
  const amount = Number(train.fare?.amountMinor ?? 0)
  return `${(amount / 100).toFixed(2)} BDT`
}

/**
 * SCR-015 (list half) — All Trains, PERM-007 (OPERATOR/ADMIN).
 * Every staff member sees the full catalog; owner-scoped editing comes with
 * the update/delete endpoints later.
 */
export default async function DashboardTrainsPage() {
  await requireDashboardRoute("/dashboard/trains")
  const trains = await loadTrains()

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            Catalog
          </p>
          <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            All Trains
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Every train in the catalog, with the staff member who created it.
          </p>
        </div>
        <Link
          href="/dashboard/trains/new"
          className={buttonVariants({
            variant: "default",
            size: "lg",
            className: "h-10 gap-2 px-4 font-semibold",
          })}
        >
          <Plus aria-hidden className="size-4" />
          New Train
        </Link>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Trains</CardTitle>
          <CardDescription>
            {trains === null
              ? "Could not load the catalog."
              : `${trains.length} ${trains.length === 1 ? "train" : "trains"}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {trains === null ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load trains</AlertTitle>
              <AlertDescription>
                The catalog service did not respond. Refresh the page to try again.
              </AlertDescription>
            </Alert>
          ) : trains.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No trains yet. Create the first one.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Train</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Departure</TableHead>
                    <TableHead>Arrival</TableHead>
                    <TableHead>Fare</TableHead>
                    <TableHead>Seats</TableHead>
                    <TableHead>Created by</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trains.map((train) => {
                    const id = train._id ?? train.id ?? "unknown"
                    const confirmed = train.confirmedCount ?? 0
                    const capacity = train.capacity ?? 100
                    return (
                      <TableRow key={id}>
                        <TableCell>
                          <p className="font-semibold text-foreground">{train.name}</p>
                          <p className="text-xs text-muted-foreground">{train.number}</p>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          {train.origin} → {train.destination}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {train.departureTime}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {train.arrivalTime}
                        </TableCell>
                        <TableCell className="whitespace-nowrap">{fareOf(train)}</TableCell>
                        <TableCell>
                          <Badge variant={confirmed > 0 ? "secondary" : "outline"}>
                            {confirmed}/{capacity} confirmed
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {train.createdByName ? (
                            <>
                              <p className="text-sm font-medium text-foreground">
                                {train.createdByName}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {train.createdByEmail}
                              </p>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              pre-existing seed
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      <Alert>
        <Construction aria-hidden className="size-4" />
        <AlertTitle>Coming later</AlertTitle>
        <AlertDescription>
          Editing and deleting a train (owner-scoped to the Operator who created
          it) will be implemented in a later step.
        </AlertDescription>
      </Alert>
    </div>
  )
}
