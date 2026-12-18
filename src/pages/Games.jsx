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
    tint: "from-primary/15 to-accent/10",
  },
  {
    to: "/games/endless",
    key: "Endless Words",
    icon: InfinityIcon,
    desc: "Three lives, 10 seconds a word. How far can you go?",
    tint: "from-sea/20 to-foam/20",
  },
  {
    to: "/games/runner",
    key: "Word Runner",
    icon: Footprints,
    desc: "Sprint through lanes and grab the word that matches.",
    tint: "from-sand/25 to-sun/20",
  },
  {
    to: "/games/reading",
    key: "Reading Relay",
    icon: BookOpen,
    desc: "Read a passage, then answer at speed.",
    tint: "from-coral/20 to-primary/10",
  },
  {
    to: "/games/wordle",
    key: "Wordle",
    icon: Grid3x3,
    desc: "Six guesses. Five letters. One word.",
    tint: "from-foam/30 to-sea/15",
  },
  {
    to: "/games/race",
    key: "Word Race",
    icon: Flag,
    desc: "Type the line fast and beat your best time.",
    tint: "from-sun/25 to-coral/15",
  },
];

const INITIAL_BEST_SCORES = {
  "Endless Words": 120,
};

export default function Games() {
  const [best] = useState(INITIAL_BEST_SCORES);

  return (
    <div className="pb-8">
      <PageHeader title="Games" subtitle="Literacy, but make it a game" back="/" />

      <div className="px-5 pt-5">
        <div className="space-y-2.5 sb-stagger">
          {GAMES.map((game) => (
            <Link
              key={game.to}
              to={game.to}
              className="sb-press flex items-center gap-3 rounded-[24px] border border-border bg-card p-3.5 shadow-sm"
            >
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br ${game.tint} text-foreground`}
              >
                <game.icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold">{game.key}</p>
                <p className="text-[11px] leading-snug text-muted-foreground">{game.desc}</p>
                {best[game.key] ? (
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold text-primary">
                    <Trophy className="h-3 w-3" /> best {best[game.key]}
                  </p>
                ) : null}
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </Link>
          ))}
        </div>

        <p className="mt-5 rounded-2xl bg-secondary/60 p-3 text-[11px] leading-relaxed text-secondary-foreground">
          Every round earns XP for your streak and your quests. Nothing to buy, ever.
        </p>
      </div>
    </div>
  );
}
