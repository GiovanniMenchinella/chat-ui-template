"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Toaster } from "sonner";
import { cn } from "@/lib/utils";
import { useStreamChat, type ChatMessage } from "@/hooks/useStreamChat";
import ConversationSidebar, { type Conversation } from "./ConversationSidebar";
import MessageList from "./MessageList";
import ChatInput, { type AttachedFile } from "./ChatInput";

interface ChatPageProps {
  agentId: string;
  agentName: string;
  agentIcon: string;
  placeholder: string;
  experienceId: string;
  initialConversations: Conversation[];
  tokensUsed: number;
  tokensLimit: number;
  plan: string;
}

export default function ChatPage({
  agentId,
  agentName,
  agentIcon,
  placeholder,
  experienceId,
  initialConversations,
}: ChatPageProps) {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const conversationIdRef = useRef<string | null>(null);

  const handleConversationCreated = useCallback((id: string) => {
    conversationIdRef.current = id;
    setConversationId(id);
    setConversations((prev) => [
      { id, title: "New chat", updated_at: new Date().toISOString() },
      ...prev,
    ]);
  }, []);

  const handleStreamFinish = useCallback(async () => {
    const id = conversationIdRef.current;
    if (!id) return;
    try {
      const res = await fetch(`/api/offer-agent/conversations/${id}/title`);
      if (!res.ok) return;
      const { title } = await res.json();
      if (title) {
        setConversations((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title } : c))
        );
      }
    } catch {
      // non-blocking
    }
  }, []);

  const { messages, isLoading, sendMessage, regenerate, editMessage, setMessages, stop } = useStreamChat({
    api: "/api/offer-agent/chat",
    agentId,
    conversationIdRef,
    onConversationCreated: handleConversationCreated,
    onFinish: handleStreamFinish,
  });

  const handleSubmit = useCallback(
    (e: React.FormEvent, attachments?: AttachedFile[]) => {
      e.preventDefault();
      if ((!input.trim() && !attachments?.length) || isLoading) return;
      sendMessage(input, attachments);
      setInput("");
    },
    [input, isLoading, sendMessage]
  );

  const handleNew = useCallback(() => {
    conversationIdRef.current = null;
    setConversationId(null);
    setMessages([]);
    setInput("");
  }, [setMessages]);

  const handleSelect = useCallback(
    async (id: string) => {
      conversationIdRef.current = id;
      setConversationId(id);
      try {
        const res = await fetch(`/api/offer-agent/conversations/${id}/messages`);
        const data = await res.json();
        const mapped: ChatMessage[] = data.map(
          (m: { id: string; role: string; content: string }) => ({
            id: m.id,
            role: m.role as "user" | "assistant",
            content: m.content,
          })
        );
        setMessages(mapped);
      } catch {
        // ignore
      }
    },
    [setMessages]
  );

  const handleDelete = useCallback((id: string) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (conversationIdRef.current === id) {
      conversationIdRef.current = null;
      setConversationId(null);
      setMessages([]);
    }
  }, [setMessages]);

  const handleRename = useCallback((id: string, title: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title } : c))
    );
  }, []);

  const handleSuggestedPrompt = useCallback((prompt: string) => {
    sendMessage(prompt);
  }, [sendMessage]);

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      <Toaster position="top-center" theme="dark" />

      {/* Sidebar */}
      <ConversationSidebar
        agentId={agentId}
        conversations={conversations}
        selectedId={conversationId}
        onSelect={handleSelect}
        onNew={handleNew}
        onDelete={handleDelete}
        onRename={handleRename}
      />

      {/* Main */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <header className="h-14 flex items-center justify-between px-4 border-b border-border shrink-0 bg-background">
          <div className="flex items-center gap-2">
            <Link
              href={`/offer-agent/experiences/${experienceId}`}
              className={cn(
                "size-7 flex items-center justify-center rounded-md",
                "text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
              )}
            >
              <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>
            <span className="text-base leading-none">{agentIcon}</span>
            <span className="text-sm font-semibold text-foreground">{agentName}</span>
          </div>
        </header>

        {/* Messages */}
        <MessageList
          messages={messages}
          isLoading={isLoading}
          agentName={agentName}
          agentIcon={agentIcon}
          onSuggestedPrompt={handleSuggestedPrompt}
          onRegenerate={regenerate}
          onEditMessage={editMessage}
          onStop={stop}
        />

        {/* Input */}
        <ChatInput
          input={input}
          onChange={(e) => setInput(e.target.value)}
          onSubmit={handleSubmit}
          onStop={stop}
          disabled={false}
          isLoading={isLoading}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
}
