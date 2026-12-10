"use client"

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react"
import { Bot, SendHorizontal, UserRound } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type ChatMessage = {
  id: string
  role: "user" | "assistant"
  text: string
}

/** Chat UI. Sending only adds the message locally; the API call comes later. */
export default function ChatPanel() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const bottomRef = useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function handleSend(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault()
    const text = input.trim()
    if (text === "") return

    setMessages((current) => [...current, { id: crypto.randomUUID(), role: "user", text }])
    setInput("")

    // TODO(chat API): send `text` to the server and append the assistant reply.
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
                <p
                  className={cn(
                    "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap",
                    isUser ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                  )}
                >
                  {message.text}
                </p>
              </div>
            )
          })
        )}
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
        <Button type="submit" size="icon" disabled={input.trim() === ""} aria-label="Send message">
          <SendHorizontal aria-hidden className="size-4" />
        </Button>
      </form>
    </Card>
  )
}
