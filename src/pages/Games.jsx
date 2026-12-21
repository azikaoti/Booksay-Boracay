import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronRight,
  Flag,
  Footprints,
  Grid3x3,
  Infinity as InfinityIcon,
  Trophy,
  Zap,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";

const GAMES = [
  {
    to: "/games/vocab",
    key: "Definition Dash",
    icon: Zap,
    desc: "10 seconds a word. Pick the right meaning.",
  },
  {
    to: "/games/endless",
    key: "Endless Words",
    icon: InfinityIcon,
    desc: "Three lives, 10 seconds a word. How far can you go?",
  },
  {
    to: "/games/runner",
    key: "Word Runner",
    icon: Footprints,
    desc: "Sprint through lanes and grab the word that matches.",
  },
  {
    to: "/games/reading",
    key: "Reading Relay",
    icon: BookOpen,
    desc: "Read a passage, then answer at speed.",
  },
  {
    to: "/games/wordle",
    key: "Wordle",
    icon: Grid3x3,
    desc: "Six guesses. Five letters. One word.",
  },
  {
    to: "/games/race",
    key: "Word Race",
    icon: Flag,
    desc: "Type the line fast and beat your best time.",
  },
];

const INITIAL_BEST_SCORES = {
  "Endless Words": 120,
};

export default function Games() {
  const [best] = useState(INITIAL_BEST_SCORES);

  return (
    <div className="min-h-full bg-[#fff0f6] pb-8 text-[#470623] dark:bg-[#050f29] dark:text-sky-50">
      <PageHeader title="Games" subtitle="Literacy, but make it a game" back="/" />

      <div className="px-5 pt-5">
        <div className="space-y-2.5 sb-stagger">
          {GAMES.map((game) => (
            <Link
              key={game.to}
              to={game.to}
              className="sb-card sb-press flex items-center gap-3 rounded-[22px] border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6e0b43] p-3.5 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-200/65 bg-gradient-to-br from-[#780836] to-[#4b0522] text-amber-300 dark:border-sky-400/25 dark:bg-[#0c2661] dark:bg-none dark:text-amber-300">
                <game.icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold leading-tight text-white dark:text-sky-50">{game.key}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-pink-100/90 dark:text-sky-200/75">{game.desc}</p>
                {best[game.key] ? (
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-amber-200 dark:text-amber-300">
                    <Trophy className="h-3 w-3" /> best {best[game.key]}
                  </p>
                ) : null}
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-amber-200 dark:text-sky-200/75" />
            </Link>
          ))}
        </div>

        <p className="mt-5 rounded-[20px] border border-pink-300/80 bg-white/85 p-3 text-[11px] leading-relaxed text-[#7c1d4c] dark:border-sky-400/20 dark:bg-[#081a45] dark:text-sky-200/80">
          Every round earns XP for your streak and your quests. Nothing to buy, ever.
        </p>
      </div>
    </div>
  );
}
