"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/hooks/useStreamChat";
import { Markdown } from "@/components/prompt-kit/markdown";
import { FeedbackBar } from "@/components/prompt-kit/feedback-bar";

function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={copy} className={cn(
      "flex items-center gap-1 text-[11px] px-2 py-1 rounded-md transition-colors",
      "text-muted-foreground hover:text-foreground hover:bg-accent", className
    )}>
      {copied ? (
        <><svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>Copiato</>
      ) : (
        <><svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>Copia</>
      )}
    </button>
  );
}

function EditableUserMessage({ content, onEdit }: { content: string; onEdit: (v: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(content);

  const confirm = () => {
    if (value.trim() && value !== content) onEdit(value.trim());
    else setValue(content);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex flex-col items-end gap-2 w-full max-w-[80%] ml-auto">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); confirm(); }
            if (e.key === "Escape") { setValue(content); setEditing(false); }
          }}
          autoFocus
          className="w-full rounded-2xl rounded-br-sm border border-ring/50 bg-secondary text-foreground text-[13px] leading-[1.65] px-3.5 py-2.5 resize-none outline-none min-h-[60px]"
        />
        <div className="flex gap-2">
          <button onClick={() => { setValue(content); setEditing(false); }} className="text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:bg-accent transition-colors">Annulla</button>
          <button onClick={confirm} className="text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-colors">Invia</button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-end group message-in">
      <div className="flex items-end gap-1.5">
        <button
          onClick={() => setEditing(true)}
          className="opacity-0 group-hover:opacity-100 transition-opacity mb-1 text-muted-foreground/60 hover:text-muted-foreground"
          title="Modifica"
        >
          <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <div className={cn(
          "max-w-[80%] break-words rounded-2xl rounded-br-sm",
          "bg-secondary text-secondary-foreground border border-border/30",
          "px-3.5 py-2.5 text-[13px] leading-[1.65] shadow-sm whitespace-pre-wrap"
        )}>
          {content}
        </div>
      </div>
    </div>
  );
}

interface MessageBubbleProps {
  message: ChatMessage;
  isLastAssistant?: boolean;
  onEdit?: (newContent: string) => void;
}

export function MessageBubble({ message, isLastAssistant, onEdit }: MessageBubbleProps) {
  if (message.role === "user") {
    return (
      <EditableUserMessage
        content={message.content}
        onEdit={onEdit ?? (() => {})}
      />
    );
  }

  return (
    <div className="flex gap-3 items-start message-in group">
      {/* Avatar */}
      <div className="size-7 rounded-full bg-muted border border-border/50 flex items-center justify-center shrink-0 mt-0.5">
        <svg className="size-3.5 text-muted-foreground" viewBox="0 0 16 16" fill="currentColor">
          <path d="M8 1a7 7 0 100 14A7 7 0 008 1zM6.5 6.5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zM8 11a3 3 0 01-2.12-.88.5.5 0 01.71-.71A2 2 0 0010 9a.5.5 0 011 0 3 3 0 01-3 2z" />
        </svg>
      </div>

      <div className="flex-1 min-w-0 space-y-1.5">
        {message.content ? (
          <>
            <Markdown
              id={message.id}
              className={cn(
                "text-[13px] leading-[1.75] text-foreground",
                "[&_p]:mb-3 [&_p:last-child]:mb-0",
                "[&_ul]:mb-3 [&_ul]:pl-5 [&_ul]:list-disc [&_ul]:space-y-1",
                "[&_ol]:mb-3 [&_ol]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-1",
                "[&_li]:leading-relaxed",
                "[&_h1]:text-base [&_h1]:font-semibold [&_h1]:mb-2 [&_h1]:mt-4",
                "[&_h2]:text-sm [&_h2]:font-semibold [&_h2]:mb-2 [&_h2]:mt-3",
                "[&_h3]:text-sm [&_h3]:font-semibold [&_h3]:mb-1.5 [&_h3]:mt-3",
                "[&_strong]:font-semibold [&_strong]:text-foreground",
                "[&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-3 [&_blockquote]:text-muted-foreground [&_blockquote]:my-2 [&_blockquote]:italic",
                "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:opacity-80",
                "[&_hr]:border-border [&_hr]:my-4",
                "[&_table]:w-full [&_table]:text-sm [&_table]:border-collapse [&_table]:my-3",
                "[&_th]:text-left [&_th]:font-medium [&_th]:px-3 [&_th]:py-2 [&_th]:border-b [&_th]:border-border",
                "[&_td]:px-3 [&_td]:py-2 [&_td]:border-b [&_td]:border-border/50",
                isLastAssistant && "after:inline-block after:w-0.5 after:h-[1em] after:bg-foreground/60 after:ml-0.5 after:animate-pulse after:align-middle"
              )}
            >
              {message.content}
            </Markdown>
            <div className="flex items-center gap-1 -ml-1 opacity-0 group-hover:opacity-100 transition-opacity pt-0.5">
              <CopyButton text={message.content} />
              <div className="w-px h-4 bg-border/50 mx-0.5" />
              <FeedbackBar />
            </div>
          </>
        ) : isLastAssistant ? (
          <div className="flex gap-1 items-center h-6">
            {[0, 150, 300].map((delay) => (
              <span key={delay} className="size-1.5 rounded-full bg-muted-foreground"
                style={{ animation: `thinking-dot 1.4s ease-in-out ${delay}ms infinite` }} />
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
