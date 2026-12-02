/** Display helpers shared by the passenger train screens (SCR-002, SCR-003). */

function toMinutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time)
  return match ? Number(match[1]) * 60 + Number(match[2]) : null
}

/** "5h 30m"; arrival earlier than departure means it arrives the next day. */
export function durationOf(departure: string, arrival: string): string | null {
  const start = toMinutes(departure)
  const end = toMinutes(arrival)
  if (start === null || end === null) return null
  const total = (end - start + 24 * 60) % (24 * 60)
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return hours > 0 ? `${hours}h${minutes > 0 ? ` ${minutes}m` : ""}` : `${minutes}m`
}

/** True when the arrival time is on the following day. */
export function arrivesNextDay(departure: string, arrival: string): boolean {
  const start = toMinutes(departure)
  const end = toMinutes(arrival)
  return start !== null && end !== null && end < start
}

/** "1,250.00 BDT" from paisa. */
export function formatBdt(amountMinor: number): string {
  return `${(amountMinor / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} BDT`
}
