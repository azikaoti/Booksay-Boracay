import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { RotateCcw, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const VOCAB_ITEMS = [
  {
    prompt: "Maayong aga",
    answerIndex: 0,
    options: ["Good morning", "Good night", "Thank you", "Where is it?"],
  },
  {
    prompt: "Salamat gid",
    answerIndex: 1,
    options: ["Please wait", "Thank you very much", "How much?", "See you later"],
  },
  {
    prompt: "Diin ro beach?",
    answerIndex: 2,
    options: ["I am hungry", "Nice to meet you", "Where is the beach?", "Slow down"],
  },
  {
    prompt: "Dali lang",
    answerIndex: 3,
    options: ["Good afternoon", "Very expensive", "Turn left", "Just a moment"],
  },
  {
    prompt: "Maayong hapon",
    answerIndex: 0,
    options: ["Good afternoon", "Good morning", "I don't understand", "Help me"],
  },
  {
    prompt: "Baybayon",
    answerIndex: 1,
    options: ["Mountain trail", "Beach or shoreline", "Market stall", "Bus terminal"],
  },
  {
    prompt: "Baroto",
    answerIndex: 2,
    options: ["Backpack", "Lantern", "Small wooden boat", "Coconut shell"],
  },
  {
    prompt: "Pila dya?",
    answerIndex: 3,
    options: ["What time is it?", "Where are you going?", "Who is that?", "How much is this?"],
  },
  {
    prompt: "Maayong gabi-i",
    answerIndex: 0,
    options: ["Good evening", "Good morning", "Welcome home", "Good luck"],
  },
  {
    prompt: "Uli run",
    answerIndex: 1,
    options: ["Eat lunch", "Go home now", "Swim faster", "Sit down"],
  },
];

function buildLocalVocabRound(count = 10) {
  const shuffled = VOCAB_ITEMS.slice().sort(() => Math.random() - 0.5);
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push(shuffled[i % shuffled.length]);
  }
  return out;
}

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

export default function VocabGame() {
  const [round, setRound] = useState(() => buildLocalVocabRound(10));
  const [result, setResult] = useState(null);

  const finish = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || round.length || 10);
    const safeCorrect = correct || 0;
    const score = safeCorrect * 10;
    const xp = Math.max(10, score);
    const accuracy = Math.round((safeCorrect / safeTotal) * 100);
    setResult({ score, correct: safeCorrect, total: safeTotal, xp, accuracy });
  };

  return (
    <div
      data-page="vocab-game"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Definition Dash" subtitle="10 seconds per word" back="/games" emoji="⚡" />

      <div className="px-4 pt-4">
        {result ? (
          <LocalGameResult
            title={result.correct >= 8 ? "Blazing fast!" : "Round complete"}
            score={result.score}
            xp={result.xp}
            accuracy={result.accuracy}
            onReplay={() => {
              setResult(null);
              setRound(buildLocalVocabRound(10));
            }}
          />
        ) : (
          <>
            <div className="mb-3 flex items-center gap-2 rounded-2xl border border-pink-200 bg-[#ffe4ef]/90 px-3.5 py-2.5 text-[#831843] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-sky-200">
              <span className="text-[11px] font-bold">
                Match each word to its meaning before the timer runs out.
              </span>
            </div>
            <QuizRunner questions={round} perQuestionSeconds={10} onFinish={finish} />
          </>
        )}
      </div>
    </div>
  );
}
