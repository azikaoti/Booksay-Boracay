import { useState, useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Check,
  Download,
  Sparkles,
  Wand2,
  Loader2,
  Target,
  PartyPopper,
  RotateCcw,
  FolderOpen,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";
import { cn } from "@/lib/utils";
import { DEFAULT_FOLDERS, saveFlashcardsToLessonFolder } from "@/data/decksStore";
import { awardProgress } from "@/data/progressStore";

const NOTE_PROMPTS = [
  "Explain it like I am 5",
  "Three examples I will remember",
  "One question I still have",
  "How would I teach this to a friend?",
];

const TABS = [
  { key: "read", label: "Read" },
  { key: "summary", label: "Summary" },
  { key: "notes", label: "Notes" },
  { key: "practice", label: "Practice" },
];

const SAMPLE_DATA = {
  locked: false,
  progress: { status: "in_progress", quiz_percent: 80 },
  module: {
    id: "topic-1",
    title: "White Beach Greetings",
    subject: "Aklanon & English",
    grade: 1,
    term: 1,
    emoji: "🌊",
    description:
      "Learn friendly everyday greetings and polite phrases you can use along the shore and around the island.",
    lessons: [
      {
        id: "l1",
        title: "Time-of-Day Greetings",
        content:
          "Use 'Maayong aga' in the morning and 'Maayong hapon' in the afternoon. A warm smile and calm pace make greetings natural.",
      },
      {
        id: "l2",
        title: "Saying Thank You & Asking Help",
        content:
          "'Salamat' means thank you, and 'Salamat gid' adds extra warmth. When asking directions, keep questions short and clear.",
      },
    ],
    key_points: [
      "Match the greeting to the time of day.",
      "Add 'gid' to 'Salamat' for extra warmth.",
      "Short, polite phrases are easiest to remember in conversation.",
    ],
    flashcards: [
      { id: "f1", front: "Maayong aga", back: "Good morning" },
      { id: "f2", front: "Salamat gid", back: "Thank you very much" },
      { id: "f3", front: "Diin ro beach?", back: "Where is the beach?" },
    ],
    quiz: [
      {
        prompt: "Which phrase means 'Good morning'?",
        options: ["Maayong aga", "Salamat gid", "Dali lang", "Uli run"],
        answerIndex: 0,
      },
      {
        prompt: "What does 'Salamat gid' express?",
        options: ["A goodbye", "Thank you very much", "A question about price", "A request to wait"],
        answerIndex: 1,
      },
    ],
  },
  next: { id: "topic-2", title: "Paraw & Island Directions" },
};

function LocalQuizResult({ percent, correct, total, xp, streak, onRetry }) {
  return (
    <div className="rounded-[26px] border border-border bg-card p-5 text-center shadow-sm">
      <p className="text-3xl font-bold text-primary">{percent}%</p>
      <p className="mt-1 text-xs font-semibold text-foreground">
        {correct} of {total} correct · +{xp} XP · {streak} day streak
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="sb-press mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
      >
        <RotateCcw className="h-4 w-4" /> Try again
      </button>
      <Link
        to="/"
        className="mt-2 block rounded-2xl border border-border py-2.5 text-[12px] font-bold"
      >
        Back to home
      </Link>
    </div>
  );
}

function LocalCelebration({ show, title, subtitle, onClose }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
      <div className="w-full max-w-[320px] rounded-[28px] border border-border bg-card p-6 text-center shadow-lg">
        <PartyPopper className="mx-auto h-9 w-9 text-primary" />
        <h3 className="mt-2 text-base font-bold">{title}</h3>
        <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
        <button
          type="button"
          onClick={onClose}
          className="sb-press mt-4 w-full rounded-2xl bg-primary py-2.5 text-xs font-bold text-primary-foreground"
        >
          Keep going
        </button>
      </div>
    </div>
  );
}

function downloadModule(module) {
  const lines = [
    `${module.title} — Grade ${module.grade}, Term ${module.term}`,
    "",
    module.description || "",
    "",
    "KEY POINTS",
    ...(module.key_points || []).map((k) => `• ${k}`),
    "",
    ...(module.lessons || []).flatMap((l) => [`## ${l.title}`, l.content, ""]),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${module.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function TopicPage() {
  const [deckFolder, setDeckFolder] = useState(DEFAULT_FOLDERS[0]);
  const data = SAMPLE_DATA;
  const module = data.module;

  const [tab, setTab] = useState("read");
  const [quizMode, setQuizMode] = useState(false);
  const [result, setResult] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);

  const finishQuiz = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || (module.quiz || []).length || 1);
    const safeCorrect = correct || 0;
    const percent = Math.round((safeCorrect / safeTotal) * 100);
    const passed = percent >= 60;
    const xpEarned = passed ? 25 : 10;
    const updated = awardProgress({
      xpEarned,
      questId: passed ? "d1" : null,
      attempt: {
        id: `att-${Date.now()}`,
        quiz_title: module.title,
        percent,
        correct: safeCorrect,
        total: safeTotal,
        xp_earned: xpEarned,
        created_date: new Date().toISOString(),
      },
    });
    setResult({
      percent,
      correct: safeCorrect,
      total: safeTotal,
      xp_earned: xpEarned,
      streak: updated.profile.streak,
      passed,
    });
    setQuizMode(false);
    if (passed) {
      setShowCelebration(true);
    }
  };

  const handleSaveDeck = () => {
    const cardsToSave = Array.isArray(module.flashcards) ? module.flashcards : [];
    if (!cardsToSave.length) {
      toast.error("No flashcards to save in this lesson.");
      return;
    }
    saveFlashcardsToLessonFolder({
      title: module?.title ? `${module.title} Cards` : "Lesson Flashcards",
      subject: module?.subject || "Lesson",
      folder: deckFolder,
      emoji: module?.emoji || "🃏",
      cards: cardsToSave,
    });
    toast.success(`Saved ${cardsToSave.length} cards to ${deckFolder}`);
  };

  return (
    <div className="pb-8">
      <PageHeader
        title={module.title}
        subtitle={`${module.subject || "Lesson"} · Grade ${module.grade} · Term ${module.term}`}
        back="/"
        emoji={module.emoji}
      />

      <div className="px-5 pt-4">
        <div className="flex items-center gap-1 rounded-full bg-muted p-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "sb-press flex-1 rounded-full py-1.5 text-[11.5px] font-bold transition-colors",
                tab === t.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "read" ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-[24px] border border-border bg-card p-4">
              <p className="text-[12.5px] leading-relaxed text-foreground/90">{module.description}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule(module)}
                  className="sb-press inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-bold text-secondary-foreground"
                >
                  <Download className="h-3.5 w-3.5" /> Download module
                </button>
              </div>
            </div>

            {(module.lessons || []).map((lesson, i) => (
              <article key={lesson.id || i} className="rounded-[24px] border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-lg bg-primary/12 text-[11px] font-bold text-primary">
                    {i + 1}
                  </span>
                  <h2 className="text-[13.5px] font-bold">{lesson.title}</h2>
                </div>
                <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/85">
                  {lesson.content}
                </p>
              </article>
            ))}

            <button
              type="button"
              onClick={() => setTab("summary")}
              className="sb-press w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
            >
              Got it — show the summary
            </button>
          </div>
        ) : null}

        {tab === "summary" ? (
          <div className="mt-4 space-y-3">
            <div className="rounded-[24px] border border-border bg-card p-4">
              <h2 className="flex items-center gap-1.5 text-[13.5px] font-bold">
                <Sparkles className="h-4 w-4 text-primary" /> Key points
              </h2>
              <ul className="mt-2.5 space-y-2">
                {(module.key_points || []).map((point, i) => (
                  <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="text-foreground/85">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(module.flashcards || []).length ? (
              <div className="rounded-[24px] border border-border bg-card p-4">
                <h2 className="text-[13.5px] font-bold">Quick cards</h2>
                <div className="mt-2 space-y-1.5">
                  {(module.flashcards || []).slice(0, 4).map((c) => (
                    <div key={c.id} className="rounded-xl bg-secondary/60 px-3 py-2">
                      <p className="text-[12px] font-semibold">{c.front}</p>
                      <p className="text-[11px] text-muted-foreground">{c.back}</p>
                    </div>
                  ))}
                </div>

                <label className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-secondary/60 px-3 py-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-foreground">
                    <FolderOpen className="h-3.5 w-3.5 text-primary" /> Folder
                  </span>
                  <select
                    value={deckFolder}
                    onChange={(e) => setDeckFolder(e.target.value)}
                    className="max-w-[190px] truncate rounded-lg border border-border bg-background px-2 py-1 text-[11px] font-semibold outline-none"
                  >
                    {DEFAULT_FOLDERS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={handleSaveDeck}
                  className="sb-press mt-2.5 w-full rounded-2xl bg-secondary py-2.5 text-[12px] font-bold text-secondary-foreground"
                >
                  Save these as a deck
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setTab("notes")}
              className="sb-press w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground"
            >
              Write my fun notes
            </button>
          </div>
        ) : null}

        {tab === "notes" ? <NotesTab module={module} /> : null}

        {tab === "practice" ? (
          <div className="mt-4">
            {result ? (
              <LocalQuizResult
                percent={result.percent}
                correct={result.correct}
                total={result.total}
                xp={result.xp_earned}
                streak={result.streak}
                onRetry={() => {
                  setResult(null);
                  setQuizMode(true);
                }}
              />
            ) : quizMode ? (
              <QuizRunner questions={module.quiz || []} onFinish={finishQuiz} />
            ) : (
              <div className="rounded-[26px] border border-border bg-card p-5 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl bg-secondary text-primary">
                  <Target className="h-6 w-6" />
                </div>
                <h2 className="mt-3 text-[15px] font-bold">Lesson practice</h2>
                <p className="mx-auto mt-1.5 max-w-[260px] text-[12px] leading-relaxed text-muted-foreground">
                  {(module.quiz || []).length} questions. Score 60% or more to finish the lesson and unlock the next one.
                </p>
                {data.progress?.quiz_percent ? (
                  <p className="mt-2 text-[11px] font-bold text-primary">
                    Best so far: {data.progress.quiz_percent}%
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => setQuizMode(true)}
                  disabled={(module.quiz || []).length === 0}
                  className="sb-press mt-4 w-full rounded-2xl bg-primary py-3 text-[13px] font-bold text-primary-foreground disabled:opacity-40"
                >
                  {(module.quiz || []).length ? "Start practice quiz" : "No quiz yet"}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <LocalCelebration
        show={showCelebration}
        title="Lesson complete!"
        subtitle={data.next ? `“${data.next.title}” just unlocked.` : "You finished this term's lessons."}
        onClose={() => setShowCelebration(false)}
      />
    </div>
  );
}

function NotesTab({ module }) {
  const storageKey = `booksay_boracay_topic_notes_${module?.id || module?.title || "default"}`;
  const readNotes = () => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(readNotes);

  useEffect(() => {
    setNotes(readNotes());
  }, [storageKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(notes));
    } catch {}
  }, [notes, storageKey]);

  const save = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      setNotes((prev) => [{ id: `note-${Date.now()}`, body: text.trim() }, ...prev]);
      setText("");
      toast.success("Notes saved — nice thinking!");
    } catch {
      toast.error("Could not save your notes. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className="rounded-[24px] border border-border bg-card p-4">
        <h2 className="flex items-center gap-1.5 text-[13.5px] font-bold">
          <Wand2 className="h-4 w-4 text-primary" /> Notes that are actually fun
        </h2>
        <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
          Write it your way. Pick a prompt, use your own words, keep it short.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {NOTE_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setText((t) => (t ? `${t}\n\n${p}: ` : `${p}: `))}
              className="sb-press rounded-full bg-secondary px-2.5 py-1 text-[10.5px] font-semibold text-secondary-foreground"
            >
              {p}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder={`Write your takeaway for ${module.title}…`}
          className="mt-2.5 w-full resize-none rounded-2xl border border-border bg-background p-3 text-[12.5px] leading-relaxed outline-none focus:ring-2 focus:ring-ring/40"
        />
        <button
          type="button"
          onClick={save}
          disabled={saving || !text.trim()}
          className="sb-press mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-2.5 text-[12.5px] font-bold text-primary-foreground disabled:opacity-40"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Save my notes
        </button>
      </div>

      {notes.length ? (
        <div className="space-y-2">
          <h3 className="text-[12px] font-bold text-muted-foreground">Saved for this lesson</h3>
          {notes.map((n) => (
            <div key={n.id} className="rounded-[20px] border border-border bg-card p-3.5">
              <p className="whitespace-pre-line text-[12px] leading-relaxed text-foreground/85">{n.body}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
