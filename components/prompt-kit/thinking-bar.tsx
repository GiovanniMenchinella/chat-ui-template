"use client";

import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { TextShimmer } from "./text-shimmer";

type ThinkingBarProps = {
  className?: string;
  text?: string;
  onStop?: () => void;
  stopLabel?: string;
  onClick?: () => void;
};

export function ThinkingBar({
  className,
  text = "Sto pensando...",
  onStop,
  stopLabel = "Rispondi ora",
  onClick,
}: ThinkingBarProps) {
  return (
    <div className={cn("flex w-full items-center justify-between py-1", className)}>
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="flex items-center gap-1 text-sm transition-opacity hover:opacity-80"
        >
          <TextShimmer className="font-medium text-sm">{text}</TextShimmer>
          <ChevronRight className="text-muted-foreground size-4" />
        </button>
      ) : (
        <TextShimmer className="cursor-default font-medium text-sm">{text}</TextShimmer>
      )}
      {onStop && (
        <button
          onClick={onStop}
          type="button"
          className="text-muted-foreground hover:text-foreground border-muted-foreground/50 hover:border-foreground border-b border-dotted text-xs transition-colors"
        >
          {stopLabel}
        </button>
      )}
    </div>
  );
}
