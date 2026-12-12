/** Pure helpers for URL-driven (`?page=`) list pagination. */

/**
 * Reads a 1-based page number from a search param. Anything that is not a
 * positive integer falls back to page 1.
 */
export function parsePageParam(raw: string | string[] | undefined): number {
  const value = Number(Array.isArray(raw) ? raw[0] : raw)
  return Number.isSafeInteger(value) && value >= 1 ? value : 1
}

/**
 * Page numbers to render: first, last, and current ±1, with `null` marking a
 * gap ("…"). E.g. page 6 of 12 → [1, null, 5, 6, 7, null, 12].
 */
export function pageWindow(current: number, total: number): (number | null)[] {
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
