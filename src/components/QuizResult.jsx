import { Link } from "@tanstack/react-router";
import { Flame, Sparkles } from "lucide-react";
import Kubo from "@/components/Kubo";

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


export default function QuizResult({ percent = 0, correct = 0, total = 0, xp = 0, streak = 0, onRetry, backTo = "/", backLabel = "Done" }) {
  const passed = percent >= 60;
  return (
    <div className="sb-pop rounded-[28px] border border-border bg-card p-6 text-center shadow-sm" data-sb-day-hero="true">
      <div className="flex justify-center">
        <Kubo size={96} mood={passed ? "cheer" : "happy"} />
      </div>
      <h2 className="mt-2 text-2xl font-bold">{percent}%</h2>
      <p className="text-[12px] font-medium text-muted-foreground">
        {correct} of {total} correct
      </p>

      <div className="mt-4 flex items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-[12px] font-bold text-primary">
          <Sparkles className="h-3.5 w-3.5" /> +{xp} XP
        </span>
        {streak > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-[12px] font-bold text-secondary-foreground">
            <Flame className="h-3.5 w-3.5" /> {streak} day streak
          </span>
        ) : null}
      </div>

      <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
        {passed
          ? "Lesson mastered. The next topic just unlocked for you."
          : "Almost there. Review the key points and try once more to unlock the next lesson."}
      </p>

      <div className="mt-5 space-y-2">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="sb-press w-full rounded-2xl bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white border border-amber-300/60 shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] py-3 text-sm font-bold text-primary-foreground"
          >
            Try again
          </button>
        ) : null}
        <Link
          to={backTo}
          className="sb-press block w-full rounded-2xl border border-border bg-secondary py-3 text-sm font-bold text-secondary-foreground"
        >
          {backLabel}
        </Link>
      </div>
    </div>
  );
}