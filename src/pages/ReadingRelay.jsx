import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, RotateCcw, Trophy } from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";
import EmptyState from "@/components/EmptyState";

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const SAMPLE_PASSAGES = [
  {
    id: "passage-1",
    title: "Morning Along White Beach",
    level: "Starter",
    minutes: 2,
    emoji: "🌊",
    body: "Early in the morning on Boracay, the sand is cool beneath your feet and fishermen prepare their boats near the shore. A friendly greeting in the local language makes every walk along the path feel welcoming.",
    questions: [
      {
        prompt: "What is the sand like early in the morning?",
        options: ["Cool beneath your feet", "Too hot to walk on", "Covered in snow", "Under deep water"],
        answerIndex: 0,
      },
      {
        prompt: "Who is near the shore in the morning?",
        options: ["Fishermen preparing boats", "Construction workers", "Train conductors", "Ski instructors"],
        answerIndex: 0,
      },
    ],
  },
  {
    id: "passage-2",
    title: "Shared Tricycle & Boat Tips",
    level: "Explorer",
    minutes: 3,
    emoji: "⛵",
    body: "Planning ahead helps island trips run smoothly. Checking fare details before riding and asking politely for directions saves time and keeps travel stress-free.",
    questions: [
      {
        prompt: "What helps island trips run smoothly?",
        options: ["Planning ahead", "Skipping directions", "Leaving luggage behind", "Rushing without checking"],
        answerIndex: 0,
      },
    ],
  },
];

function LocalGameResult({ title, score, xp, accuracy, onReplay }) {
  return (
    <div className="rounded-[28px] border border-pink-200/90 bg-white/95 p-6 text-center shadow-[0_12px_28px_-14px_rgba(190,24,93,0.4)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-500 dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
        <Trophy className="h-7 w-7" />
      </div>
      <h2 className="mt-3 text-lg font-extrabold text-[#3b0720] dark:text-slate-100">
        {title}
      </h2>
      <p className="mt-1 text-xs font-medium text-[#831843] dark:text-slate-300/80">
        Score: <span className="font-extrabold text-[#3b0720] dark:text-slate-100">{score} pts</span> ·{" "}
        <span className="font-extrabold text-[#db1468] dark:text-amber-300">+{xp} XP</span>
        {typeof accuracy === "number" ? ` · ${accuracy}%` : ""}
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

export default function ReadingRelay() {
  const passages = SAMPLE_PASSAGES;
  const [active, setActive] = useState(null);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState(null);

  const finish = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || 0);
    const score = (correct || 0) * 15;
    const xp = Math.max(10, score);
    const accuracy = Math.round(((correct || 0) / safeTotal) * 100);
    setResult({ score, correct, total, xp, accuracy });
  };

  const reset = () => {
    setActive(null);
    setStarted(false);
    setResult(null);
  };

  return (
    <div
      data-page="reading-relay"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Reading Relay" subtitle="Read first, then answer at speed" back="/games" emoji="📖" />

      <div className="px-4 pt-4">
        {result ? (
          <LocalGameResult
            title="Passage cleared"
            score={result.score}
            xp={result.xp}
            accuracy={result.accuracy}
            onReplay={reset}
          />
        ) : !active ? (
          passages.length === 0 ? (
            <EmptyState
              kubo
              title="No passages yet"
              body="Your teacher has not published reading passages. Try the reading room later."
            />
          ) : (
            <div className="space-y-2.5">
              <p className="text-[11.5px] font-medium leading-relaxed text-[#831843] dark:text-slate-300/80">
                Pick a passage. You get as long as you need to read it — the clock only starts when you press ready.
              </p>
              {passages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(p)}
                  className="sb-press flex w-full items-center gap-3 rounded-[24px] border border-pink-200/90 bg-white/95 p-3.5 text-left shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] transition-all hover:border-[#db1468]/60 dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none dark:hover:border-sky-500/50"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                    <Glyph value={p.emoji} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                      {p.title}
                    </p>
                    <p className="text-[11px] font-medium text-[#831843] dark:text-slate-300/80">
                      {p.level} · {p.minutes || 3} min read · {(p.questions || []).length} questions
                    </p>
                  </div>
                  <BookOpen className="h-4 w-4 shrink-0 text-[#9e1254] dark:text-sky-300/80" />
                </button>
              ))}
            </div>
          )
        ) : started ? (
          <QuizRunner questions={active.questions || []} perQuestionSeconds={15} onFinish={finish} />
        ) : (
          <div>
            <div className="rounded-[24px] border border-pink-200/90 bg-white/95 p-4.5 shadow-[0_8px_22px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
              <h2 className="text-[14.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                {active.title}
              </h2>
              <p className="mt-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#9e1254] dark:text-amber-300">
                {active.level} · {active.minutes || 3} min
              </p>
              <p className="mt-3 whitespace-pre-line text-[13px] leading-relaxed text-[#3b0720]/90 dark:text-slate-200">
                {active.body}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="sb-press mt-4 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
            >
              Ready to start the game
            </button>
            <p className="mt-2 text-center text-[10.5px] font-medium text-[#831843] dark:text-slate-400">
              15 seconds per question once you start.
            </p>
            <button
              type="button"
              onClick={reset}
              className="sb-press mt-1.5 w-full text-[11px] font-bold text-[#9e1254] hover:underline dark:text-sky-300"
            >
              Choose another passage
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
