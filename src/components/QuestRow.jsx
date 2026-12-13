import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export default function QuestRow({ quest }) {
  const pct = Math.min(100, Math.round(((quest.progress || 0) / quest.target) * 100));
  return (
    <div className={cn("rounded-[20px] border p-3.5", quest.done ? "border-primary/40 bg-primary/5" : "border-border bg-card")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold leading-snug">{quest.title}</p>
          <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            {quest.period === "weekly" ? "Weekly" : "Daily"} · {quest.metric}
          </p>
        </div>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
            quest.done ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
          )}
        >
          {quest.done ? <Check className="h-3 w-3" /> : null}+{quest.xp_reward} XP
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
          {Math.min(quest.progress || 0, quest.target)}/{quest.target}
        </span>
      </div>
    </div>
  );
}