import { useRef, useState } from "react";
import { toast } from "sonner";
import { FileUp, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { Input } from "@/components/ui/input";

function LocalTextarea({ className = "", ...props }) {
  return (
    <textarea
      className={`w-full rounded-xl border border-pink-200 bg-[#fff8fb] px-3 py-2 text-sm text-[#3b0720] placeholder:text-pink-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-sky-400 ${className}`}
      {...props}
    />
  );
}

const prettyDate = (value) => {
  if (!value) return "just now";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const INITIAL_NOTES = [
  {
    id: "note-1",
    title: "Aklanon Greetings Recap",
    subject: "Aklanon",
    body: "Maayong aga (morning), Maayong hapon (afternoon), and Salamat gid (thank you very much).",
    summary: "Core time-of-day greetings and polite thank-you phrases for everyday island conversations.",
    key_points: [
      "Use 'Maayong aga' in the morning.",
      "Add 'gid' to 'Salamat' for extra warmth.",
    ],
    source_type: "manual",
    created_date: "2026-12-18T08:00:00Z",
  },
];

export default function Notes() {
  const fileRef = useRef(null);
  const [notes, setNotes] = useState(INITIAL_NOTES);
  const [importing, setImporting] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("English");
  const [body, setBody] = useState("");
  const [points, setPoints] = useState("");
  const [saving, setSaving] = useState(false);

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const rawText = await file.text().catch(() => "");
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const summary =
        lines.slice(0, 2).join(" ").slice(0, 180) ||
        `Imported file "${file.name}" (${Math.max(1, Math.round(file.size / 1024))} KB).`;
      const extractedPoints =
        lines.length > 0 ? lines.slice(0, 3) : [`Source file: ${file.name}`];

      const importedNote = {
        id: `note-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, "") || "Imported note",
        subject: "Imported",
        body: rawText.trim() || `Imported from ${file.name}`,
        summary,
        key_points: extractedPoints,
        source_type: "upload",
        created_date: new Date().toISOString(),
      };
      setNotes((prev) => [importedNote, ...prev]);
      toast.success("Notes summarised for you");
    } catch {
      toast.error("Could not read that file. Try a PDF, image or text file.");
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const saveManual = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      const newNote = {
        id: `note-${Date.now()}`,
        title: title.trim(),
        subject: subject.trim() || "General",
        body: body.trim(),
        summary: body.trim(),
        key_points: points
          .split("\n")
          .map((p) => p.trim())
          .filter(Boolean),
        source_type: "manual",
        created_date: new Date().toISOString(),
      };
      setNotes((prev) => [newNote, ...prev]);
      setTitle("");
      setBody("");
      setPoints("");
      setComposerOpen(false);
      toast.success("Note saved");
    } catch {
      toast.error("Could not save that note.");
    } finally {
      setSaving(false);
    }
  };

  const remove = (id) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div
      data-page="notes"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title="Notes"
        subtitle="Summaries you can actually revise from"
        back="/boost"
        action={
          <button
            type="button"
            onClick={() => setComposerOpen((c) => !c)}
            aria-label="Write a note"
            className="sb-press grid h-9 w-9 place-items-center rounded-full border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      <div className="px-4 pt-5">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={importing}
          className="sb-press flex w-full items-center gap-3 rounded-[24px] border border-dashed border-pink-300 bg-gradient-to-br from-[#fff5f9] to-[#ffe8f1] p-4 text-left shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] transition-all hover:border-[#db1468] disabled:opacity-60 dark:border-sky-400/35 dark:bg-[#0c1d42] dark:bg-none dark:shadow-none dark:hover:border-sky-400/70"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-white text-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-sky-400">
            {importing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <FileUp className="h-5 w-5" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[13px] font-extrabold text-[#3b0720] dark:text-slate-100">
              {importing ? "Reading your file…" : "Import your own notes"}
            </span>
            <span className="block text-[11px] font-medium leading-relaxed text-[#831843] dark:text-slate-300/80">
              Drop a PDF, photo or text file — Kubo turns it into a summary and key points.
            </span>
          </span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.txt,.md,.png,.jpg,.jpeg,.docx"
          onChange={onFile}
          className="hidden"
        />
        <p className="mt-1.5 px-1 text-[10px] font-medium text-[#831843] dark:text-slate-400">
          Files are stored locally in preview.
        </p>

        {composerOpen ? (
          <div className="mt-3 rounded-[24px] border border-pink-200/90 bg-white/95 p-3.5 text-[#3b0720] shadow-[0_10px_24px_-14px_rgba(190,24,93,0.38)] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none">
            <div className="grid grid-cols-3 gap-2">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
                className="col-span-2 h-9 rounded-xl border-pink-200 bg-[#fff8fb] text-[12px] text-[#3b0720] placeholder:text-pink-300 focus-visible:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-sky-400"
              />
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                className="h-9 rounded-xl border-pink-200 bg-[#fff8fb] text-[12px] text-[#3b0720] placeholder:text-pink-300 focus-visible:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus-visible:ring-sky-400"
              />
            </div>
            <LocalTextarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={3}
              placeholder="What did you learn?"
              className="mt-2 resize-none text-[12px]"
            />
            <LocalTextarea
              value={points}
              onChange={(e) => setPoints(e.target.value)}
              rows={2}
              placeholder="Key points, one per line"
              className="mt-2 resize-none text-[12px]"
            />
            <button
              type="button"
              onClick={saveManual}
              disabled={saving || !title.trim()}
              className="sb-press mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2.5 text-[12px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] disabled:opacity-40 dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save note
            </button>
          </div>
        ) : null}

        <div className="sb-stagger mt-5 space-y-3">
          {notes.map((note) => (
            <article
              key={note.id}
              className="rounded-[24px] border border-pink-200/90 bg-white/95 p-4 text-[#3b0720] shadow-[0_8px_22px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none"
            >
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="truncate text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                    {note.title}
                  </h2>
                  <p className="text-[10.5px] font-semibold text-[#9e1254] dark:text-sky-300/80">
                    {note.subject || "General"} · {prettyDate(note.created_date)}
                    {note.source_type === "upload"
                      ? " · imported"
                      : note.source_type === "lesson"
                        ? " · from a lesson"
                        : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(note.id)}
                  aria-label="Delete note"
                  className="rounded-lg p-1 text-[#831843] transition-colors hover:bg-pink-100/70 hover:text-[#db1468] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              {note.summary ? (
                <p className="mt-2 text-[12px] leading-relaxed text-[#3b0720]/85 dark:text-slate-200/90">
                  {note.summary}
                </p>
              ) : null}
              {note.body && note.body !== note.summary ? (
                <p className="mt-2 whitespace-pre-line text-[12px] leading-relaxed text-[#3b0720]/85 dark:text-slate-200/90">
                  {note.body}
                </p>
              ) : null}
              {(note.key_points || []).length ? (
                <ul className="mt-2.5 space-y-1.5 rounded-2xl border border-pink-100 bg-[#fff8fb] p-2.5 dark:border-slate-800 dark:bg-[#071633]">
                  {note.key_points.map((point, i) => (
                    <li
                      key={i}
                      className="flex gap-1.5 text-[11.5px] leading-relaxed text-[#831843] dark:text-slate-300"
                    >
                      <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-[#db1468] dark:text-amber-300" />
                      {point}
                    </li>
                  ))}
                </ul>
              ) : null}
            </article>
          ))}
        </div>

        {notes.length === 0 && !composerOpen ? (
          <div className="mt-4">
            <EmptyState
              kubo
              title="No notes yet"
              body="Import a file or write one yourself — both take less than a minute."
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
