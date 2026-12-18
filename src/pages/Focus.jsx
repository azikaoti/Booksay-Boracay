import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Sparkles, PartyPopper } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Kubo from "@/components/Kubo";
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

function LocalCelebration({ show, title, subtitle, onClose }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-[320px] rounded-[28px] border border-border bg-card p-6 text-center shadow-lg">
        <PartyPopper className="mx-auto h-9 w-9 text-primary" />
        <h3 className="mt-2 text-base font-bold">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        <button
          type="button"
          onClick={onClose}
          className="sb-press mt-4 w-full rounded-2xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
        >
          Continue
        </button>
      </div>
    </div>
  );
}


function useBackgroundSafeCountdown(remainingSec, setRemainingSec, running) {
  const endAtRef = React.useRef(null);
  React.useEffect(() => {
    if (!running) {
      endAtRef.current = null;
      return;
    }
    endAtRef.current = Date.now() + remainingSec * 1000;
    const sync = () => {
      if (!endAtRef.current) return;
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setRemainingSec(left);
    };
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    const id = setInterval(sync, 500);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onVis);
      clearInterval(id);
    };
  }, [running, setRemainingSec]);
}

export default function Focus() {
  const [focusMinutes, setFocusMinutes] = useState(24);
  const [streak] = useState(3);
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    setLeft(minutes * 60);
    setRunning(false);
  }, [minutes]);

  useEffect(() => {
    if (!running) return;
    if (left <= 0) {
      setRunning(false);
      const earned = Math.max(10, minutes * 2);
      setFocusMinutes((prev) => prev + minutes);
      setDone({ xp: earned });
      return;
    }
    const id = window.setTimeout(() => setLeft((l) => l - 1), 1000);
    return () => window.clearTimeout(id);
  }, [running, left, minutes]);

  const total = minutes * 60;
  const progress = 1 - left / total;
  const circumference = useMemo(() => 2 * Math.PI * 76, []);
  const mm = Math.floor(left / 60);
  const ss = left % 60;

  return (
    <div className="pb-8">
      <PageHeader title="Focus" subtitle="One block at a time" back="/" />

      <div className="px-5 pt-5">
        <div className="flex gap-2">
          {LENGTHS.map((l) => (
            <button
              key={l.minutes}
              type="button"
              onClick={() => setMinutes(l.minutes)}
              className={cn(
                "sb-press flex-1 rounded-2xl border py-2.5 text-center transition-colors",
                minutes === l.minutes ? "border-primary bg-primary/8" : "border-border bg-card",
              )}
            >
              <span className="block text-[12px] font-bold">{l.label}</span>
              <span className="block text-[10px] text-muted-foreground">{l.sub}</span>
            </button>
          ))}
        </div>

        <div className="relative mt-6 flex items-center justify-center">
          <svg width="200" height="200" viewBox="0 0 200 200" className="-rotate-90">
            <circle cx="100" cy="100" r="76" fill="none" stroke="hsl(var(--muted))" strokeWidth="12" />
            <circle
              cx="100"
              cy="100"
              r="76"
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              style={{ transition: "stroke-dashoffset 0.6s linear" }}
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-4xl font-bold tabular-nums">
              {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
            </span>
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {running ? "focusing" : left === total ? "ready" : "paused"}
            </span>
            <div className="mt-1">
              <Kubo size={54} bob={running} mood={running ? "happy" : "sleepy"} />
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="sb-press flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : left === total ? "Start focus" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setLeft(minutes * 60);
            }}
            aria-label="Reset timer"
            className="sb-press grid h-11 w-11 place-items-center rounded-2xl border border-border bg-card"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 rounded-[22px] border border-border bg-card p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-muted-foreground">Focus minutes all time</span>
            <span className="text-[12px] font-bold">{formatMinutes(focusMinutes)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-muted-foreground">Today&apos;s streak</span>
            <span className="inline-flex items-center gap-1 text-[12px] font-bold text-primary">
              <Sparkles className="h-3.5 w-3.5" /> {streak} days
            </span>
          </div>
        </div>

        <p className="mt-3 text-center text-[10.5px] leading-relaxed text-muted-foreground">
          Finish a block to bank XP. Phone face down, one tab open, Kubo keeps watch.
        </p>
      </div>

      <LocalCelebration
        show={!!done}
        title="Focus block done!"
        subtitle={done ? `+${done.xp} XP banked. Take a breath, then go again.` : ""}
        onClose={() => {
          setDone(null);
          setLeft(minutes * 60);
        }}
      />
    </div>
  );
}
