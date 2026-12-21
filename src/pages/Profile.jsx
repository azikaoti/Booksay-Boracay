import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Grid,
  History,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Upload,
  X,
} from "lucide-react";
import Glyph from "@/components/Glyph";
import { loadPlayerState, subscribePlayerState } from "@/data/progressStore";

const AVATARS = ["wave", "sun", "palm", "shell", "star", "flame"];

function AvatarBadge({
  avatar,
  photoUrl,
  className = "h-12 w-12",
  imgClassName = "pfp-full-img block h-full w-full rounded-full object-cover",
}) {
  if (photoUrl) {
    return (
      <img
        src={photoUrl}
        alt="Profile photo"
        className={imgClassName}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          borderRadius: "9999px",
        }}
      />
    );
  }
  return <Glyph value={avatar || "palm"} className={className} />;
}

export default function Profile() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  const [activeTab, setActiveTab] = useState("milestones");
  const [viewMode, setViewMode] = useState(() =>
    pathname === "/settings" ? "settings" : "profile",
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const profile = playerState.profile || {};
  const [nameInput, setNameInput] = useState(profile.display_name || "Boracay Learner");
  const [handleInput, setHandleInput] = useState(
    profile.handle ||
      (profile.display_name
        ? `@${profile.display_name.toLowerCase().replace(/[^a-z0-9]/g, "") || "island"}`
        : "@boracay"),
  );
  const [emailInput, setEmailInput] = useState(profile.email || "");
  const [avatarInput, setAvatarInput] = useState(profile.avatar || "palm");
  const [photoInput, setPhotoInput] = useState(profile.photo_url || "");
  const [photoError, setPhotoError] = useState("");
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : false,
  );

  useEffect(() => {
    setPlayerState(loadPlayerState());
    return subscribePlayerState(setPlayerState);
  }, []);

  useEffect(() => {
    if (pathname === "/settings") {
      setViewMode("settings");
    }
  }, [pathname]);

  useEffect(() => {
    setNameInput(profile.display_name || "Boracay Learner");
    setHandleInput(
      profile.handle ||
        (profile.display_name
          ? `@${profile.display_name.toLowerCase().replace(/[^a-z0-9]/g, "") || "island"}`
          : "@boracay"),
    );
    setEmailInput(profile.email || "");
    setAvatarInput(profile.avatar || "palm");
    setPhotoInput(profile.photo_url || "");
  }, [profile.display_name, profile.handle, profile.email, profile.avatar, profile.photo_url]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError("");
    if (!file.type.startsWith("image/")) {
      setPhotoError("Pumili ng image file (JPG, PNG, WEBP).");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setPhotoError("Max 2MB ang image para hindi bumagal ang local storage.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setPhotoInput(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const persistProfile = (e) => {
    e.preventDefault();
    const cleanName = nameInput.trim() || "Boracay Learner";
    const rawHandle = handleInput.trim().replace(/^@+/, "");
    const cleanHandle = `@${rawHandle || "boracay"}`;
    try {
      const raw = window.localStorage.getItem("sb-player-state");
      const parsed = raw ? JSON.parse(raw) : {};
      parsed.profile = {
        ...(parsed.profile || {}),
        display_name: cleanName,
        handle: cleanHandle,
        email: emailInput.trim(),
        avatar: avatarInput,
        photo_url: photoInput || "",
      };
      window.localStorage.setItem("sb-player-state", JSON.stringify(parsed));
      window.dispatchEvent(new Event("storage"));
      setPlayerState(loadPlayerState());
    } catch (_) {}
    setViewMode("profile");
  };

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("sb-theme", next ? "dark" : "light");
    } catch (_) {}
  };

  const resetProgress = () => {
    try {
      window.localStorage.removeItem("sb-player-state");
      window.dispatchEvent(new Event("storage"));
      setPlayerState(loadPlayerState());
    } catch (_) {}
    setConfirmReset(false);
    setViewMode("profile");
  };

  const xp = profile.xp || 0;
  const level = Math.floor(xp / 100) + 1;
  const levelPct = xp % 100;
  const streak = profile.streak || 0;
  const cardsCount = profile.cards_reviewed ?? 0;
  const focusMins = profile.focus_minutes ?? 0;
  const attempts = playerState.attempts || [];

  const milestones = [
    { id: "flame", title: "First Flame", cur: Math.min(1, streak), goal: 1, done: streak >= 1 },
    { id: "week", title: "7-Day Run", cur: Math.min(7, streak), goal: 7, done: streak >= 7 },
    { id: "month", title: "30-Day Run", cur: Math.min(30, streak), goal: 30, done: streak >= 30 },
    { id: "quizzes", title: "10 Quizzes", cur: Math.min(10, attempts.length), goal: 10, done: attempts.length >= 10 },
    { id: "cards", title: "25 Cards", cur: Math.min(25, cardsCount), goal: 25, done: cardsCount >= 25 },
    { id: "xp500", title: "500 XP", cur: Math.min(500, xp), goal: 500, done: xp >= 500 },
  ];

  const handleLabel =
    profile.handle ||
    `@${(profile.display_name || "boracay").toLowerCase().replace(/[^a-z0-9]/g, "") || "boracay"}`;

  const hasPhoto = Boolean(profile.photo_url);
  const hasEditPhoto = Boolean(photoInput);

  if (viewMode === "settings") {
    return (
      <div
        data-page="profile"
        className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
      >
        <header className="sb-page-header sticky top-0 z-20 flex items-center justify-between border-b border-pink-300/70 bg-[#9e1254] px-4 py-3 text-white dark:border-slate-800 dark:bg-[#091633]">
          <button
            type="button"
            onClick={() => setViewMode("profile")}
            className="sb-press inline-flex items-center gap-1.5 text-xs font-bold text-white"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Settings</span>
          </button>
          <span className="text-[11px] font-semibold text-pink-100/85 dark:text-slate-300">
            {handleLabel}
          </span>
        </header>

        <div className="mt-4 px-4 space-y-5">
          <div>
            <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#9e1254] dark:text-sky-300/80">
              Account
            </p>
            <div className="mt-2 overflow-hidden rounded-2xl border border-pink-200 bg-white/95 divide-y divide-pink-100 dark:border-slate-800 dark:bg-[#0c1d42] dark:divide-slate-800/80">
              <button
                type="button"
                onClick={() => setViewMode("edit")}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left hover:bg-pink-50/70 dark:hover:bg-slate-800/40"
              >
                <div>
                  <p className="text-xs font-bold text-[#3b0720] dark:text-slate-100">
                    Edit Profile
                  </p>
                  <p className="text-[11px] text-[#831843] dark:text-slate-400">
                    Name, @handle, email, photo &amp; avatar
                  </p>
                </div>
                <ChevronRight className="h-4 w-4 text-[#db1468] dark:text-sky-300" />
              </button>
            </div>
          </div>

          <div>
            <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#9e1254] dark:text-sky-300/80">
              Display &amp; Beach Vibe
            </p>
            <div className="mt-2 overflow-hidden rounded-2xl border border-pink-200 bg-white/95 divide-y divide-pink-100 dark:border-slate-800 dark:bg-[#0c1d42] dark:divide-slate-800/80">
              <div className="flex items-center justify-between px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  {isDark ? (
                    <Moon className="h-4 w-4 text-amber-300" />
                  ) : (
                    <Sun className="h-4 w-4 text-[#db1468]" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-[#3b0720] dark:text-slate-100">
                      Night Mode
                    </p>
                    <p className="text-[11px] text-[#831843] dark:text-slate-400">
                      {isDark ? "Midnight ocean active" : "Rose-magenta zine active"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isDark}
                  onClick={toggleDark}
                  className={
                    isDark
                      ? "relative h-6 w-11 rounded-full bg-sky-400 transition-colors"
                      : "relative h-6 w-11 rounded-full bg-[#db1468] transition-colors"
                  }
                >
                  <span
                    className={
                      isDark
                        ? "block h-5 w-5 translate-x-5 rounded-full bg-[#050e24] transition-transform"
                        : "block h-5 w-5 translate-x-0.5 rounded-full bg-white transition-transform"
                    }
                  />
                </button>
              </div>
            </div>
          </div>

          <div>
            <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#9e1254] dark:text-sky-300/80">
              Session &amp; Account
            </p>
            <div className="mt-2 overflow-hidden rounded-2xl border border-pink-200 bg-white/95 divide-y divide-pink-100 dark:border-slate-800 dark:bg-[#0c1d42] dark:divide-slate-800/80">
              <button
                type="button"
                onClick={() => {
                  try {
                    window.localStorage.removeItem("sb-active-account");
                    window.location.reload();
                  } catch (_) {}
                }}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left text-xs font-bold text-[#3b0720] hover:bg-pink-50/70 dark:text-slate-100 dark:hover:bg-slate-800/40"
              >
                <span>Switch Account / Sign Out</span>
                <ChevronRight className="h-4 w-4 text-[#db1468] dark:text-sky-300" />
              </button>
            </div>
          </div>

          <div>
            <p className="px-1 text-[11px] font-bold uppercase tracking-wider text-[#9e1254] dark:text-sky-300/80">
              Data
            </p>
            <div className="mt-2 overflow-hidden rounded-2xl border border-pink-200 bg-white/95 dark:border-slate-800 dark:bg-[#0c1d42]">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left text-xs font-bold text-[#be123c] hover:bg-rose-50/60 dark:text-rose-300 dark:hover:bg-rose-950/30"
                >
                  <span className="flex items-center gap-2">
                    <RotateCcw className="h-4 w-4" />
                    Reset Local Progress
                  </span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <span className="text-xs font-semibold text-[#3b0720] dark:text-slate-100">
                    Reset XP, streak &amp; history?
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-lg px-2.5 py-1 text-xs font-semibold text-[#831843] dark:text-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={resetProgress}
                      className="rounded-lg bg-[#be123c] px-2.5 py-1 text-xs font-bold text-white"
                    >
                      Reset
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === "edit") {
    return (
      <div
        data-page="profile"
        className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
      >
        <header className="sb-page-header sticky top-0 z-20 flex items-center justify-between border-b border-pink-300/70 bg-[#9e1254] px-4 py-3 text-white dark:border-slate-800 dark:bg-[#091633]">
          <button
            type="button"
            onClick={() => setViewMode("profile")}
            className="sb-press inline-flex items-center gap-1 text-xs font-bold text-white"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </button>
          <h1 className="text-sm font-bold text-white">Edit Profile</h1>
          <button
            type="submit"
            form="ig-tt-edit-form"
            className="sb-press inline-flex items-center gap-1 text-xs font-extrabold text-amber-200"
          >
            <Check className="h-4 w-4" />
            <span>Save</span>
          </button>
        </header>

        <form id="ig-tt-edit-form" onSubmit={persistProfile} className="mt-6 px-4 space-y-5">
          <div className="flex flex-col items-center">
            <div
              className={
                hasEditPhoto
                  ? "pfp-full-box relative h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-sky-400/50"
                  : "relative grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full border border-pink-300 bg-[#db1468] text-white dark:border-sky-400/35 dark:bg-[#0f2454] dark:text-amber-300"
              }
            >
              <AvatarBadge
                avatar={avatarInput}
                photoUrl={photoInput}
                className="h-12 w-12"
              />
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <label className="sb-press inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#db1468] px-4 py-1.5 text-[11.5px] font-bold text-white hover:bg-[#be185d] dark:bg-sky-500 dark:text-[#050e24] dark:hover:bg-sky-400">
                <Upload className="h-3.5 w-3.5" />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              {photoInput ? (
                <button
                  type="button"
                  onClick={() => setPhotoInput("")}
                  className="rounded-full border border-pink-300 bg-white px-3 py-1.5 text-[11.5px] font-semibold text-[#9e1254] dark:border-slate-700 dark:bg-[#0c1d42] dark:text-slate-200"
                >
                  Use Icon
                </button>
              ) : null}
            </div>

            {photoError ? (
              <p className="mt-1.5 text-[11px] font-semibold text-[#be123c] dark:text-rose-300">
                {photoError}
              </p>
            ) : null}

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
              {AVATARS.map((av) => {
                const selected = !photoInput && avatarInput === av;
                return (
                  <button
                    key={av}
                    type="button"
                    aria-label={av}
                    onClick={() => {
                      setPhotoInput("");
                      setAvatarInput(av);
                    }}
                    className={
                      selected
                        ? "grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#9e1254] bg-[#ffe4ef] text-[#9e1254] dark:border-amber-300 dark:bg-[#0f2454] dark:text-amber-300"
                        : "grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full border border-pink-200 bg-white text-[#831843] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-300"
                    }
                  >
                    <Glyph value={av} className="h-4 w-4 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-pink-200 bg-white/95 divide-y divide-pink-100 dark:border-slate-800 dark:bg-[#0c1d42] dark:divide-slate-800/80">
            <label className="flex items-center justify-between gap-3 px-4 py-3.5">
              <span className="w-20 shrink-0 text-xs font-semibold text-[#9e1254] dark:text-sky-300/80">
                Name
              </span>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-right text-xs font-bold text-[#3b0720] outline-none dark:text-slate-100"
              />
            </label>

            <label className="flex items-center justify-between gap-3 px-4 py-3.5">
              <span className="w-20 shrink-0 text-xs font-semibold text-[#9e1254] dark:text-sky-300/80">
                Username
              </span>
              <input
                type="text"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-right text-xs font-bold text-[#3b0720] outline-none dark:text-slate-100"
              />
            </label>

            <label className="flex items-center justify-between gap-3 px-4 py-3.5">
              <span className="w-20 shrink-0 text-xs font-semibold text-[#9e1254] dark:text-sky-300/80">
                Email
              </span>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Optional"
                className="min-w-0 flex-1 bg-transparent text-right text-xs font-medium text-[#3b0720] outline-none dark:text-slate-100"
              />
            </label>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      data-page="profile"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <header className="sb-page-header sticky top-0 z-20 flex items-center justify-between border-b border-pink-300/70 bg-[#9e1254] px-4 py-3 text-white dark:border-slate-800 dark:bg-[#091633]">
        <div className="flex items-center gap-2">
          <Link
            to="/"
            aria-label="Back to Home"
            className="sb-press grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
          <span className="text-sm font-extrabold tracking-tight text-white">
            {handleLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setViewMode("settings")}
          aria-label="Open Settings"
          className="sb-press grid h-8 w-8 place-items-center rounded-full bg-white/15 text-white hover:bg-white/25"
        >
          <Settings className="h-4 w-4" />
        </button>
      </header>

      <section className="px-5 pt-5">
        <div className="flex items-center gap-5">
          <div
            className={
              hasPhoto
                ? "pfp-full-box h-20 w-20 shrink-0 overflow-hidden rounded-full"
                : "grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full bg-[#db1468] text-white dark:bg-[#0f2454] dark:text-amber-300"
            }
          >
            <AvatarBadge avatar={profile.avatar} photoUrl={profile.photo_url} />
          </div>

          <div className="grid flex-1 grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-pink-200/90 bg-white/90 py-2 dark:border-slate-800 dark:bg-[#0c1d42]">
              <p className="font-spongebob-island text-base leading-none text-[#9e1254] dark:text-amber-300">
                {streak}d
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#831843] dark:text-slate-300">
                Streak
              </p>
            </div>
            <div className="rounded-xl border border-pink-200/90 bg-white/90 py-2 dark:border-slate-800 dark:bg-[#0c1d42]">
              <p className="font-spongebob-island text-base leading-none text-[#9e1254] dark:text-amber-300">
                {xp}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#831843] dark:text-slate-300">
                XP
              </p>
            </div>
            <div className="rounded-xl border border-pink-200/90 bg-white/90 py-2 dark:border-slate-800 dark:bg-[#0c1d42]">
              <p className="font-spongebob-island text-base leading-none text-[#9e1254] dark:text-amber-300">
                Lv.{level}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#831843] dark:text-slate-300">
                Rank
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3.5">
          <h1 className="font-spongebob-island text-xl leading-tight text-[#3b0720] dark:text-slate-100">
            {profile.display_name || "Boracay Learner"}
          </h1>
          <p className="mt-0.5 text-xs text-[#831843] dark:text-slate-300/80">
            {cardsCount} cards · {focusMins}m focus · {levelPct}% to Lv.{level + 1}
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-pink-200/80 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-[#db1468] dark:bg-sky-400"
              style={{ width: `${Math.max(8, levelPct)}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("edit")}
            className="sb-press flex-1 rounded-xl bg-[#db1468] py-2 text-xs font-bold text-white hover:bg-[#be185d] dark:bg-sky-500 dark:text-[#050e24] dark:hover:bg-sky-400"
          >
            Edit profile
          </button>
          <button
            type="button"
            onClick={() => setViewMode("settings")}
            className="sb-press rounded-xl border border-[#db1468]/35 bg-white px-3.5 py-2 text-xs font-bold text-[#9e1254] hover:bg-pink-50 dark:border-slate-700 dark:bg-[#0c1d42] dark:text-slate-100 dark:hover:bg-slate-800"
          >
            Settings
          </button>
        </div>
      </section>

      <div className="mt-5 grid grid-cols-2 border-y border-pink-200/90 bg-white/60 dark:border-slate-800 dark:bg-[#091633]/70">
        <button
          type="button"
          onClick={() => setActiveTab("milestones")}
          className={
            activeTab === "milestones"
              ? "flex items-center justify-center gap-1.5 border-b-2 border-[#db1468] py-2.5 text-xs font-extrabold text-[#9e1254] dark:border-sky-400 dark:text-sky-300"
              : "flex items-center justify-center gap-1.5 border-b-2 border-transparent py-2.5 text-xs font-semibold text-[#831843]/70 dark:text-slate-400"
          }
        >
          <Grid className="h-3.5 w-3.5" />
          <span>Badges</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("activity")}
          className={
            activeTab === "activity"
              ? "flex items-center justify-center gap-1.5 border-b-2 border-[#db1468] py-2.5 text-xs font-extrabold text-[#9e1254] dark:border-sky-400 dark:text-sky-300"
              : "flex items-center justify-center gap-1.5 border-b-2 border-transparent py-2.5 text-xs font-semibold text-[#831843]/70 dark:text-slate-400"
          }
        >
          <History className="h-3.5 w-3.5" />
          <span>Activity</span>
        </button>
      </div>

      {activeTab === "milestones" ? (
        <div className="grid grid-cols-3 gap-2 px-4 pt-3.5">
          {milestones.map((m) => {
            const pct = Math.min(100, Math.round((m.cur / m.goal) * 100));
            const doneGradient = isDark
              ? "linear-gradient(135deg, #0c2d6b 0%, #09527a 55%, #0e7490 100%)"
              : "linear-gradient(135deg, #db1468 0%, #9e1254 100%)";

            return (
              <div
                key={m.id}
                style={m.done ? { backgroundImage: doneGradient } : undefined}
                className={
                  m.done
                    ? "flex flex-col items-center justify-center rounded-2xl border border-amber-200/50 px-2 py-3.5 text-center text-white dark:border-sky-300/45"
                    : "flex flex-col items-center justify-center rounded-2xl border border-pink-200/90 bg-white px-2 py-3.5 text-center text-[#5c1636] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100"
                }
              >
                <div
                  className={
                    m.done
                      ? "grid h-8 w-8 place-items-center rounded-full bg-white/20 text-amber-200 dark:bg-sky-950/70 dark:text-amber-300"
                      : "grid h-8 w-8 place-items-center rounded-full bg-[#ffe4ef] text-[#db1468] dark:bg-slate-800 dark:text-sky-300"
                  }
                >
                  <Award className="h-4 w-4" />
                </div>
                <p className="mt-2 line-clamp-1 text-[11px] font-bold">{m.title}</p>
                <span
                  className={
                    m.done
                      ? "mt-0.5 text-[10px] font-semibold tabular-nums text-amber-100 dark:text-sky-200"
                      : "mt-0.5 text-[10px] font-semibold tabular-nums text-[#9e1254] dark:text-slate-300"
                  }
                >
                  {m.cur}/{m.goal}
                </span>
                <div
                  className={
                    m.done
                      ? "mt-2 h-1.5 w-4/5 overflow-hidden rounded-full bg-white/25 dark:bg-slate-950/70"
                      : "mt-2 h-1.5 w-4/5 overflow-hidden rounded-full bg-pink-100 dark:bg-slate-800"
                  }
                >
                  <div
                    className={
                      m.done
                        ? "h-full rounded-full bg-amber-200 dark:bg-amber-300"
                        : "h-full rounded-full bg-[#db1468] dark:bg-sky-400"
                    }
                    style={{ width: `${Math.max(m.cur > 0 ? 18 : 6, pct)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="px-4 pt-3 divide-y divide-pink-200/70 dark:divide-slate-800">
          {attempts.length === 0 ? (
            <div className="py-8 text-center">
              <Flame className="mx-auto h-5 w-5 text-[#db1468] dark:text-amber-300" />
              <p className="mt-2 text-xs font-semibold text-[#3b0720] dark:text-slate-100">
                No activity yet
              </p>
              <Link
                to="/practice"
                className="mt-2 inline-block text-xs font-bold text-[#9e1254] underline dark:text-sky-300"
              >
                Try a quiz →
              </Link>
            </div>
          ) : (
            attempts.slice(0, 6).map((a, idx) => (
              <div key={idx} className="flex items-center justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#3b0720] dark:text-slate-100">
                    {a.quiz_title}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1 text-[10px] text-[#831843] dark:text-slate-400">
                    <Clock className="h-3 w-3" />
                    <span>{a.percent}% accuracy</span>
                  </p>
                </div>
                <span className="shrink-0 text-xs font-extrabold tabular-nums text-[#9e1254] dark:text-amber-300">
                  +{a.xp_earned} XP
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
