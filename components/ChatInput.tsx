"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import { cn } from "@/lib/utils";

export interface AttachedFile {
  name: string;
  type: string;
  base64: string;
  size: number;
}

interface ChatInputProps {
  input: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent, attachments?: AttachedFile[]) => void;
  onStop?: () => void;
  disabled: boolean;
  isLoading: boolean;
  placeholder?: string;
}

const ACCEPTED = ".pdf,.txt,.md,.csv,.doc,.docx";
const MAX_SIZE_MB = 10;

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip the data URL prefix (e.g. "data:application/pdf;base64,")
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ChatInput({
  input,
  onChange,
  onSubmit,
  onStop,
  disabled,
  isLoading,
  placeholder = "Send a message...",
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [attachments, setAttachments] = useState<AttachedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const adjustHeight = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, []);

  useEffect(() => { adjustHeight(); }, [input, adjustHeight]);

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files);
    const results: AttachedFile[] = [];
    for (const file of arr) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        alert(`${file.name} supera ${MAX_SIZE_MB}MB`);
        continue;
      }
      const base64 = await fileToBase64(file);
      results.push({ name: file.name, type: file.type, base64, size: file.size });
    }
    setAttachments((prev) => [...prev, ...results]);
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && !isLoading && (input.trim() || attachments.length)) {
        onSubmit(e as unknown as React.FormEvent, attachments);
        setAttachments([]);
      }
    }
  };

  const handleSubmitClick = (e: React.FormEvent) => {
    if (!disabled && !isLoading && (input.trim() || attachments.length)) {
      onSubmit(e, attachments);
      setAttachments([]);
    }
  };

  const canSubmit = (input.trim().length > 0 || attachments.length > 0) && !disabled;

  return (
    <div
      className="px-4 pb-5 pt-2"
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="mx-auto max-w-3xl">
        <div className={cn(
          "relative flex flex-col rounded-2xl border bg-card shadow-sm transition-all",
          "focus-within:border-ring/40 focus-within:shadow-md",
          isDragging ? "border-primary/50 bg-primary/5" : isLoading ? "border-border/80" : "border-border/60"
        )}>

          {/* Attached files */}
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 px-4 pt-3">
              {attachments.map((f, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-muted rounded-lg px-2.5 py-1.5 text-xs text-foreground max-w-[180px]">
                  <svg className="size-3 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span className="truncate">{f.name}</span>
                  <button onClick={() => setAttachments((prev) => prev.filter((_, j) => j !== i))} className="shrink-0 text-muted-foreground hover:text-foreground">
                    <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          <textarea
            ref={textareaRef}
            value={input}
            onChange={onChange}
            onKeyDown={handleKeyDown}
            placeholder={isDragging ? "Rilascia il file qui..." : placeholder}
            rows={1}
            disabled={disabled && !isLoading}
            className={cn(
              "w-full resize-none bg-transparent px-4 pt-3.5 pb-12",
              "text-sm text-foreground placeholder:text-muted-foreground/60",
              "outline-none border-none ring-0 max-h-[200px] leading-relaxed",
              "disabled:opacity-50"
            )}
          />

          {/* Bottom toolbar */}
          <div className="absolute bottom-0 inset-x-0 flex items-center justify-between px-3 pb-2.5">
            <div className="flex items-center gap-1">
              {/* Attach button */}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className={cn(
                  "size-7 flex items-center justify-center rounded-lg transition-colors",
                  "text-muted-foreground/50 hover:text-muted-foreground hover:bg-muted"
                )}
                title="Allega documento"
              >
                <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>
              <input ref={fileRef} type="file" accept={ACCEPTED} multiple onChange={handleFileChange} className="hidden" />
              <p className="text-[10px] text-muted-foreground/30 select-none ml-1">
                Invio · Shift+Invio per andare a capo
              </p>
            </div>

            {isLoading ? (
              <button
                type="button"
                onClick={onStop}
                className={cn(
                  "flex items-center gap-1.5 px-3 h-7 rounded-lg text-xs font-medium",
                  "bg-secondary hover:bg-accent text-foreground border border-border/60 transition-colors"
                )}
              >
                <svg className="size-3 fill-current" viewBox="0 0 12 12">
                  <rect x="2" y="2" width="8" height="8" rx="1.5" />
                </svg>
                Stop
              </button>
            ) : (
              <button
                type="submit"
                onClick={handleSubmitClick}
                disabled={!canSubmit}
                className={cn(
                  "size-7 flex items-center justify-center rounded-lg transition-all",
                  canSubmit
                    ? "bg-primary text-primary-foreground hover:opacity-90 shadow-sm"
                    : "bg-muted text-muted-foreground cursor-not-allowed"
                )}
              >
                <svg className="size-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12V4M4 8l4-4 4 4" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
