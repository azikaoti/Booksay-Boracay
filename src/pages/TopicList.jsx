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
    <div
      data-page="topic-list"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title={`Grade ${grade} · Term ${term}`}
        subtitle="Pick a lesson to read, watch, and practice"
        back={`/learn/${grade}`}
      />

      <div className="px-4 pt-5">
        <ol className="sb-stagger relative space-y-2.5">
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
                  "flex items-center gap-3 rounded-[24px] border p-3.5 transition-all",
                  t.locked
                    ? "border-dashed border-pink-200/80 bg-white/60 opacity-65 dark:border-slate-800 dark:bg-[#0c1d42]/50"
                    : isDone
                      ? "border-[#db1468]/45 bg-gradient-to-r from-white to-[#fff0f6] shadow-[0_8px_20px_-14px_rgba(219,20,104,0.45)] dark:border-amber-300/40 dark:bg-[#0c224f] dark:bg-none dark:shadow-none"
                      : "border-pink-200/90 bg-white/95 shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] hover:border-[#db1468]/60 dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none dark:hover:border-sky-500/50",
                )}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-lg text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                  {t.emoji || <BookOpen className="h-5 w-5 text-[#db1468] dark:text-amber-300" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9e1254] dark:text-sky-300/80">
                    Lesson {index + 1}
                  </p>
                  <p className="truncate text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                    {t.title}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#831843] dark:text-slate-300/80">
                    {t.locked ? "Finish the lesson before this one" : statusLabel}
                  </p>
                </div>
                {t.locked ? (
                  <Lock className="h-4 w-4 shrink-0 text-[#831843] dark:text-slate-500" />
                ) : isDone ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#db1468] dark:text-amber-300" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#9e1254] dark:text-sky-300/80" />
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
