import { useEffect, useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { BookOpen, CheckCircle2, ChevronRight, Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import { loadLessonProgress, subscribePlayerState } from "@/data/progressStore";
import { cn } from "@/lib/utils";

const TOPICS_BY_TERM = {
  "1-1": [
    {
      id: "topic-1",
      title: "White Beach Greetings",
      subject: "Aklanon & English",
      minutes: 6,
      emoji: "🌊",
      locked: false,
      status: "in_progress",
      quiz_percent: 0,
    },
    {
      id: "topic-2",
      title: "Paraw & Island Directions",
      subject: "Aklanon & English",
      minutes: 7,
      emoji: "⛵",
      locked: false,
      status: "not_started",
      quiz_percent: 0,
    },
  ],
};

function mergeTopicsWithProgress(grade, term) {
  const key = `${grade}-${term}`;
  const baseList = TOPICS_BY_TERM[key] || TOPICS_BY_TERM["1-1"];
  const saved = loadLessonProgress();
  return baseList.map((topic) => {
    const entry = saved[topic.id];
    if (!entry) return topic;
    return {
      ...topic,
      locked: false,
      status: entry.status || topic.status,
      quiz_percent: Math.max(Number(topic.quiz_percent) || 0, Number(entry.quiz_percent) || 0),
    };
  });
}

export default function TopicList() {
  const params = useParams({ strict: false });
  const grade = String(params?.grade || "1");
  const term = String(params?.term || "1");

  const [topics, setTopics] = useState(() => mergeTopicsWithProgress(grade, term));

  useEffect(() => {
    setTopics(mergeTopicsWithProgress(grade, term));
    return subscribePlayerState(() => {
      setTopics(mergeTopicsWithProgress(grade, term));
    });
  }, [grade, term]);

  return (
    <div className="sb-rise pb-8">
      <PageHeader
        title={`Grade ${grade} · Term ${term}`}
        subtitle="Pick a lesson to read, watch, and practice"
        back={`/learn/${grade}`}
      />

      <div className="px-5 pt-5">
        <ol className="relative space-y-2.5 sb-stagger">
          {topics.map((t, index) => {
            const isDone = t.status === "completed";
            const statusLabel = isDone
              ? `Completed · Best ${t.quiz_percent}%`
              : t.quiz_percent > 0
                ? `${t.subject} · Best ${t.quiz_percent}%`
                : `${t.subject} · ${t.minutes} min`;

            const body = (
              <div
                className={cn(
                  "flex items-center gap-3 rounded-[24px] border p-3.5 transition-colors",
                  t.locked
                    ? "border-dashed border-border bg-card/50 opacity-65"
                    : isDone
                      ? "border-primary/35 bg-primary/5 shadow-sm"
                      : "border-border bg-card shadow-sm",
                )}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-lg">
                  {t.emoji || <BookOpen className="h-5 w-5 text-primary" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Lesson {index + 1}
                  </p>
                  <p className="truncate text-[13.5px] font-bold">{t.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {t.locked ? "Finish the lesson before this one" : statusLabel}
                  </p>
                </div>
                {t.locked ? (
                  <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
              </div>
            );

            if (t.locked) {
              return <li key={t.id}>{body}</li>;
            }

            return (
              <li key={t.id}>
                <Link
                  to="/learn/$grade/$term/$topicId"
                  params={{ grade, term, topicId: t.id }}
                  className="sb-press block"
                >
                  {body}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
