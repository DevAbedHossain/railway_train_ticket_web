"use client"

import Link from "next/link"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Eye, LoaderCircle, Pencil, Ticket, Trash2 } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * Row actions for the All Trains list (SCR-014 → SCR-015): view, tickets,
 * update, delete.
 *
 * Delete is a two-step confirm (no dialog dependency) and calls
 * `DELETE /api/v1/trains/{id}` — an owner-scoped, product-approved endpoint.
 * The server re-checks role, ownership and confirmed tickets; this component
 * only surfaces its outcome as a toast.
 */
type ApiErrorEnvelope = {
  error?: { code?: string; message?: string }
}

const actionClasses =
  "h-8 gap-1.5 px-2.5 text-xs font-medium"

export default function TrainRowActions({
  trainId,
  trainName,
}: {
  trainId: string
  trainName: string
}) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (deleting) return
    setDeleting(true)

    try {
      const response = await fetch(`/api/v1/trains/${trainId}`, {
        method: "DELETE",
        headers: { Accept: "application/json" },
      })

      if (response.ok) {
        toast.success(`Train "${trainName}" deleted`)
        router.refresh()
        return
      }

      const body: ApiErrorEnvelope | null = await response.json().catch(() => null)

      if (response.status === 404) {
        toast.info(`Train "${trainName}" is already gone.`)
        router.refresh()
        return
      }

      if (body?.error?.code === "TRAIN_HAS_CONFIRMED_TICKETS") {
        toast.error(body.error.message ?? "This train has confirmed tickets and cannot be deleted.")
      } else if (response.status === 403) {
        toast.error("You can only delete trains you created.")
      } else {
        toast.error(body?.error?.message ?? "Could not delete the train. Try again.")
      }
      setConfirming(false)
    } catch {
      toast.error("Could not reach the server. Check your connection.")
      setConfirming(false)
    } finally {
      setDeleting(false)
    }
  }

  if (confirming) {
    return (
      <div className="flex items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="destructive"
          size="sm"
          className={actionClasses}
          disabled={deleting}
          onClick={handleDelete}
        >
          {deleting ? (
            <LoaderCircle aria-hidden className="size-3.5 animate-spin" />
          ) : (
            <Trash2 aria-hidden className="size-3.5" />
          )}
          {deleting ? "Deleting…" : "Confirm"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className={actionClasses}
          disabled={deleting}
          onClick={() => setConfirming(false)}
        >
          Cancel
        </Button>
      </div>
    )
  }

  return (
    <div className="flex items-center justify-end gap-1">
      <Link
        href={`/dashboard/trains/${trainId}`}
        className={buttonVariants({ variant: "ghost", size: "sm", className: actionClasses })}
      >
        <Eye aria-hidden className="size-3.5" />
        View
      </Link>
      <Link
        href={`/dashboard/trains/${trainId}/tickets`}
        className={buttonVariants({ variant: "ghost", size: "sm", className: actionClasses })}
      >
        <Ticket aria-hidden className="size-3.5" />
        Tickets
      </Link>
      <Link
        href={`/dashboard/trains/${trainId}/edit`}
        className={buttonVariants({ variant: "ghost", size: "sm", className: actionClasses })}
      >
        <Pencil aria-hidden className="size-3.5" />
        Update
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className={cn(actionClasses, "text-destructive hover:text-destructive")}
        onClick={() => setConfirming(true)}
      >
        <Trash2 aria-hidden className="size-3.5" />
        Delete
      </Button>
    </div>
  )
}
