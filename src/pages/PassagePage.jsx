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
    <div
      className="rounded-[26px] border border-pink-200/90 bg-white/95 p-5 text-center shadow-[0_10px_24px_-14px_rgba(190,24,93,0.38)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none"
      data-sb-day-hero="true"
    >
      <p className="text-3xl font-extrabold text-[#db1468] dark:text-amber-300">{percent}%</p>
      <p className="mt-1 text-xs font-bold text-[#3b0720] dark:text-slate-100">
        {correct} of {total} correct ·{" "}
        <span className="text-[#db1468] dark:text-amber-300">+{xp} XP</span> · {streak} day streak
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="sb-press mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
      >
        <RotateCcw className="h-4 w-4" /> Try again
      </button>
      <Link
        to="/reading"
        className="sb-press mt-2.5 block rounded-2xl border border-pink-200 bg-[#fff4f8] py-2.5 text-[12px] font-bold text-[#831843] hover:bg-pink-100/70 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:hover:bg-slate-800"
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
    <div
      data-page="passage"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title={passage?.title || "Reading"}
        subtitle={passage?.subject || "Comprehension"}
        back="/boost"
        emoji={passage?.emoji}
      />

      <div className="px-4 pt-4">
        {!passage ? (
          <div className="h-48 animate-pulse rounded-[24px] border border-pink-200 bg-[#ffe4ef] dark:border-slate-800 dark:bg-[#0c1d42]" />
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
            <article className="rounded-[24px] border border-pink-200/90 bg-white/95 p-4.5 shadow-[0_8px_22px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
              <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#9e1254] dark:text-amber-300">
                {passage.level || "Easy"} · {passage.minutes || 3} min read
              </p>
              <p className="mt-2.5 whitespace-pre-line text-[13px] leading-relaxed text-[#3b0720]/90 dark:text-slate-200">
                {passage.body}
              </p>
            </article>

            {(passage.questions || []).length ? (
              <button
                type="button"
                onClick={() => setStarted(true)}
                className="sb-press mt-4 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
              >
                Answer {(passage.questions || []).length} questions
              </button>
            ) : (
              <p className="mt-4 text-center text-[11px] font-medium text-[#831843] dark:text-slate-400">
                No questions for this passage yet.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
