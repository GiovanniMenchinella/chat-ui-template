"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import type { ChatMessage } from "@/hooks/useStreamChat";
import { MessageBubble } from "./MessageBubble";
import { ThinkingBar } from "@/components/prompt-kit/thinking-bar";
import { ScrollButton } from "@/components/prompt-kit/scroll-button";

interface MessageListProps {
  messages: ChatMessage[];
  isLoading: boolean;
  agentName: string;
  agentIcon: string;
  onSuggestedPrompt?: (prompt: string) => void;
  onRegenerate?: () => void;
  onEditMessage?: (id: string, content: string) => void;
  onStop?: () => void;
}

const SUGGESTED_PROMPTS = [
  "Aiutami a scrivere un'offerta che converte",
  "Qual è la migliore strategia di prezzo?",
  "Scrivi una sales page per il mio corso",
  "Crea una garanzia convincente",
];

function Greeting({ agentName, onSuggestedPrompt }: {
  agentName: string;
  onSuggestedPrompt?: (p: string) => void;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 pb-20 pointer-events-none">
      <div className="pointer-events-auto w-full max-w-xl text-center space-y-2 fade-in">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground">
          Come posso aiutarti?
        </h1>
        <p className="text-sm text-muted-foreground">{agentName} — powered by Claude</p>
      </div>
      {onSuggestedPrompt && (
        <div className="pointer-events-auto mt-8 flex flex-wrap gap-2 justify-center w-full max-w-xl fade-in">
          {SUGGESTED_PROMPTS.map((p) => (
            <button
              key={p}
              onClick={() => onSuggestedPrompt(p)}
              className="px-4 py-2 rounded-full border border-border bg-card text-sm text-muted-foreground hover:text-foreground hover:bg-accent hover:border-border transition-all"
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function RegenerateButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-full hover:bg-accent transition-colors border border-border/50 hover:border-border"
    >
      <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
      Rigenera risposta
    </button>
  );
}

export default function MessageList({
  messages,
  isLoading,
  agentName,
  onSuggestedPrompt,
  onRegenerate,
  onEditMessage,
  onStop,
}: MessageListProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    endRef.current?.scrollIntoView({ behavior });
  }, []);

  // Track scroll position
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setIsAtBottom(scrollHeight - scrollTop - clientHeight < 80);
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  // Auto-scroll when new content arrives, only if already at bottom
  useEffect(() => {
    if (isAtBottom) scrollToBottom("smooth");
  }, [messages, isLoading, isAtBottom, scrollToBottom]);

  const isEmpty = messages.length === 0 && !isLoading;
  const lastMsg = messages.at(-1);
  const showRegenerate = !isLoading && lastMsg?.role === "assistant" && messages.length > 0;
  const showThinking = isLoading && lastMsg?.role !== "assistant";

  return (
    <div className="relative flex-1 overflow-hidden">
      <div ref={containerRef} className="h-full overflow-y-auto bg-background">
        {isEmpty && <Greeting agentName={agentName} onSuggestedPrompt={onSuggestedPrompt} />}

        {!isEmpty && (
          <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-5 px-4 py-6 md:gap-7 md:px-6">
            {messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                isLastAssistant={
                  message.role === "assistant" &&
                  index === messages.length - 1 &&
                  isLoading
                }
                onEdit={message.role === "user"
                  ? (newContent) => onEditMessage?.(message.id, newContent)
                  : undefined
                }
              />
            ))}

            {/* ThinkingBar — while waiting for first token */}
            {showThinking && (
              <div className="flex gap-3 items-start message-in">
                <div className="size-7 rounded-full bg-muted border border-border/50 flex items-center justify-center shrink-0 mt-0.5">
                  <svg className="size-3.5 text-muted-foreground" viewBox="0 0 16 16" fill="currentColor">
                    <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM6.5 6.5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zM8 11a3 3 0 01-2.12-.88.5.5 0 01.71-.71A2 2 0 0010 9a.5.5 0 011 0 3 3 0 01-3 2z" />
                  </svg>
                </div>
                <div className="flex-1 py-0.5">
                  <ThinkingBar onStop={onStop} />
                </div>
              </div>
            )}

            {showRegenerate && onRegenerate && (
              <div className="flex justify-center pb-2 fade-in">
                <RegenerateButton onClick={onRegenerate} />
              </div>
            )}

            <div ref={endRef} className="min-h-6 shrink-0" />
          </div>
        )}
      </div>

      {/* Scroll to bottom button */}
      <ScrollButton isAtBottom={isAtBottom} onClick={() => scrollToBottom("smooth")} />
    </div>
  );
}
