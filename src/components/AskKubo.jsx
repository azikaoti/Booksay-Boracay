import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

function getLocalTutorReply({ question, topic, context }) {
  const cleanQ = question.trim();
  const focus = topic || context || "this topic";
  return `Here is a quick way to look at "${cleanQ}" for ${focus}: break it into one small step at a time, check how it is used in a short example, and try writing one example on your own. (Offline prototype mode — connect your tutor backend or learning-fns helper for live AI answers.)`;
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
      const reply = getLocalTutorReply({
        question: question.trim(),
        topic,
        context,
      });
      setAnswer(reply || "I could not find a good way to explain that yet. Try asking in a different way?");
    } catch {
      setError("Kubo could not answer just now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <button
            type="button"
            className="sb-press inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-bold text-foreground"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Ask Kubo
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-[360px] rounded-[28px]">
        <DialogHeader>
          <DialogTitle className="text-left text-base">Ask Kubo</DialogTitle>
        </DialogHeader>
        <p className="-mt-1 text-[11px] text-muted-foreground">
          Stuck on something? Kubo explains it simply, then you try again.
        </p>
        <Textarea
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Why do we use commas?"
          rows={3}
          className="mt-1 resize-none rounded-2xl"
        />
        <button
          type="button"
          onClick={ask}
          disabled={loading || !question.trim()}
          className="sb-press flex items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 text-[13px] font-bold text-primary-foreground disabled:opacity-40"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {loading ? "Kubo is thinking" : "Ask"}
        </button>
        {error ? <p className="text-[11px] font-medium text-destructive">{error}</p> : null}
        {answer ? (
          <div className="max-h-[220px] overflow-y-auto rounded-2xl bg-secondary/70 p-3 text-[12px] leading-relaxed text-secondary-foreground">
            {answer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}