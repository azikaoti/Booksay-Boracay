import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight } from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

const LEVEL_STYLE = {
  Easy: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950/50 dark:text-emerald-200",
  Medium: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-300/30 dark:bg-amber-950/50 dark:text-amber-200",
  Hard: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-950/50 dark:text-rose-200",
};

const INITIAL_PASSAGES = [
  {
    id: "passage-1",
    title: "Morning Along White Beach",
    subject: "Reading Comprehension",
    level: "Easy",
    minutes: 2,
    emoji: "🌊",
    questions: [
      { prompt: "What is the sand like early in the morning?" },
      { prompt: "Who is near the shore in the morning?" },
    ],
  },
  {
    id: "passage-2",
    title: "Shared Tricycle & Boat Tips",
    subject: "Everyday English",
    level: "Medium",
    minutes: 3,
    emoji: "⛵",
    questions: [
      { prompt: "What helps island trips run smoothly?" },
    ],
  },
];

export default function Reading() {
  const [passages] = useState(INITIAL_PASSAGES);

  return (
    <div
      data-page="reading"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Reading" subtitle="Passages with questions" back="/boost" />

      <div className="px-4 pt-5">
        {passages.length === 0 ? (
          <EmptyState
            kubo
            title="No passages yet"
            body="Reading passages appear here once your teacher publishes them."
          />
        ) : (
          <div className="sb-stagger space-y-2.5">
            {passages.map((p) => (
              <Link
                key={p.id}
                to="/reading/$passageId"
                params={{ passageId: p.id }}
                className="sb-press flex items-center gap-3 rounded-[24px] border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] transition-all hover:border-[#db1468]/60 dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none dark:hover:border-sky-500/50"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                  <Glyph value={p.emoji} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                    {p.title}
                  </p>
                  <p className="text-[11px] font-medium text-[#831843] dark:text-slate-300/80">
                    {p.subject || "Reading"} · {p.minutes || 3} min · {(p.questions || []).length} questions
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[9.5px] font-extrabold ${
                    LEVEL_STYLE[p.level] ||
                    "border-pink-200 bg-[#ffe4ef] text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200"
                  }`}
                >
                  {p.level || "Easy"}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#9e1254] dark:text-sky-300/80" />
              </Link>
            ))}
          </div>
        )}

        <Link
          to="/games/reading"
          className="sb-press mt-4 flex items-center gap-2.5 rounded-[22px] border border-dashed border-pink-300 bg-gradient-to-r from-[#fff5f9] to-[#ffe8f1] p-3.5 text-[#3b0720] transition-all hover:border-[#db1468] dark:border-sky-400/35 dark:bg-[#0c1d42] dark:bg-none dark:text-slate-100 dark:hover:border-sky-400/70"
        >
          <BookOpen className="h-4 w-4 shrink-0 text-[#db1468] dark:text-amber-300" />
          <span className="text-[12px] font-extrabold">Try Reading Relay</span>
          <span className="text-[11px] font-medium text-[#831843] dark:text-sky-200/80">
            — 15 seconds a question
          </span>
        </Link>
      </div>
    </div>
  );
}
