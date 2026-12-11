"use client";

import { MessageCircle, Send, Sparkles, X } from "lucide-react";
import Link from "next/link";
import {
  ChatBubble,
  Button as PuiButton,
  WibblingSpinner,
} from "performative-ui";
import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
};

const STARTER_PROMPTS = [
  "Rooms in Dhanmondi under ৳15k",
  "How does booking work?",
  "Best shared flats in Banani",
];

const THINKING_VERBS = [
  "Searching live listings",
  "Comparing budgets",
  "Checking neighborhoods",
  "Matching amenities",
];

const initialMessage: ChatMessage = {
  id: "msg-welcome",
  role: "assistant",
  content:
    "Hello! Looking for a room or roommate in Bangladesh? Ask me about live listings, budgets, or booking steps.",
};

function renderInlineMarkdown(text: string): ReactNode[] {
  const tokenRegex =
    /(\[[^\]]+\]\(\/properties\/[a-zA-Z0-9_-]+\)|\/properties\/[a-zA-Z0-9_-]+|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts = text.split(tokenRegex);
  const seenCounts = new Map<string, number>();

  return parts.map((part) => {
    const seen = (seenCounts.get(part) ?? 0) + 1;
    seenCounts.set(part, seen);
    const key = `tok-${part.slice(0, 16)}-${seen}`;

    const mdLink = part.match(
      /^\[([^\]]+)\]\((\/properties\/[a-zA-Z0-9_-]+)\)$/,
    );
    if (mdLink) {
      return (
        <Link
          key={key}
          href={mdLink[2]}
          className="font-semibold text-primary underline underline-offset-2 hover:opacity-80"
        >
          {mdLink[1]}
        </Link>
      );
    }

    if (/^\/properties\/[a-zA-Z0-9_-]+$/.test(part)) {
      return (
        <Link
          key={key}
          href={part}
          className="font-semibold text-primary underline underline-offset-2 hover:opacity-80"
        >
          View Listing
        </Link>
      );
    }

    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }

    return part;
  });
}

function AssistantMessage({
  content,
  messageId,
}: {
  content: string;
  messageId: string;
}) {
  const normalizedContent = content.replace(/(\s)(\d+\.\s+\*\*)/g, "\n\n$2");
  const blocks = normalizedContent.split(/\n{2,}/);
  const blockCounts = new Map<string, number>();

  return (
    <div className="space-y-2 leading-relaxed">
      {blocks.map((block) => {
        const lines = block
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);

        if (lines.length === 0) return null;

        const blockSeen = (blockCounts.get(block) ?? 0) + 1;
        blockCounts.set(block, blockSeen);
        const blockKey = `${messageId}-blk-${block.slice(0, 20)}-${blockSeen}`;
        const lineCounts = new Map<string, number>();

        return (
          <div key={blockKey} className="space-y-1">
            {lines.map((line) => {
              const lineSeen = (lineCounts.get(line) ?? 0) + 1;
              lineCounts.set(line, lineSeen);
              const lineKey = `${blockKey}-ln-${line.slice(0, 20)}-${lineSeen}`;
              const heading = line.match(/^#{1,3}\s+(.+)$/);
              const bullet = line.match(/^[-*]\s+(.+)$/);
              const numbered = line.match(/^\d+\.\s+(.+)$/);

              if (heading) {
                return (
                  <p key={lineKey} className="font-semibold text-foreground">
                    {renderInlineMarkdown(heading[1])}
                  </p>
                );
              }

              if (bullet || numbered) {
                return (
                  <div key={lineKey} className="flex gap-2 pl-1">
                    <span className="text-primary">
                      {numbered ? line.match(/^\d+/)?.[0] : "•"}
                    </span>
                    <span>
                      {renderInlineMarkdown((bullet ?? numbered)?.[1] ?? line)}
                    </span>
                  </div>
                );
              }

              return <p key={lineKey}>{renderInlineMarkdown(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]);
  const counterRef = useRef(1);

  const nextId = () => {
    counterRef.current += 1;
    return `msg-${counterRef.current}`;
  };

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const send = async (overrideText?: string) => {
    const content = (overrideText ?? input).trim();
    if (!content || loading) return;

    const userMessage: ChatMessage = {
      id: nextId(),
      role: "user",
      content,
    };
    const updatedMessages = [...messages, userMessage];
    const requestMessages = updatedMessages
      .filter((msg) => !msg.isError)
      .map(({ role, content: text }) => ({
        role,
        content: text,
      }));
    setMessages(updatedMessages);
    if (!overrideText) setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: requestMessages,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !data.reply) {
        const actionable =
          (response.status === 429 ||
            response.status === 400 ||
            response.status === 503) &&
          data.error
            ? data.error
            : "Sorry, I couldn't respond right now. Please try again.";
        throw new Error(actionable);
      }

      setMessages([
        ...updatedMessages,
        { id: nextId(), role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      const fallbackMessage =
        error instanceof Error && error.message
          ? error.message
          : "Sorry, I couldn't respond right now. Please try again.";
      setMessages([
        ...updatedMessages,
        {
          id: nextId(),
          role: "assistant",
          content:
            fallbackMessage === "Failed to generate response." ||
            fallbackMessage === "Failed to fetch"
              ? "Sorry, I couldn't respond right now. Please try again."
              : fallbackMessage,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label="UrbanMatch AI Housing Assistant"
          className="mb-3 flex h-[min(34rem,calc(100vh-7rem))] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        >
          <div className="flex items-center justify-between bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 px-4 py-3 text-white">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" /> UrbanMatch Assistant
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="rounded p-1 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            className="flex-1 space-y-3 overflow-y-auto p-3 text-sm"
            aria-live="polite"
          >
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                role={message.role === "assistant" ? "ai" : "user"}
                agent={
                  message.role === "assistant" ? "UrbanMatch AI" : undefined
                }
                thinking={false}
                className="!max-w-[92%] !p-3 !text-[13px] !leading-relaxed"
              >
                {message.role === "assistant" ? (
                  <AssistantMessage
                    content={message.content}
                    messageId={message.id}
                  />
                ) : (
                  <span className="whitespace-pre-wrap">{message.content}</span>
                )}
              </ChatBubble>
            ))}

            {messages.length === 1 && !loading && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void send(prompt)}
                    className="rounded-full border border-primary/30 bg-primary/5 px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-primary/15 transition-colors text-left"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              // biome-ignore lint/a11y/useValidAriaRole: performative-ui ChatBubble uses role prop for speaker identity
              <ChatBubble
                role="ai"
                agent="UrbanMatch AI"
                thinking={false}
                className="!max-w-[92%] !p-3 !text-xs"
              >
                <WibblingSpinner
                  verbs={THINKING_VERBS}
                  verbInterval={2000}
                  className="!text-xs"
                />
              </ChatBubble>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void send();
            }}
            className="flex gap-2 border-t border-border p-3"
          >
            <Input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about rooms..."
              aria-label="Ask UrbanMatch Assistant"
              disabled={loading}
              maxLength={4000}
            />
            <Button
              type="submit"
              size="icon"
              disabled={loading || !input.trim()}
              aria-label="Send question"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}

      <PuiButton
        type="button"
        variant="glow"
        sparkle={!open}
        onClick={() => setOpen((value) => !value)}
        className="!rounded-full !px-4 !py-3 shadow-lg"
        aria-label={open ? "Close housing assistant" : "Open housing assistant"}
        aria-expanded={open}
      >
        {open ? (
          <X className="h-4 w-4" />
        ) : (
          <MessageCircle className="h-4 w-4" />
        )}
        <span className="text-xs font-semibold">
          {open ? "Close" : "Ask AI"}
        </span>
      </PuiButton>
    </div>
  );
}
