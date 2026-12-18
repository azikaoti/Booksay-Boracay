import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ChevronRight, Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";

const INITIAL_DATA = {
  grade: 1,
  term: 1,
  completed: 1,
  topics: [
    {
      id: "topic-1",
      order: 1,
      title: "White Beach Greetings",
      subject: "Aklanon & English",
      minutes: 6,
      emoji: "🌊",
      status: "completed",
      locked: false,
    },
    {
      id: "topic-2",
      order: 2,
      title: "Paraw & Island Directions",
      subject: "Aklanon & English",
      minutes: 8,
      emoji: "⛵",
      status: "in_progress",
      locked: false,
    },
    {
      id: "topic-3",
      order: 3,
      title: "Market & Boat Phrases",
      subject: "Everyday Conversation",
      minutes: 7,
      emoji: "🌴",
      status: "not_started",
      locked: true,
    },
  ],
};

export default function TopicList() {
  const [data] = useState(INITIAL_DATA);
  const grade = data.grade;
  const term = data.term;
  const topics = data.topics || [];

  return (
    <div className="pb-8">
      <PageHeader
        title={`Grade ${grade} · Term ${term}`}
        subtitle={`${data.completed} of ${topics.length} lessons finished`}
        back="/"
      />

      <div className="px-5 pt-5">
        {topics.length === 0 ? (
          <EmptyState
            kubo
            title="No lessons in this term yet"
            body="Your teacher has not published lessons for this term."
          />
        ) : (
          <ol className="relative space-y-2.5 sb-stagger">
            {topics.map((t) => {
              const body = (
                <div
                  className={`flex items-center gap-3 rounded-[24px] border p-3.5 ${
                    t.locked
                      ? "border-dashed border-border bg-card/50"
                      : "border-border bg-card shadow-sm"
                  }`}
                >
                  <div
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-lg ${
                      t.status === "completed"
                        ? "bg-primary/12"
                        : t.locked
                          ? "bg-muted"
                          : "bg-secondary"
                    }`}
                  >
                    {t.status === "completed" ? (
                      <Check className="h-4 w-4 text-primary" />
                    ) : t.locked ? (
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      t.emoji
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                        Lesson {t.order}
                      </span>
                      {t.status === "in_progress" ? (
                        <span className="rounded-full bg-sun/30 px-1.5 text-[9px] font-bold">
                          in progress
                        </span>
                      ) : null}
                    </div>
                    <p className="truncate text-[13.5px] font-semibold">{t.title}</p>
                    <p className="truncate text-[11px] text-muted-foreground">
                      {t.locked ? "Finish the lesson before this one" : `${t.subject} · ${t.minutes} min`}
                    </p>
                  </div>
                  {!t.locked ? <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" /> : null}
                </div>
              );

              if (t.locked) return <li key={t.id}>{body}</li>;

              return (
                <li key={t.id}>
                  <Link to="/" className="sb-press block">
                    {body}
                  </Link>
                </li>
              );
            })}
          </ol>
        )}

        <p className="mt-5 rounded-2xl bg-secondary/60 p-3 text-[11px] leading-relaxed text-secondary-foreground">
          Lessons unlock one at a time. Finish the practice quiz at the end of a lesson to open the next one.
        </p>
      </div>
    </div>
  );
}
