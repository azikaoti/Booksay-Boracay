import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, RotateCcw, Trophy } from "lucide-react";
import Kubo from "@/components/Kubo";
import PageHeader from "@/components/PageHeader";
import { cn } from "@/lib/utils";

const LANE_X = ["12%", "44%", "76%"];

const VOCAB = [
  { word: "Maayong aga", definition: "Good morning greeting" },
  { word: "Salamat", definition: "Thank you" },
  { word: "Diin", definition: "Where is something located" },
  { word: "Dali lang", definition: "Wait just a moment" },
  { word: "Baybayon", definition: "Beach or shoreline" },
  { word: "Baroto", definition: "Small wooden boat" },
];

function pickTarget() {
  const v = VOCAB[Math.floor(Math.random() * VOCAB.length)];
  return { word: v.word, definition: v.definition };
}

function spawn(target) {
  const others = VOCAB.filter((v) => v.word !== target.word)
    .sort(() => Math.random() - 0.5)
    .slice(0, 2);
  const words = [target.word, ...others.map((o) => o.word)].sort(() => Math.random() - 0.5);
  return words.map((word, i) => ({
    id: `${Date.now()}-${i}-${Math.round(Math.random() * 9999)}`,
    lane: i,
    word,
    correct: word === target.word,
    y: -24,
  }));
}

function makeState() {
  const target = pickTarget();
  return { lane: 1, tick: 0, items: [], score: 0, lives: 3, target, got: 0 };
}

function step(state) {
  const tick = state.tick + 1;
  const items = state.items.map((it) => ({ ...it, y: it.y + 7 }));
  let { score, lives, target, got } = state;
  let collected = false;
  const keep = [];

  for (const item of items) {
    const hitsPlayer = item.y >= 178 && item.y <= 196;
    if (hitsPlayer && item.lane === state.lane) {
      if (item.correct) {
        score += 10;
        got += 1;
        collected = true;
      } else {
        lives -= 1;
      }
      continue;
    }
    if (item.y < 280) keep.push(item);
  }

  if (collected) {
    target = pickTarget();
    keep.length = 0;
  }
  if (keep.length === 0 && tick % 3 === 0) keep.push(...spawn(target));

  return { ...state, tick, items: keep, score, lives, target, got };
}

function LocalGameResult({ title, score, xp, onReplay }) {
  return (
    <div className="rounded-[28px] border border-pink-200/90 bg-white/95 p-6 text-center shadow-[0_12px_28px_-14px_rgba(190,24,93,0.4)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-500 dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
        <Trophy className="h-7 w-7" />
      </div>
      <h2 className="mt-3 text-lg font-extrabold text-[#3b0720] dark:text-slate-100">
        {title}
      </h2>
      <p className="mt-1 text-xs font-medium text-[#831843] dark:text-slate-300/80">
        Score:{" "}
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

export default function WordRunner() {
  const [phase, setPhase] = useState("ready");
  const [state, setState] = useState(makeState);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (phase !== "play") return;
    const id = window.setInterval(() => setState((s) => step(s)), 70);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase !== "play" || state.lives > 0) return;
    setPhase("over");
    const xp = Math.max(10, Math.round(state.score / 4));
    setResult({ score: state.score, got: state.got, xp });
  }, [state.lives, state.score, state.got, phase]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      setState((s) => ({
        ...s,
        lane: Math.min(2, Math.max(0, s.lane + (event.key === "ArrowLeft" ? -1 : 1))),
      }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (result) {
    return (
      <div
        data-page="word-runner"
        className="min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
      >
        <PageHeader title="Word Runner" subtitle="Sprint over" back="/games" emoji="🏃" />
        <div className="px-4 pt-4">
          <LocalGameResult
            title={`${result.got} word${result.got === 1 ? "" : "s"} grabbed`}
            score={result.score}
            xp={result.xp}
            onReplay={() => {
              setResult(null);
              setState(makeState());
              setPhase("ready");
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      data-page="word-runner"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Word Runner" subtitle="Grab the matching word" back="/games" emoji="🏃" />

      <div className="px-4 pt-4">
        <div className="rounded-[22px] border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
          <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#9e1254] dark:text-sky-300/80">
            Run into
          </p>
          <p className="mt-0.5 text-[13.5px] font-extrabold leading-snug text-[#3b0720] dark:text-slate-100">
            {state.target.definition}
          </p>
          <div className="mt-2 flex items-center justify-between text-[10.5px] font-bold">
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={cn(
                    "h-3.5 w-3.5",
                    i < state.lives
                      ? "fill-current text-[#db1468] dark:text-amber-300"
                      : "text-pink-200 dark:text-slate-700",
                  )}
                />
              ))}
            </span>
            <span className="tabular-nums text-[#831843] dark:text-sky-200">
              {state.score} pts
            </span>
          </div>
        </div>

        <div className="relative mt-3 h-[300px] overflow-hidden rounded-[24px] border border-pink-200/90 bg-gradient-to-b from-[#ffe4ef]/80 via-[#fff4f8] to-white dark:border-slate-800 dark:from-[#0c1d42] dark:to-[#071633]">
          <div className="absolute inset-x-0 top-0 flex h-full">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex-1 border-r border-dashed border-pink-200/90 last:border-0 dark:border-slate-800"
              />
            ))}
          </div>

          {state.items.map((item) => (
            <span
              key={item.id}
              className="absolute rounded-xl border border-pink-200 bg-white px-2.5 py-1 text-[10.5px] font-extrabold text-[#3b0720] shadow-sm dark:border-slate-700 dark:bg-[#0c2454] dark:text-slate-100"
              style={{ left: LANE_X[item.lane], top: item.y, transform: "translateX(-50%)" }}
            >
              {item.word}
            </span>
          ))}

          <div
            className="absolute bottom-3 transition-all duration-150"
            style={{ left: LANE_X[state.lane], transform: "translateX(-50%)" }}
          >
            <div className="grid h-11 w-11 place-items-center rounded-full border border-pink-200 bg-white shadow-md ring-1 ring-[#db1468]/25 dark:border-sky-400/35 dark:bg-[#0c2454] dark:ring-sky-400/30">
              <Kubo size={30} bob={false} />
            </div>
          </div>

          {phase === "ready" ? (
            <button
              type="button"
              onClick={() => setPhase("play")}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#fff4f8]/90 backdrop-blur-xs dark:bg-[#050e24]/88"
            >
              <span className="text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                Tap to start running
              </span>
              <span className="text-[10.5px] font-semibold text-[#831843] dark:text-slate-300/80">
                Use the lane buttons or arrow keys
              </span>
              <span className="mt-1 rounded-full border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] px-4 py-2 text-[11px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none">
                Go
              </span>
            </button>
          ) : null}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              type="button"
              onClick={() => setState((s) => ({ ...s, lane: i }))}
              className={cn(
                "sb-press rounded-2xl border py-2.5 text-[11px] font-extrabold transition-all",
                state.lane === i
                  ? "border-[#db1468] bg-[#ffe4ef] text-[#c91463] shadow-xs dark:border-sky-400 dark:bg-[#0c2454] dark:text-amber-300"
                  : "border-pink-200/90 bg-white/95 text-[#831843] hover:bg-pink-50 dark:border-slate-800 dark:bg-[#0c1d42] dark:text-sky-200/80 dark:hover:bg-slate-800",
              )}
            >
              Lane {i + 1}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
