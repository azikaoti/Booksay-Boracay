import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { PartyPopper, Plus, Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import FlashcardRunner from "@/components/FlashcardRunner";
import EmptyState from "@/components/EmptyState";
import { Input } from "@/components/ui/input";

function LocalTextarea({ className = "", ...props }) {
  return (
    <textarea
      className={`w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
      {...props}
    />
  );
}

const INITIAL_DECK = {
  id: "deck-1",
  title: "Boracay Phrases",
  subject: "Aklanon & Tagalog",
  emoji: "🌴",
  mastered_count: 1,
  cards: [
    { id: "c1", front: "Maayong aga", back: "Good morning", mastered: true },
    { id: "c2", front: "Salamat gid", back: "Thank you very much", mastered: false },
    { id: "c3", front: "Diin ro beach?", back: "Where is the beach?", mastered: false },
  ],
};

export default function DeckDetail() {
  const [deck, setDeck] = useState(INITIAL_DECK);
  const [adding, setAdding] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [busy, setBusy] = useState(false);
  const [finished, setFinished] = useState(false);

  const addCard = async () => {
    if (!front.trim() || !back.trim()) return;
    setBusy(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      setDeck((prev) => {
        const cards = [
          ...(prev.cards || []),
          { id: `c${Date.now()}`, front: front.trim(), back: back.trim(), mastered: false },
        ];
        return {
          ...prev,
          cards,
          card_count: cards.length,
          mastered_count: cards.filter((c) => c.mastered).length,
        };
      });
      setFront("");
      setBack("");
      setAdding(false);
      toast.success("Card added");
    } catch {
      toast.error("Could not add that card.");
    } finally {
      setBusy(false);
    }
  };

  const onMaster = async (cardId) => {
    try {
      setDeck((prev) => {
        const cards = (prev.cards || []).map((c) =>
          c.id === cardId ? { ...c, mastered: true } : c,
        );
        return {
          ...prev,
          cards,
          mastered_count: cards.filter((c) => c.mastered).length,
        };
      });
    } catch {
      toast.error("Could not save that card.");
    }
  };

  const cards = deck.cards || [];
  const masteredCount = cards.filter((c) => c.mastered).length;

  return (
    <div className="pb-8">
      <PageHeader
        title={deck.title}
        subtitle={`${deck.subject || "General"} · ${cards.length} cards`}
        back="/"
        emoji={deck.emoji}
        action={
          <button
            type="button"
            onClick={() => setAdding((a) => !a)}
            aria-label="Add card"
            className="sb-press grid h-9 w-9 place-items-center rounded-full border border-border bg-card"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      <div className="px-5 pt-4">
        {adding ? (
          <div className="mb-3 rounded-[24px] border border-border bg-card p-3.5">
            <Input
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="Front (question)"
              className="h-9 rounded-xl text-[12px]"
            />
            <LocalTextarea
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Back (answer)"
              rows={2}
              className="mt-2 resize-none rounded-xl text-[12px]"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="flex-1 rounded-xl border border-border py-2 text-[11px] font-bold text-muted-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={addCard}
                disabled={busy}
                className="sb-press flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary py-2 text-[11px] font-bold text-primary-foreground disabled:opacity-40"
              >
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} Add card
              </button>
            </div>
          </div>
        ) : null}

        {cards.length === 0 ? (
          <EmptyState emoji="🃏" title="This deck is empty" body="Add your first card with the + button above." />
        ) : finished ? (
          <div className="rounded-[28px] border border-border bg-card p-6 text-center">
            <PartyPopper className="mx-auto h-8 w-8 text-primary" />
            <h2 className="mt-2 text-[15px] font-bold">Deck reviewed</h2>
            <p className="mt-1 text-[12px] text-muted-foreground">
              {masteredCount} of {cards.length} cards mastered.
            </p>
            <button
              type="button"
              onClick={() => setFinished(false)}
              className="sb-press mt-4 w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
            >
              Go through again
            </button>
            <Link to="/" className="mt-2 block rounded-2xl border border-border py-2.5 text-[12px] font-bold">
              Back to home
            </Link>
          </div>
        ) : (
          <FlashcardRunner
            key={cards.length}
            cards={cards}
            onMaster={onMaster}
            onFinish={() => {
              setFinished(true);
              toast.success("Deck review complete!");
            }}
          />
        )}

        {cards.length ? (
          <div className="mt-5">
            <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">All cards</h3>
            <div className="mt-2 space-y-1.5">
              {cards.map((c) => (
                <div key={c.id} className="flex items-start gap-2 rounded-xl bg-card px-3 py-2">
                  <span
                    className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ background: c.mastered ? "hsl(var(--primary))" : "hsl(var(--border))" }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-semibold">{c.front}</p>
                    <p className="truncate text-[11px] text-muted-foreground">{c.back}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
