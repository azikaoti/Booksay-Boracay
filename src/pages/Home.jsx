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
import AppBubblesOverlay from "@/components/AppBubblesOverlay";

const formatClock = (totalSeconds) => {
  const s = Math.max(0, Number(totalSeconds) || 0);
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const readIsDark = () => {
  if (typeof document === "undefined") return false;
  const cls = document.documentElement.classList;
  return cls.contains("dark") || cls.contains("dark-mode");
};

const TILES = [
  { to: "/practice", icon: Target, label: "Practice", sub: "Quick quizzes" },
  { to: "/decks", icon: Layers, label: "Decks", sub: "Flashcards" },
  { to: "/notes", icon: NotebookPen, label: "Notes", sub: "Summaries" },
  { to: "/focus", icon: Hourglass, label: "Focus", sub: "Pomodoro" },
  { to: "/games", icon: Gamepad2, label: "Games", sub: "Play & learn" },
  { to: "/reading", icon: BookOpen, label: "Reading", sub: "Passages" },
];

export default function Home() {
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  const { elapsedSeconds } = useSessionTimer();
  const [isDark, setIsDark] = useState(() => readIsDark());

  useEffect(() => {
    const sync = () => setIsDark(readIsDark());
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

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
    <div data-page="home" className="sb-home sb-rise min-h-full bg-[#fff0f6] px-5 pb-6 pt-6 dark:bg-[#050f29]">
      <AppBubblesOverlay />
      <header className="sticky top-0 z-20 -mx-5 -mt-6 flex items-center justify-between gap-3 border-b border-pink-300 bg-[#fff5f9]/95 px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-md dark:border-sky-400/20 dark:bg-[#050f29]/95">
        <div className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl border border-amber-300/70 bg-gradient-to-br from-[#d91468] to-[#7c0b43] text-amber-200 dark:border-sky-400/25 dark:bg-[#0c2661] dark:bg-none dark:text-amber-300">
            <Glyph value={profile.avatar} className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#8e2458] dark:text-sky-200/70">
              Welcome back
            </p>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold leading-tight text-[#470623] dark:text-sky-50">
                {profile.display_name}
              </h1>
              <span className="sb-baybayin rounded-full border border-pink-300 bg-[#ffd4e5] px-2 py-0.5 text-[11px] font-semibold text-[#9e1254] dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
                ᜊᜓᜇᜃᜌ᜔
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 rounded-full border border-pink-300 bg-white px-2.5 py-1.5 dark:border-sky-400/20 dark:bg-[#081a45]">
          <Clock className="h-3.5 w-3.5 text-[#c2185b] dark:text-amber-300" />
          <span className="text-[11px] font-semibold tabular-nums text-[#470623] dark:text-sky-50">
            {formatClock(elapsedSeconds)}
          </span>
        </div>
      </header>

      <section
        style={{
          background: isDark
            ? "linear-gradient(135deg, #09204a 0%, #071942 55%, #040d21 100%)"
            : "linear-gradient(135deg, #d91468 0%, #a81154 55%, #6e0b43 100%)",
        }}
        className="sb-hero relative mt-5 overflow-hidden rounded-[28px] border border-amber-300/75 p-5 text-white shadow-[0_14px_30px_-14px_rgba(217,20,104,0.8)] dark:border-sky-400/25"
      >
        <BeachScenery />

        <div className="pointer-events-none absolute right-6 top-1.5 z-[4] opacity-100 sb-hero-kubo-slot">
          <Kubo size={124} bob={false} mood={isDark ? "sleepy" : "happy"} />
        </div>

        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1 rounded-full border border-amber-200/50 bg-black/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 dark:border-sky-400/25 dark:bg-[#081a45]/80 dark:text-amber-300">
              <Flame className="h-3.5 w-3.5" /> {profile.streak || 0} day streak
            </span>
            <span className="flex items-center gap-1 rounded-full border border-amber-200/50 bg-black/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 dark:border-sky-400/25 dark:bg-[#081a45]/80 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> {xp} XP
            </span>
          </div>
          <p className="mt-3 max-w-[60%] text-[13px] font-medium leading-snug text-white/95">
            {profile.streak > 0
              ? "Keep the flame alive — one lesson today does it."
              : "Finish a lesson today and light your first flame."}
          </p>
          <div className="sb-xp-bar relative z-[12] mt-4 max-w-[60%]">
            <div className="flex items-baseline justify-between text-[11px] font-semibold text-amber-100 dark:text-sky-100">
              <span>Level {level}</span>
              <span className="tabular-nums">{xpToNext} XP to go</span>
            </div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full border border-amber-200/60 bg-black/35 p-[1px] dark:border-sky-300/25 dark:bg-sky-950">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 transition-all duration-300 dark:from-sky-400 dark:via-cyan-300 dark:to-sky-300"
                style={{ width: `${levelPct}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      <Link
        to="/learn"
        className="sb-card sb-press mt-6 block overflow-hidden rounded-[28px] border border-amber-300/75 bg-gradient-to-br from-[#d91468] via-[#a81154] to-[#6e0b43] p-5 text-white shadow-[0_14px_30px_-14px_rgba(217,20,104,0.8)] dark:border-sky-400/22 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="grid h-16 w-16 place-items-center rounded-[22px] border border-amber-200/75 bg-gradient-to-br from-[#780836] to-[#4b0522] text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:bg-none dark:text-amber-300">
            <BookOpen className="h-7 w-7" strokeWidth={2.2} />
          </span>
          <span className="rounded-full border border-amber-200/60 bg-black/25 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-200 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
            Start here
          </span>
        </div>
        <div className="mt-3.5 flex items-baseline justify-between gap-2">
          <p className="text-xl font-bold leading-tight text-white dark:text-sky-50">Lessons</p>
          <span className="sb-baybayin text-xs font-semibold text-amber-200 dark:text-amber-300">ᜀᜇᜎ᜔</span>
        </div>
        <p className="mt-0.5 text-[12px] text-pink-100/90 dark:text-sky-200/75">
          Grade by grade, term by term — your main study path
        </p>
        <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-bold text-amber-200 dark:text-amber-300">
          Open lessons <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </Link>

      <section className="mt-3 grid grid-cols-2 gap-3 sb-stagger">
        {TILES.map((tile) => (
          <Link
            key={tile.to}
            to={tile.to}
            className="sb-card sb-press rounded-[22px] border border-amber-300/65 bg-gradient-to-br from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/80 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
              <tile.icon className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <p className="mt-2 text-[13px] font-semibold leading-tight text-white dark:text-sky-50">{tile.label}</p>
            <p className="text-[10px] text-pink-100/85 dark:text-sky-200/70">{tile.sub}</p>
          </Link>
        ))}
      </section>

      <Link
        to="/quests"
        className="sb-card sb-press mt-3 flex items-center gap-3 rounded-[22px] border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/80 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
          <Medal className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-semibold leading-tight text-white dark:text-sky-50">Quests</span>
          <span className="block text-[10px] text-pink-100/85 dark:text-sky-200/70">Daily goals</span>
        </span>
        <ChevronRight className="h-4 w-4 text-amber-200 dark:text-sky-200/75" />
      </Link>

      <section className="mt-7">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-[15px] font-bold text-[#470623] dark:text-sky-50">
            <Sparkles className="h-4 w-4 text-[#c2185b] dark:text-amber-300" /> Today&apos;s quests
          </h2>
          <Link to="/quests" className="text-[11px] font-semibold text-[#c2185b] dark:text-amber-300">
            See all
          </Link>
        </div>
        <div className="mt-3 space-y-2.5">
          {quests.map((q, idx) => {
            const pct = Math.min(100, Math.round(((q.progress || 0) / q.target) * 100));
            const luminescentRoseFades = [
              "linear-gradient(115deg, rgba(157, 23, 77, 0.72) 0%, rgba(219, 39, 119, 0.56) 52%, rgba(255, 79, 163, 0.44) 100%)",
              "linear-gradient(115deg, rgba(136, 19, 55, 0.74) 0%, rgba(225, 29, 99, 0.54) 55%, rgba(255, 102, 179, 0.42) 100%)",
              "linear-gradient(115deg, rgba(112, 26, 117, 0.72) 0%, rgba(217, 70, 239, 0.48) 54%, rgba(255, 110, 199, 0.40) 100%)",
            ];
            const luminescentDarkFades = [
              "linear-gradient(115deg, rgba(7, 25, 66, 0.82) 0%, rgba(12, 74, 110, 0.62) 52%, rgba(34, 211, 238, 0.34) 100%)",
              "linear-gradient(115deg, rgba(6, 21, 51, 0.84) 0%, rgba(3, 105, 161, 0.58) 55%, rgba(56, 189, 248, 0.36) 100%)",
              "linear-gradient(115deg, rgba(4, 13, 33, 0.86) 0%, rgba(14, 116, 144, 0.54) 54%, rgba(103, 232, 249, 0.32) 100%)",
            ];
            return (
              <div
                key={q.id}
                style={{
                  backgroundImage: isDark
                    ? luminescentDarkFades[idx % luminescentDarkFades.length]
                    : luminescentRoseFades[idx % luminescentRoseFades.length],
                }}
                className="sb-card rounded-[20px] border border-pink-300/75 p-3.5 text-white shadow-[0_0_22px_-6px_rgba(255,46,147,0.45)] backdrop-blur-sm dark:border-cyan-300/35 dark:bg-none dark:text-sky-50 dark:shadow-[0_0_22px_-6px_rgba(34,211,238,0.42)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-semibold text-white dark:text-sky-50">{q.title}</p>
                  <span className="shrink-0 rounded-full border border-pink-200/55 bg-black/25 px-2 py-0.5 text-[10px] font-bold text-pink-100 dark:border-cyan-300/35 dark:bg-[#06183b]/80 dark:text-cyan-200">
                    +{q.xp_reward} XP
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/30 dark:bg-sky-950/90">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-200 via-fuchsia-200 to-white shadow-[0_0_10px_rgba(255,140,205,0.85)] transition-all duration-300 dark:from-sky-400 dark:via-cyan-300 dark:to-cyan-100 dark:shadow-[0_0_10px_rgba(34,211,238,0.75)]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold tabular-nums text-pink-100 dark:text-cyan-100/85">
                    {Math.min(q.progress || 0, q.target)}/{q.target}
                  </span>
                </div>
              </div>
            );
          })}        </div>
      </section>

      <section className="mt-7">
        <h2 className="text-[15px] font-bold text-[#470623] dark:text-sky-50">Recent activity</h2>
        <div className="mt-3 space-y-2">
          {recent.length === 0 ? (
            <Link
              to="/learn"
              className="block rounded-[20px] border border-dashed border-pink-300 bg-white/80 p-3.5 text-[12px] text-[#7c1d4c] dark:border-sky-400/20 dark:bg-[#081a45] dark:text-sky-200/75"
            >
              Nothing yet — open a lesson and it will show up here.
            </Link>
          ) : (
            recent.map((item, i) => (
              <Link
                key={i}
                to={item.to}
                className="sb-card sb-press flex items-center gap-3 rounded-[20px] border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/80 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
                  {item.kind === "quiz" ? <Target className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-semibold text-white dark:text-sky-50">{item.label}</span>
                  <span className="block text-[11px] text-pink-100/85 dark:text-sky-200/70">{item.sub}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-amber-200 dark:text-sky-200/75" />
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
