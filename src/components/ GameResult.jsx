import { Link } from "@tanstack/react-router";
import { Sparkles, Target } from "lucide-react";
import Kubo from "@/components/Kubo";

export default function GameResult({ title = "Round complete", score = 0, xp = 0, accuracy = null, best = null, onReplay, backTo = "/games" }) {
  return (
    <div className="sb-pop rounded-[28px] border border-border bg-card p-6 text-center">
      <div className="flex justify-center">
        <Kubo size={92} mood="cheer" />
      </div>
      <h2 className="mt-2 text-lg font-bold">{title}</h2>
      <p className="mt-1 text-3xl font-bold tabular-nums text-primary">{score}</p>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">points</p>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-bold text-primary">
          <Sparkles className="h-3.5 w-3.5" /> +{xp} XP
        </span>
        {accuracy !== null ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-bold text-secondary-foreground">
            <Target className="h-3.5 w-3.5" /> {accuracy}% accurate
          </span>
        ) : null}
        {best !== null ? (
          <span className="rounded-full bg-muted px-3 py-1.5 text-[11px] font-bold text-muted-foreground">best {best}</span>
        ) : null}
      </div>

      <div className="mt-5 space-y-2">
        <button
          type="button"
          onClick={onReplay}
          className="sb-press w-full rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground"
        >
          Play again
        </button>
        <Link
          to={backTo}
          className="sb-press block w-full rounded-2xl border border-border bg-secondary py-3 text-sm font-bold text-secondary-foreground"
        >
          Game lobby
        </Link>
      </div>
    </div>
  );
}