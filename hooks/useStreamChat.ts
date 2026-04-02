"use client";

import { useState, useCallback, useRef, type RefObject } from "react";
import type { AttachedFile } from "@/components/Chat/ChatInput";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  attachments?: { name: string; type: string }[];
}

interface UseStreamChatOptions {
  api: string;
  agentId: string;
  conversationIdRef: RefObject<string | null>;
  onConversationCreated?: (id: string) => void;
  onFinish?: () => void;
}

export function useStreamChat({
  api,
  agentId,
  conversationIdRef,
  onConversationCreated,
  onFinish,
}: UseStreamChatOptions) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);

  const setMessagesAndRef = useCallback((updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setMessages((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      messagesRef.current = next;
      return next;
    });
  }, []);

  // Core streaming function — sends a history + a new user message to the API
  const stream = useCallback(async (
    history: ChatMessage[],
    newUserText: string,
    attachments: AttachedFile[] = [],
    assistantId: string
  ) => {
    abortRef.current = new AbortController();
    setIsLoading(true);

    try {
      const res = await fetch(api, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId,
          conversationId: conversationIdRef.current,
          messages: history.map((m) => ({ role: m.role, content: m.content })),
          newMessage: newUserText,
          attachments,
        }),
        signal: abortRef.current.signal,
      });

      const newConvId = res.headers.get("x-conversation-id");
      if (newConvId && !conversationIdRef.current) {
        onConversationCreated?.(newConvId);
      }

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      if (!res.body) throw new Error("No response body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessagesAndRef((prev) =>
          prev.map((m) => m.id === assistantId ? { ...m, content: m.content + chunk } : m)
        );
      }

      onFinish?.();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setMessagesAndRef((prev) =>
          prev.map((m) => m.id === assistantId
            ? { ...m, content: "Si è verificato un errore. Riprova." }
            : m
          )
        );
      }
    } finally {
      setIsLoading(false);
    }
  }, [api, agentId, conversationIdRef, onConversationCreated, onFinish, setMessagesAndRef]);

  // Send a new message
  const sendMessage = useCallback(async (text: string, attachments: AttachedFile[] = []) => {
    if ((!text.trim() && !attachments.length) || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      attachments: attachments.map((a) => ({ name: a.name, type: a.type })),
    };
    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = { id: assistantId, role: "assistant", content: "" };

    const history = messagesRef.current;
    setMessagesAndRef((prev) => [...prev, userMsg, assistantMsg]);

    await stream(history, text, attachments, assistantId);
  }, [isLoading, stream, setMessagesAndRef]);

  // Regenerate the last assistant response
  const regenerate = useCallback(async () => {
    if (isLoading) return;
    const current = messagesRef.current;

    // Find last user message
    const lastUserIdx = [...current].reverse().findIndex((m) => m.role === "user");
    if (lastUserIdx === -1) return;
    const userMsgIdx = current.length - 1 - lastUserIdx;
    const lastUserMsg = current[userMsgIdx];

    // History is everything before the last user message
    const history = current.slice(0, userMsgIdx);

    // Replace everything after history with user msg + empty assistant
    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = { id: assistantId, role: "assistant", content: "" };
    setMessagesAndRef([...history, lastUserMsg, assistantMsg]);

    await stream(history, lastUserMsg.content, [], assistantId);
  }, [isLoading, stream, setMessagesAndRef]);

  // Edit a user message — resend from that point
  const editMessage = useCallback(async (messageId: string, newContent: string) => {
    if (isLoading) return;
    const current = messagesRef.current;
    const idx = current.findIndex((m) => m.id === messageId);
    if (idx === -1) return;

    const history = current.slice(0, idx);
    const editedMsg: ChatMessage = { ...current[idx], content: newContent };
    const assistantId = crypto.randomUUID();
    const assistantMsg: ChatMessage = { id: assistantId, role: "assistant", content: "" };

    setMessagesAndRef([...history, editedMsg, assistantMsg]);
    await stream(history, newContent, [], assistantId);
  }, [isLoading, stream, setMessagesAndRef]);

  const setMessagesExternal = useCallback((msgs: ChatMessage[]) => {
    messagesRef.current = msgs;
    setMessages(msgs);
  }, []);

  const stop = useCallback(() => { abortRef.current?.abort(); }, []);

  return { messages, isLoading, sendMessage, regenerate, editMessage, setMessages: setMessagesExternal, stop };
}
