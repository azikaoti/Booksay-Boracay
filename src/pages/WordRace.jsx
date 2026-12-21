import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Flag, RotateCcw, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Kubo from "@/components/Kubo";

const TYPING_LINES = [
  "Morning breeze along White Beach feels calm and cool.",
  "Salamat gid for helping us find the boat dock.",
  "Reading a short passage every day builds steady focus.",
  "Small steps on the island trail add up over time.",
];

function LocalGameResult({ title, score, xp, seconds, onReplay }) {
  return (
    <div className="rounded-[28px] border border-pink-200/90 bg-white/95 p-6 text-center shadow-[0_12px_28px_-14px_rgba(190,24,93,0.4)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-500 dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
        <Trophy className="h-7 w-7" />
      </div>
      <h2 className="mt-3 text-lg font-extrabold text-[#3b0720] dark:text-slate-100">
        {title}
      </h2>
      <p className="mt-1 text-xs font-medium text-[#831843] dark:text-slate-300/80">
        {seconds}s · Score:{" "}
        <span className="font-extrabold text-[#3b0720] dark:text-slate-100">{score} pts</span> ·{" "}
        <span className="font-extrabold text-[#db1468] dark:text-amber-300">+{xp} XP</span>
      </p>
      <button
        type="button"
        onClick={onReplay}
        className="sb-press mt-5 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
      >
        <RotateCcw className="h-4 w-4" /> Play again
      </button>
      <Link
        to="/games"
        className="sb-press mt-2.5 block rounded-2xl border border-pink-200 bg-[#fff4f8] py-2.5 text-[12px] font-bold text-[#831843] hover:bg-pink-100/70 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:hover:bg-slate-800"
      >
        Back to games
      </Link>
    </div>
  );
}

export default function WordRace() {
  const [line, setLine] = useState(() => TYPING_LINES[Math.floor(Math.random() * TYPING_LINES.length)]);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState(null);
  const [result, setResult] = useState(null);

  const progress = useMemo(() => Math.min(1, typed.length / line.length), [typed, line]);

  useEffect(() => {
    if (!startedAt || typed.length !== line.length || result) return;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    const words = line.split(" ").length;
    const wpm = Math.round((words / seconds) * 60);
    const score = Math.min(200, wpm * 2);
    const xp = Math.max(10, Math.round(score / 5));
    setStartedAt(null);
    setResult({ score, wpm, seconds, xp });
  }, [typed, line, startedAt, result]);

  const restart = () => {
    setLine((prev) => {
      const choices = TYPING_LINES.filter((item) => item !== prev);
      const pool = choices.length ? choices : TYPING_LINES;
      return pool[Math.floor(Math.random() * pool.length)];
    });
    setTyped("");
    setStartedAt(null);
    setResult(null);
  };

  const onChange = (value) => {
    if (!startedAt && value.length > 0) setStartedAt(Date.now());
    if (value.length > line.length) return;
    setTyped(value);
  };

  return (
    <div
      data-page="word-race"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Word Race" subtitle="Type it clean, type it quick" back="/games" emoji="🏁" />

      <div className="px-4 pt-4">
        {result ? (
          <LocalGameResult
            title={`${result.wpm} words per minute`}
            score={result.score}
            xp={result.xp}
            seconds={result.seconds}
            onReplay={restart}
          />
        ) : (
          <>
            <div className="relative h-16 overflow-hidden rounded-[22px] border border-pink-200/90 bg-gradient-to-r from-[#ffe4ef] via-[#fff0f6] to-[#fff8fb] dark:border-slate-800 dark:from-[#0c1d42] dark:to-[#071633]">
              <div className="absolute inset-x-0 bottom-2 border-b-2 border-dashed border-pink-300/80 dark:border-slate-700" />
              <span
                className="absolute bottom-1.5 transition-all duration-200"
                style={{ left: `calc(${progress * 82}% + 4px)` }}
              >
                <Kubo size={28} bob={false} />
              </span>
              <span className="absolute bottom-2 right-2.5 text-[#db1468] dark:text-amber-300">
                <Flag className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-4 rounded-[24px] border border-pink-200/90 bg-white/95 p-4 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
              <p className="text-[14px] font-bold leading-relaxed">
                {line.split("").map((char, i) => (
                  <span
                    key={i}
                    className={
                      i < typed.length
                        ? typed[i] === char
                          ? "text-[#db1468] dark:text-amber-300"
                          : "rounded bg-rose-200/80 text-rose-900 underline decoration-rose-700 dark:bg-rose-950 dark:text-rose-200 dark:decoration-rose-400"
                        : i === typed.length
                          ? "rounded border border-[#db1468]/40 bg-[#ffe4ef] text-[#3b0720] dark:border-sky-400 dark:bg-[#071633] dark:text-white"
                          : "text-[#3b0720]/55 dark:text-slate-400"
                    }
                  >
                    {char}
                  </span>
                ))}
              </p>
            </div>

            <input
              value={typed}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Start typing here…"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="mt-3 w-full rounded-2xl border border-pink-200 bg-white/95 px-3.5 py-3 text-[13px] font-medium text-[#3b0720] placeholder:text-pink-300 outline-none focus:ring-2 focus:ring-[#db1468] dark:border-slate-700 dark:bg-[#0c1d42] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-sky-400"
            />

            <p className="mt-2 text-center text-[10.5px] font-semibold text-[#831843] dark:text-slate-300/80">
              {startedAt
                ? "Clock is running — keep going!"
                : "Your timer starts with the first keystroke."}
            </p>
            <button
              type="button"
              onClick={restart}
              className="sb-press mt-1.5 w-full text-[11px] font-bold text-[#831843] hover:text-[#db1468] dark:text-sky-200 dark:hover:text-amber-300"
            >
              New sentence
            </button>
          </>
        )}
      </div>
    </div>
  );
}
