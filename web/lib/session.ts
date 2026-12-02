import { cookies } from "next/headers"
import type { Role } from "@/lib/roles"

/**
 * Server-side session reader.
 *
 * The session cookie is same-origin (proxied to the API by `next.config.ts`),
 * so server components forward it to the API session endpoint — the API
 * server is the only place sessions and roles are decided (AGENTS.md
 * boundaries; ADR-0005).
 */

const API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:5000"

export type SessionUser = {
  id: string
  name: string
  email: string
  role: Role | string
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieHeader = (await cookies()).toString()
  if (cookieHeader === "") return null

  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/get-session`, {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    })

    if (!response.ok) return null

    const payload: unknown = await response.json().catch(() => null)
    const user = (payload as { user?: Record<string, unknown> } | null)?.user

    if (!user || typeof user.id !== "string") return null

    return {
      id: user.id,
      name: typeof user.name === "string" ? user.name : "",
      email: typeof user.email === "string" ? user.email : "",
      role: typeof user.role === "string" ? user.role : "PASSENGER",
    }
  } catch {
    return null
  }
}
