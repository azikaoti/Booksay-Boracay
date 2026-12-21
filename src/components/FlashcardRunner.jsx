import { useState } from "react";
import { RotateCcw, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


export default function FlashcardRunner({ cards = [], onMaster, onFinish }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = cards[index];
  if (!card) return null;

  const frontText = card.front || card.term || card.question || "Front";
  const backText = card.back || card.definition || card.answer || "No answer provided";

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
      {/* Progress bar */}
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-pink-200 dark:bg-sky-950">
          <div
            className="h-full rounded-full bg-[#b80d4f] transition-all duration-300 dark:bg-amber-400"
            style={{ width: `${Math.round(((index + 1) / cards.length) * 100)}%` }}
          />
        </div>
        <span className="text-[11px] font-bold tabular-nums text-[#7a3b55] dark:text-sky-200/75">
          {index + 1}/{cards.length}
        </span>
      </div>

      {/* 3D Flip Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        style={{ perspective: "1000px" }}
        className="mt-4 cursor-pointer select-none outline-none"
      >
        <div
          style={{
            transformStyle: "preserve-3d",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative min-h-[230px] w-full"
        >
          {/* Front Face */}
          <div
            style={{ backfaceVisibility: "hidden" }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl border border-pink-200 bg-white p-6 text-center shadow-sm dark:border-sky-400/20 dark:bg-[#081a45]"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0f6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#b80d4f] dark:bg-[#050f29] dark:text-sky-300">
              <RefreshCw className="h-3 w-3" /> Tap to flip
            </span>
            <p className="mt-1 text-[18px] font-bold leading-snug text-[#1f1224] dark:text-sky-50">
              {frontText}
            </p>
            {card.mastered ? (
              <span className="mt-1 text-[10px] font-bold text-[#b80d4f] dark:text-amber-300">
                Mastered ✓
              </span>
            ) : null}
          </div>

          {/* Back Face */}
          <div
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-[#b80d4f] bg-[#fff5f9] p-6 text-center shadow-sm dark:border-amber-300/60 dark:bg-[#0c2661]"
          >
            <span className="rounded-full bg-[#b80d4f] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white dark:bg-amber-400 dark:text-slate-950">
              Answer
            </span>
            <p className="mt-1 text-[17px] font-semibold leading-snug text-[#1f1224] dark:text-sky-50">
              {backText}
            </p>
            {card.mastered ? (
              <span className="mt-1 text-[10px] font-bold text-[#b80d4f] dark:text-amber-300">
                Mastered ✓
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={next}
          className="sb-press flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-pink-200 bg-white py-3 text-[13px] font-bold text-[#7a3b55] dark:border-sky-400/20 dark:bg-[#081a45] dark:text-sky-200"
        >
          <RotateCcw className="h-4 w-4" /> Again
        </button>
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="sb-press flex items-center justify-center gap-1.5 rounded-xl border border-pink-200 bg-[#ffd4e5] px-4 py-3 text-[13px] font-bold text-[#b80d4f] dark:border-sky-400/20 dark:bg-[#0c2661] dark:text-amber-300"
        >
          <RefreshCw className="h-4 w-4" /> Flip
        </button>
        <button
          type="button"
          onClick={gotIt}
          className="sb-press flex-1 rounded-xl bg-[#b80d4f] py-3 text-[13px] font-bold text-white dark:bg-amber-400 dark:text-slate-950"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
