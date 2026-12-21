import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Brain,
  ChevronRight,
  Hourglass,
  Layers,
  NotebookPen,
  Target,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";

const RECALL_TOOLS = [
  {
    to: "/practice",
    title: "Practice",
    subtitle: "Madasig nga quiz para ma-test ro imo memorya",
    badge: "Quiz",
    icon: Target,
  },
  {
    to: "/reading",
    title: "Reading",
    subtitle: "Mabaskog ukon hinay nga basa sa kaugalingon nga tiyempo",
    badge: "Basa",
    icon: BookOpen,
  },
];

const STUDY_TOOLS = [
  {
    to: "/decks",
    title: "Decks",
    subtitle: "Balik-balikon ro mga tinaga sa flashcards",
    icon: Layers,
  },
  {
    to: "/notes",
    title: "Notes",
    subtitle: "Mubo nga kopya it mga leksyon",
    icon: NotebookPen,
  },
  {
    to: "/focus",
    title: "Focus",
    subtitle: "Timer para owa it sagabal ro pagbasa",
    icon: Hourglass,
  },
];

export default function BrainBoost() {
  return (
    <div className="min-h-full bg-[#fff0f6] pb-8 text-[#470623] dark:bg-[#050f29] dark:text-sky-50">
      <PageHeader
        title="Brain Boost"
        subtitle="Basa, quiz, notes ag focus"
        back="/"
      />

      <div className="px-5 pt-5">
        <div className="flex items-center gap-3 rounded-[22px] border border-amber-300/75 bg-gradient-to-br from-[#d91468] via-[#a81154] to-[#6e0b43] p-3.5 text-white shadow-[0_10px_22px_-12px_rgba(217,20,104,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/70 bg-gradient-to-br from-[#780836] to-[#4b0522] text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:bg-none dark:text-amber-300">
            <Brain className="h-5 w-5" />
          </span>
          <p className="text-xs leading-snug text-pink-50/95 dark:text-sky-200/85">
            Dito tanan ro pang-review, pang-basa, ag pang-focus para hindi ka mag-alibangbang.
          </p>
        </div>

        <h2 className="mt-5 text-[11px] font-extrabold uppercase tracking-wider text-[#8e2458] dark:text-sky-200/75">
          Basa ag Quiz
        </h2>
        <div className="mt-2.5 grid grid-cols-2 gap-3 sb-stagger">
          {RECALL_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="sb-card sb-press flex flex-col justify-between rounded-[22px] border border-amber-300/65 bg-gradient-to-br from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3.5 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-amber-200/65 bg-[#780836]/85 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
                    <Icon className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                  <span className="rounded-full border border-amber-200/60 bg-black/25 px-2 py-0.5 text-[10px] font-bold text-amber-200 dark:border-sky-400/25 dark:bg-[#050f29] dark:text-sky-300">
                    {tool.badge}
                  </span>
                </div>
                <div className="mt-3">
                  <p className="text-sm font-extrabold leading-tight text-white dark:text-sky-50">{tool.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-pink-100/85 dark:text-sky-200/75">
                    {tool.subtitle}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <h2 className="mt-5 text-[11px] font-extrabold uppercase tracking-wider text-[#8e2458] dark:text-sky-200/75">
          Cards, Notes ag Timer
        </h2>
        <div className="mt-2.5 space-y-2.5 sb-stagger">
          {STUDY_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.to}
                to={tool.to}
                className="sb-card sb-press flex items-center gap-3 rounded-[22px] border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] px-3.5 py-3 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-amber-200/65 bg-[#780836]/85 text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300">
                  <Icon className="h-4 w-4" strokeWidth={2.2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold leading-tight text-white dark:text-sky-50">{tool.title}</p>
                  <p className="truncate text-[11px] text-pink-100/85 dark:text-sky-200/75">
                    {tool.subtitle}
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-amber-200 dark:text-sky-200/75" />
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
