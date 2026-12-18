import { useState } from "react";
import { Flame, Hourglass, Sparkles } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuestRow from "@/components/QuestRow";

const INITIAL_DASHBOARD = {
  profile: {
    streak: 3,
    xp: 180,
    focus_minutes: 24,
  },
  quests: [
    {
      id: "d1",
      period: "daily",
      title: "Finish 1 lesson",
      progress: 1,
      target: 1,
      xp_reward: 25,
    },
    {
      id: "d2",
      period: "daily",
      title: "Master 5 flashcards",
      progress: 3,
      target: 5,
      xp_reward: 20,
    },
    {
      id: "d3",
      period: "daily",
      title: "Play a word game",
      progress: 0,
      target: 1,
      xp_reward: 15,
    },
    {
      id: "w1",
      period: "weekly",
      title: "Complete 4 lessons this week",
      progress: 2,
      target: 4,
      xp_reward: 75,
    },
    {
      id: "w2",
      period: "weekly",
      title: "Log 60 focus minutes",
      progress: 24,
      target: 60,
      xp_reward: 60,
    },
  ],
};

export default function Quests() {
  const [data] = useState(INITIAL_DASHBOARD);
  const quests = data?.quests || [];
  const daily = quests.filter((q) => q.period === "daily");
  const weekly = quests.filter((q) => q.period === "weekly");

  return (
    <div className="pb-8">
      <PageHeader title="Quests" subtitle="Small goals, real progress" back="/" />

      <div className="px-5 pt-5">
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Flame, label: "Streak", value: `${data?.profile?.streak || 0}d` },
            { icon: Sparkles, label: "Total XP", value: data?.profile?.xp || 0 },
            { icon: Hourglass, label: "Focus", value: `${data?.profile?.focus_minutes || 0}m` },
          ].map((s) => (
            <div key={s.label} className="rounded-[20px] border border-border bg-card p-3 text-center">
              <s.icon className="mx-auto h-4 w-4 text-primary" />
              <p className="mt-1 truncate text-[13px] font-bold">{s.value}</p>
              <p className="text-[9.5px] uppercase tracking-wide text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 text-[13px] font-bold">Today</h2>
        <div className="mt-2 space-y-2">
          {daily.map((q) => (
            <QuestRow key={q.id} quest={q} />
          ))}
        </div>

        <h2 className="mt-6 text-[13px] font-bold">This week</h2>
        <div className="mt-2 space-y-2">
          {weekly.map((q) => (
            <QuestRow key={q.id} quest={q} />
          ))}
        </div>

        <p className="mt-5 rounded-2xl bg-secondary/60 p-3 text-[11px] leading-relaxed text-secondary-foreground">
          Quests reset every day and every Monday. Finish them to stack bonus XP on top of your lesson XP.
        </p>
      </div>
    </div>
  );
}
