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
    <div className="rounded-[28px] border border-border bg-card p-6 text-center shadow-sm">
      <Trophy className="mx-auto h-9 w-9 text-primary" />
      <h2 className="mt-2 text-lg font-bold">{title}</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        {seconds}s · Score: <span className="font-bold text-foreground">{score} pts</span> ·{" "}
        <span className="font-bold text-primary">+{xp} XP</span>
      </p>
      <button
        type="button"
        onClick={onReplay}
        className="sb-press mt-5 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
      >
        <RotateCcw className="h-4 w-4" /> Play again
      </button>
      <Link
        to="/"
        className="mt-2 block rounded-2xl border border-border py-2.5 text-[12px] font-bold"
      >
        Back to home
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
    <div className="pb-8">
      <PageHeader title="Word Race" subtitle="Type it clean, type it quick" back="/" emoji="🏁" />

      <div className="px-5 pt-4">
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
            <div className="relative h-16 overflow-hidden rounded-[20px] border border-border bg-gradient-to-r from-secondary/60 to-background">
              <div className="absolute inset-x-0 bottom-2 border-b-2 border-dashed border-border" />
              <span
                className="absolute bottom-1.5 transition-all duration-200"
                style={{ left: `calc(${progress * 82}% + 4px)` }}
              >
                <Kubo size={28} bob={false} />
              </span>
              <span className="absolute bottom-2 right-2 text-foreground/80">
                <Flag className="h-4 w-4" />
              </span>
            </div>

            <div className="mt-4 rounded-[24px] border border-border bg-card p-4">
              <p className="text-[14px] font-semibold leading-relaxed">
                {line.split("").map((char, i) => (
                  <span
                    key={i}
                    className={
                      i < typed.length
                        ? typed[i] === char
                          ? "text-primary"
                          : "bg-destructive/15 text-destructive underline decoration-destructive"
                        : i === typed.length
                          ? "bg-secondary"
                          : "text-foreground/60"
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
              className="mt-3 w-full rounded-2xl border border-border bg-card px-3.5 py-3 text-[13px] outline-none focus:ring-2 focus:ring-ring/40"
            />

            <p className="mt-2 text-center text-[10.5px] text-muted-foreground">
              {startedAt ? "Clock is running — keep going!" : "Your timer starts with the first keystroke."}
            </p>
            <button
              type="button"
              onClick={restart}
              className="mt-1 w-full text-[11px] font-semibold text-muted-foreground"
            >
              New sentence
            </button>
          </>
        )}
      </div>
    </div>
  );
}
