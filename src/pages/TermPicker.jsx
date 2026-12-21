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
    <div
      data-page="term-picker"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title={`Grade ${grade}`}
        subtitle="Choose a term to view lessons"
        back="/learn"
      />

      <div className="px-4 pt-5">
        <div className="sb-stagger space-y-2.5">
          {TERMS.map((t) => (
            <Link
              key={t.term}
              to="/learn/$grade/$term"
              params={{ grade, term: String(t.term) }}
              className="sb-press block"
            >
              <div className="flex items-center gap-3 rounded-[24px] border border-pink-200/90 bg-white/95 p-3.5 text-[#3b0720] shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] transition-all hover:border-[#db1468]/60 dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none dark:hover:border-sky-500/50">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                  <CalendarDays className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-extrabold text-[#3b0720] dark:text-slate-100">
                    {t.title}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#831843] dark:text-slate-300/80">
                    {t.subtitle}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#9e1254] dark:text-sky-300/80" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
