import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Delete, RotateCcw, Trophy } from "lucide-react";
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

const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];

const WORDS = ["beach", "coral", "waves", "boats", "palms", "learn", "quest", "story", "grace", "light"];

function randomWordleWord(exclude) {
  const pool = WORDS.filter((w) => w !== exclude);
  const list = pool.length ? pool : WORDS;
  return list[Math.floor(Math.random() * list.length)];
}

function scoreWord(guess, answer) {
  const marks = Array(5).fill("absent");
  const counts = {};
  for (let i = 0; i < 5; i += 1) {
    if (guess[i] === answer[i]) {
      marks[i] = "correct";
    } else {
      counts[answer[i]] = (counts[answer[i]] || 0) + 1;
    }
  }
  for (let i = 0; i < 5; i += 1) {
    if (marks[i] !== "correct" && counts[guess[i]] > 0) {
      marks[i] = "present";
      counts[guess[i]] -= 1;
    }
  }
  return marks;
}

const MARK_STYLE = {
  correct:
    "border-amber-300/70 bg-gradient-to-br from-[#c91463] to-[#8e1254] text-white shadow-sm dark:border-sky-300 dark:bg-none dark:bg-sky-500 dark:text-[#050e24]",
  present:
    "border-amber-300 bg-amber-300 text-[#3b0720] dark:border-amber-300/60 dark:bg-amber-400 dark:text-[#050e24]",
  absent:
    "border-pink-200/80 bg-[#ffe4ef] text-[#831843]/80 dark:border-slate-800 dark:bg-[#071633] dark:text-slate-400",
};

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

export default function WordleGame() {
  const [answer, setAnswer] = useState(() => randomWordleWord());
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState("");
  const [status, setStatus] = useState("playing");
  const [result, setResult] = useState(null);
  const [shake, setShake] = useState(false);

  const submit = () => {
    if (current.length !== 5) {
      setShake(true);
      window.setTimeout(() => setShake(false), 400);
      return;
    }
    const marks = scoreWord(current, answer);
    const next = [...guesses, { word: current, marks }];
    setGuesses(next);
    setCurrent("");
    if (current === answer) {
      const score = (7 - next.length) * 50;
      const xp = Math.max(15, Math.round(score / 4));
      setStatus("won");
      setResult({ score, xp });
    } else if (next.length >= 6) {
      setStatus("lost");
      setResult({ score: 15, xp: 10 });
    }
  };

  const press = (letter) => {
    if (status !== "playing") return;
    if (letter === "enter") submit();
    else if (letter === "back") setCurrent((c) => c.slice(0, -1));
    else if (current.length < 5) setCurrent((c) => c + letter);
  };

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Enter") press("enter");
      else if (event.key === "Backspace") press("back");
      else if (/^[a-zA-Z]$/.test(event.key)) press(event.key.toLowerCase());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, status, guesses]);

  const keyState = {};
  for (const guess of guesses) {
    guess.word.split("").forEach((letter, i) => {
      const mark = guess.marks[i];
      if (mark === "correct") keyState[letter] = "correct";
      else if (mark === "present" && keyState[letter] !== "correct") keyState[letter] = "present";
      else if (!keyState[letter]) keyState[letter] = "absent";
    });
  }

  const restart = () => {
    setAnswer((prev) => randomWordleWord(prev));
    setGuesses([]);
    setCurrent("");
    setStatus("playing");
    setResult(null);
  };

  return (
    <div
      data-page="wordle-game"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Wordle" subtitle="Six guesses, five letters" back="/games" emoji="🟩" />

      <div className="px-4 pt-4">
        {result ? (
          <LocalGameResult
            title={status === "won" ? "You got it!" : `The word was ${answer}`}
            score={result.score}
            xp={result.xp}
            onReplay={restart}
          />
        ) : (
          <>
            <div className={cn("space-y-1.5", shake && "animate-[sb-pop_0.3s_ease]")}>
              {Array.from({ length: 6 }).map((_, row) => {
                const guess = guesses[row];
                const isCurrent = row === guesses.length && status === "playing";
                const letters = guess
                  ? guess.word.split("")
                  : isCurrent
                    ? current.padEnd(5).split("")
                    : ["", "", "", "", ""];
                return (
                  <div key={row} className="flex justify-center gap-1.5">
                    {letters.map((letter, i) => {
                      const mark = guess?.marks[i];
                      const trimmed = letter.trim();
                      return (
                        <span
                          key={i}
                          className={cn(
                            "grid h-11 w-11 place-items-center rounded-xl border text-[16px] font-extrabold uppercase transition-colors",
                            mark
                              ? MARK_STYLE[mark]
                              : trimmed
                                ? "border-[#db1468] bg-white text-[#3b0720] shadow-xs dark:border-sky-400 dark:bg-[#0c2454] dark:text-white"
                                : "border-pink-200/90 bg-white/95 text-[#3b0720] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100",
                          )}
                        >
                          {trimmed}
                        </span>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5">
              {ROWS.map((row) => (
                <div key={row} className="flex justify-center gap-1">
                  {row.split("").map((letter) => (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => press(letter)}
                      className={cn(
                        "sb-press h-9 flex-1 rounded-lg text-[12px] font-extrabold uppercase transition-colors",
                        keyState[letter] === "correct" &&
                          "border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white dark:border-sky-300 dark:bg-none dark:bg-sky-500 dark:text-[#050e24]",
                        keyState[letter] === "present" &&
                          "border border-amber-300 bg-amber-300 text-[#3b0720] dark:border-amber-300/60 dark:bg-amber-400 dark:text-[#050e24]",
                        keyState[letter] === "absent" &&
                          "border border-pink-200/60 bg-[#ffe4ef]/75 text-[#831843]/60 dark:border-slate-800 dark:bg-[#071633] dark:text-slate-500",
                        !keyState[letter] &&
                          "border border-pink-200 bg-white/95 text-[#831843] hover:bg-pink-50 dark:border-slate-700 dark:bg-[#0c1d42] dark:text-sky-100 dark:hover:bg-slate-800",
                      )}
                    >
                      {letter}
                    </button>
                  ))}
                </div>
              ))}
              <div className="flex justify-center gap-1">
                <button
                  type="button"
                  onClick={() => press("enter")}
                  className="sb-press h-9 flex-[1.6] rounded-lg border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-[11px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
                >
                  Enter
                </button>
                <button
                  type="button"
                  onClick={() => press("back")}
                  className="sb-press grid h-9 flex-1 place-items-center rounded-lg border border-pink-200 bg-[#ffe4ef] text-[#831843] hover:bg-pink-100 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:hover:bg-slate-800"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>
            </div>

            {status !== "playing" ? (
              <div className="mt-4 rounded-2xl border border-pink-200 bg-[#ffe4ef] p-3 text-center text-[#831843] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-sky-200">
                <p className="text-[12px] font-extrabold">
                  {status === "won" ? "Solved!" : `The word was “${answer}”`}
                </p>
                <button
                  type="button"
                  onClick={restart}
                  className="sb-press mt-1 text-[11px] font-bold text-[#db1468] hover:underline dark:text-amber-300"
                >
                  Play another word
                </button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
