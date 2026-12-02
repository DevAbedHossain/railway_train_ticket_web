import type { Metadata } from "next"
import Link from "next/link"
import {
  ChevronLeft,
  ChevronRight,
  Construction,
  Plus,
  SearchX,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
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
import TrainRowActions from "@/components/dashboard/train-row-actions"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { fetchTrains, fareOf, trainIdOf } from "@/lib/trains"

export const metadata: Metadata = {
  title: "All Trains | RAILWAY Dashboard",
}

/** Trains per page (product instruction). */
const PAGE_SIZE = 10

function pageHref(page: number): string {
  return `/dashboard/trains?page=${page}`
}

/**
 * Page numbers to render: first, last, and current ±1, with `null` marking a
 * gap ("…"). E.g. page 6 of 12 → 1 … 5 6 7 … 12.
 */
function pageNumbers(current: number, total: number): (number | null)[] {
  const items: (number | null)[] = []
  for (let n = 1; n <= total; n++) {
    if (n === 1 || n === total || Math.abs(n - current) <= 1) {
      items.push(n)
    } else if (items[items.length - 1] !== null) {
      items.push(null)
    }
  }
  return items
}

/**
 * SCR-014 — All Trains (PERM-007: OPERATOR/ADMIN).
 *
 * Owner scope: an Operator sees only trains they created (product rule), an
 * Admin sees the whole catalog. The list is paginated 10 per page. Each row
 * can be viewed, updated or deleted (SCR-015); edit/delete endpoints
 * re-check role + ownership server-side.
 */
export default async function DashboardTrainsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string | string[] | undefined }>
}) {
  const user = await requireDashboardRoute("/dashboard/trains")
  const { page: pageParam } = await searchParams

  const trains = await fetchTrains()

  // null = API unreachable (distinct from an empty catalog).
  const scoped =
    trains === null
      ? null
      : user.role === "OPERATOR"
        ? trains.filter((train) => train.createdBy === user.id)
        : trains

  const totalItems = scoped?.length ?? 0
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE))
  const requested = Number(Array.isArray(pageParam) ? pageParam[0] : pageParam)
  const page = Number.isInteger(requested) && requested >= 1
    ? Math.min(requested, totalPages)
    : 1
  const visible = scoped === null ? null : scoped.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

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
            {user.role === "OPERATOR"
              ? "Trains you created — view, update or delete them."
              : "Every train in the catalog, with the staff member who created it."}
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
            {scoped === null
              ? "Could not load the catalog."
              : `${totalItems} ${totalItems === 1 ? "train" : "trains"}${
                  scoped.length > 0
                    ? ` · page ${page} of ${totalPages}`
                    : ""
                }`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {scoped === null ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load trains</AlertTitle>
              <AlertDescription>
                The catalog service did not respond. Refresh the page to try again.
              </AlertDescription>
            </Alert>
          ) : scoped.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-muted">
                <SearchX aria-hidden className="size-6 text-muted-foreground" />
              </span>
              <div>
                <p className="font-semibold text-foreground">No trains found</p>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                  {user.role === "OPERATOR"
                    ? "You haven’t created any trains yet. Create your first one to see it here."
                    : "The catalog is empty. Create the first train to get started."}
                </p>
              </div>
              <Link
                href="/dashboard/trains/new"
                className={buttonVariants({ variant: "outline", className: "gap-2" })}
              >
                <Plus aria-hidden className="size-4" />
                New Train
              </Link>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Train</TableHead>
                      <TableHead>Route</TableHead>
                      <TableHead>Schedule</TableHead>
                      <TableHead>Fare</TableHead>
                      <TableHead>Seats</TableHead>
                      <TableHead>Created by</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {visible?.map((train) => {
                      const id = trainIdOf(train)
                      const confirmed = train.confirmedCount ?? 0
                      const capacity = train.capacity ?? 100
                      if (id === null) return null
                      return (
                        <TableRow key={id}>
                          <TableCell>
                            <p className="font-semibold text-foreground">{train.name}</p>
                            <p className="text-xs text-muted-foreground">{train.number}</p>
                          </TableCell>
                          <TableCell className="whitespace-nowrap">
                            {train.origin} → {train.destination}
                          </TableCell>
                          <TableCell className="whitespace-nowrap font-mono text-sm">
                            {train.departureTime} – {train.arrivalTime}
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
                          <TableCell className="text-right">
                            <TrainRowActions trainId={id} trainName={train.name} />
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>

              {totalPages > 1 ? (
                <nav
                  aria-label="Train list pagination"
                  className="mt-4 flex items-center justify-between gap-3"
                >
                  <p className="text-xs text-muted-foreground">
                    Showing {(page - 1) * PAGE_SIZE + 1}–
                    {Math.min(page * PAGE_SIZE, totalItems)} of {totalItems}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {page > 1 ? (
                      <Link
                        href={pageHref(page - 1)}
                        className={buttonVariants({ variant: "outline", size: "sm", className: "gap-1" })}
                      >
                        <ChevronLeft aria-hidden className="size-4" />
                        Previous
                      </Link>
                    ) : (
                      <Button variant="outline" size="sm" className="gap-1" disabled>
                        <ChevronLeft aria-hidden className="size-4" />
                        Previous
                      </Button>
                    )}
                    {pageNumbers(page, totalPages).map((item, index) =>
                      item === null ? (
                        <span
                          key={`gap-${index}`}
                          aria-hidden
                          className="px-1 text-sm text-muted-foreground"
                        >
                          …
                        </span>
                      ) : (
                        <Link
                          key={item}
                          href={pageHref(item)}
                          aria-label={`Page ${item}`}
                          aria-current={item === page ? "page" : undefined}
                          className={buttonVariants({
                            variant: item === page ? "default" : "outline",
                            size: "icon-sm",
                            className: "text-xs",
                          })}
                        >
                          {item}
                        </Link>
                      )
                    )}
                    {page < totalPages ? (
                      <Link
                        href={pageHref(page + 1)}
                        className={buttonVariants({ variant: "outline", size: "sm", className: "gap-1" })}
                      >
                        Next
                        <ChevronRight aria-hidden className="size-4" />
                      </Link>
                    ) : (
                      <Button variant="outline" size="sm" className="gap-1" disabled>
                        Next
                        <ChevronRight aria-hidden className="size-4" />
                      </Button>
                    )}
                  </div>
                </nav>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      <Separator />

      <Alert>
        <Construction aria-hidden className="size-4" />
        <AlertTitle>Owner scope</AlertTitle>
        <AlertDescription>
          Operators only see and manage the trains they created; Admins see the
          whole catalog. A train with confirmed tickets cannot be deleted.
        </AlertDescription>
      </Alert>
    </div>
  )
}
