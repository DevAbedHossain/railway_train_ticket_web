/**
 * Post-auth return path (`?redirect=`) used by /sign-in and /sign-up so a
 * guest who started booking lands back on the booking page.
 *
 * Only same-site relative paths are accepted — anything else (absolute URLs,
 * protocol-relative `//evil.com`, backslash tricks) is dropped, so the
 * parameter cannot be used as an open redirect.
 */
const DUMMY_ORIGIN = "http://same-site.invalid"

export function safeRedirect(value: string | string[] | undefined | null): string | null {
  const raw = Array.isArray(value) ? value[0] : value
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return null

  try {
    const url = new URL(raw, DUMMY_ORIGIN)
    if (url.origin !== DUMMY_ORIGIN) return null
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return null
  }
}

/** `/sign-in` or `/sign-up`, carrying the return path when there is one. */
export function authHref(page: "/sign-in" | "/sign-up", redirectTo: string | null): string {
  return redirectTo ? `${page}?redirect=${encodeURIComponent(redirectTo)}` : page
}
