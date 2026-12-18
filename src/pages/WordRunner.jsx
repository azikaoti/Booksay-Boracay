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
    <div className="rounded-[28px] border border-border bg-card p-6 text-center shadow-sm">
      <Trophy className="mx-auto h-9 w-9 text-primary" />
      <h2 className="mt-2 text-lg font-bold">{title}</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Score: <span className="font-bold text-foreground">{score} pts</span> ·{" "}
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
      <div className="pb-8">
        <PageHeader title="Word Runner" subtitle="Sprint over" back="/" emoji="🏃" />
        <div className="px-5 pt-4">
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
    <div className="pb-8">
      <PageHeader title="Word Runner" subtitle="Grab the matching word" back="/" emoji="🏃" />

      <div className="px-5 pt-4">
        <div className="rounded-[22px] border border-border bg-card p-3">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Run into
          </p>
          <p className="mt-0.5 text-[13px] font-semibold leading-snug">{state.target.definition}</p>
          <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-bold">
            <span className="flex items-center gap-1">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={cn("h-3.5 w-3.5", i < state.lives ? "fill-current text-coral" : "text-muted")}
                />
              ))}
            </span>
            <span className="tabular-nums text-muted-foreground">{state.score} pts</span>
          </div>
        </div>

        <div className="relative mt-3 h-[300px] overflow-hidden rounded-[24px] border border-border bg-gradient-to-b from-secondary/40 to-background">
          <div className="absolute inset-x-0 top-0 flex h-full">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex-1 border-r border-dashed border-border/60 last:border-0" />
            ))}
          </div>

          {state.items.map((item) => (
            <span
              key={item.id}
              className="absolute rounded-xl border border-border bg-card px-2 py-1 text-[10.5px] font-bold shadow-sm"
              style={{ left: LANE_X[item.lane], top: item.y, transform: "translateX(-50%)" }}
            >
              {item.word}
            </span>
          ))}

          <div
            className="absolute bottom-3 transition-all duration-150"
            style={{ left: LANE_X[state.lane], transform: "translateX(-50%)" }}
          >
            <div className="grid h-11 w-11 place-items-center rounded-full bg-card shadow-lg shadow-primary/30 ring-1 ring-primary/30">
              <Kubo size={30} bob={false} />
            </div>
          </div>

          {phase === "ready" ? (
            <button
              type="button"
              onClick={() => setPhase("play")}
              className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/85 backdrop-blur-sm"
            >
              <span className="text-[13px] font-bold">Tap to start running</span>
              <span className="text-[10.5px] text-muted-foreground">Use the lane buttons or arrow keys</span>
              <span className="mt-1 rounded-full bg-primary px-4 py-2 text-[11px] font-bold text-primary-foreground">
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
                "sb-press rounded-2xl border py-2.5 text-[11px] font-bold",
                state.lane === i
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-border bg-card text-muted-foreground",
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
