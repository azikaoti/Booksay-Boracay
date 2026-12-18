import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { LogOut, Settings2, ShieldCheck, Volume2, Sparkles } from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import { Switch } from "@/components/ui/switch";
import { loadPlayerState, subscribePlayerState } from "@/data/progressStore";

const SAMPLE_USER = {
  full_name: "Boracay Learner",
  email: "learner@booksay.local",
  role: "student",
};

const SAMPLE_PROFILE = {
  display_name: "Boracay Learner",
  avatar: "🌴",
};

export default function Settings() {
  const user = SAMPLE_USER;
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  useEffect(() => { setPlayerState(loadPlayerState()); return subscribePlayerState(setPlayerState); }, []);
  const profile = playerState.profile || SAMPLE_PROFILE;
  const [sound, setSound] = useState(true);
  const [motion, setMotion] = useState(true);

  useEffect(() => {
    setSound(window.localStorage.getItem("sb-sound") !== "off");
    setMotion(window.localStorage.getItem("sb-motion") !== "off");
  }, []);

  const toggleSound = (value) => {
    setSound(value);
    window.localStorage.setItem("sb-sound", value ? "on" : "off");
  };

  const toggleMotion = (value) => {
    setMotion(value);
    window.localStorage.setItem("sb-motion", value ? "on" : "off");
  };

  const resetSessionTimer = () => {
    window.localStorage.removeItem("sb-session-start");
    window.localStorage.removeItem("sb-session-seconds");
    toast.success("Session timer reset.");
  };

  const logout = () => {
    toast.info("Signed out (local preview mode).");
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="sb-rise pb-8">
      <PageHeader title="Settings" subtitle="Account and app options" back="/" />

      <div className="px-5 pt-5 sb-stagger">
        <div className="rounded-[24px] border border-border bg-card p-4">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Signed in as</p>
          <div className="mt-2 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary">
              <Glyph value={profile?.avatar} className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-[13px] font-bold">{profile?.display_name || user?.full_name}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Link
            to="/profile"
            className="sb-press mt-3 block rounded-2xl border border-border py-2 text-center text-[11.5px] font-bold"
          >
            Edit my profile
          </Link>
        </div>

        <div className="mt-3 rounded-[24px] border border-border bg-card p-4">
          <h2 className="text-[12.5px] font-bold">App options</h2>
          <div className="mt-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[12px]">
              <Volume2 className="h-4 w-4 text-muted-foreground" /> Celebration sounds
            </span>
            <Switch checked={sound} onCheckedChange={toggleSound} aria-label="Celebration sounds" />
          </div>
          <div className="mt-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-[12px]">
              <Sparkles className="h-4 w-4 text-muted-foreground" /> Animations and confetti
            </span>
            <Switch checked={motion} onCheckedChange={toggleMotion} aria-label="Animations and confetti" />
          </div>
          <button
            type="button"
            onClick={resetSessionTimer}
            className="sb-press mt-3 w-full rounded-2xl border border-border py-2 text-[11px] font-bold text-muted-foreground"
          >
            Reset today&apos;s session timer
          </button>
        </div>

        {isAdmin ? (
          <Link
            to="/admin"
            className="sb-press mt-3 flex items-center gap-3 rounded-[24px] border border-primary/30 bg-primary/5 p-4"
          >
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-primary/15">
              <Settings2 className="h-4 w-4 text-primary" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-bold">Content studio</p>
              <p className="text-[10.5px] text-muted-foreground">Add and edit lessons for every grade</p>
            </div>
            <ShieldCheck className="h-4 w-4 text-primary" />
          </Link>
        ) : null}

        <div className="mt-3 rounded-[24px] border border-border bg-card p-4">
          <h2 className="text-[12.5px] font-bold">About StudyBuddy</h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            A gamified study app built for students. Everything is earned by studying — there are no purchases, ads or
            microtransactions anywhere in the app.
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="sb-press mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-destructive/30 bg-destructive/5 py-3 text-[12.5px] font-bold text-destructive"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}
