import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Layers, Loader2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const prettyDate = (value) => {
  if (!value) return "not yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const INITIAL_DECKS = [
  {
    id: "deck-1",
    title: "Boracay Phrases",
    subject: "Aklanon & Tagalog",
    emoji: "🌴",
    cards: [],
    card_count: 3,
    mastered_count: 1,
    last_reviewed: "2026-12-18T08:00:00Z",
  },
];

export default function Decks() {
  const [decks, setDecks] = useState(INITIAL_DECKS);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("English");
  const [emoji, setEmoji] = useState("🃏");
  const [saving, setSaving] = useState(false);

  const create = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      const newDeck = {
        id: `deck-${Date.now()}`,
        title: title.trim(),
        subject: subject.trim() || "General",
        emoji: emoji.trim() || "🃏",
        cards: [],
        card_count: 0,
        mastered_count: 0,
        last_reviewed: null,
      };
      setDecks((prev) => [newDeck, ...prev]);
      setTitle("");
      setOpen(false);
      toast.success("Deck created");
    } catch {
      toast.error("Could not create the deck.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pb-8">
      <PageHeader
        title="Decks"
        subtitle="Flashcards you actually finish"
        back="/"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="New deck"
                className="sb-press grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground"
              >
                <Plus className="h-4 w-4" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] rounded-[28px]">
              <DialogHeader>
                <DialogTitle className="text-left text-base">New deck</DialogTitle>
              </DialogHeader>
              <div className="space-y-2.5">
                <div>
                  <Label className="text-[11px]">Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Figurative language"
                    className="mt-1 h-9 rounded-xl"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <Label className="text-[11px]">Subject</Label>
                    <Input value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 h-9 rounded-xl" />
                  </div>
                  <div>
                    <Label className="text-[11px]">Emoji</Label>
                    <Input
                      value={emoji}
                      onChange={(e) => setEmoji(e.target.value)}
                      className="mt-1 h-9 rounded-xl text-center"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={create}
                  disabled={saving || !title.trim()}
                  className="sb-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 text-[13px] font-bold text-primary-foreground disabled:opacity-40"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create deck
                </button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="px-5 pt-5">
        {decks.length === 0 ? (
          <EmptyState
            kubo
            title="No decks yet"
            body="Make one here, or save the cards from any lesson summary."
            action={
              <Link
                to="/"
                className="sb-press rounded-2xl bg-primary px-4 py-2.5 text-[12px] font-bold text-primary-foreground"
              >
                Back to home
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sb-stagger">
            {decks.map((deck) => {
              const pct = deck.card_count ? Math.round((deck.mastered_count / deck.card_count) * 100) : 0;
              return (
                <Link
                  key={deck.id}
                  to="/decks/$deckId"
                  params={{ deckId: deck.id }}
                  className="sb-press flex flex-col rounded-[24px] border border-border bg-card p-3.5 shadow-sm"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-secondary text-lg">
                    {deck.emoji || "🃏"}
                  </span>
                  <p className="mt-2.5 line-clamp-2 text-[13px] font-bold leading-tight">{deck.title}</p>
                  <p className="text-[10.5px] text-muted-foreground">{deck.subject || "General"}</p>
                  <div className="mt-auto pt-2.5">
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-1 text-[10px] font-semibold text-muted-foreground">
                      {deck.mastered_count || 0}/{deck.card_count || 0} mastered
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {decks.length ? (
          <p className="mt-4 flex items-center gap-1.5 text-[10.5px] text-muted-foreground">
            <Layers className="h-3 w-3" /> Last reviewed: {prettyDate(decks[0].last_reviewed)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
