import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

function shuffleList(items = []) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


export default function QuizRunner({ questions = [], perQuestionSeconds = 0, onFinish }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [left, setLeft] = useState(perQuestionSeconds || 0);
  const [startedAt] = useState(() => Date.now());

  const question = questions[index];

  useEffect(() => {
    setPicked(null);
    setLeft(perQuestionSeconds || 0);
  }, [index, perQuestionSeconds]);

  useEffect(() => {
    if (!perQuestionSeconds || picked !== null) return;
    if (left <= 0) {
      advance();
      return;
    }
    const id = window.setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, picked, perQuestionSeconds]);

  if (!question) return null;

  function choose(optionIndex) {
    if (picked !== null) return;
    setPicked(optionIndex);
    if (optionIndex === question.answerIndex) setCorrect((c) => c + 1);
  }

  function advance() {
    if (index + 1 >= questions.length) {
      onFinish?.({ correct, total: questions.length, seconds: Math.round((Date.now() - startedAt) / 1000) });
    } else {
      setIndex((i) => i + 1);
    }
  }

  const progress = Math.round((index / questions.length) * 100);
  const revealed = picked !== null;

  return (
    <div className="sb-rise">
      <div className="flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white border border-amber-300/60 shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-[11px] font-semibold tabular-nums text-muted-foreground">
          {index + 1}/{questions.length}
        </span>
        {perQuestionSeconds ? (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums",
              left <= 5 ? "bg-destructive/10 text-destructive" : "bg-[#fff5f9] text-[#7c1d4c] border border-[#9d174d]/20",
            )}
          >
            {Math.max(0, left)}s
          </span>
        ) : null}
      </div>

      <h2 className="mt-4 text-[17px] font-bold leading-snug">{question.prompt}</h2>

      <div className="mt-4 space-y-2">
        {(question.options || []).map((option, i) => {
          const isAnswer = i === question.answerIndex;
          const isPicked = picked === i;
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              disabled={revealed}
              className={cn(
                "sb-press flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left text-[13px] font-medium transition-colors",
                !revealed && "border-border bg-card hover:border-primary/50",
                revealed && isAnswer && "border-primary bg-primary/10",
                revealed && isPicked && !isAnswer && "border-destructive bg-destructive/10",
                revealed && !isAnswer && !isPicked && "border-border bg-card opacity-55",
              )}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-secondary text-[11px] font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1 leading-snug">{option}</span>
              {revealed && isAnswer ? <Check className="h-4 w-4 shrink-0 text-primary" /> : null}
              {revealed && isPicked && !isAnswer ? <X className="h-4 w-4 shrink-0 text-destructive" /> : null}
            </button>
          );
        })}
      </div>

      {revealed && question.explanation ? (
        <p className="mt-3 rounded-2xl bg-secondary/70 p-3 text-[12px] leading-relaxed text-secondary-foreground">
          {question.explanation}
        </p>
      ) : null}

      <button
        type="button"
        onClick={advance}
        disabled={!revealed}
        className="sb-press mt-4 w-full rounded-2xl bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white border border-amber-300/60 shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] py-3 text-sm font-bold text-primary-foreground shadow-sm shadow-primary/30 disabled:opacity-40"
      >
        {index + 1 >= questions.length ? "See results" : "Next question"}
      </button>
    </div>
  );
}