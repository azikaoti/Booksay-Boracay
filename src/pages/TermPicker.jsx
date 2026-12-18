import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, Lock } from "lucide-react";
import PageHeader from "@/components/PageHeader";

const INITIAL_TERMS = [
  { term: 1, topics: 3, completed: 1, subjects: ["Aklanon", "English"] },
  { term: 2, topics: 2, completed: 0, subjects: ["Reading", "Vocabulary"] },
  { term: 3, topics: 0, completed: 0, subjects: [] },
];

export default function TermPicker() {
  const grade = 1;
  const [terms] = useState(INITIAL_TERMS);

  return (
    <div className="pb-8">
      <PageHeader title={`Grade ${grade}`} subtitle="Choose a term" back="/" />

      <div className="px-5 pt-5">
        <div className="space-y-3 sb-stagger">
          {terms.map((t) => {
            const empty = t.topics === 0;
            const pct = t.topics ? Math.round((t.completed / t.topics) * 100) : 0;
            const card = (
              <div
                className={`flex items-center gap-3.5 rounded-[26px] border p-4 ${
                  empty ? "border-dashed border-border bg-card/50" : "border-border bg-card shadow-sm"
                }`}
              >
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/15 to-accent/15">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Term</span>
                  <span className="text-xl font-bold leading-none">{t.term}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold">
                    {empty ? "No lessons yet" : `${t.topics} lessons`}
                    {!empty && t.completed === t.topics ? (
                      <span className="ml-1.5 text-[11px] text-primary">complete ✓</span>
                    ) : null}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {empty ? "Your teacher has not published this term" : t.subjects.join(" · ")}
                  </p>
                  {!empty ? (
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                    </div>
                  ) : null}
                </div>
                {empty ? (
                  <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                )}
              </div>
            );

            if (empty) return <div key={t.term}>{card}</div>;

            return (
              <Link key={t.term} to="/" className="sb-press block">
                {card}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
