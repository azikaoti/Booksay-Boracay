import { useEffect, useState } from "react";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Glyph from "@/components/Glyph";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "booksay_study_modules";

const ICONS = ["📗", "🧱", "🔬", "✏️", "🧩", "🧠", "🎨", "📣"];

const EMPTY = {
  title: "",
  subject: "English",
  emoji: "📗",
  grade: 7,
  term: 1,
  order: 1,
  minutes: 10,
  description: "",
  key_points: [],
  lessons: [],
  flashcards: [],
  quiz: [],
  published: true,
};

const blankQuestion = () => ({ id: `q${Date.now()}`, prompt: "", options: ["", "", "", ""], answerIndex: 0, explanation: "" });

function saveLocalModule(id, payload) {
  const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (id) {
    const updated = { id, ...payload };
    const next = existing.map((item) => (item.id === id ? updated : item));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return updated;
  }
  const created = { id: `mod_${Date.now()}`, ...payload };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, created]));
  return created;
}

export default function TopicEditor({ open, onOpenChange, initial, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(initial ? { ...EMPTY, ...initial } : { ...EMPTY, order: 1 });
  }, [open, initial]);

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));

  const save = async () => {
    if (!form.title.trim()) {
      setError("Give the topic a title first.");
      return;
    }
    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      subject: form.subject.trim() || "General",
      emoji: form.emoji || "📗",
      grade: Number(form.grade) || 7,
      term: Number(form.term) || 1,
      order: Number(form.order) || 1,
      minutes: Number(form.minutes) || 10,
      description: form.description || "",
      key_points: (form.key_points || []).map((p) => p.trim()).filter(Boolean),
      lessons: (form.lessons || []).map((l, i) => ({ id: l.id || `l${i + 1}`, title: l.title || `Lesson ${i + 1}`, content: l.content || "" })),
      flashcards: (form.flashcards || []).map((c, i) => ({ id: c.id || `f${i + 1}`, front: c.front || "", back: c.back || "" })),
      quiz: (form.quiz || []).map((q, i) => ({
        id: q.id || `q${i + 1}`,
        prompt: q.prompt || "",
        options: (q.options || []).map((o) => o || "").filter(Boolean),
        answerIndex: Number(q.answerIndex) || 0,
        explanation: q.explanation || "",
      })),
      published: form.published !== false,
    };

    try {
      const saved = saveLocalModule(initial?.id, payload);
      onSaved?.(saved);
      onOpenChange(false);
    } catch {
      setError("Could not save this topic. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88vh] w-[calc(100vw-2rem)] max-w-[380px] overflow-y-auto rounded-[28px]">
        <DialogHeader>
          <DialogTitle className="text-left text-base">{initial?.id ? "Edit topic" : "New topic"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <Label className="text-[11px]">Title</Label>
              <Input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Adjectives" className="mt-1 h-9 rounded-xl" />
            </div>
            <div>
              <Label className="text-[11px]">Icon</Label>
              <div className="mt-1 grid h-9 place-items-center rounded-xl border border-border bg-card text-primary">
                <Glyph value={form.emoji} className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ICONS.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => set({ emoji: value })}
                aria-label={`Use icon ${value}`}
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-lg border text-primary",
                  form.emoji === value ? "border-primary bg-primary/10" : "border-border bg-card",
                )}
              >
                <Glyph value={value} className="h-4 w-4" />
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-[11px]">Subject</Label>
              <Input value={form.subject} onChange={(e) => set({ subject: e.target.value })} className="mt-1 h-9 rounded-xl" />
            </div>
            <div>
              <Label className="text-[11px]">Minutes</Label>
              <Input type="number" value={form.minutes} onChange={(e) => set({ minutes: e.target.value })} className="mt-1 h-9 rounded-xl" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-[11px]">Grade</Label>
              <Input type="number" value={form.grade} onChange={(e) => set({ grade: e.target.value })} className="mt-1 h-9 rounded-xl" />
            </div>
            <div>
              <Label className="text-[11px]">Term</Label>
              <Input type="number" value={form.term} onChange={(e) => set({ term: e.target.value })} className="mt-1 h-9 rounded-xl" />
            </div>
            <div>
              <Label className="text-[11px]">Order</Label>
              <Input type="number" value={form.order} onChange={(e) => set({ order: e.target.value })} className="mt-1 h-9 rounded-xl" />
            </div>
          </div>

          <div>
            <Label className="text-[11px]">Description</Label>
            <Textarea
              value={form.description}
              onChange={(e) => set({ description: e.target.value })}
              rows={2}
              placeholder="What this lesson is about"
              className="mt-1 resize-none rounded-xl text-[12px]"
            />
          </div>

          <div>
            <Label className="text-[11px]">Key points (one per line)</Label>
            <Textarea
              value={(form.key_points || []).join("\n")}
              onChange={(e) => set({ key_points: e.target.value.split("\n") })}
              rows={4}
              placeholder={"Adjectives describe nouns\nThey answer: what kind, which one, how many"}
              className="mt-1 resize-none rounded-xl text-[12px]"
            />
          </div>

          <div className="rounded-2xl border border-border p-3">
            <div className="flex items-center justify-between">
              <Label className="text-[11px]">Module lessons</Label>
              <button
                type="button"
                onClick={() => set({ lessons: [...(form.lessons || []), { id: `l${Date.now()}`, title: "", content: "" }] })}
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-[10px] font-bold"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {(form.lessons || []).map((lesson, i) => (
                <div key={lesson.id || i} className="rounded-xl bg-muted/50 p-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={lesson.title}
                      placeholder={`Lesson ${i + 1} title`}
                      onChange={(e) => {
                        const next = [...form.lessons];
                        next[i] = { ...lesson, title: e.target.value };
                        set({ lessons: next });
                      }}
                      className="h-8 rounded-lg text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() => set({ lessons: form.lessons.filter((_, idx) => idx !== i) })}
                      className="text-muted-foreground"
                      aria-label="Remove lesson"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <Textarea
                    value={lesson.content}
                    placeholder="Lesson text the student reads"
                    onChange={(e) => {
                      const next = [...form.lessons];
                      next[i] = { ...lesson, content: e.target.value };
                      set({ lessons: next });
                    }}
                    rows={3}
                    className="mt-1.5 resize-none rounded-lg text-[12px]"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-border p-3">
            <div className="flex items-center justify-between">
              <Label className="text-[11px]">Quiz questions</Label>
              <button
                type="button"
                onClick={() => set({ quiz: [...(form.quiz || []), blankQuestion()] })}
                className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-[10px] font-bold"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
            <div className="mt-2 space-y-3">
              {(form.quiz || []).map((q, qi) => (
                <div key={q.id || qi} className="rounded-xl bg-muted/50 p-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={q.prompt}
                      placeholder={`Question ${qi + 1}`}
                      onChange={(e) => {
                        const next = [...form.quiz];
                        next[qi] = { ...q, prompt: e.target.value };
                        set({ quiz: next });
                      }}
                      className="h-8 rounded-lg text-[12px]"
                    />
                    <button
                      type="button"
                      onClick={() => set({ quiz: form.quiz.filter((_, idx) => idx !== qi) })}
                      className="text-muted-foreground"
                      aria-label="Remove question"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1.5 space-y-1">
                    {(q.options || []).map((option, oi) => (
                      <div key={oi} className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...form.quiz];
                            next[qi] = { ...q, answerIndex: oi };
                            set({ quiz: next });
                          }}
                          className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[9px] font-bold ${
                            Number(q.answerIndex) === oi ? "border-primary bg-primary text-primary-foreground" : "border-border"
                          }`}
                          aria-label={`Mark option ${oi + 1} correct`}
                        >
                          {String.fromCharCode(65 + oi)}
                        </button>
                        <Input
                          value={option}
                          placeholder={`Option ${oi + 1}`}
                          onChange={(e) => {
                            const next = [...form.quiz];
                            const options = [...(q.options || [])];
                            options[oi] = e.target.value;
                            next[qi] = { ...q, options };
                            set({ quiz: next });
                          }}
                          className="h-7 rounded-lg text-[11px]"
                        />
                      </div>
                    ))}
                  </div>
                  <Input
                    value={q.explanation || ""}
                    placeholder="Explanation shown after answering"
                    onChange={(e) => {
                      const next = [...form.quiz];
                      next[qi] = { ...q, explanation: e.target.value };
                      set({ quiz: next });
                    }}
                    className="mt-1.5 h-7 rounded-lg text-[11px]"
                  />
                </div>
              ))}
            </div>
          </div>

          {error ? <p className="text-[11px] font-medium text-destructive">{error}</p> : null}

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="sb-press flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-3 text-sm font-bold text-primary-foreground disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {saving ? "Saving" : "Save topic"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}