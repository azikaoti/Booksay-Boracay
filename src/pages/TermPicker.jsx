import { Link, useParams } from "@tanstack/react-router";
import { CalendarDays, ChevronRight } from "lucide-react";
import PageHeader from "@/components/PageHeader";

const TERMS = [
  { term: 1, title: "Term 1 · Foundation", subtitle: "Greetings, island basics, and core phrases" },
  { term: 2, title: "Term 2 · Everyday Flow", subtitle: "Directions, markets, and practical conversations" },
  { term: 3, title: "Term 3 · Island Stories", subtitle: "Reading practice, culture, and review" },
];

export default function TermPicker() {
  const params = useParams({ strict: false });
  const grade = String(params?.grade || "1");

  return (
    <div className="sb-rise pb-8">
      <PageHeader
        title={`Grade ${grade}`}
        subtitle="Choose a term to view lessons"
        back="/learn"
      />

      <div className="px-5 pt-5">
        <div className="space-y-2.5 sb-stagger">
          {TERMS.map((t) => (
            <Link
              key={t.term}
              to="/learn/$grade/$term"
              params={{ grade, term: String(t.term) }}
              className="sb-press block"
            >
              <div className="flex items-center gap-3 rounded-[24px] border border-border bg-card p-3.5 shadow-sm transition-colors hover:border-primary/40">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-bold">{t.title}</p>
                  <p className="truncate text-[11px] text-muted-foreground">{t.subtitle}</p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
