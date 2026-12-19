import { useEffect, useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";
import {
  loadPlayerState,
  loadPracticeTopics,
  recordPracticeResult,
} from "@/data/progressStore";

const QUIZZES_BY_TOPIC = {
  "topic-1": {
    id: "topic-1",
    title: "White Beach Greetings",
    grade: 1,
    term: 1,
    emoji: "🌊",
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
  },
  "topic-2": {
    id: "topic-2",
    title: "Paraw & Island Directions",
    grade: 1,
    term: 1,
    emoji: "⛵",
    questions: [
      {
        prompt: "What powers a traditional Boracay paraw?",
        options: ["The wind", "A diesel motor", "Oars only", "Electric batteries"],
        answerIndex: 0,
      },
      {
        prompt: "Which word asks 'Where' in Aklanon?",
        options: ["Diin", "Salamat", "Aga", "Pila"],
        answerIndex: 0,
      },
      {
        prompt: "How many outriggers stabilize a paraw?",
        options: ["Two", "None", "Four", "Six"],
        answerIndex: 0,
      },
      {
        prompt: "Which phrase politely asks for help?",
        options: ["Palihog", "Uli run", "Maayong gab-i", "Dali lang"],
        answerIndex: 0,
      },
    ],
  },
};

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
        to="/practice"
        className="mt-2 block rounded-2xl border border-border py-2.5 text-[12px] font-bold"
      >
        Back to practice
      </Link>
    </div>
  );
}

export default function PracticeQuiz() {
  const params = useParams({ strict: false });
  const topicId = params?.topicId && QUIZZES_BY_TOPIC[params.topicId] ? params.topicId : "topic-1";
  const baseQuiz = QUIZZES_BY_TOPIC[topicId];

  const getSavedBest = (id) => {
    const found = loadPracticeTopics().find((t) => t.id === id);
    return found ? Number(found.best) || 0 : 0;
  };

  const [best, setBest] = useState(() => getSavedBest(topicId));
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    setBest(getSavedBest(topicId));
    setStarted(false);
    setResult(null);
  }, [topicId]);

  const finish = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || baseQuiz.questions.length || 1);
    const safeCorrect = correct || 0;
    const percent = Math.round((safeCorrect / safeTotal) * 100);
    const passed = percent >= 60;
    const xpEarned = passed ? 25 : 10;

    recordPracticeResult(topicId, percent, {
      title: baseQuiz.title,
      correct: safeCorrect,
      total: safeTotal,
    });

    const latestPlayer = loadPlayerState();
    setBest((prev) => Math.max(prev, percent));
    setResult({
      percent,
      correct: safeCorrect,
      total: safeTotal,
      xp_earned: xpEarned,
      streak: latestPlayer.profile.streak,
      passed,
    });
    setStarted(false);
  };

  return (
    <div className="pb-8">
      <PageHeader
        title={baseQuiz.title}
        subtitle={`Grade ${baseQuiz.grade} · Term ${baseQuiz.term}`}
        back="/practice"
        emoji={baseQuiz.emoji}
      />

      <div className="px-5 pt-4">
        {result ? (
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
          <QuizRunner questions={baseQuiz.questions} onFinish={finish} />
        ) : (
          <div className="rounded-[26px] border border-border bg-card p-5 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-secondary text-2xl">
              {baseQuiz.emoji}
            </div>
            <h2 className="mt-3 text-[15px] font-bold">{baseQuiz.questions.length} questions</h2>
            <p className="mx-auto mt-1.5 max-w-[270px] text-[12px] leading-relaxed text-muted-foreground">
              A quick check of what you have learned so far. No timer, take your time.
            </p>
            <p className="mt-2 text-[11px] font-bold text-primary">Best so far: {best}%</p>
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
