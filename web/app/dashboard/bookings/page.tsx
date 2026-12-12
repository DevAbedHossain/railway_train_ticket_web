import type { Metadata } from "next"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchAllBookings, type BookingStatus } from "@/lib/bookings"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { formatBdt } from "@/lib/train-format"
import { fetchTrains, trainIdOf } from "@/lib/trains"

export const metadata: Metadata = {
  title: "All Bookings | RAILWAY Dashboard",
}

const statusLabels: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "Unpaid",
  CONFIRMED: "Confirmed",
  PAID_UNCONFIRMED: "Paid · not confirmed",
}

const statusVariants: Record<BookingStatus, "default" | "outline" | "destructive"> = {
  PENDING_PAYMENT: "outline",
  CONFIRMED: "default",
  PAID_UNCONFIRMED: "destructive",
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

/** SCR-016 — read-only list of all bookings (PERM-006: OPERATOR/ADMIN). No pagination. */
export default async function DashboardBookingsPage() {
  // AC-UC-012-02: a Passenger is redirected away before any data loads.
  await requireDashboardRoute("/dashboard/bookings")

  const [bookings, trains] = await Promise.all([fetchAllBookings(), fetchTrains()])

  const trainNames = new Map<string, string>()
  for (const train of trains ?? []) {
    const id = trainIdOf(train)
    if (id) trainNames.set(id, `${train.name} (${train.number})`)
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Operations
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          All Bookings
        </h1>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bookings</CardTitle>
          <CardDescription>
            {bookings === null
              ? "Could not load bookings."
              : `${bookings.length} ${bookings.length === 1 ? "booking" : "bookings"} · newest first`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {bookings === null ? (
            <Alert variant="destructive">
              <AlertTitle>Could not load bookings</AlertTitle>
              <AlertDescription>Refresh the page to try again.</AlertDescription>
            </Alert>
          ) : bookings.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">No bookings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Booking</TableHead>
                    <TableHead>Train</TableHead>
                    <TableHead>Passengers</TableHead>
                    <TableHead>Tickets</TableHead>
                    <TableHead>Paid</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Booked at</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell className="font-mono text-xs">
                        {booking.bookingReference ?? booking.id}
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        {trainNames.get(booking.trainId) ?? "Unknown train"}
                      </TableCell>
                      <TableCell className="max-w-xs text-sm">
                        {booking.tickets.map((ticket) => ticket.passengerName).join(", ")}
                      </TableCell>
                      <TableCell>{booking.quantity}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {booking.totalPaid ? formatBdt(booking.totalPaid.amountMinor) : "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariants[booking.status] ?? "outline"}>
                          {statusLabels[booking.status] ?? booking.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                        {formatDate(booking.createdAt)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
