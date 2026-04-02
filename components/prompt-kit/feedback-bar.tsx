"use client";

import { cn } from "@/lib/utils";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";

type FeedbackBarProps = {
  className?: string;
  onHelpful?: () => void;
  onNotHelpful?: () => void;
};

export function FeedbackBar({ className, onHelpful, onNotHelpful }: FeedbackBarProps) {
  const [voted, setVoted] = useState<"up" | "down" | null>(null);

  const handleUp = () => {
    setVoted("up");
    onHelpful?.();
  };

  const handleDown = () => {
    setVoted("down");
    onNotHelpful?.();
  };

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <button
        type="button"
        onClick={handleUp}
        className={cn(
          "flex size-7 items-center justify-center rounded-md transition-colors",
          voted === "up"
            ? "text-emerald-500"
            : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )}
        aria-label="Utile"
      >
        <ThumbsUp className="size-3.5" />
      </button>
      <button
        type="button"
        onClick={handleDown}
        className={cn(
          "flex size-7 items-center justify-center rounded-md transition-colors",
          voted === "down"
            ? "text-destructive"
            : "text-muted-foreground hover:text-foreground hover:bg-accent"
        )}
        aria-label="Non utile"
      >
        <ThumbsDown className="size-3.5" />
      </button>
    </div>
  );
}
