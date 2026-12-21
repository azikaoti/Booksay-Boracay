import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

const INITIAL_MODULES = [
  {
    id: "mod-1",
    title: "White Beach Greetings",
    grade: 1,
    term: 1,
    order: 1,
    emoji: "🌊",
    published: true,
    quiz: [{ q: "Maayong aga" }, { q: "Salamat" }],
  },
  {
    id: "mod-2",
    title: "Paraw & Island Directions",
    grade: 1,
    term: 1,
    order: 2,
    emoji: "⛵",
    published: true,
    quiz: [{ q: "Diin" }, { q: "Dali lang" }],
  },
];

function LocalTopicModal({ open, onOpenChange, initial, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [grade, setGrade] = useState(initial?.grade || 1);
  const [term, setTerm] = useState(initial?.term || 1);
  const [emoji, setEmoji] = useState(initial?.emoji || "🌴");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error("Please enter a topic title.");
      return;
    }
    onSave({
      id: initial?.id || `mod-${Date.now()}`,
      title: title.trim(),
      grade: Number(grade) || 1,
      term: Number(term) || 1,
      order: initial?.order || 1,
      emoji: emoji.trim() || "🌴",
      published: true,
      quiz: initial?.quiz || [],
    });
    onOpenChange(false);
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-[360px] rounded-[24px] border border-border bg-card p-4 text-card-foreground shadow-lg dark:border-sky-400/25 dark:bg-[#081a45] dark:text-sky-50">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">{initial ? "Edit topic" : "New topic"}</h3>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Close modal"
            className="grid h-7 w-7 place-items-center rounded-lg border border-border dark:border-sky-400/30 dark:bg-[#0c2661] dark:text-sky-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
          <div>
            <label className="block text-[11px] font-medium dark:text-sky-200">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Lesson title"
              className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-3 text-xs dark:border-sky-400/25 dark:bg-[#050e24] dark:text-sky-50"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-[11px] font-medium dark:text-sky-200">Grade</label>
              <input
                type="number"
                min="1"
                max="12"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs dark:border-sky-400/25 dark:bg-[#050e24] dark:text-sky-50"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium dark:text-sky-200">Term</label>
              <input
                type="number"
                min="1"
                max="4"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs dark:border-sky-400/25 dark:bg-[#050e24] dark:text-sky-50"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium dark:text-sky-200">Glyph</label>
              <input
                value={emoji}
                onChange={(e) => setEmoji(e.target.value)}
                className="mt-1 h-9 w-full rounded-xl border border-border bg-background px-2.5 text-xs dark:border-sky-400/25 dark:bg-[#050e24] dark:text-sky-50"
              />
            </div>
          </div>
          <button
            type="submit"
            className="sb-press mt-2 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2.5 text-xs font-bold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-sky-500 dark:bg-none dark:text-[#050e24] dark:shadow-none"
          >
            Save topic
          </button>
        </form>
      </div>
    </div>
  );
}

export default function Admin() {
  const [items, setItems] = useState(INITIAL_MODULES);
  const [editing, setEditing] = useState(null);
  const [open, setOpen] = useState(false);

  const modules = items
    .slice()
    .sort((a, b) => a.grade - b.grade || a.term - b.term || (a.order || 0) - (b.order || 0));

  const saveTopic = (topic) => {
    setItems((prev) => {
      const exists = prev.some((m) => m.id === topic.id);
      return exists ? prev.map((m) => (m.id === topic.id ? topic : m)) : [...prev, topic];
    });
    toast.success(editing ? "Topic updated" : "Topic created");
  };

  const remove = (module) => {
    if (!window.confirm(`Delete “${module.title}”? Students will lose access to it.`)) return;
    setItems((prev) => prev.filter((m) => m.id !== module.id));
    toast.success("Topic deleted");
  };

  const grouped = modules.reduce((acc, m) => {
    const key = `Grade ${m.grade} · Term ${m.term}`;
    acc[key] = acc[key] || [];
    acc[key].push(m);
    return acc;
  }, {});

  return (
    <div data-page="admin" className="min-h-full pb-8 dark:bg-[#050e24] dark:text-slate-100">
      <PageHeader
        title="Content studio"
        subtitle={`${modules.length} topics published`}
        back="/brain-boost"
        action={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
            aria-label="New topic"
            className="sb-press grid h-9 w-9 place-items-center rounded-full border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-sky-500 dark:bg-none dark:text-[#050e24] dark:shadow-none"
          >
            <Plus className="h-4 w-4" />
          </button>
        }
      />

      <div className="px-5 pt-5">
        <div className="rounded-[22px] border border-[#be185d]/20 bg-[#fce7f3] p-3.5 text-[#831843] dark:border-sky-400/25 dark:bg-[#081a45] dark:text-sky-200">
          <p className="flex items-center gap-1.5 text-[11px] font-bold dark:text-amber-300">
            <Upload className="h-3.5 w-3.5" /> Local preview mode
          </p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-secondary-foreground dark:text-sky-200/75">
            Changes in this local preview stay in component state while you test layouts and routes.
          </p>
        </div>

        {modules.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              kubo
              title="No topics yet"
              body="Create your first lesson and it appears instantly for every student in that grade and term."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setEditing(null);
                    setOpen(true);
                  }}
                  className="sb-press rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] px-4 py-2.5 text-[12px] font-bold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-sky-500 dark:bg-none dark:text-[#050e24] dark:shadow-none"
                >
                  New topic
                </button>
              }
            />
          </div>
        ) : (
          Object.entries(grouped).map(([label, list]) => (
            <div key={label} className="mt-5">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#7a284b] dark:text-sky-300/80">
                {label}
              </h2>
              <div className="mt-2 space-y-1.5">
                {list.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-2.5 dark:border-sky-400/20 dark:bg-[#081a45]"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[#be185d]/20 bg-[#fce7f3] text-[#831843] dark:border-sky-400/30 dark:bg-[#0c2661] dark:text-amber-300">
                      <Glyph value={m.emoji} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold dark:text-sky-50">
                        {m.title}
                      </p>
                      <p className="text-[9.5px] text-[#7a284b] dark:text-sky-200/70">
                        #{m.order || 1} · {(m.quiz || []).length} questions ·{" "}
                        {m.published === false ? "draft" : "live"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(m);
                        setOpen(true);
                      }}
                      aria-label={`Edit ${m.title}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-border dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-sky-200"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(m)}
                      aria-label={`Delete ${m.title}`}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-destructive/30 text-destructive dark:border-rose-400/35 dark:bg-[#2a0c1c] dark:text-rose-300"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}

        <Link
          to="/brain-boost"
          className="sb-press mt-5 block text-center text-[11px] font-semibold text-primary dark:text-sky-300"
        >
          Back to home
        </Link>
      </div>

      <LocalTopicModal
        key={editing ? editing.id : "new"}
        open={open}
        onOpenChange={setOpen}
        initial={editing}
        onSave={saveTopic}
      />
    </div>
  );
}
