import { useState } from "react";
import { Sparkles, Loader2, X } from "lucide-react";

async function askTutor({ question, topic, context }) {
  const subject = topic ? ` on ${topic}` : "";
  const ctxNote = context ? ` (${context})` : "";
  return {
    answer: `Kubo tip${subject}${ctxNote}: Break "${question}" into one small step at a time, test it with a quick example, and try your answer again.`,
  };
}

export default function AskKubo({ topic = "", context = "", trigger = null }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const ask = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setError("");
    setAnswer("");
    try {
      const res = await askTutor({
        question: question.trim(),
        topic,
        context,
      });
      setAnswer(
        res?.answer ||
          "I could not find a good way to explain that yet. Try asking in a different way?",
      );
    } catch {
      setError("Kubo could not answer just now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {trigger ? (
        <span onClick={() => setOpen(true)} className="inline-flex cursor-pointer">
          {trigger}
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="sb-press inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold text-foreground"
        >
          <Sparkles className="h-3.5 w-3.5 text-primary" /> Ask Kubo
        </button>
      )}

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ask Kubo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-[360px] rounded-[28px] border border-border bg-card p-5 text-card-foreground shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Ask Kubo</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Stuck on something? Kubo explains it simply, then you try again.
            </p>
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Why do we use commas?"
              rows={3}
              className="mt-3 w-full resize-none rounded-2xl border border-input bg-background px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={ask}
              disabled={loading || !question.trim()}
              className="sb-press mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white border border-amber-300/60 shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] py-2.5 text-[13px] font-bold text-primary-foreground disabled:opacity-40"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {loading ? "Kubo is thinking..." : "Ask"}
            </button>
            {error ? (
              <p className="mt-2 text-[11px] font-medium text-destructive">{error}</p>
            ) : null}
            {answer ? (
              <div className="mt-3 max-h-[220px] overflow-y-auto rounded-2xl bg-secondary/70 p-3 text-[12px] leading-relaxed text-secondary-foreground">
                {answer}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}