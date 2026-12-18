import { useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, FolderOpen, Plus } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_FOLDERS,
  addCardToDeck,
  loadDecks,
  moveDeckToFolder,
  subscribeDecks,
  toggleCardMastered,
} from "@/data/decksStore";
import { cn } from "@/lib/utils";

export default function DeckDetail() {
  const params = useParams({ strict: false });
  const [decks, setDecks] = useState(() => loadDecks());
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");

  useEffect(() => {
    setDecks(loadDecks());
    return subscribeDecks(setDecks);
  }, []);

  const deck = decks.find((d) => d.id === params?.deckId) || decks[0] || null;
  const folderOptions = Array.from(
    new Set([...DEFAULT_FOLDERS, ...(deck?.folder ? [deck.folder] : [])])
  );

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!deck || !front.trim() || !back.trim()) return;
    const created = addCardToDeck(deck.id, front, back);
    if (created) {
      setFront("");
      setBack("");
      setDecks(loadDecks());
      toast.success("Card saved to deck");
    }
  };

  return (
    <div className="pb-8">
      <PageHeader
        title={deck?.title || "Deck"}
        subtitle={deck ? `${deck.subject || "Flashcards"} · ${deck.folder}` : "Flashcards"}
        back="/decks"
        emoji={deck?.emoji}
      />

      <div className="px-5 pt-4 space-y-4">
        {!deck ? (
          <EmptyState
            kubo
            title="Deck not found"
            body="Go back to Decks to pick or create a flashcard deck."
          />
        ) : (
          <>
            <div className="rounded-[24px] border border-border bg-card p-3.5 shadow-sm">
              <label className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-foreground">
                  <FolderOpen className="h-3.5 w-3.5 text-primary" /> Lesson folder
                </span>
                <select
                  value={deck.folder || "Everyday Phrases"}
                  onChange={(e) => {
                    const nextFolder = e.target.value;
                    setDecks(moveDeckToFolder(deck.id, nextFolder));
                    toast.success(`Moved to ${nextFolder}`);
                  }}
                  className="max-w-[200px] truncate rounded-xl border border-border bg-background px-2.5 py-1 text-[11px] font-semibold outline-none"
                >
                  {folderOptions.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <form
              onSubmit={handleAddCard}
              className="space-y-2.5 rounded-[24px] border border-border bg-card p-4 shadow-sm"
            >
              <h2 className="text-[13px] font-bold">Add a new card</h2>
              <div>
                <Label className="text-[11px]">Front (Term / Phrase)</Label>
                <Input
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                  placeholder="e.g., Maayong hapon"
                  className="mt-1 h-9 rounded-xl"
                />
              </div>
              <div>
                <Label className="text-[11px]">Back (Meaning / Answer)</Label>
                <Input
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                  placeholder="e.g., Good afternoon"
                  className="mt-1 h-9 rounded-xl"
                />
              </div>
              <button
                type="submit"
                disabled={!front.trim() || !back.trim()}
                className="sb-press flex w-full items-center justify-center gap-1.5 rounded-2xl bg-primary py-2.5 text-[12.5px] font-bold text-primary-foreground disabled:opacity-40"
              >
                <Plus className="h-4 w-4" /> Save card
              </button>
            </form>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-bold text-muted-foreground">
                  Cards ({deck.cards?.length || 0})
                </h3>
                <span className="text-[11px] font-semibold text-primary">
                  {deck.mastered_count || 0}/{deck.card_count || 0} mastered
                </span>
              </div>

              {(deck.cards || []).length === 0 ? (
                <div className="rounded-[22px] border border-dashed border-border p-4 text-center text-[11.5px] text-muted-foreground">
                  No cards in this deck yet. Add your first card above.
                </div>
              ) : (
                (deck.cards || []).map((card) => (
                  <div
                    key={card.id}
                    className="flex items-center justify-between gap-3 rounded-[22px] border border-border bg-card p-3.5 shadow-sm"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-bold text-foreground">{card.front}</p>
                      <p className="text-[11.5px] text-muted-foreground">{card.back}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDecks(toggleCardMastered(deck.id, card.id))}
                      className={cn(
                        "sb-press inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-bold",
                        card.mastered
                          ? "bg-primary/15 text-primary"
                          : "bg-secondary text-secondary-foreground",
                      )}
                    >
                      <Check className="h-3 w-3" />
                      {card.mastered ? "Mastered" : "Mark done"}
                    </button>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
