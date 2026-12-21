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
    <div
      data-page="learn"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title="Learning materials"
        subtitle="Pick your grade, then a term"
        back="/"
        action={
          isAdmin ? (
            <Link
              to="/admin"
              aria-label="Content studio"
              className="sb-press grid h-9 w-9 place-items-center rounded-full border border-pink-200 bg-white/95 text-[#831843] shadow-sm hover:bg-pink-50 dark:border-slate-700 dark:bg-[#0c1d42] dark:text-sky-200 dark:shadow-none dark:hover:bg-slate-800"
            >
              <Settings2 className="h-4 w-4" />
            </Link>
          ) : null
        }
      />

      <div className="px-4 pt-5">
        <p className="text-[12px] font-medium leading-relaxed text-[#831843] dark:text-slate-300/80">
          Every grade is organised by term. Pick a grade and term to read lessons, watch videos, and practice.
        </p>

        <div className="sb-stagger mt-4 space-y-3">
          {grades.map((g) => {
            const pct = g.topics ? Math.round((g.completed / g.topics) * 100) : 0;
            return (
              <Link
                key={g.grade}
                to="/learn/$grade"
                params={{ grade: String(g.grade) }}
                className="sb-press flex items-center gap-3.5 rounded-[26px] border border-pink-200/90 bg-white/95 p-4 shadow-[0_8px_22px_-14px_rgba(190,24,93,0.35)] transition-all hover:border-[#db1468]/60 dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none dark:hover:border-sky-500/50"
              >
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9e1254] dark:text-sky-300/80">
                    Grade
                  </span>
                  <span className="text-xl font-extrabold leading-none">{g.grade}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-extrabold text-[#3b0720] dark:text-slate-100">
                    {g.topics} lessons
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#831843] dark:text-slate-300/80">
                    {g.subjects.length ? g.subjects.join(" · ") : "Coming soon"}
                  </p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-pink-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#c91463] via-[#db1468] to-amber-400 dark:from-sky-400 dark:to-amber-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#9e1254] dark:text-sky-300/80" />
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
                    className="sb-press rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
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
