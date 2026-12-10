"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { Bot, LoaderCircle, SendHorizontal, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import ChatMarkdown from "@/components/dashboard/chat-markdown"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
}

/** Chat UI: sends each message to POST /api/v1/chat and shows the reply. */
export default function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, sending])

  function addMessage(role: ChatMessage["role"], text: string) {
    setMessages((current) => [...current, { id: crypto.randomUUID(), role, text }])
  }

  async function handleSend(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    const text = input.trim()
    if (text === "" || sending) return

    addMessage("user", text)
    setInput("")
    setSending(true)

    try {
      const response = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message: text }),
      })
      const body = (await response.json().catch(() => null)) as {
        message?: unknown
        error?: { message?: unknown }
      } | null
      // Success: { message }. Errors: { message } from the chat route or
      // { error: { message } } from the auth guard.
      const reply = response.ok ? body?.message : (body?.error?.message ?? body?.message)

      addMessage(
        "assistant",
        typeof reply === "string" && reply !== ""
          ? reply
          : "Sorry, I could not get a reply. Please try again."
      )
    } catch {
      addMessage("assistant", "Could not reach the server. Check your connection and retry.")
    } finally {
      setSending(false)
    }
  }

  // Enter sends; Shift+Enter adds a new line.
  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <Card className="flex h-[calc(100vh-16rem)] min-h-96 flex-col">
      <CardContent className="flex flex-1 flex-col gap-4 overflow-y-auto p-5">
        {messages.length === 0 ? (
          <div className="m-auto flex flex-col items-center gap-2 text-center">
            <Bot aria-hidden className="size-10 text-muted-foreground" />
            <p className="font-semibold text-foreground">How can I help?</p>
            <p className="text-sm text-muted-foreground">Type a message below to start.</p>
          </div>
        ) : (
          messages.map((message) => {
            const isUser = message.role === "user"
            const Icon = isUser ? UserRound : Bot
            return (
              <div
                key={message.id}
                className={cn("flex items-start gap-3", isUser && "flex-row-reverse")}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                  <Icon aria-hidden className="size-4 text-muted-foreground" />
                </span>
                <div
                  className={cn(
                    "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm",
                    isUser
                      ? "bg-primary whitespace-pre-wrap text-primary-foreground"
                      : "bg-muted text-foreground"
                  )}
                >
                  {/* User text stays as typed; assistant replies are Markdown. */}
                  {isUser ? message.text : <ChatMarkdown text={message.text} />}
                </div>
              </div>
            )
          })
        )}
        {sending ? (
          <div className="flex items-center gap-3 text-sm text-muted-foreground" aria-live="polite">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
              <LoaderCircle aria-hidden className="size-4 animate-spin" />
            </span>
            Thinking…
          </div>
        ) : null}
        <div ref={bottomRef} />
      </CardContent>

      <form onSubmit={handleSend} className="flex items-end gap-2 border-t p-4">
        <label htmlFor="chat-input" className="sr-only">
          Message
        </label>
        <textarea
          id="chat-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Ask a question…"
          className="max-h-40 min-h-10 flex-1 resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        />
        <Button type="submit" size="icon" disabled={sending || input.trim() === ""} aria-label="Send message">
          <SendHorizontal aria-hidden className="size-4" />
        </Button>
      </form>
    </Card>
  )
}
