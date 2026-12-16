import { useState } from "react";
import BeachScenery from "@/components/BeachScenery";
import Celebration from "@/components/Celebration";
import EmptyState from "@/components/EmptyState";
import FlashcardRunner from "@/components/FlashcardRunner";
import GameResult from "@/components/GameResult";
import AskKubo from "@/components/AskKubo";

export const SAMPLE_CARDS = [
  { id: 1, front: "true or false: naiirita ako ngayon", back: "true", mastered: false },
  { id: 2, front: "Salamat", back: "Thank you", mastered: true },
];

export default function Home() {
  const [showCelebration, setShowCelebration] = useState(false);
  const [rounds, setRounds] = useState(0);

  return (
    <main className="mx-auto w-full max-w-[430px] space-y-4 p-6">
      <section className="relative overflow-hidden rounded-[28px] border border-border bg-card p-5 text-card-foreground shadow-xs">
        <BeachScenery variant="hero" />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold tracking-tight">Booksay Boracay</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Home screen with GameResult ready to test.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowCelebration(true)}
              className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Test Celebration
            </button>
          </div>
          <div className="mt-4">
            <AskKubo
              topic="Home"
              context="User is on the main Home screen."
            />
          </div>
        </div>
      </section>

      <GameResult
        title="Spam Points"
        score={450 + rounds * 50}
        xp={35 + rounds * 10}
        accuracy={92}
        best={500}
        onReplay={() => setRounds((r) => r + 1)}
        backTo="/"
      />

      <FlashcardRunner
        cards={SAMPLE_CARDS}
        onFinish={() => setShowCelebration(true)}
      />

      <EmptyState
        kubo
        title="Waay pa lessons"
        body="Wala pa ngani lessons, ay katig-a ulo"
      />

      <Celebration
        show={showCelebration}
        title="Nice work!"
        subtitle="Celebration modal is working."
        onClose={() => setShowCelebration(false)}
      />
    </main>
  );
}