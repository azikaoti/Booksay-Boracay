import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, RotateCcw, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { cn } from "@/lib/utils";

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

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
      <div
        data-page="endless-game"
        className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
      >
        <PageHeader title="Endless Words" subtitle="Run over" back="/games" emoji="♾️" />
        <div className="px-4 pt-4">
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
    <div
      data-page="endless-game"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Endless Words" subtitle="Three lives · 10 seconds a word" back="/games" emoji="♾️" />

      <div className="px-4 pt-4">
        <div className="flex items-center justify-between rounded-2xl border border-pink-200/80 bg-white/90 px-3.5 py-2.5 dark:border-slate-800 dark:bg-[#0c1d42]">
          <div className="flex items-center gap-1">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={cn(
                  "h-4 w-4 transition-colors",
                  i < lives
                    ? "fill-[#db1468] text-[#db1468] dark:fill-rose-400 dark:text-rose-400"
                    : "text-pink-200 dark:text-slate-700",
                )}
              />
            ))}
          </div>
          <span className="text-[11px] font-extrabold tabular-nums text-[#831843] dark:text-amber-300">
            {score} pts · {streak} streak
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums",
              left <= 4
                ? "border border-rose-300 bg-rose-100 text-[#be123c] dark:border-rose-500/40 dark:bg-rose-950/60 dark:text-rose-300"
                : "border border-pink-200 bg-[#fff4f8] text-[#9e1254] dark:border-sky-400/30 dark:bg-[#071633] dark:text-sky-300",
            )}
          >
            {Math.max(0, left)}s
          </span>
        </div>

        <div
          className="mt-4 rounded-[26px] border border-pink-200/90 bg-white/95 p-5 shadow-[0_10px_24px_-14px_rgba(190,24,93,0.38)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none"
          key={round}
        >
          <p className="text-center text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#9e1254] dark:text-sky-300/80">
            What does this mean?
          </p>
          <h2 className="mt-1.5 text-center text-2xl font-extrabold text-[#3b0720] dark:text-slate-100">
            {question.prompt}
          </h2>

          <div className="mt-4 space-y-2.5">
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
                    "sb-press w-full rounded-2xl border p-3.5 text-left text-[12.5px] font-bold transition-all",
                    !revealed &&
                      "border-pink-200/90 bg-[#fff8fb] text-[#3b0720] hover:border-[#db1468] hover:bg-pink-50 dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:hover:border-sky-400 dark:hover:bg-slate-800/80",
                    revealed &&
                      isAnswer &&
                      "border-emerald-400 bg-emerald-50 text-emerald-900 dark:border-emerald-400/60 dark:bg-emerald-950/50 dark:text-emerald-200",
                    revealed &&
                      picked === i &&
                      !isAnswer &&
                      "border-rose-400 bg-rose-50 text-rose-900 dark:border-rose-500/60 dark:bg-rose-950/50 dark:text-rose-200",
                    revealed &&
                      !isAnswer &&
                      picked !== i &&
                      "border-pink-100 bg-white/60 text-[#831843]/50 opacity-55 dark:border-slate-800 dark:bg-[#071633]/50 dark:text-slate-500",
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
              className="sb-press mt-4 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[12.5px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
            >
              Next word
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
