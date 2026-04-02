"use client";

import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

type ScrollButtonProps = {
  isAtBottom: boolean;
  onClick: () => void;
  className?: string;
};

export function ScrollButton({ isAtBottom, onClick, className }: ScrollButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "absolute bottom-4 left-1/2 -translate-x-1/2 z-10",
        "size-8 rounded-full border border-border bg-card/90 backdrop-blur-sm shadow-md",
        "flex items-center justify-center transition-all duration-200",
        isAtBottom
          ? "pointer-events-none translate-y-4 scale-90 opacity-0"
          : "translate-y-0 scale-100 opacity-100",
        className
      )}
    >
      <ChevronDown className="size-4 text-muted-foreground" />
    </button>
  );
}
