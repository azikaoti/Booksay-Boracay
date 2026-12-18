import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, RotateCcw, Trophy } from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";
import EmptyState from "@/components/EmptyState";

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
    <div className="rounded-[28px] border border-border bg-card p-6 text-center shadow-sm">
      <Trophy className="mx-auto h-9 w-9 text-primary" />
      <h2 className="mt-2 text-lg font-bold">{title}</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Score: <span className="font-bold text-foreground">{score} pts</span> ·{" "}
        <span className="font-bold text-primary">+{xp} XP</span>
        {typeof accuracy === "number" ? ` · ${accuracy}%` : ""}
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
    <div className="pb-8">
      <PageHeader title="Reading Relay" subtitle="Read first, then answer at speed" back="/" emoji="📖" />

      <div className="px-5 pt-4">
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
            <EmptyState kubo title="No passages yet" body="Your teacher has not published reading passages. Try the reading room later." />
          ) : (
            <div className="space-y-2.5">
              <p className="text-[11.5px] leading-relaxed text-muted-foreground">
                Pick a passage. You get as long as you need to read it — the clock only starts when you press ready.
              </p>
              {passages.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(p)}
                  className="sb-press flex w-full items-center gap-3 rounded-[24px] border border-border bg-card p-3.5 text-left shadow-sm"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                    <Glyph value={p.emoji} className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold">{p.title}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {p.level} · {p.minutes || 3} min read · {(p.questions || []).length} questions
                    </p>
                  </div>
                  <BookOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>
          )
        ) : started ? (
          <QuizRunner questions={active.questions || []} perQuestionSeconds={15} onFinish={finish} />
        ) : (
          <div>
            <div className="rounded-[24px] border border-border bg-card p-4">
              <h2 className="text-[14px] font-bold">{active.title}</h2>
              <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {active.level} · {active.minutes || 3} min
              </p>
              <p className="mt-3 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/85">{active.body}</p>
            </div>
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="sb-press mt-4 w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
            >
              Ready to start the game
            </button>
            <p className="mt-2 text-center text-[10.5px] text-muted-foreground">15 seconds per question once you start.</p>
            <button type="button" onClick={reset} className="mt-1 w-full text-[11px] font-semibold text-muted-foreground">
              Choose another passage
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
