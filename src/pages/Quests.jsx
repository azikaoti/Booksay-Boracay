import { useEffect, useState } from "react";
import { Flame, Hourglass, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuestRow from "@/components/QuestRow";
import { loadPlayerState, subscribePlayerState } from "@/data/progressStore";

export default function Quests() {
  const [data, setData] = useState(() => loadPlayerState());

  useEffect(() => {
    setData(loadPlayerState());
    return subscribePlayerState(setData);
  }, []);

  const quests = data?.quests || [];
  const daily = quests.filter((q) => q.period === "daily");
  const weekly = quests.filter((q) => q.period === "weekly");

  return (
    <div
      data-page="quests"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Quests" subtitle="Small goals, real progress" back="/" />

      <div className="px-4 pt-5">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: Flame, label: "Streak", value: `${data?.profile?.streak || 0}d` },
            { icon: Sparkles, label: "Total XP", value: data?.profile?.xp || 0 },
            { icon: Hourglass, label: "Focus", value: `${data?.profile?.focus_minutes || 0}m` },
          ].map((s) => (
            <div
              key={s.label}
              className="rounded-[20px] border border-pink-200/90 bg-white/95 p-3 text-center text-[#3b0720] shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none"
            >
              <s.icon className="mx-auto h-4 w-4 text-[#db1468] dark:text-amber-300" />
              <p className="mt-1 truncate text-[13.5px] font-extrabold">{s.value}</p>
              <p className="text-[9.5px] font-bold uppercase tracking-wide text-[#831843] dark:text-sky-200/75">
                {s.label}
              </p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 px-1 text-[13px] font-extrabold text-[#3b0720] dark:text-slate-100">
          Today
        </h2>
        <div className="mt-2 space-y-2.5">
          {daily.map((q) => (
            <QuestRow key={q.id} quest={q} />
          ))}
        </div>

        <h2 className="mt-6 px-1 text-[13px] font-extrabold text-[#3b0720] dark:text-slate-100">
          This week
        </h2>
        <div className="mt-2 space-y-2.5">
          {weekly.map((q) => (
            <QuestRow key={q.id} quest={q} />
          ))}
        </div>

        <p className="mt-5 rounded-2xl border border-pink-200 bg-[#ffe4ef]/90 p-3.5 text-[11px] font-medium leading-relaxed text-[#831843] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-sky-200/80">
          Quests reset every day and every Monday. Finish them to stack bonus XP on top of your lesson XP.
        </p>
      </div>
    </div>
  );
}
