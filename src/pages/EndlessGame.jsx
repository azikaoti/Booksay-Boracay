import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, RotateCcw, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { cn } from "@/lib/utils";

const SAMPLE_BANK = [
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
];

function nextQuestion(prevPrompt) {
  const pool = SAMPLE_BANK.filter((item) => item.prompt !== prevPrompt);
  const source = pool.length ? pool : SAMPLE_BANK;
  return source[Math.floor(Math.random() * source.length)];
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

export default function EndlessGame() {
  const [question, setQuestion] = useState(() => nextQuestion());
  const [left, setLeft] = useState(10);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState(null);
  const [round, setRound] = useState(0);

  const over = lives <= 0;

  useEffect(() => {
    if (over || picked !== null) return;
    if (left <= 0) {
      setPicked(-1);
      setLives((l) => l - 1);
      setStreak(0);
      return;
    }
    const id = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left, picked, over]);

  useEffect(() => {
    if (!over || result) return;
    const xp = Math.max(10, Math.round(score / 4));
    setResult({ score, xp });
  }, [over, result, score]);

  const answer = (index) => {
    if (picked !== null || over) return;
    setPicked(index);
    if (index === question.answerIndex) {
      const gained = 10 + Math.max(0, left) * 2;
      setScore((s) => s + gained);
      setStreak((s) => s + 1);
    } else {
      setLives((l) => l - 1);
      setStreak(0);
    }
  };

  const advance = () => {
    if (over) return;
    setQuestion((prev) => nextQuestion(prev?.prompt));
    setPicked(null);
    setLeft(10);
    setRound((r) => r + 1);
  };

  const replay = () => {
    setResult(null);
    setScore(0);
    setLives(3);
    setStreak(0);
    setQuestion((prev) => nextQuestion(prev?.prompt));
    setPicked(null);
    setLeft(10);
    setRound((r) => r + 1);
  };

  if (result) {
    return (
      <div className="pb-8">
        <PageHeader title="Endless Words" subtitle="Run over" back="/" emoji="♾️" />
        <div className="px-5 pt-4">
          <LocalGameResult
            title={`${streak} word${streak === 1 ? "" : "s"} in a row`}
            score={result.score}
            xp={result.xp}
            onReplay={replay}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <PageHeader title="Endless Words" subtitle="Three lives · 10 seconds a word" back="/" emoji="♾️" />

      <div className="px-5 pt-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={cn("h-4 w-4", i < lives ? "fill-current text-coral" : "text-muted")}
              />
            ))}
          </div>
          <span className="text-[11px] font-bold tabular-nums text-muted-foreground">
            {score} pts · {streak} in a row
          </span>
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
              left <= 4
                ? "bg-destructive/10 text-destructive"
                : "bg-secondary text-secondary-foreground",
            )}
          >
            {Math.max(0, left)}s
          </span>
        </div>

        <div className="mt-4 rounded-[26px] border border-border bg-card p-5" key={round}>
          <p className="text-center text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
            What does this mean?
          </p>
          <h2 className="mt-1 text-center text-2xl font-bold">{question.prompt}</h2>

          <div className="mt-4 space-y-2">
            {question.options.map((option, i) => {
              const revealed = picked !== null;
              const isAnswer = i === question.answerIndex;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => answer(i)}
                  disabled={revealed}
                  className={cn(
                    "sb-press w-full rounded-2xl border p-3 text-left text-[12.5px] font-medium",
                    !revealed && "border-border bg-background",
                    revealed && isAnswer && "border-primary bg-primary/10",
                    revealed && picked === i && !isAnswer && "border-destructive bg-destructive/10",
                    revealed && !isAnswer && picked !== i && "border-border opacity-50",
                  )}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {picked !== null ? (
            <button
              type="button"
              onClick={advance}
              className="sb-press mt-4 w-full rounded-2xl bg-primary py-2.5 text-[12.5px] font-bold text-primary-foreground"
            >
              Next word
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
