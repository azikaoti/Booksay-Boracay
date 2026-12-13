import { Sparkles, Compass, Trophy } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-5 p-5 pb-8 sb-rise">
      <div className="rounded-3xl bg-card p-5 shadow-sm border border-border">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          <span>Boracay Edition</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-foreground">
          Welcome back!
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your shell and theme are live. Add your Home feed or dashboard content here.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sb-stagger">
        <div className="rounded-2xl bg-card p-4 border border-border shadow-xs">
          <Compass className="h-5 w-5 text-accent" />
          <p className="mt-2 text-sm font-bold text-foreground">Explore</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Spotlights &amp; daily picks
          </p>
        </div>
        <div className="rounded-2xl bg-card p-4 border border-border shadow-xs">
          <Trophy className="h-5 w-5 text-primary" />
          <p className="mt-2 text-sm font-bold text-foreground">Standings</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Check league progress
          </p>
        </div>
      </div>
    </div>
  );
}
