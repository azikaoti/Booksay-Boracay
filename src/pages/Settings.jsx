import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Flame,
  LogOut,
  Moon,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Volume2,
} from "lucide-react";
import Glyph from "@/components/Glyph";
import PageHeader from "@/components/PageHeader";
import { Switch } from "@/components/ui/switch";
import { loadPlayerState, subscribePlayerState } from "@/data/progressStore";
import PageBubbles from "@/components/PageBubbles";
import MinimalStarDots from "@/components/MinimalStarDots";
import AppBubblesOverlay from "@/components/AppBubblesOverlay";

const SAMPLE_USER = {
  full_name: "Boracay Learner",
  email: "learner@booksay.local",
  role: "student",
};

const SAMPLE_PROFILE = {
  display_name: "Boracay Learner",
  avatar: "palm",
};

const DAILY_GOALS = [25, 50, 100, 150];

function readStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {}
}

export default function Settings() {
  const user = SAMPLE_USER;
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  const [sound, setSound] = useState(() => readStorage("sb-sound") !== "false");
  const [motion, setMotion] = useState(() => readStorage("sb-motion") !== "false");
  const [dailyGoal, setDailyGoal] = useState(() => {
    const saved = Number(readStorage("sb-daily-goal"));
    return DAILY_GOALS.includes(saved) ? saved : 50;
  });
  const [confirmReset, setConfirmReset] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const saved = readStorage("sb-theme");
      if (saved === "dark") return true;
      if (saved === "light") return false;
      return document.documentElement.classList.contains("dark");
    } catch {
      return false;
    }
  });

  const toggleDarkMode = (nextValue) => {
    const resolved = typeof nextValue === "boolean" ? nextValue : !darkMode;
    setDarkMode(resolved);
    writeStorage("sb-theme", resolved ? "dark" : "light");
    try {
      document.documentElement.classList.toggle("dark", resolved);
    } catch {}
  };

  useEffect(() => {
    try {
      document.documentElement.classList.toggle("dark", darkMode);
      document.documentElement.classList.toggle("sb-no-motion", !motion);
    } catch {}
    return subscribePlayerState(setPlayerState);
  }, [darkMode, motion]);

  const profile = playerState?.profile || SAMPLE_PROFILE;

  const toggleSound = (nextValue) => {
    const resolved = typeof nextValue === "boolean" ? nextValue : !sound;
    setSound(resolved);
    writeStorage("sb-sound", String(resolved));
  };

  const toggleMotion = (nextValue) => {
    const resolved = typeof nextValue === "boolean" ? nextValue : !motion;
    setMotion(resolved);
    writeStorage("sb-motion", String(resolved));
    try {
      document.documentElement.classList.toggle("sb-no-motion", !resolved);
      window.dispatchEvent(new Event("sb-motion-change"));
    } catch {}
  };

  const selectDailyGoal = (goal) => {
    setDailyGoal(goal);
    writeStorage("sb-daily-goal", String(goal));
    toast.success(`Daily goal set to ${goal} XP.`);
  };

  const resetSessionTimer = () => {
    removeStorage("sb-session-start");
    removeStorage("sb-session-seconds");
    window.dispatchEvent(new Event("sb-session-reset"));
    toast.success("Session timer reset.");
  };

  const resetLocalProgress = () => {
    removeStorage("sb-player-state");
    removeStorage("sb-session-start");
    removeStorage("sb-session-seconds");
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new Event("sb-session-reset"));
    setPlayerState(loadPlayerState());
    setConfirmReset(false);
    toast.success("Local progress reset.");
  };

  const switchAccount = () => {
    removeStorage("sb-active-account");
    removeStorage("sb-session-start");
    removeStorage("sb-session-seconds");
    window.dispatchEvent(new Event("storage"));
    toast.info("Switching account...");
    window.location.reload();
  };

  const logout = () => {
    removeStorage("sb-active-account");
    removeStorage("sb-session-start");
    removeStorage("sb-session-seconds");
    window.dispatchEvent(new Event("storage"));
    window.dispatchEvent(new Event("sb-session-reset"));
    toast.info("Signed out (local preview mode).");
  };

  const isAdmin = user?.role === "admin";

  return (
    <div
      data-page="settings"
      className="sb-rise min-h-full bg-[#fff0f6] pb-10 text-[#3b0720] dark:bg-[#05112c] dark:text-sky-50"
    >
      <MinimalStarDots />
      <PageBubbles />
      <AppBubblesOverlay />
      <PageHeader title="Settings" subtitle="Preferences, data & app info" back="/" />

      <div className="px-4 pt-4">
        <div className="sb-card relative overflow-hidden rounded-[22px] border border-amber-300/75 bg-gradient-to-br from-[#d91468] via-[#a81154] to-[#6e0b43] p-4 text-white shadow-[0_14px_28px_-14px_rgba(217,20,104,0.8),inset_0_1px_0_rgba(255,255,255,0.38)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none">
          <p className="relative z-10 text-[9.5px] font-bold uppercase tracking-[0.14em] text-amber-200 dark:text-sky-300">
            Account
          </p>
          <div className="relative z-10 mt-2.5 flex items-center gap-3">
            <span className="sb-icon grid h-11 w-11 place-items-center rounded-2xl border border-amber-200/75 bg-gradient-to-br from-[#780836] to-[#4b0522] text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.35)] dark:border-sky-400/35 dark:bg-gradient-to-br dark:from-[#0f357a] dark:to-[#081d4a] dark:text-sky-200 dark:shadow-[0_0_14px_rgba(56,189,248,0.28)]">
              <Glyph value={profile.avatar} className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold text-white dark:text-sky-50">
                {profile.display_name || "Boracay Learner"}
              </p>
              <p className="truncate text-[11px] text-pink-100/85 dark:text-sky-200/70">
                {profile.handle || user?.email}
              </p>
            </div>
          </div>
          <div className="relative z-10 mt-3 grid grid-cols-2 gap-2">
            <Link
              to="/profile"
              className="sb-press block rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-300 py-2 text-center text-[11.5px] font-extrabold text-[#470623] shadow-[0_0_14px_rgba(253,224,71,0.45)] dark:border-sky-300/50 dark:bg-gradient-to-r dark:from-[#0c2e73] dark:via-[#0e3b8e] dark:to-[#092154] dark:bg-none dark:text-sky-100 dark:shadow-none"
            >
              Edit profile
            </Link>
            <button
              type="button"
              onClick={switchAccount}
              className="sb-press flex items-center justify-center gap-1.5 rounded-2xl border border-amber-200/60 bg-[#560729]/85 py-2 text-[11.5px] font-bold text-amber-200 dark:border-sky-300/35 dark:bg-[#0c2661] dark:text-sky-200"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Switch account
            </button>
          </div>
        </div>

        <div className="sb-card relative mt-3 overflow-hidden rounded-[22px] border border-amber-300/70 bg-gradient-to-br from-[#c91463] via-[#961152] to-[#5d0c44] p-4 text-white shadow-[0_12px_26px_-14px_rgba(201,20,99,0.78),inset_0_1px_0_rgba(255,255,255,0.34)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-amber-200 dark:text-sky-300">
            Preferences
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => toggleDarkMode(!darkMode)}
              className="flex flex-1 items-center gap-2 text-left text-[12px] font-medium text-white dark:text-sky-50"
            >
              <Moon className="h-4 w-4 text-amber-300 dark:text-sky-300" /> Blue dark mode
            </button>
            <Switch
              checked={darkMode}
              onCheckedChange={toggleDarkMode}
              onChange={(e) => {
                if (typeof e === "boolean") toggleDarkMode(e);
                else if (e?.target && typeof e.target.checked === "boolean") toggleDarkMode(e.target.checked);
              }}
              aria-label="Blue dark mode"
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => toggleSound(!sound)}
              className="flex flex-1 items-center gap-2 text-left text-[12px] font-medium text-white dark:text-sky-50"
            >
              <Volume2 className="h-4 w-4 text-amber-300 dark:text-sky-300" /> Celebration sounds
            </button>
            <Switch
              checked={sound}
              onCheckedChange={toggleSound}
              onChange={(e) => {
                if (typeof e === "boolean") toggleSound(e);
                else if (e?.target && typeof e.target.checked === "boolean") toggleSound(e.target.checked);
              }}
              aria-label="Celebration sounds"
            />
          </div>

          <div className="mt-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => toggleMotion(!motion)}
              className="flex flex-1 items-center gap-2 text-left text-[12px] font-medium text-white dark:text-sky-50"
            >
              <Sparkles className="h-4 w-4 text-amber-300 dark:text-sky-300" /> Animations and confetti
            </button>
            <Switch
              checked={motion}
              onCheckedChange={toggleMotion}
              onChange={(e) => {
                if (typeof e === "boolean") toggleMotion(e);
                else if (e?.target && typeof e.target.checked === "boolean") toggleMotion(e.target.checked);
              }}
              aria-label="Animations and confetti"
            />
          </div>

          <div className="mt-3.5 border-t border-white/15 pt-3 dark:border-sky-400/15">
            <div className="flex items-center justify-between text-[11px] font-semibold text-pink-100 dark:text-sky-200">
              <span className="flex items-center gap-1.5">
                <Flame className="h-3.5 w-3.5 text-amber-300" /> Daily XP goal
              </span>
              <span className="font-extrabold tabular-nums text-amber-200 dark:text-amber-300">
                {dailyGoal} XP / day
              </span>
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {DAILY_GOALS.map((goal) => {
                const active = dailyGoal === goal;
                return (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => selectDailyGoal(goal)}
                    className={
                      active
                        ? "sb-press rounded-xl border border-amber-200 bg-amber-300 py-1.5 text-[11px] font-extrabold text-[#470623] dark:border-sky-300 dark:bg-sky-400 dark:text-[#050e24]"
                        : "sb-press rounded-xl border border-white/25 bg-[#560729]/70 py-1.5 text-[11px] font-bold text-pink-100 hover:bg-[#560729] dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-sky-200"
                    }
                  >
                    {goal} XP
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={resetSessionTimer}
            className="sb-press mt-3.5 w-full rounded-2xl border border-amber-200/60 bg-[#560729]/85 py-2 text-[11px] font-bold text-amber-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] dark:border-sky-300/35 dark:bg-[#0c2661] dark:text-sky-200"
          >
            Reset today&apos;s session timer
          </button>
        </div>

        <div className="sb-card relative mt-3 overflow-hidden rounded-[22px] border border-amber-300/70 bg-gradient-to-br from-[#c91463] via-[#961152] to-[#5d0c44] p-4 text-white shadow-[0_12px_26px_-14px_rgba(201,20,99,0.78),inset_0_1px_0_rgba(255,255,255,0.34)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-amber-200 dark:text-sky-300">
            Progress &amp; storage
          </p>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="sb-press mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-200/60 bg-[#560729]/85 py-2.5 text-[11.5px] font-bold text-amber-200 dark:border-sky-300/35 dark:bg-[#0c2661] dark:text-sky-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset local progress
            </button>
          ) : (
            <div className="mt-2.5 rounded-2xl border border-amber-200/60 bg-[#480522]/90 p-3 dark:border-sky-300/35 dark:bg-[#07163a]">
              <p className="text-[11.5px] font-bold text-white dark:text-sky-100">
                Reset XP, streak, quests, and quiz history?
              </p>
              <div className="mt-2.5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-xl border border-white/25 px-3 py-1.5 text-[11px] font-bold text-pink-100 dark:border-sky-400/30 dark:text-sky-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={resetLocalProgress}
                  className="rounded-xl bg-amber-300 px-3 py-1.5 text-[11px] font-extrabold text-[#470623] dark:bg-sky-400 dark:text-[#050e24]"
                >
                  Confirm reset
                </button>
              </div>
            </div>
          )}
        </div>

        {isAdmin ? (
          <Link
            to="/admin"
            className="sb-card sb-press mt-3 flex items-center gap-3 rounded-[22px] border border-amber-300/70 bg-gradient-to-r from-[#b5145b] via-[#891252] to-[#5a1048] p-4 text-white dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
          >
            <span className="sb-icon grid h-10 w-10 place-items-center rounded-2xl border border-amber-200/70 bg-[#560729] text-amber-300 dark:border-sky-400/30 dark:bg-[#0c2661]">
              <Settings2 className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[12.5px] font-bold text-white dark:text-sky-50">Content studio</p>
              <p className="text-[10.5px] text-pink-100/85 dark:text-sky-200/70">
                Add and edit lessons for every grade
              </p>
            </div>
            <ShieldCheck className="h-4 w-4 text-amber-300" />
          </Link>
        ) : null}

        <div className="sb-card relative mt-3 overflow-hidden rounded-[22px] border border-amber-300/70 bg-gradient-to-br from-[#b5145b] via-[#891252] to-[#5a1048] p-4 text-white shadow-[0_12px_24px_-14px_rgba(181,20,91,0.75),inset_0_1px_0_rgba(255,255,255,0.32)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none">
          <h2 className="text-[12.5px] font-bold text-amber-200 dark:text-sky-300">About StudyBuddy</h2>
          <p className="mt-1.5 text-[11px] leading-relaxed text-pink-50/90 dark:text-sky-200/75">
            A gamified study app built for students. Everything is earned by studying — there are no purchases, ads or
            microtransactions anywhere in the app.
          </p>
        </div>

        <button
          type="button"
          onClick={logout}
          className="sb-press mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/75 bg-gradient-to-r from-[#9e1147] to-[#680932] py-3 text-[12.5px] font-bold text-amber-200 shadow-[0_10px_22px_-12px_rgba(158,17,71,0.8)] dark:border-sky-400/25 dark:bg-[#081a45] dark:bg-none dark:text-sky-300 dark:shadow-none"
        >
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </div>
    </div>
  );
}
