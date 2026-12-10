import type { Metadata } from "next"
import ChatPanel from "@/components/dashboard/chat-panel"
import { requireDashboardRoute } from "@/lib/dashboard-access"

export const metadata: Metadata = {
  title: "Assistant | RAILWAY Dashboard",
}

/** Chat assistant (UI only for now; the API call comes later). */
export default async function ChatPage() {
  await requireDashboardRoute("/dashboard/chat")

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-xs font-semibold tracking-[0.18em] text-primary uppercase">
          Assistant
        </p>
        <h1 className="font-heading mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Ask anything
        </h1>
      </header>

      <ChatPanel />
    </div>
  )
}
