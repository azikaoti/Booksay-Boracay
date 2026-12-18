import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, ChevronRight } from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

const LEVEL_STYLE = {
  Easy: "bg-foam/50 text-foreground",
  Medium: "bg-sun/30 text-foreground",
  Hard: "bg-coral/25 text-foreground",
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
    <div className="pb-8">
      <PageHeader title="Reading" subtitle="Passages with questions" back="/" />

      <div className="px-5 pt-5">
        {passages.length === 0 ? (
          <EmptyState
            kubo
            title="No passages yet"
            body="Reading passages appear here once your teacher publishes them."
          />
        ) : (
          <div className="space-y-2.5 sb-stagger">
            {passages.map((p) => (
              <Link
                key={p.id}
                to="/reading/$passageId"
                params={{ passageId: p.id }}
                className="sb-press flex items-center gap-3 rounded-[24px] border border-border bg-card p-3.5 shadow-sm"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  <Glyph value={p.emoji} className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold">{p.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {p.subject || "Reading"} · {p.minutes || 3} min · {(p.questions || []).length} questions
                  </p>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                    LEVEL_STYLE[p.level] || "bg-muted"
                  }`}
                >
                  {p.level || "Easy"}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </div>
        )}

        <Link
          to="/games/reading"
          className="sb-press mt-4 flex items-center gap-2 rounded-[22px] border border-dashed border-primary/40 bg-primary/5 p-3.5"
        >
          <BookOpen className="h-4 w-4 text-primary" />
          <span className="text-[12px] font-bold">Try Reading Relay</span>
          <span className="text-[11px] text-muted-foreground">— 15 seconds a question</span>
        </Link>
      </div>
    </div>
  );
}
