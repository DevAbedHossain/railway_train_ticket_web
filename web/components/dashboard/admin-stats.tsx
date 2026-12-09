import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchAdminStats } from "@/lib/admin-stats"
import { roleLabel } from "@/lib/roles"
import { formatBdt } from "@/lib/train-format"

const statusLabels: Record<string, string> = {
  PENDING_PAYMENT: "Unpaid",
  CONFIRMED: "Confirmed",
  PAID_UNCONFIRMED: "Paid · not confirmed",
}

function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card size="sm">
      <CardContent className="p-4">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="font-heading mt-1 text-2xl font-extrabold text-foreground tabular-nums">
          {value}
        </p>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </CardContent>
    </Card>
  )
}

/** Single-series horizontal bars: label, bar, value (value always printed). */
function BarList({ rows, empty }: { rows: { label: string; value: number }[]; empty: string }) {
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>
  const max = Math.max(...rows.map((row) => row.value), 1)

  return (
    <ul className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <li
          key={row.label}
          className="grid grid-cols-[8rem_1fr_2.5rem] items-center gap-3 text-sm"
          title={`${row.label}: ${row.value}`}
        >
          <span className="truncate text-muted-foreground">{row.label}</span>
          <span className="h-2.5 rounded-r bg-muted">
            <span
              className="block h-full rounded-r bg-primary"
              style={{ width: `${(row.value / max) * 100}%` }}
            />
          </span>
          <span className="text-right font-medium text-foreground tabular-nums">{row.value}</span>
        </li>
      ))}
    </ul>
  )
}

function formatDay(date: string): string {
  const [year, month, day] = date.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString("en-GB", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  })
}

/** Admin overview summary from GET /api/v1/admin/stats. */
export default async function AdminStats() {
  const stats = await fetchAdminStats()

  if (stats === null) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load dashboard stats</AlertTitle>
        <AlertDescription>Refresh the page or try again later.</AlertDescription>
      </Alert>
    )
  }

  const totalBookings = Object.values(stats.bookingsByStatus).reduce((a, b) => a + b, 0)
  const totalUsers = Object.values(stats.usersByRole).reduce((a, b) => a + b, 0)

  return (
    <section aria-labelledby="stats-heading" className="flex flex-col gap-4">
      <h2 id="stats-heading" className="font-heading text-lg font-bold text-foreground">
        Summary
      </h2>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Revenue" value={formatBdt(stats.revenue.amountMinor)} hint="Paid bookings" />
        <StatTile label="Tickets sold" value={String(stats.ticketsSold)} hint="Confirmed bookings" />
        <StatTile
          label="Bookings"
          value={String(totalBookings)}
          hint={Object.entries(stats.bookingsByStatus)
            .map(([status, count]) => `${statusLabels[status] ?? status} ${count}`)
            .join(" · ")}
        />
        <StatTile
          label="Seat occupancy"
          value={`${stats.occupancy.percent}%`}
          hint={`${stats.occupancy.confirmed} of ${stats.occupancy.capacity} seats · ${stats.occupancy.trains} trains`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Bookings, last 7 days</CardTitle>
            <CardDescription>New bookings per day (Bangladesh time)</CardDescription>
          </CardHeader>
          <CardContent>
            <BarList
              rows={stats.last7Days.map((day) => ({ label: formatDay(day.date), value: day.count }))}
              empty="No bookings in the last 7 days."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Top trains</CardTitle>
            <CardDescription>Confirmed tickets per train</CardDescription>
          </CardHeader>
          <CardContent>
            <BarList
              rows={stats.topTrains.map((train) => ({
                label: `${train.name} (${train.number})`,
                value: train.tickets,
              }))}
              empty="No confirmed tickets yet."
            />
          </CardContent>
        </Card>
      </div>

      <Card size="sm">
        <CardContent className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4 text-sm">
          <span className="font-medium text-foreground">Users {totalUsers}</span>
          {Object.entries(stats.usersByRole).map(([role, count]) => (
            <span key={role} className="text-muted-foreground">
              {roleLabel(role)} <span className="font-medium text-foreground tabular-nums">{count}</span>
            </span>
          ))}
        </CardContent>
      </Card>
    </section>
  )
}
