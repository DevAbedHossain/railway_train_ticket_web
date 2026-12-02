"use client"

import { useCallback, useEffect, useState } from "react"
import { LoaderCircle, RefreshCw, Save } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

type AdminUser = {
  id: string
  name: string
  email: string
  role: string
}

/** The three approved roles only (USE_CASES.md UC-013 E2, CON-010). */
const ROLES = [
  { value: "PASSENGER", label: "Passenger" },
  { value: "OPERATOR", label: "Operator" },
  { value: "ADMIN", label: "Admin" },
] as const

const roleLabelOf = (role: string) =>
  ROLES.find((candidate) => candidate.value === role)?.label ?? role

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "?"
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase()
}

/** Maps the API's approved auth/validation failures to user-facing text. */
function statusErrorMessage(status: number, fallback: string): string {
  switch (status) {
    case 401:
      return "Your session has expired. Sign in again."
    case 403:
      return "Your role does not allow this. Only an Admin can manage users."
    case 404:
      return "That user no longer exists."
    case 400:
      return "The request was rejected. Reload the page and try again."
    default:
      return fallback
  }
}

function UserRow({
  user,
  onRoleChange,
}: {
  user: AdminUser
  onRoleChange: (userId: string, nextRole: string) => Promise<void>
}) {
  const [selected, setSelected] = useState(user.role)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ kind: "error" | "saved"; text: string } | null>(null)

  const dirty = selected !== user.role

  async function handleSave() {
    if (!dirty || saving) return
    setSaving(true)
    setMessage(null)
    try {
      await onRoleChange(user.id, selected)
      setMessage({ kind: "saved", text: `Role updated to ${roleLabelOf(selected)}.` })
    } catch (error) {
      setSelected(user.role)
      setMessage({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not update the role. Try again.",
      })
    } finally {
      setSaving(false)
    }
  }

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <Avatar size="sm">
            <AvatarFallback>{initialsOf(user.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center gap-2">
          <Select
            value={selected}
            items={ROLES.map((role) => ({ value: role.value, label: role.label }))}
            onValueChange={(value: string | null) => {
              if (value === null) return
              setSelected(value)
              setMessage(null)
            }}
          >
            <SelectTrigger className="w-36" aria-label={`Role for ${user.name}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ROLES.map((role) => (
                <SelectItem key={role.value} value={role.value}>
                  {role.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
            current: {roleLabelOf(user.role)}
          </Badge>
        </div>
      </TableCell>
      <TableCell>
        <div className="flex items-center justify-end gap-2">
          {message ? (
            <span
              role={message.kind === "error" ? "alert" : "status"}
              className={
                message.kind === "error"
                  ? "text-xs font-medium text-destructive"
                  : "text-xs font-medium text-muted-foreground"
              }
            >
              {message.text}
            </span>
          ) : null}
          <Button
            size="sm"
            variant={dirty ? "default" : "outline"}
            disabled={!dirty || saving}
            onClick={handleSave}
            className="gap-2"
          >
            {saving ? (
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            ) : (
              <Save aria-hidden className="size-4" />
            )}
            Save
          </Button>
        </div>
      </TableCell>
    </TableRow>
  )
}

/**
 * UC-013 — select an existing user and change their role among the three
 * approved values.
 *
 * The page is guarded server-side (`app/dashboard/users/page.tsx`, ADMIN only)
 * and the API enforces PERM-009 again (401/403); this component only renders
 * the allowed operation for the signed-in Admin.
 */
export default function UserRoleManager() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  /**
   * Loads the user list. It never marks the list as loading up front (that is
   * an event-handler concern) so the mount effect below stays side-effect-safe;
   * `loading` starts true and is cleared once the request settles.
   */
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/v1/admin/users?page=1&pageSize=50", {
        headers: { Accept: "application/json" },
      })
      const payload = await response.json().catch(() => null)

      if (!response.ok || !Array.isArray(payload?.data)) {
        setLoadError(statusErrorMessage(response.status, "Could not load users right now."))
        return
      }

      setUsers(payload.data)
      setLoadError(null)
    } catch {
      setLoadError("Could not reach the server. Check your connection and retry.")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    fetch("/api/v1/admin/users?page=1&pageSize=50", {
      headers: { Accept: "application/json" },
    })
      .then(async (response) => ({
        response,
        payload: await response.json().catch(() => null),
      }))
      .then(({ response, payload }) => {
        if (!active) return
        if (!response.ok || !Array.isArray(payload?.data)) {
          setLoadError(statusErrorMessage(response.status, "Could not load users right now."))
          return
        }
        setUsers(payload.data)
        setLoadError(null)
      })
      .catch(() => {
        if (active) setLoadError("Could not reach the server. Check your connection and retry.")
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  function reload() {
    setLoading(true)
    setLoadError(null)
    void load()
  }

  async function changeRole(userId: string, nextRole: string) {
    const response = await fetch(`/api/v1/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ role: nextRole }),
    })

    if (!response.ok) {
      throw new Error(statusErrorMessage(response.status, "Could not update the role. Try again."))
    }

    const updated: AdminUser = await response.json()
    setUsers((current) =>
      current.map((user) => (user.id === updated.id ? updated : user))
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
            UC-013
          </p>
          <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Users & Roles
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Select a user and change their role among Passenger, Operator and
            Admin. Everyone starts as a Passenger.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reload} disabled={loading}>
          <RefreshCw aria-hidden className="size-4" />
          Refresh
        </Button>
      </div>

      {loadError ? (
        <Alert variant="destructive">
          <AlertTitle>Could not load users</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="size-6 animate-pulse rounded-full bg-muted" />
                        <div className="space-y-1.5">
                          <div className="h-3 w-32 animate-pulse rounded bg-muted" />
                          <div className="h-3 w-44 animate-pulse rounded bg-muted" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="h-8 w-36 animate-pulse rounded-lg bg-muted" />
                    </TableCell>
                    <TableCell>
                      <div className="ml-auto h-8 w-24 animate-pulse rounded-lg bg-muted" />
                    </TableCell>
                  </TableRow>
                ))
              : users.map((user) => (
                  <UserRow key={user.id} user={user} onRoleChange={changeRole} />
                ))}
            {!loading && !loadError && users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={3} className="h-24 text-center text-sm text-muted-foreground">
                  No users found.
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
