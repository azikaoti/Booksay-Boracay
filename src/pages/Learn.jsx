import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Settings2 } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { loadLessonProgress, subscribePlayerState } from "@/data/progressStore";

const BASE_GRADES = [
  { grade: 1, topicIds: ["topic-1", "topic-2"], totalTopics: 2, subjects: ["Aklanon", "English"] },
  { grade: 2, topicIds: [], totalTopics: 0, subjects: ["Reading", "Vocabulary"] },
  { grade: 3, topicIds: [], totalTopics: 0, subjects: [] },
];

function computeGradesWithProgress() {
  const saved = loadLessonProgress();
  return BASE_GRADES.map((g) => {
    const completedCount = g.topicIds.filter((id) => saved[id]?.status === "completed").length;
    return {
      ...g,
      topics: g.totalTopics,
      completed: completedCount,
    };
  });
}

export default function Learn() {
  const [grades, setGrades] = useState(() => computeGradesWithProgress());
  const [isAdmin] = useState(true);

  useEffect(() => {
    setGrades(computeGradesWithProgress());
    return subscribePlayerState(() => {
      setGrades(computeGradesWithProgress());
    });
  }, []);

  return (
    <div className="pb-8">
      <PageHeader
        title="Learning materials"
        subtitle="Pick your grade, then a term"
        back="/"
        action={
          isAdmin ? (
            <Link
              to="/admin"
              aria-label="Content studio"
              className="sb-press grid h-9 w-9 place-items-center rounded-full border border-border bg-card"
            >
              <Settings2 className="h-4 w-4" />
            </Link>
          ) : null
        }
      />

      <div className="px-5 pt-5">
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          Every grade is organised by term. Pick a grade and term to read lessons, watch videos, and practice.
        </p>

        <div className="mt-4 space-y-3 sb-stagger">
          {grades.map((g) => {
            const pct = g.topics ? Math.round((g.completed / g.topics) * 100) : 0;
            return (
              <Link
                key={g.grade}
                to="/learn/$grade"
                params={{ grade: String(g.grade) }}
                className="sb-press flex items-center gap-3.5 rounded-[26px] border border-border bg-card p-4 shadow-sm"
              >
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-secondary">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Grade</span>
                  <span className="text-xl font-bold leading-none">{g.grade}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold">{g.topics} lessons</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {g.subjects.length ? g.subjects.join(" · ") : "Coming soon"}
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            );
          })}
        </div>

        {grades.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              kubo
              title="No lessons published yet"
              body={
                isAdmin
                  ? "Add your first topic in the content studio and it appears here for every student."
                  : "Your teacher has not published lessons yet. Check back soon."
              }
              action={
                isAdmin ? (
                  <Link
                    to="/admin"
                    className="sb-press rounded-2xl bg-primary px-4 py-2.5 text-[12px] font-bold text-primary-foreground"
                  >
                    Open content studio
                  </Link>
                ) : null
              }
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
