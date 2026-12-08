import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Ticket } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { fetchTrainBookings, type BookingStatus } from "@/lib/bookings"
import { requireDashboardRoute } from "@/lib/dashboard-access"
import { formatBdt } from "@/lib/train-format"

export const metadata: Metadata = {
  title: "Train Tickets | RAILWAY Dashboard",
}

const OBJECT_ID = /^[0-9a-f]{24}$/i

const statusLabels: Record<BookingStatus, string> = {
  PENDING_PAYMENT: "Unpaid",
  CONFIRMED: "Confirmed",
  PAID_UNCONFIRMED: "Paid · not confirmed",
}

function formatBookedAt(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

/** Bookings on one train (Operator/Admin), from GET /api/v1/bookings?trainId=. */
export default async function TrainTicketsPage({
  params,
}: {
  params: Promise<{ trainId: string }>
}) {
  const { trainId } = await params
  if (!OBJECT_ID.test(trainId)) notFound()

  await requireDashboardRoute(`/dashboard/trains/${trainId}/tickets`)

  const bookings = await fetchTrainBookings(trainId)

  return (
    <div className="flex flex-col gap-6">
      <Link
        href="/dashboard/trains"
        className={buttonVariants({ variant: "ghost", size: "sm", className: "-ml-2 w-fit gap-2" })}
      >
        <ArrowLeft aria-hidden className="size-4" />
        Back to trains
      </Link>

      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Operations
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Train Tickets
        </h1>
      </header>

      {bookings === null ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load bookings</AlertTitle>
          <AlertDescription>
            You may only view bookings for trains you created, or the server is unreachable.
          </AlertDescription>
        </Alert>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <Ticket aria-hidden className="size-10 text-muted-foreground" />
            <p className="font-semibold text-foreground">No bookings yet</p>
            <p className="text-sm text-muted-foreground">
              Bookings made on this train will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Booking</TableHead>
                  <TableHead>Passengers</TableHead>
                  <TableHead className="text-right">Tickets</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Paid</TableHead>
                  <TableHead className="pr-5">Booked at</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="pl-5 font-mono text-xs">
                      {booking.bookingReference ?? booking.id}
                    </TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      {booking.tickets.map((ticket) => ticket.passengerName).join(", ")}
                    </TableCell>
                    <TableCell className="text-right">{booking.quantity}</TableCell>
                    <TableCell>
                      <Badge variant={booking.status === "CONFIRMED" ? "default" : "outline"}>
                        {statusLabels[booking.status] ?? booking.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {booking.totalPaid ? formatBdt(booking.totalPaid.amountMinor) : "—"}
                    </TableCell>
                    <TableCell className="pr-5 text-muted-foreground">
                      {formatBookedAt(booking.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
