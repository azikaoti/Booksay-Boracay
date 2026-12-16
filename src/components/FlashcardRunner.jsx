import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export default function FlashcardRunner({ cards = [], onMaster, onFinish }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[index];
  if (!card) return null;

  const next = () => {
    setFlipped(false);
    if (index + 1 >= cards.length) onFinish?.();
    else setIndex((i) => i + 1);
  };

  const gotIt = () => {
    if (!card.mastered) onMaster?.(card.id);
    next();
  };

  return (
    <div>
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${Math.round(((index + 1) / cards.length) * 100)}%` }}
          />
        </div>
        <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
          {index + 1}/{cards.length}
        </span>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className={cn(
          "sb-press mt-4 flex min-h-[220px] w-full flex-col items-center justify-center gap-2 rounded-[28px] border p-6 text-center transition-colors",
          flipped ? "border-primary bg-primary/8" : "border-border bg-card",
        )}
      >
        <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
          {flipped ? "Answer" : "Tap to flip"}
        </span>
        <span className={cn("text-[17px] font-semibold leading-snug", flipped ? "text-foreground" : "text-foreground")}>
          {flipped ? card.back : card.front}
        </span>
        {card.mastered ? <span className="mt-1 text-[10px] font-bold text-primary">mastered ✓</span> : null}
      </button>

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={next}
          className="sb-press flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-border bg-card py-3 text-[13px] font-bold text-muted-foreground"
        >
          <RotateCcw className="h-4 w-4" /> Again
        </button>
        <button
          type="button"
          onClick={gotIt}
          className="sb-press flex-1 rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
        >
          Got it
        </button>
      </div>
    </div>
  );
}