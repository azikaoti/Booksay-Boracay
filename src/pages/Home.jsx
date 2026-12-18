import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronRight,
  Clock,
  Flame,
  Gamepad2,
  Hourglass,
  Layers,
  Medal,
  NotebookPen,
  Sparkles,
  Target,
} from "lucide-react";
import Kubo from "@/components/Kubo";
import BeachScenery from "@/components/BeachScenery";
import Glyph from "@/components/Glyph";
import { useSessionTimer } from "@/context/SessionTimerContext";
import { loadPlayerState, subscribePlayerState } from "@/data/progressStore";

const formatClock = (totalSeconds) => {
  const s = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const TILES = [
  { to: "/practice", icon: Target, label: "Practice", sub: "Quick quizzes", chip: "bg-primary/15 text-primary" },
  { to: "/decks", icon: Layers, label: "Decks", sub: "Flashcards", chip: "bg-accent/15 text-accent" },
  { to: "/notes", icon: NotebookPen, label: "Notes", sub: "Summaries", chip: "bg-palm/15 text-palm" },
  { to: "/focus", icon: Hourglass, label: "Focus", sub: "Pomodoro", chip: "bg-sun/30 text-foreground" },
  { to: "/games", icon: Gamepad2, label: "Games", sub: "Play & learn", chip: "bg-coral/15 text-coral" },
  { to: "/reading", icon: BookOpen, label: "Reading", sub: "Passages", chip: "bg-sea/15 text-sea" },
];

export default function Home() {
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  const { elapsedSeconds } = useSessionTimer();

  useEffect(() => {
    setPlayerState(loadPlayerState());
    return subscribePlayerState(setPlayerState);
  }, []);

  const profile = playerState.profile;
  const xp = profile.xp || 0;
  const level = Math.floor(xp / 100) + 1;
  const levelPct = xp % 100;
  const xpToNext = 100 - levelPct;
  const quests = (playerState.quests || []).filter((q) => q.period === "daily").slice(0, 3);
  const recent = (playerState.attempts || []).slice(0, 3).map((a) => ({
    kind: "quiz",
    label: a.quiz_title,
    sub: `${a.percent}% accuracy · +${a.xp_earned} XP`,
    to: "/practice",
  }));

  return (
    <div className="sb-rise px-5 pb-6 pt-6">
      <header className="sticky top-0 z-20 -mx-5 -mt-6 flex items-center justify-between gap-3 border-b border-border/60 bg-background/95 px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-secondary text-primary ring-1 ring-border">
            <Glyph value={profile.avatar} className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">Welcome back</p>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold leading-tight">{profile.display_name}</h1>
              <span className="sb-baybayin rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-primary">
                ᜊᜓᜇᜃᜌ᜔
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1.5">
          <Clock className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-[11px] font-semibold tabular-nums text-foreground">{formatClock(elapsedSeconds)}</span>
        </div>
      </header>

      <section className="relative mt-5 overflow-hidden rounded-[28px] bg-gradient-to-br from-[#ff1e7a] via-[#e91e63] to-[#ff6b8b] p-5 text-primary-foreground shadow-lg shadow-primary/30">
        <BeachScenery />
        <div className="absolute -right-5 -top-7 opacity-30">
          <Kubo size={132} bob={false} />
        </div>
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2.5 py-1 text-[11px] font-bold">
              <Flame className="h-3.5 w-3.5" /> {profile.streak || 0} day streak
            </span>
            <span className="flex items-center gap-1 rounded-full bg-primary-foreground/20 px-2.5 py-1 text-[11px] font-bold">
              <Sparkles className="h-3.5 w-3.5" /> {xp} XP
            </span>
          </div>
          <p className="mt-3 max-w-[62%] text-[13px] font-medium leading-snug text-primary-foreground/90">
            {profile.streak > 0
              ? "Keep the flame alive — one lesson today does it."
              : "Finish a lesson today and light your first flame."}
          </p>
          <div className="mt-4 max-w-[62%]">
            <div className="flex items-baseline justify-between text-[11px] font-semibold text-primary-foreground/85">
              <span>Level {level}</span>
              <span>{xpToNext} XP to go</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-primary-foreground/25">
              <div className="h-full rounded-full bg-primary-foreground transition-all duration-300" style={{ width: `${levelPct}%` }} />
            </div>
          </div>
        </div>
      </section>

      <Link
        to="/learn"
        className="sb-press mt-6 block overflow-hidden rounded-[28px] border border-primary/20 bg-card p-5 shadow-[0_18px_44px_-26px_rgba(222,33,99,0.8)]"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-16 w-16 place-items-center rounded-[22px] bg-gradient-to-br from-primary via-coral to-sun text-primary-foreground shadow-md shadow-primary/25">
            <BookOpen className="h-7 w-7" strokeWidth={2.2} />
          </span>
          <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-primary">
            Start here
          </span>
        </div>
        <div className="mt-3.5 flex items-baseline justify-between gap-2">
          <p className="text-xl font-bold leading-tight">Lessons</p>
          <span className="sb-baybayin text-xs font-semibold text-primary/75">ᜀᜇᜎ᜔</span>
        </div>
        <p className="mt-0.5 text-[12px] text-muted-foreground">
          Grade by grade, term by term — your main study path
        </p>
        <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-primary">
          Open lessons <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      <section className="mt-3 grid grid-cols-2 gap-3 sb-stagger">
        {TILES.map((tile) => (
          <Link
            key={tile.to}
            to={tile.to}
            className="sb-press rounded-[22px] border border-border bg-card p-3 shadow-sm transition-shadow hover:shadow-md"
          >
            <span className={`grid h-9 w-9 place-items-center rounded-xl ${tile.chip}`}>
              <tile.icon className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <p className="mt-2 text-[13px] font-semibold leading-tight">{tile.label}</p>
            <p className="text-[10px] text-muted-foreground">{tile.sub}</p>
          </Link>
        ))}
      </section>

      <Link
        to="/quests"
        className="sb-press mt-3 flex items-center gap-3 rounded-[22px] border border-border bg-card p-3 shadow-sm"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-sun/30 text-foreground">
          <Medal className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold leading-tight">Quests</span>
          <span className="block text-[10px] text-muted-foreground">Daily goals</span>
        </span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-[15px] font-bold">
            <Sparkles className="h-4 w-4 text-primary" /> Today&apos;s quests
          </h2>
          <Link to="/quests" className="text-[11px] font-semibold text-primary">
            See all
          </Link>
        </div>
        <div className="mt-3 space-y-2.5">
          {quests.map((q) => {
            const pct = Math.min(100, Math.round(((q.progress || 0) / q.target) * 100));
            return (
              <div key={q.id} className="rounded-[20px] border border-border bg-card p-3.5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-semibold">{q.title}</p>
                  <span className="shrink-0 rounded-full bg-secondary px-2 py-0.5 text-[10px] font-bold text-secondary-foreground">
                    +{q.xp_reward} XP
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-[10px] font-semibold tabular-nums text-muted-foreground">
                    {Math.min(q.progress || 0, q.target)}/{q.target}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="mt-7">
        <h2 className="text-[15px] font-bold">Recent activity</h2>
        <div className="mt-3 space-y-2">
          {recent.length === 0 ? (
            <Link
              to="/learn"
              className="block rounded-[20px] border border-dashed border-border bg-card/60 p-3.5 text-[12px] text-muted-foreground"
            >
              Nothing yet — open a lesson and it will show up here.
            </Link>
          ) : (
            recent.map((item, i) => (
              <Link
                key={i}
                to={item.to}
                className="sb-press flex items-center gap-3 rounded-[20px] border border-border bg-card p-3"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-secondary text-primary">
                  {item.kind === "quiz" ? <Target className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold">{item.label}</span>
                  <span className="block text-[11px] text-muted-foreground">{item.sub}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
