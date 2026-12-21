import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  PartyPopper,
  CheckCircle2,
  SlidersHorizontal,
  Minus,
  Plus,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Kubo from "@/components/Kubo";
import { useProgress } from "@/context/ProgressContext";
import { cn } from "@/lib/utils";

const formatMinutes = (mins) => {
  const m = Number(mins) || 0;
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem ? `${h}h ${rem}m` : `${h}h`;
};

const LENGTHS = [
  { minutes: 10, label: "Quick", sub: "10 min" },
  { minutes: 25, label: "Pomodoro", sub: "25 min" },
  { minutes: 45, label: "Deep", sub: "45 min" },
];

const GOALS = [
  "Review notes",
  "Read passage",
  "Flashcards",
  "Practice quiz",
];

function LocalCelebration({ show, title, subtitle, onClose }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[320px] rounded-[28px] border border-pink-200 bg-gradient-to-br from-[#fffdf9] via-[#fff7fa] to-[#ffeaf2] p-6 text-center text-[#3b0720] shadow-[0_18px_36px_-14px_rgba(158,18,84,0.45)] dark:border-slate-700 dark:bg-[#0c1d42] dark:bg-none dark:text-slate-100 dark:shadow-none">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-pink-200 bg-white text-[#db1468] dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
          <PartyPopper className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-base font-extrabold">{title}</h3>
        <p className="mt-1 text-xs font-medium text-[#831843] dark:text-slate-300/80">{subtitle}</p>
        <button
          type="button"
          onClick={onClose}
          className="sb-press mt-4 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2.5 text-xs font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
        >
          Continue
        </button>
      </div>
    </div>
  );
}

export default function Focus() {
  const {
    xp,
    streak,
    focusMinutes,
    completedBlocks,
    focusSession,
    setFocusSession,
    completeFocusBlock,
  } = useProgress();

  const [done, setDone] = useState(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const completingRef = useRef(false);

  const minutes = focusSession?.durationMinutes ?? 25;
  const running = Boolean(focusSession?.isRunning);
  const goal = focusSession?.goal || GOALS[0];

  const [customMinsInput, setCustomMinsInput] = useState(String(minutes));
  const [customGoalInput, setCustomGoalInput] = useState(goal);

  useEffect(() => {
    setCustomMinsInput(String(minutes));
  }, [minutes]);

  useEffect(() => {
    setCustomGoalInput(goal);
  }, [goal]);

  const computeLeft = useCallback(() => {
    if (running && typeof focusSession?.endAt === "number") {
      return Math.max(0, Math.ceil((focusSession.endAt - Date.now()) / 1000));
    }
    return Math.max(0, Number(focusSession?.remainingSec ?? minutes * 60));
  }, [running, focusSession?.endAt, focusSession?.remainingSec, minutes]);

  const [left, setLeft] = useState(computeLeft);

  const finishSession = useCallback(() => {
    if (completingRef.current) return;
    completingRef.current = true;
    const earned = Math.max(10, minutes * 2);
    setLeft(0);
    completeFocusBlock(minutes, earned);
    setDone({ xp: earned, goal });
    window.setTimeout(() => {
      completingRef.current = false;
    }, 300);
  }, [minutes, goal, completeFocusBlock]);

  useEffect(() => {
    const sync = () => {
      const nextLeft = computeLeft();
      setLeft(nextLeft);
      if (running && nextLeft <= 0) {
        finishSession();
      }
    };

    sync();
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    const id = window.setInterval(sync, 400);

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onVis);
      window.clearInterval(id);
    };
  }, [running, computeLeft, finishSession]);

  const applyCustomMinutes = (rawMins) => {
    const clamped = Math.min(120, Math.max(1, Math.round(Number(rawMins) || 1)));
    const nextSec = clamped * 60;
    completingRef.current = false;
    setLeft(nextSec);
    setCustomMinsInput(String(clamped));
    setFocusSession({
      isRunning: false,
      durationMinutes: clamped,
      remainingSec: nextSec,
      endAt: null,
    });
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    applyCustomMinutes(customMinsInput);
    const trimmedGoal = customGoalInput.trim() || GOALS[0];
    setFocusSession({ goal: trimmedGoal });
    setCustomizeOpen(false);
  };

  const handleSelectGoal = (nextGoal) => {
    setCustomGoalInput(nextGoal);
    setFocusSession({ goal: nextGoal });
  };

  const handleToggleRun = () => {
    if (running) {
      const currentLeft = computeLeft();
      setLeft(currentLeft);
      setFocusSession({
        isRunning: false,
        remainingSec: currentLeft,
        endAt: null,
      });
      return;
    }

    const startSec = left <= 0 ? minutes * 60 : left;
    completingRef.current = false;
    setLeft(startSec);
    setFocusSession({
      isRunning: true,
      remainingSec: startSec,
      endAt: Date.now() + startSec * 1000,
    });
  };

  const handleReset = () => {
    const nextSec = minutes * 60;
    completingRef.current = false;
    setLeft(nextSec);
    setFocusSession({
      isRunning: false,
      remainingSec: nextSec,
      endAt: null,
    });
  };

  const total = Math.max(1, minutes * 60);
  const progress = Math.min(1, Math.max(0, 1 - left / total));
  const circumference = useMemo(() => 2 * Math.PI * 76, []);
  const mm = Math.floor(left / 60);
  const ss = left % 60;
  const isPreset = LENGTHS.some((l) => l.minutes === minutes);

  const presetBtnClass = (active) =>
    cn(
      "sb-press flex-1 rounded-2xl py-2.5 text-center transition-all",
      active
        ? "border-2 border-[#db1468] bg-gradient-to-br from-[#ffe4ef] via-[#ffd4e5] to-[#ffc2da] text-[#3b0720] shadow-[0_8px_18px_-12px_rgba(219,20,104,0.55)] dark:border-sky-400 dark:bg-none dark:bg-[#0c2454] dark:text-sky-100 dark:shadow-none"
        : "border border-pink-200/90 bg-white/95 text-[#3b0720] shadow-[0_6px_16px_-14px_rgba(190,24,93,0.3)] hover:bg-pink-50/70 dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-200 dark:shadow-none dark:hover:bg-slate-800/80",
    );

  return (
    <div
      data-page="focus"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Focus" subtitle="One block at a time" back="/boost" />

      <div className="px-4 pt-5">
        <div className="flex gap-2">
          {LENGTHS.map((l) => (
            <button
              key={l.minutes}
              type="button"
              onClick={() => applyCustomMinutes(l.minutes)}
              className={presetBtnClass(minutes === l.minutes)}
            >
              <span className="block text-[12px] font-extrabold">{l.label}</span>
              <span className="block text-[10px] font-semibold text-[#831843] dark:text-sky-200/75">
                {l.sub}
              </span>
            </button>
          ))}

          <button
            type="button"
            onClick={() => setCustomizeOpen((o) => !o)}
            className={presetBtnClass(customizeOpen || !isPreset)}
          >
            <span className="inline-flex items-center justify-center gap-1 text-[12px] font-extrabold">
              <SlidersHorizontal className="h-3 w-3 text-[#db1468] dark:text-amber-300" /> Custom
            </span>
            <span className="block text-[10px] font-semibold text-[#831843] dark:text-sky-200/75">
              {!isPreset ? `${minutes} min` : "1–120m"}
            </span>
          </button>
        </div>

        {customizeOpen ? (
          <form
            onSubmit={handleApplyCustom}
            className="mt-3 space-y-3 rounded-[22px] border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none"
          >
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="custom-focus-mins"
                className="text-[11px] font-extrabold uppercase tracking-wider text-[#831843] dark:text-sky-200/80"
              >
                Duration (minutes)
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCustomMinsInput((v) =>
                      String(Math.min(120, Math.max(1, (Number(v) || minutes) - 5)))
                    )
                  }
                  aria-label="Decrease minutes by 5"
                  className="sb-press grid h-7 w-7 place-items-center rounded-lg border border-pink-200 bg-[#fff8fb] text-[#3b0720] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <input
                  id="custom-focus-mins"
                  type="number"
                  min={1}
                  max={120}
                  value={customMinsInput}
                  onChange={(e) => setCustomMinsInput(e.target.value)}
                  className="h-7 w-16 rounded-lg border border-pink-200 bg-[#fff8fb] text-center text-[12px] font-bold tabular-nums text-[#3b0720] focus:outline-none focus:ring-2 focus:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:focus:ring-sky-400"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCustomMinsInput((v) =>
                      String(Math.min(120, Math.max(1, (Number(v) || minutes) + 5)))
                    )
                  }
                  aria-label="Increase minutes by 5"
                  className="sb-press grid h-7 w-7 place-items-center rounded-lg border border-pink-200 bg-[#fff8fb] text-[#3b0720] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-focus-goal"
                className="block text-[11px] font-extrabold uppercase tracking-wider text-[#831843] dark:text-sky-200/80"
              >
                Custom target / label
              </label>
              <input
                id="custom-focus-goal"
                type="text"
                maxLength={40}
                value={customGoalInput}
                onChange={(e) => setCustomGoalInput(e.target.value)}
                placeholder="e.g. Finish chapter 2"
                className="mt-1.5 h-9 w-full rounded-xl border border-pink-200 bg-[#fff8fb] px-3 text-[12px] font-medium text-[#3b0720] placeholder:text-pink-300 focus:outline-none focus:ring-2 focus:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-sky-400"
              />
            </div>

            <button
              type="submit"
              className="sb-press w-full rounded-xl border border-amber-300/70 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2 text-[12px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
            >
              Apply custom timer
            </button>
          </form>
        ) : null}

        <div className="mt-3 rounded-[22px] border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-[#831843] dark:text-sky-200/80">
            Focus target
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {GOALS.map((item) => {
              const active = goal === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleSelectGoal(item)}
                  className={cn(
                    "sb-press rounded-full px-2.5 py-1 text-[11px] font-bold transition-all",
                    active
                      ? "border border-amber-300/70 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white shadow-sm dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24]"
                      : "border border-pink-200 bg-[#fff4f8] text-[#831843] hover:bg-pink-100/70 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200/80 dark:hover:bg-slate-800",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative mt-5 flex items-center justify-center">
          <svg width="200" height="200" viewBox="0 0 200 200" className="-rotate-90">
            <circle
              cx="100"
              cy="100"
              r="76"
              fill="none"
              className="stroke-pink-200/80 dark:stroke-slate-800"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r="76"
              fill="none"
              className="stroke-[#db1468] dark:stroke-sky-400"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              style={{ transition: "stroke-dashoffset 0.35s linear" }}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-extrabold tabular-nums text-[#3b0720] dark:text-slate-100">
              {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
            </span>
            <span className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#831843] dark:text-sky-200/75">
              {running ? `focusing · ${goal}` : left === minutes * 60 ? "ready" : "paused"}
            </span>
            <div className="mt-1">
              <Kubo size={54} bob={running} mood={running ? "happy" : "sleepy"} />
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleRun}
            className="sb-press flex flex-1 items-center justify-center gap-2 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : left === minutes * 60 ? "Start focus" : "Resume"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="sb-press grid h-11 w-11 place-items-center rounded-2xl border border-pink-200/90 bg-white/95 text-[#3b0720] shadow-sm hover:bg-pink-50 dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2 rounded-[22px] border border-pink-200/90 bg-white/95 p-3.5 text-[#3b0720] shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[#831843] dark:text-slate-300/80">
              Focus minutes all time
            </span>
            <span className="text-[12px] font-extrabold">{formatMinutes(focusMinutes)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#831843] dark:text-slate-300/80">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#db1468] dark:text-sky-400" /> Blocks completed
            </span>
            <span className="text-[12px] font-extrabold">{completedBlocks}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[#831843] dark:text-slate-300/80">
              Today&apos;s streak
            </span>
            <span className="inline-flex items-center gap-1 text-[12px] font-extrabold text-[#db1468] dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> {streak} days
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-[#831843] dark:text-slate-300/80">
              Current XP
            </span>
            <span className="text-[12px] font-extrabold text-[#9e1254] dark:text-amber-300">
              {xp} XP
            </span>
          </div>
        </div>

        <p className="mt-3 text-center text-[10.5px] font-medium leading-relaxed text-[#831843] dark:text-slate-400">
          Session state is saved across pages and background switches using real clock timestamps.
        </p>
      </div>

      <LocalCelebration
        show={!!done}
        title={done ? `${done.goal} block done!` : "Focus block done!"}
        subtitle={done ? `+${done.xp} XP added to your total for "${done.goal}".` : ""}
        onClose={() => {
          const nextSec = minutes * 60;
          setDone(null);
          setLeft(nextSec);
          setFocusSession({
            isRunning: false,
            remainingSec: nextSec,
            endAt: null,
          });
        }}
      />
    </div>
  );
}
