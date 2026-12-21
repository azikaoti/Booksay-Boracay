import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Hourglass, Pause, ChevronRight } from "lucide-react";
import { useProgress } from "@/context/ProgressContext";

export default function ActiveFocusBanner() {
  const { focusSession, setFocusSession } = useProgress();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [leftSec, setLeftSec] = useState(0);

  const isRunning = Boolean(focusSession?.isRunning);
  const endAt = typeof focusSession?.endAt === "number" ? focusSession.endAt : null;
  const goal = focusSession?.goal || "Focus block";

  useEffect(() => {
    if (!isRunning || !endAt) {
      setLeftSec(0);
      return;
    }

    const sync = () => {
      const rem = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setLeftSec(rem);
    };

    sync();
    const onVis = () => sync();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onVis);
    const id = window.setInterval(sync, 500);

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onVis);
      window.clearInterval(id);
    };
  }, [isRunning, endAt]);

  if (!isRunning || !endAt || leftSec <= 0 || pathname === "/focus") {
    return null;
  }

  const mm = Math.floor(leftSec / 60);
  const ss = leftSec % 60;
  const formatted = `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;

  const handleQuickPause = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setFocusSession({
      isRunning: false,
      remainingSec: leftSec,
      endAt: null,
    });
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4">
      <div className="pointer-events-auto flex w-full max-w-[440px] items-center justify-between gap-2.5 rounded-2xl border border-amber-300/75 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] px-3.5 py-2.5 text-white shadow-[0_10px_24px_-8px_rgba(110,11,67,0.75)]">
        <Link
          to="/focus"
          className="sb-press flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-amber-200/60 bg-[#780836]/85 text-amber-300">
            <Hourglass className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11.5px] font-bold leading-tight text-white">
              {goal}
            </p>
            <p className="text-[10px] font-semibold text-amber-200 tabular-nums">
              {formatted} left · tap to open Focus
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-amber-200" />
        </Link>

        <button
          type="button"
          onClick={handleQuickPause}
          aria-label="Pause focus timer"
          className="sb-press grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-amber-200/50 bg-black/25 text-amber-200 hover:bg-black/35"
        >
          <Pause className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
