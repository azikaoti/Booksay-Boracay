import { useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import { Check, FolderOpen, Plus, Sparkles } from "lucide-react";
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
    <div
      data-page="deck-detail"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title={deck?.title || "Deck"}
        subtitle={deck ? `${deck.subject || "Flashcards"} · ${deck.folder}` : "Flashcards"}
        back="/boost"
        emoji={deck?.emoji}
      />

      <div className="px-4 pt-4 space-y-4">
        {!deck ? (
          <EmptyState
            kubo
            title="Deck not found"
            body="Go back to Decks to pick or create a flashcard deck."
          />
        ) : (
          <>
            {/* Folder selector card */}
            <div className="rounded-2xl border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none">
              <label className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[#3b0720] dark:text-slate-100">
                  <FolderOpen className="h-3.5 w-3.5 text-[#db1468] dark:text-amber-300" />
                  Lesson folder
                </span>
                <select
                  value={deck.folder || "Everyday Phrases"}
                  onChange={(e) => {
                    const nextFolder = e.target.value;
                    setDecks(moveDeckToFolder(deck.id, nextFolder));
                    toast.success(`Moved to ${nextFolder}`);
                  }}
                  className="max-w-[200px] truncate rounded-xl border border-pink-200 bg-[#fff8fb] px-2.5 py-1.5 text-[11px] font-bold text-[#831843] outline-none focus:border-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:focus:border-sky-400"
                >
                  {folderOptions.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Add new card form */}
            <form
              onSubmit={handleAddCard}
              className="space-y-3 rounded-2xl border border-pink-200/90 bg-white/95 p-4 shadow-[0_8px_22px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[13px] font-extrabold text-[#3b0720] dark:text-slate-100">
                  Add a new card
                </h2>
                <Sparkles className="h-3.5 w-3.5 text-[#db1468] dark:text-amber-300" />
              </div>

              <div>
                <Label className="text-[11px] font-bold text-[#831843] dark:text-sky-200/80">
                  Front (Term / Phrase)
                </Label>
                <Input
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                  placeholder="e.g., Maayong hapon"
                  className="mt-1 h-9 rounded-xl border-pink-200 bg-[#fff8fb] text-[#3b0720] placeholder:text-pink-300 focus-visible:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-sky-400"
                />
              </div>

              <div>
                <Label className="text-[11px] font-bold text-[#831843] dark:text-sky-200/80">
                  Back (Meaning / Answer)
                </Label>
                <Input
                  value={back}
                  onChange={(e) => setBack(e.target.value)}
                  placeholder="e.g., Good afternoon"
                  className="mt-1 h-9 rounded-xl border-pink-200 bg-[#fff8fb] text-[#3b0720] placeholder:text-pink-300 focus-visible:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-sky-400"
                />
              </div>

              <button
                type="submit"
                disabled={!front.trim() || !back.trim()}
                className="sb-press flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2.5 text-[12.5px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] transition-all disabled:opacity-40 dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
              >
                <Plus className="h-4 w-4" /> Save card
              </button>
            </form>

            {/* Cards list */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-[12px] font-extrabold text-[#831843] dark:text-slate-200">
                  Cards ({deck.cards?.length || 0})
                </h3>
                <span className="rounded-full border border-pink-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#c91463] dark:border-amber-300/30 dark:bg-[#0c1d42] dark:text-amber-300">
                  {deck.mastered_count || 0}/{deck.card_count || 0} mastered
                </span>
              </div>

              {(deck.cards || []).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-pink-300/80 bg-white/70 p-5 text-center text-[11.5px] font-medium text-[#831843] dark:border-slate-700 dark:bg-[#0c1d42]/60 dark:text-slate-300">
                  No cards in this deck yet. Add your first card above.
                </div>
              ) : (
                (deck.cards || []).map((card) => (
                  <div
                    key={card.id}
                    className={cn(
                      "flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-all",
                      card.mastered
                        ? "border-pink-300 bg-gradient-to-r from-white to-[#fff0f6] shadow-[0_6px_16px_-12px_rgba(219,20,104,0.45)] dark:border-sky-500/35 dark:bg-[#0c214d] dark:bg-none dark:shadow-none"
                        : "border-pink-200/85 bg-white/95 shadow-sm dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none",
                    )}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                        {card.front}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-[#831843] dark:text-slate-300/80">
                        {card.back}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDecks(toggleCardMastered(deck.id, card.id))}
                      className={cn(
                        "sb-press inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[10.5px] font-extrabold transition-all",
                        card.mastered
                          ? "bg-[#db1468] text-white shadow-sm dark:bg-amber-300 dark:text-[#050e24]"
                          : "border border-pink-200 bg-[#fff4f8] text-[#831843] hover:bg-pink-100/70 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:hover:bg-slate-800",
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
