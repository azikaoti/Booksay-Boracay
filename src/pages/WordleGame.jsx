import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Delete, RotateCcw, Trophy } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { cn } from "@/lib/utils";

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
  correct: "bg-primary text-primary-foreground border-primary",
  present: "bg-sun text-foreground border-sun",
  absent: "bg-muted text-muted-foreground border-muted",
};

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
    <div className="pb-8">
      <PageHeader title="Wordle" subtitle="Six guesses, five letters" back="/" emoji="🟩" />

      <div className="px-5 pt-4">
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
                            "grid h-11 w-11 place-items-center rounded-xl border text-[16px] font-bold uppercase",
                            mark
                              ? MARK_STYLE[mark]
                              : trimmed
                                ? "border-foreground/30 bg-card"
                                : "border-border bg-card",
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
                        "h-9 flex-1 rounded-lg text-[12px] font-bold uppercase transition-colors",
                        keyState[letter] === "correct" && "bg-primary text-primary-foreground",
                        keyState[letter] === "present" && "bg-sun text-foreground",
                        keyState[letter] === "absent" && "bg-muted text-muted-foreground",
                        !keyState[letter] && "bg-secondary text-secondary-foreground",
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
                  className="h-9 flex-[1.6] rounded-lg bg-primary text-[11px] font-bold text-primary-foreground"
                >
                  Enter
                </button>
                <button
                  type="button"
                  onClick={() => press("back")}
                  className="grid h-9 flex-1 place-items-center rounded-lg bg-secondary"
                >
                  <Delete className="h-4 w-4" />
                </button>
              </div>
            </div>

            {status !== "playing" ? (
              <div className="mt-4 rounded-2xl bg-secondary/70 p-3 text-center">
                <p className="text-[12px] font-bold">
                  {status === "won" ? "Solved!" : `The word was “${answer}”`}
                </p>
                <button type="button" onClick={restart} className="mt-1 text-[11px] font-semibold text-primary">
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
