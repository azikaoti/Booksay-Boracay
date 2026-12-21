import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Clock,
  Flame,
  Gamepad2,
  Medal,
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
  const htmlCls = document.documentElement.classList;
  const bodyCls = document.body?.classList;
  return (
    htmlCls.contains("dark") ||
    htmlCls.contains("dark-mode") ||
    Boolean(bodyCls && (bodyCls.contains("dark") || bodyCls.contains("dark-mode")))
  );
};

const TILES = [
  { to: "/boost", icon: Brain, label: "Brain Boost", sub: "Recall, cards & notes" },
  { to: "/games", icon: Gamepad2, label: "Games", sub: "Play & learn" },
];

const DAY_QUEST_FADES = [
  "linear-gradient(110deg, #dc1464 0%, #b50a4d 58%, #880537 100%)",
  "linear-gradient(110deg, #e11668 0%, #b80b4f 58%, #8a0538 100%)",
  "linear-gradient(110deg, #d81362 0%, #ae094a 58%, #820434 100%)",
];

const NIGHT_QUEST_FADES = [
  "linear-gradient(110deg, #0b2552 0%, #09355e 56%, #0c4a6e 100%)",
  "linear-gradient(110deg, #09224c 0%, #0a3a5c 56%, #0e5a6d 100%)",
  "linear-gradient(110deg, #0c2756 0%, #0b3966 56%, #114e78 100%)",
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
    if (document.body) {
      obs.observe(document.body, { attributes: true, attributeFilter: ["class"] });
    }
    window.addEventListener("storage", sync);
    return () => {
      obs.disconnect();
      window.removeEventListener("storage", sync);
    };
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

  const pageBackgroundImage = isDark
    ? "radial-gradient(circle at 16% 18%, rgba(56, 189, 248, 0.14) 0%, rgba(14, 165, 233, 0.06) 38%, transparent 65%)," +
      "radial-gradient(circle at 86% 48%, rgba(34, 211, 238, 0.10) 0%, rgba(2, 132, 199, 0.04) 40%, transparent 68%)," +
      "radial-gradient(circle at 38% 85%, rgba(20, 184, 166, 0.10) 0%, transparent 65%)," +
      "linear-gradient(180deg, #06142e 0%, #050f29 52%, #03091a 100%)"
    : "radial-gradient(circle at 14% 18%, rgba(244, 114, 182, 0.24) 0%, rgba(251, 207, 232, 0.14) 34%, transparent 62%)," +
      "radial-gradient(circle at 88% 46%, rgba(251, 146, 60, 0.18) 0%, rgba(254, 215, 170, 0.10) 38%, transparent 65%)," +
      "radial-gradient(circle at 35% 84%, rgba(219, 39, 119, 0.18) 0%, rgba(252, 231, 243, 0.12) 42%, transparent 68%)," +
      "linear-gradient(180deg, #fff6f9 0%, #fff1f6 48%, #fdf2ea 100%)";

  const questFades = isDark ? NIGHT_QUEST_FADES : DAY_QUEST_FADES;

  return (
    <div
      data-page="home"
      className="sb-home sb-rise relative min-h-full px-5 pb-6 pt-6"
      style={{ backgroundImage: pageBackgroundImage }}
    >
      <div
        aria-hidden="true"
        style={{ backgroundImage: "url('/school-bg.jpg')" }}
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-[0.14] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-luminosity"
      />
      <AppBubblesOverlay />
      <div className="relative z-[12]">
        <header className="sticky top-0 z-20 -mx-5 -mt-6 flex items-center justify-between gap-3 border-b border-pink-300 bg-[#fff5f9]/90 px-5 pb-3 pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-md dark:border-sky-400/20 dark:bg-[#050f29]/90">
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
          className="sb-hero relative mt-5 overflow-hidden rounded-[28px] border border-amber-300/75 p-5 text-white shadow-[0_14px_30px_-14px_rgba(217,20,104,0.8)] dark:border-sky-400/25 dark:shadow-[0_14px_28px_-14px_rgba(2,12,32,0.92)]"
        >
          <BeachScenery />

          <div className="pointer-events-none absolute right-6 top-1.5 z-[4] opacity-100 sb-hero-kubo-slot">
            <Kubo size={124} bob={false} mood={isDark ? "sleepy" : "happy"} />
          </div>

          <div className="relative z-[12]">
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
          className="sb-card sb-press mt-6 block overflow-hidden rounded-[28px] border border-amber-300/75 bg-gradient-to-br from-[#d91468] via-[#a81154] to-[#6e0b43] p-5 text-white shadow-[0_14px_30px_-14px_rgba(217,20,104,0.8)] dark:border-sky-400/25 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_12px_26px_-14px_rgba(2,12,32,0.9)] sb-lessons-shine"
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
            <p className="font-beach-breezy text-2xl font-bold leading-tight tracking-wide text-white dark:text-sky-50">
              Lessons
            </p>
            <span className="sb-baybayin text-xs font-semibold text-amber-200 dark:text-amber-300">
              ᜀᜇᜎ᜔
            </span>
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
              className="sb-card sb-press rounded-[22px] border border-amber-300/65 bg-gradient-to-br from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/22 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_10px_22px_-14px_rgba(2,12,32,0.9)]"
            >
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/80 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
                <tile.icon className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <p className="font-beach-breezy mt-2 text-base font-bold leading-tight tracking-wide text-white dark:text-sky-50">
                {tile.label}
              </p>
              <p className="text-[10px] text-pink-100/85 dark:text-sky-200/70">{tile.sub}</p>
            </Link>
          ))}
        </section>

        <Link
          to="/quests"
          className="sb-card sb-press mt-3 flex items-center gap-3 rounded-[22px] border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/22 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_10px_22px_-14px_rgba(2,12,32,0.9)]"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/80 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
            <Medal className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-beach-breezy block text-base font-bold leading-tight tracking-wide text-white dark:text-sky-50">
              Quests
            </span>
            <span className="block text-[10px] text-pink-100/85 dark:text-sky-200/70">
              Daily goals
            </span>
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
              return (
                <div
                  key={q.id}
                  style={{ backgroundImage: questFades[idx % questFades.length] }}
                  className="sb-card rounded-[20px] border border-orange-200/85 p-3.5 text-white shadow-[0_6px_20px_-6px_rgba(249,115,22,0.55)] backdrop-blur-sm dark:border-sky-400/30 dark:shadow-[0_10px_22px_-12px_rgba(2,12,32,0.92),inset_0_1px_0_rgba(125,211,252,0.22)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[13px] font-semibold text-white dark:text-sky-50">{q.title}</p>
                    <span className="shrink-0 rounded-full border border-amber-100/60 bg-black/25 px-2 py-0.5 text-[10px] font-bold text-amber-100 dark:border-sky-300/30 dark:bg-[#06183b]/90 dark:text-amber-300">
                      +{q.xp_reward} XP
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/30 dark:bg-slate-950/90">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-amber-200 via-orange-200 to-white shadow-[0_0_10px_rgba(251,146,60,0.85)] transition-all duration-300 dark:from-sky-400 dark:via-cyan-300 dark:to-amber-200 dark:shadow-none"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold tabular-nums text-amber-100 dark:text-sky-200">
                      {Math.min(q.progress || 0, q.target)}/{q.target}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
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
                  className="sb-card sb-press flex items-center gap-3 rounded-[20px] border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/22 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-[0_10px_22px_-14px_rgba(2,12,32,0.9)]"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/80 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
                    {item.kind === "quiz" ? <Target className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold text-white dark:text-sky-50">
                      {item.label}
                    </span>
                    <span className="block text-[11px] text-pink-100/85 dark:text-sky-200/70">
                      {item.sub}
                    </span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-amber-200 dark:text-sky-200/75" />
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
