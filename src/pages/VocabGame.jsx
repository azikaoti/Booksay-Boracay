import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { RotateCcw, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";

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
    <div className="pb-8">
      <PageHeader title="Definition Dash" subtitle="10 seconds per word" back="/" emoji="⚡" />

      <div className="px-5 pt-4">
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
            <div className="mb-3 flex items-center gap-2 rounded-2xl bg-secondary/70 px-3 py-2">
              <span className="text-[11px] font-semibold text-secondary-foreground">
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
