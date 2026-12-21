import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Layers, Loader2, FolderOpen } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_FOLDERS,
  loadDecks,
  moveDeckToFolder,
  saveDecks,
  subscribeDecks,
} from "@/data/decksStore";
import { cn } from "@/lib/utils";

const prettyDate = (value) => {
  if (!value) return "not yet";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export default function Decks() {
  const [decks, setDecks] = useState(() => loadDecks());
  const [selectedFolder, setSelectedFolder] = useState("All");
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("English");
  const [folder, setFolder] = useState(DEFAULT_FOLDERS[0]);
  const [emoji, setEmoji] = useState("🃏");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDecks(loadDecks());
    return subscribeDecks(setDecks);
  }, []);

  const folders = useMemo(() => {
    const set = new Set(DEFAULT_FOLDERS);
    decks.forEach((d) => {
      if (d.folder) set.add(d.folder);
    });
    return ["All", ...Array.from(set)];
  }, [decks]);

  const visibleDecks = useMemo(() => {
    if (selectedFolder === "All") return decks;
    return decks.filter((d) => (d.folder || "Everyday Phrases") === selectedFolder);
  }, [decks, selectedFolder]);

  const create = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      const chosenFolder = folder.trim() || "Everyday Phrases";
      const newDeck = {
        id: `deck-${Date.now()}`,
        title: title.trim(),
        subject: subject.trim() || "General",
        folder: chosenFolder,
        emoji: emoji.trim() || "🃏",
        cards: [],
        card_count: 0,
        mastered_count: 0,
        last_reviewed: null,
      };
      const updated = saveDecks([newDeck, ...decks]);
      setDecks(updated);
      setTitle("");
      setOpen(false);
      toast.success(`Deck added to ${chosenFolder}`);
    } catch {
      toast.error("Could not create the deck.");
    } finally {
      setSaving(false);
    }
  };

  const handleFolderChange = (deckId, nextFolder) => {
    const updated = moveDeckToFolder(deckId, nextFolder);
    setDecks(updated);
    toast.success(`Moved to ${nextFolder}`);
  };

  return (
    <div
      data-page="decks"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title="Decks"
        subtitle="Flashcards organized by lesson folder"
        back="/boost"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="New deck"
                className="sb-press grid h-9 w-9 place-items-center rounded-full border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
              >
                <Plus className="h-4 w-4" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] rounded-[28px] border-pink-200 bg-[#fff8fb] text-[#3b0720] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100">
              <DialogHeader>
                <DialogTitle className="text-left text-base font-extrabold text-[#3b0720] dark:text-slate-100">
                  New deck
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-2.5">
                <div>
                  <Label className="text-[11px] font-bold text-[#831843] dark:text-sky-200/80">
                    Title
                  </Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Figurative language"
                    className="mt-1 h-9 rounded-xl border-pink-200 bg-white text-[#3b0720] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-bold text-[#831843] dark:text-sky-200/80">
                    Lesson / Folder
                  </Label>
                  <Input
                    list="deck-folder-options"
                    value={folder}
                    onChange={(e) => setFolder(e.target.value)}
                    placeholder="Lesson 1 · White Beach Greetings"
                    className="mt-1 h-9 rounded-xl border-pink-200 bg-white text-[#3b0720] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100"
                  />
                  <datalist id="deck-folder-options">
                    {DEFAULT_FOLDERS.map((f) => (
                      <option key={f} value={f} />
                    ))}
                  </datalist>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <Label className="text-[11px] font-bold text-[#831843] dark:text-sky-200/80">
                      Subject
                    </Label>
                    <Input
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1 h-9 rounded-xl border-pink-200 bg-white text-[#3b0720] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100"
                    />
                  </div>
                  <div>
                    <Label className="text-[11px] font-bold text-[#831843] dark:text-sky-200/80">
                      Emoji
                    </Label>
                    <Input
                      value={emoji}
                      onChange={(e) => setEmoji(e.target.value)}
                      className="mt-1 h-9 rounded-xl border-pink-200 bg-white text-center text-[#3b0720] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={create}
                  disabled={saving || !title.trim()}
                  className="sb-press flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2.5 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] disabled:opacity-40 dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create deck
                </button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="px-4 pt-4">
        <div className="mb-3.5 flex gap-1.5 overflow-x-auto pb-1">
          {folders.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setSelectedFolder(f)}
              className={cn(
                "sb-press inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all",
                selectedFolder === f
                  ? "border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
                  : "border border-pink-200 bg-white/90 text-[#831843] hover:bg-pink-50 dark:border-slate-800 dark:bg-[#0c1d42] dark:text-sky-200/80 dark:hover:bg-slate-800",
              )}
            >
              <FolderOpen className="h-3 w-3" />
              {f}
            </button>
          ))}
        </div>

        {visibleDecks.length === 0 ? (
          <EmptyState
            kubo
            title="No decks in this folder yet"
            body="Create a deck here or move one from another lesson folder."
            action={
              <button
                type="button"
                onClick={() => {
                  if (selectedFolder !== "All") setFolder(selectedFolder);
                  setOpen(true);
                }}
                className="sb-press rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
              >
                New deck
              </button>
            }
          />
        ) : (
          <div className="sb-stagger grid grid-cols-2 gap-3">
            {visibleDecks.map((deck) => {
              const pct = deck.card_count ? Math.round((deck.mastered_count / deck.card_count) * 100) : 0;
              return (
                <div
                  key={deck.id}
                  className="flex flex-col rounded-[24px] border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] transition-all dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none"
                >
                  <Link
                    to="/decks/$deckId"
                    params={{ deckId: deck.id }}
                    className="sb-press flex flex-1 flex-col"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-lg text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                      {deck.emoji || "🃏"}
                    </span>
                    <p className="mt-2.5 line-clamp-2 text-[13px] font-extrabold leading-tight text-[#3b0720] dark:text-slate-100">
                      {deck.title}
                    </p>
                    <p className="mt-0.5 text-[10.5px] font-medium text-[#831843] dark:text-sky-200/70">
                      {deck.subject || "General"}
                    </p>
                    <div className="mt-auto pt-2.5">
                      <div className="h-1.5 overflow-hidden rounded-full bg-pink-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#db1468] to-amber-400 dark:from-sky-400 dark:to-amber-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[10px] font-bold text-[#9e1254] dark:text-amber-300/90">
                        {deck.mastered_count || 0}/{deck.card_count || 0} mastered
                      </p>
                    </div>
                  </Link>

                  <label className="mt-2.5 block border-t border-pink-100 pt-2 dark:border-slate-800">
                    <span className="sr-only">Lesson folder for {deck.title}</span>
                    <select
                      value={deck.folder || "Everyday Phrases"}
                      onChange={(e) => handleFolderChange(deck.id, e.target.value)}
                      className="w-full truncate rounded-xl border border-pink-200/80 bg-[#fff4f8] px-2 py-1 text-[10px] font-bold text-[#831843] outline-none dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200"
                    >
                      {folders
                        .filter((f) => f !== "All")
                        .map((f) => (
                          <option key={f} value={f}>
                            {f}
                          </option>
                        ))}
                    </select>
                  </label>
                </div>
              );
            })}
          </div>
        )}

        {decks.length ? (
          <p className="mt-4 flex items-center gap-1.5 px-1 text-[10.5px] font-medium text-[#831843] dark:text-slate-400">
            <Layers className="h-3 w-3 text-[#db1468] dark:text-sky-400" /> Last reviewed: {prettyDate(decks[0].last_reviewed)}
          </p>
        ) : null}
      </div>
    </div>
  );
}
