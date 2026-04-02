"use client";

import { useState, useRef, useEffect } from "react";
import { isToday, isYesterday, subWeeks, subMonths } from "date-fns";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface Conversation {
  id: string;
  title: string;
  updated_at: string;
}

interface ConversationSidebarProps {
  agentId: string;
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}

type GroupedConversations = {
  today: Conversation[];
  yesterday: Conversation[];
  lastWeek: Conversation[];
  lastMonth: Conversation[];
  older: Conversation[];
};

function groupByDate(convs: Conversation[]): GroupedConversations {
  const now = new Date();
  const oneWeekAgo = subWeeks(now, 1);
  const oneMonthAgo = subMonths(now, 1);

  return convs.reduce(
    (acc, conv) => {
      const d = new Date(conv.updated_at);
      if (isToday(d)) acc.today.push(conv);
      else if (isYesterday(d)) acc.yesterday.push(conv);
      else if (d > oneWeekAgo) acc.lastWeek.push(conv);
      else if (d > oneMonthAgo) acc.lastMonth.push(conv);
      else acc.older.push(conv);
      return acc;
    },
    { today: [], yesterday: [], lastWeek: [], lastMonth: [], older: [] } as GroupedConversations
  );
}

function ConvItem({
  conv,
  isActive,
  onSelect,
  onDelete,
  onRename,
}: {
  conv: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: (title: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(conv.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const commitRename = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== conv.title) {
      onRename(trimmed);
    } else {
      setEditValue(conv.title);
    }
    setIsEditing(false);
  };

  return (
    <div
      className={cn(
        "group relative flex items-center rounded-lg transition-colors",
        isActive
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "hover:bg-sidebar-accent/50 text-sidebar-foreground/60 hover:text-sidebar-foreground"
      )}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          value={editValue}
          onChange={(e) => setEditValue(e.target.value)}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitRename();
            if (e.key === "Escape") { setEditValue(conv.title); setIsEditing(false); }
          }}
          className="flex-1 min-w-0 px-3 py-2 text-xs bg-transparent outline-none border border-ring/40 rounded-lg text-foreground"
        />
      ) : (
        <button
          onClick={onSelect}
          className="flex-1 min-w-0 text-left px-3 py-2.5"
        >
          <p className={cn(
            "text-xs font-medium truncate leading-snug",
            isActive ? "text-sidebar-accent-foreground" : "text-sidebar-foreground"
          )}>
            {conv.title}
          </p>
        </button>
      )}

      {!isEditing && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "shrink-0 mr-1 size-6 flex items-center justify-center rounded-md",
                "text-sidebar-foreground/0 group-hover:text-sidebar-foreground/50",
                "hover:text-sidebar-foreground hover:bg-sidebar-accent transition-all",
                isActive && "text-sidebar-foreground/50"
              )}
              onClick={(e) => e.stopPropagation()}
            >
              <svg className="size-3.5" fill="currentColor" viewBox="0 0 16 16">
                <circle cx="8" cy="3" r="1.5" />
                <circle cx="8" cy="8" r="1.5" />
                <circle cx="8" cy="13" r="1.5" />
              </svg>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" align="start" className="w-40">
            <DropdownMenuItem onClick={() => setIsEditing(true)}>
              <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Rename
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={onDelete}
            >
              <svg className="size-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

function GroupSection({ label, convs, selectedId, onSelect, onDelete, onRename }: {
  label: string;
  convs: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
}) {
  if (convs.length === 0) return null;
  return (
    <div className="mb-4">
      <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/30">
        {label}
      </p>
      <div className="space-y-0.5">
        {convs.map((conv) => (
          <ConvItem
            key={conv.id}
            conv={conv}
            isActive={conv.id === selectedId}
            onSelect={() => onSelect(conv.id)}
            onDelete={() => onDelete(conv.id)}
            onRename={(title) => onRename(conv.id, title)}
          />
        ))}
      </div>
    </div>
  );
}

export default function ConversationSidebar({
  conversations,
  selectedId,
  onSelect,
  onNew,
  onDelete,
  onRename,
}: ConversationSidebarProps) {
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? conversations.filter((c) =>
        c.title.toLowerCase().includes(search.toLowerCase())
      )
    : conversations;

  const grouped = groupByDate(filtered);

  const handleDelete = async (id: string) => {
    const t = toast.loading("Deleting...");
    try {
      const res = await fetch(`/api/offer-agent/conversations/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      onDelete(id);
      toast.success("Chat deleted", { id: t });
    } catch {
      toast.error("Failed to delete", { id: t });
    }
  };

  const handleRename = async (id: string, title: string) => {
    try {
      const res = await fetch(`/api/offer-agent/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error();
      onRename(id, title);
    } catch {
      toast.error("Failed to rename");
    }
  };

  const isEmpty = conversations.length === 0;
  const noResults = !isEmpty && filtered.length === 0;

  return (
    <aside className="w-[260px] shrink-0 flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      {/* Header */}
      <div className="h-14 flex items-center justify-between px-3 border-b border-sidebar-border shrink-0">
        <span className="text-sm font-semibold text-sidebar-foreground/80 px-1">Chats</span>
        <button
          onClick={onNew}
          className={cn(
            "size-8 flex items-center justify-center rounded-md",
            "text-sidebar-foreground/50 hover:text-sidebar-foreground",
            "hover:bg-sidebar-accent transition-colors"
          )}
          title="New chat"
        >
          <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
              d="M11 4H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      </div>

      {/* Search */}
      <div className="px-2 py-2 border-b border-sidebar-border shrink-0">
        <div className="relative flex items-center">
          <svg className="absolute left-2.5 size-3.5 text-sidebar-foreground/30 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cerca chat..."
            className="w-full bg-sidebar-accent/50 text-xs text-sidebar-foreground placeholder:text-sidebar-foreground/30 rounded-md pl-7 pr-3 py-1.5 outline-none focus:ring-1 focus:ring-ring/40 border border-transparent focus:border-ring/30 transition-all"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 text-sidebar-foreground/30 hover:text-sidebar-foreground transition-colors"
            >
              <svg className="size-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto py-3 px-2">
        {isEmpty ? (
          <p className="px-3 py-8 text-center text-xs text-sidebar-foreground/30 leading-relaxed">
            Your conversations<br />will appear here
          </p>
        ) : noResults ? (
          <p className="px-3 py-8 text-center text-xs text-sidebar-foreground/30 leading-relaxed">
            Nessuna chat trovata
          </p>
        ) : (
          <>
            <GroupSection label="Today" convs={grouped.today} selectedId={selectedId} onSelect={onSelect} onDelete={handleDelete} onRename={handleRename} />
            <GroupSection label="Yesterday" convs={grouped.yesterday} selectedId={selectedId} onSelect={onSelect} onDelete={handleDelete} onRename={handleRename} />
            <GroupSection label="Last 7 days" convs={grouped.lastWeek} selectedId={selectedId} onSelect={onSelect} onDelete={handleDelete} onRename={handleRename} />
            <GroupSection label="Last 30 days" convs={grouped.lastMonth} selectedId={selectedId} onSelect={onSelect} onDelete={handleDelete} onRename={handleRename} />
            <GroupSection label="Older" convs={grouped.older} selectedId={selectedId} onSelect={onSelect} onDelete={handleDelete} onRename={handleRename} />
          </>
        )}
      </div>
    </aside>
  );
}
