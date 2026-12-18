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
    <div className="pb-8">
      <PageHeader title="Practice" subtitle="Quizzes from lessons you have opened" back="/" />

      <div className="px-5 pt-5">
        <div className="flex items-start gap-2.5 rounded-[22px] bg-secondary/70 p-3.5">
          <Target className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <p className="text-[11.5px] leading-relaxed text-secondary-foreground">
            Practice quizzes unlock once you open a lesson. Each one is short: a few checks, then a final quiz.
          </p>
        </div>

        <div className="mt-4 space-y-2.5 sb-stagger">
          {topics.map((t) => {
            const pct = Math.max(0, Math.min(100, Number(t.best) || 0));
            return (
              <Link
                key={t.id}
                to="/practice/$topicId"
                params={{ topicId: t.id }}
                className="sb-press flex items-center gap-3 rounded-[24px] border border-border bg-card p-3.5 shadow-sm"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-lg">
                  {t.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold">{t.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    Grade {t.grade} · Term {t.term} · {t.questions} questions
                  </p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground">{pct}%</span>
                  </div>
                </div>
                {t.status === "completed" ? (
                  <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-bold text-primary">
                    done
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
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
                  className="sb-press rounded-2xl bg-primary px-4 py-2.5 text-[12px] font-bold text-primary-foreground"
                >
                  Browse lessons
                </Link>
              }
            />
          </div>
        ) : null}

        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-dashed border-border p-3 text-[11px] text-muted-foreground">
          <Lock className="h-3.5 w-3.5" /> Quizzes stay locked until their lesson has been opened.
        </div>
      </div>
    </div>
  );
}
