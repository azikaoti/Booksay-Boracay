import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Lock, Target } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
import { loadPracticeTopics, subscribePracticeTopics } from "@/data/progressStore";

export default function Practice() {
  const [topics, setTopics] = useState(() => loadPracticeTopics());

  useEffect(() => {
    setTopics(loadPracticeTopics());
    return subscribePracticeTopics(setTopics);
  }, []);

  return (
    <div
      data-page="practice"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader title="Practice" subtitle="Quizzes from lessons you have opened" back="/boost" />

      <div className="px-4 pt-5">
        <div className="flex items-start gap-2.5 rounded-[22px] border border-pink-200 bg-[#ffe4ef]/90 p-3.5 text-[#831843] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-sky-200">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-[#db1468] dark:text-amber-300" />
          <p className="text-[11.5px] font-medium leading-relaxed">
            Practice quizzes unlock once you open a lesson. Each one is short: a few checks, then a final quiz.
          </p>
        </div>

        <div className="sb-stagger mt-4 space-y-2.5">
          {topics.map((t) => {
            const pct = Math.max(0, Math.min(100, Number(t.best) || 0));
            return (
              <Link
                key={t.id}
                to="/practice/$topicId"
                params={{ topicId: t.id }}
                className="sb-press flex items-center gap-3 rounded-[24px] border border-pink-200/90 bg-white/95 p-3.5 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] transition-all hover:border-[#db1468]/60 dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none dark:hover:border-sky-500/50"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-lg text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                  {t.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                    {t.title}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#831843] dark:text-slate-300/80">
                    Grade {t.grade} · Term {t.term} · {t.questions} questions
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-pink-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#c91463] via-[#db1468] to-amber-400 transition-all duration-300 dark:from-sky-400 dark:to-amber-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-extrabold tabular-nums text-[#9e1254] dark:text-amber-300">
                      {pct}%
                    </span>
                  </div>
                </div>
                {t.status === "completed" ? (
                  <span className="shrink-0 rounded-full border border-pink-200 bg-[#ffe4ef] px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-wide text-[#db1468] dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
                    done
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9e1254] dark:text-sky-300/80" />
                )}
              </Link>
            );
          })}
        </div>

        {topics.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              kubo
              title="No quizzes unlocked yet"
              body="Open a lesson first. Once a topic is touched, its practice quiz appears here."
              action={
                <Link
                  to="/learn"
                  className="sb-press rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] px-4 py-2.5 text-[12px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
                >
                  Browse lessons
                </Link>
              }
            />
          </div>
        ) : null}

        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-dashed border-pink-300/80 bg-white/70 p-3 text-[11px] font-medium text-[#831843] dark:border-slate-700 dark:bg-[#0c1d42]/60 dark:text-slate-300">
          <Lock className="h-3.5 w-3.5 shrink-0 text-[#db1468] dark:text-sky-400" />
          Quizzes stay locked until their lesson has been opened.
        </div>
      </div>
    </div>
  );
}
