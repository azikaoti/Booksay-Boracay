import { useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";
import { awardProgress } from "@/data/progressStore";

const PASSAGES = [
  {
    id: "passage-1",
    title: "Morning Along White Beach",
    subject: "Reading Comprehension",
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
    title: "Sailing on a Paraw at Sunset",
    subject: "Reading Comprehension",
    level: "Easy",
    minutes: 3,
    emoji: "⛵",
    body: "A traditional paraw uses two outriggers and twin sails powered by the wind rather than a noisy motor. As the sun dips toward the horizon, the sails glow warm orange over calm water.",
    questions: [
      {
        prompt: "What powers a paraw?",
        options: ["The wind", "A diesel engine", "Pedals", "Tidal waves alone"],
        answerIndex: 0,
      },
      {
        prompt: "How many outriggers does a paraw have?",
        options: ["Two", "None", "Six", "One giant wheel"],
        answerIndex: 0,
      },
    ],
  },
];

const SAMPLE_PASSAGE = PASSAGES[0];

function getPassageById(passageId) {
  if (!passageId) return SAMPLE_PASSAGE;
  return PASSAGES.find((p) => p.id === passageId) || SAMPLE_PASSAGE;
}

function LocalQuizResult({ percent, correct, total, xp, streak, onRetry }) {
  return (
    <div className="rounded-[26px] border border-border bg-card p-5 text-center shadow-sm" data-sb-day-hero="true">
      <p className="text-3xl font-bold text-primary">{percent}%</p>
      <p className="mt-1 text-xs font-semibold text-foreground">
        {correct} of {total} correct · +{xp} XP · {streak} day streak
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="sb-press mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
      >
        <RotateCcw className="h-4 w-4" /> Try again
      </button>
      <Link
        to="/reading"
        className="mt-2 block rounded-2xl border border-border py-2.5 text-[12px] font-bold"
      >
        Back to reading
      </Link>
    </div>
  );
}

export default function PassagePage() {
  const params = useParams({ strict: false });
  const initialPassage = getPassageById(params?.passageId);
  const [passage] = useState(initialPassage);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState(null);

  const finish = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || (passage.questions || []).length || 1);
    const safeCorrect = correct || 0;
    const percent = Math.round((safeCorrect / safeTotal) * 100);
    const passed = percent >= 60;
    const xpEarned = passed ? 20 : 10;

    const updated = awardProgress({
      xpEarned,
      questId: passed ? "d1" : null,
      attempt: {
        id: `att-${Date.now()}`,
        quiz_title: passage.title,
        percent,
        correct: safeCorrect,
        total: safeTotal,
        xp_earned: xpEarned,
        created_date: new Date().toISOString(),
      },
    });
    setResult({
      percent,
      correct: safeCorrect,
      total: safeTotal,
      xp_earned: xpEarned,
      streak: updated.profile.streak,
      passed,
    });
    setStarted(false);
  };

  return (
    <div className="pb-8">
      <PageHeader
        title={passage?.title || "Reading"}
        subtitle={passage?.subject || "Comprehension"}
        back="/reading"
        emoji={passage?.emoji}
      />

      <div className="px-5 pt-4">
        {!passage ? (
          <div className="h-48 animate-pulse rounded-[24px] bg-muted" />
        ) : result ? (
          <LocalQuizResult
            percent={result.percent}
            correct={result.correct}
            total={result.total}
            xp={result.xp_earned}
            streak={result.streak}
            onRetry={() => {
              setResult(null);
              setStarted(true);
            }}
          />
        ) : started ? (
          <QuizRunner questions={passage.questions || []} onFinish={finish} />
        ) : (
          <>
            <article className="rounded-[24px] border border-border bg-card p-4">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                {passage.level || "Easy"} · {passage.minutes || 3} min read
              </p>
              <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/85">
                {passage.body}
              </p>
            </article>

            {(passage.questions || []).length ? (
              <button
                type="button"
                onClick={() => setStarted(true)}
                className="sb-press mt-4 w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
              >
                Answer {(passage.questions || []).length} questions
              </button>
            ) : (
              <p className="mt-4 text-center text-[11px] text-muted-foreground">
                No questions for this passage yet.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
