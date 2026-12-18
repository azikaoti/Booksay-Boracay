import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";

const SAMPLE_QUIZ_DATA = {
  title: "White Beach Greetings",
  grade: 1,
  term: 1,
  emoji: "🌊",
  best: 80,
  questions: [
    {
      prompt: "Which phrase means 'Good morning'?",
      options: ["Maayong aga", "Salamat gid", "Dali lang", "Uli run"],
      answerIndex: 0,
    },
    {
      prompt: "What does 'Salamat gid' express?",
      options: ["A goodbye", "Thank you very much", "A question about price", "A request to wait"],
      answerIndex: 1,
    },
    {
      prompt: "How do you ask 'Where is the beach?'?",
      options: ["Pila dya?", "Diin ro beach?", "Maayong hapon", "Uli run"],
      answerIndex: 1,
    },
  ],
};

function LocalQuizResult({ percent, correct, total, xp, streak, onRetry }) {
  return (
    <div className="rounded-[26px] border border-border bg-card p-5 text-center shadow-sm">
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
        to="/"
        className="mt-2 block rounded-2xl border border-border py-2.5 text-[12px] font-bold"
      >
        Back to practice
      </Link>
    </div>
  );
}

export default function PracticeQuiz() {
  const [data, setData] = useState(SAMPLE_QUIZ_DATA);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState(null);

  const finish = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || data.questions.length || 1);
    const safeCorrect = correct || 0;
    const percent = Math.round((safeCorrect / safeTotal) * 100);
    const passed = percent >= 60;
    const xpEarned = passed ? 20 : 10;

    setResult({
      percent,
      correct: safeCorrect,
      total: safeTotal,
      xp_earned: xpEarned,
      streak: 3,
      passed,
    });
    setStarted(false);
    setData((prev) => ({
      ...prev,
      best: Math.max(prev.best || 0, percent),
    }));
  };

  return (
    <div className="pb-8">
      <PageHeader
        title={data?.title || "Practice"}
        subtitle={data ? `Grade ${data.grade} · Term ${data.term}` : "Loading"}
        back="/"
        emoji={data?.emoji}
      />

      <div className="px-5 pt-4">
        {!data ? (
          <div className="h-40 animate-pulse rounded-[26px] bg-muted" />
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
          <QuizRunner questions={data.questions} onFinish={finish} />
        ) : (
          <div className="rounded-[26px] border border-border bg-card p-5 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-secondary text-2xl">
              {data.emoji}
            </div>
            <h2 className="mt-3 text-[15px] font-bold">{data.questions.length} questions</h2>
            <p className="mx-auto mt-1.5 max-w-[270px] text-[12px] leading-relaxed text-muted-foreground">
              A quick check of what you have learned so far. No timer, take your time.
            </p>
            {data.best ? (
              <p className="mt-2 text-[11px] font-bold text-primary">Best so far: {data.best}%</p>
            ) : null}
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="sb-press mt-4 w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
            >
              Start quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
