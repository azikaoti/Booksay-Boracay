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

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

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
        to="/practice"
        className="sb-press mt-2.5 block rounded-2xl border border-pink-200 bg-[#fff4f8] py-2.5 text-[12px] font-bold text-[#831843] hover:bg-pink-100/70 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:hover:bg-slate-800"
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
    <div
      data-page="practice-quiz"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title={baseQuiz.title}
        subtitle={`Grade ${baseQuiz.grade} · Term ${baseQuiz.term}`}
        back="/boost"
        emoji={baseQuiz.emoji}
      />

      <div className="px-4 pt-4">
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
          <div className="rounded-[26px] border border-pink-200/90 bg-white/95 p-5 text-center shadow-[0_10px_24px_-14px_rgba(190,24,93,0.38)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl border border-pink-200 bg-[#ffe4ef] text-2xl text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
              {baseQuiz.emoji}
            </div>
            <h2 className="mt-3 text-[15px] font-extrabold text-[#3b0720] dark:text-slate-100">
              {baseQuiz.questions.length} questions
            </h2>
            <p className="mx-auto mt-1.5 max-w-[270px] text-[12px] font-medium leading-relaxed text-[#831843] dark:text-slate-300/80">
              A quick check of what you have learned so far. No timer, take your time.
            </p>
            <span className="mt-3 inline-block rounded-full border border-pink-200 bg-[#fff4f8] px-3 py-1 text-[11px] font-extrabold text-[#db1468] dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
              Best so far: {best}%
            </span>
            <button
              type="button"
              onClick={() => setStarted(true)}
              className="sb-press mt-4 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
            >
              Start quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
