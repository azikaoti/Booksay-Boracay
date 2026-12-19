import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  CalendarDays,
  Flame,
  GraduationCap,
  Hourglass,
  Layers,
  Mountain,
  Pencil,
  Sparkles,
  Star,
  Target,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import StudentSignInCard from "@/components/StudentSignInCard";
import Glyph from "@/components/Glyph";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loadDecks, subscribeDecks } from "@/data/decksStore";
import {
  loadPlayerState,
  subscribePlayerState,
  updateProfileInfo,
  simulateNextDayStreak,
} from "@/data/progressStore";
import { cn } from "@/lib/utils";
import PageBubbles from "@/components/PageBubbles";
import MinimalStarDots from "@/components/MinimalStarDots";
import AppBubblesOverlay from "@/components/AppBubblesOverlay";

function compressPhotoFile(file, maxSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = maxSize;
        canvas.height = maxSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        const side = Math.min(img.width, img.height);
        const sx = Math.max(0, (img.width - side) / 2);
        const sy = Math.max(0, (img.height - side) / 2);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, maxSize, maxSize);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

const AVATARS = ["🌴", "🌊", "⛵", "☀️", "🐚", "🌺", "🐢", "🐠", "🦀", "🥥", "🌅", "🏝️"];

const prettyDate = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const BADGES = [
  { key: "spark", label: "First Flame", icon: Flame, current: (p) => p.streak || 0, target: 1, test: (p) => (p.streak || 0) >= 1 },
  { key: "week", label: "Week Warrior", icon: CalendarDays, current: (p) => p.best_streak || 0, target: 7, test: (p) => (p.best_streak || 0) >= 7 },
  { key: "month", label: "Unstoppable", icon: Mountain, current: (p) => p.best_streak || 0, target: 30, test: (p) => (p.best_streak || 0) >= 30 },
  { key: "quiz", label: "Quiz Whiz", icon: Target, current: (p) => p.quizzes_taken || 0, target: 10, test: (p) => (p.quizzes_taken || 0) >= 10 },
  { key: "cards", label: "Card Shark", icon: Layers, current: (p) => p.cards_mastered || 0, target: 25, test: (p) => (p.cards_mastered || 0) >= 25 },
  { key: "xp", label: "Rising Star", icon: Star, current: (p) => p.xp || 0, target: 500, test: (p) => (p.xp || 0) >= 500 },
  { key: "scholar", label: "Scholar", icon: GraduationCap, current: (p) => p.xp || 0, target: 2000, test: (p) => (p.xp || 0) >= 2000 },
];

function countMasteredCards() {
  return loadDecks().reduce((total, deck) => total + (Number(deck.mastered_count) || 0), 0);
}

export default function Profile() {
  const [playerState, setPlayerState] = useState(() => loadPlayerState());
  const [masteredCards, setMasteredCards] = useState(() => countMasteredCards());
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(playerState.profile.display_name);
  const [avatar, setAvatar] = useState(playerState.profile.avatar);
  const [title, setTitle] = useState(playerState.profile.title);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setPlayerState(loadPlayerState());
    setMasteredCards(countMasteredCards());
    const unsubPlayer = subscribePlayerState(setPlayerState);
    const unsubDecks = subscribeDecks(() => setMasteredCards(countMasteredCards()));
    return () => {
      unsubPlayer();
      unsubDecks();
    };
  }, []);

  const profile = {
    ...playerState.profile,
    cards_mastered: Math.max(playerState.profile.cards_mastered || 0, masteredCards),
    quizzes_taken: Math.max(playerState.profile.quizzes_taken || 0, (playerState.attempts || []).length),
  };
  const attempts = playerState.attempts || [];

  useEffect(() => {
    setName(profile.display_name || "");
    setAvatar(profile.avatar || "🌴");
    setTitle(profile.title || "");
  }, [profile.display_name, profile.avatar, profile.title]);

  const save = async () => {
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      const updated = updateProfileInfo({
        display_name: name.trim() || profile.display_name,
        avatar,
        title: title.trim() || profile.title,
      });
      setPlayerState(updated);
      setOpen(false);
      toast.success("Profile updated");
    } catch {
      toast.error("Could not save your profile.");
    } finally {
      setSaving(false);
    }
  };

  const xp = profile.xp || 0;
  const level = Math.floor(xp / 100) + 1;
  const levelPct = xp % 100;

  const stats = [
    { icon: Flame, label: "Streak", value: `${profile.streak || 0}d` },
    { icon: Sparkles, label: "XP", value: xp },
    { icon: Target, label: "Accuracy", value: `${profile.accuracy || 0}%` },
    { icon: Hourglass, label: "Focus", value: `${profile.focus_minutes || 0}m` },
  ];

  return (
    <div className="sb-rise min-h-full bg-[#fff0f6] pb-8 dark:bg-[#050f29]">
      <MinimalStarDots />
      <PageBubbles />
      <AppBubblesOverlay />
      <PageHeader
        title="Profile"
        subtitle="Your progress so far"
        back="/"
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <button
                type="button"
                aria-label="Edit profile"
                className="sb-press grid h-9 w-9 place-items-center rounded-full border border-pink-300 bg-[#ffd4e5] text-[#c2185b] dark:border-amber-300/30 dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:text-amber-300"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] rounded-[24px] border-pink-300 bg-[#fff5f9] dark:border-sky-400/25 dark:bg-[#07163a]">
              <DialogHeader>
                <DialogTitle className="text-left text-base">Edit profile</DialogTitle>
              </DialogHeader>
              <div className="space-y-2.5">
                <div>
                  <Label className="text-[11px]">Display name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 h-9 rounded-xl border-pink-300 bg-white dark:border-sky-400/20 dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 h-9 rounded-xl border-pink-300 bg-white dark:border-sky-400/20 dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50"
                    placeholder="Curious Explorer"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Label className="text-[11px]">Avatar or photo</Label>
                    <label className="sb-press cursor-pointer rounded-full border border-pink-300 bg-[#ffd4e5] px-2.5 py-1 text-[10px] font-bold text-[#c2185b] dark:border-amber-300/30 dark:bg-[#0c2661] dark:text-amber-300">
                      Upload photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = "";
                          if (!file) return;
                          try {
                            const dataUrl = await compressPhotoFile(file);
                            setAvatar(dataUrl);
                            toast.success("Photo selected — tap Save changes");
                          } catch {
                            toast.error("Could not load that image.");
                          }
                        }}
                      />
                    </label>
                  </div>
                  <div className="mt-1 grid grid-cols-6 gap-2">
                    {AVATARS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAvatar(a)}
                        className={cn(
                          "grid h-9 place-items-center rounded-xl border text-lg",
                          avatar === a
                            ? "border-[#c2185b] bg-[#ff1e7a] text-white dark:border-amber-300 dark:bg-amber-400 dark:text-slate-950"
                            : "border-pink-300 bg-white text-foreground dark:border-sky-400/20 dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:text-sky-100",
                        )}
                      >
                        <Glyph value={a} className="h-4 w-4" />
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={save}
                  disabled={saving}
                  className="sb-press w-full rounded-2xl border border-[#b0124d] bg-[#ff1e7a] py-2.5 text-[13px] font-bold text-white disabled:opacity-50 dark:border-amber-300 dark:bg-amber-400 dark:text-slate-950"
                >
                  Save changes
                </button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="px-5 pt-5 sb-stagger">
        <div className="mb-4">
          <StudentSignInCard onSessionChange={() => setPlayerState(loadPlayerState())} />
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-amber-300/75 bg-gradient-to-br from-[#d91468] via-[#a81154] to-[#6e0b43] p-5 text-center text-white shadow-[0_14px_30px_-14px_rgba(217,20,104,0.8),inset_0_1px_0_rgba(255,255,255,0.4)] dark:border-sky-400/22 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_12%,rgba(253,224,71,0.22),rgba(255,255,255,0.12)_45%,transparent_72%)] dark:bg-none"
          />
          <div className="relative z-10 mx-auto grid h-20 w-20 place-items-center rounded-[24px] border border-amber-200/75 bg-gradient-to-br from-[#780836] to-[#4b0522] text-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.35)] dark:border-sky-400/35 dark:bg-gradient-to-br dark:from-[#0f357a] dark:to-[#081d4a] dark:text-sky-200 dark:shadow-[0_0_16px_rgba(56,189,248,0.28)]">
            <Glyph value={profile.avatar} className="h-9 w-9" />
          </div>
          <h2 className="relative z-10 mt-3 text-lg font-bold text-white dark:text-sky-50">{profile.display_name}</h2>
          <p className="relative z-10 text-[11.5px] font-semibold text-amber-200 dark:text-amber-300">{profile.title}</p>
          <p className="relative z-10 mt-1 text-[11px] text-pink-100/90 dark:text-sky-200/70">
            Level {level} · {xp} XP total
          </p>
          <div className="relative z-10 mt-3 h-2.5 overflow-hidden rounded-full border border-amber-200/60 bg-[#470521]/85 p-[1px] dark:border-sky-300/25 dark:bg-sky-950">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 shadow-[0_0_10px_rgba(253,224,71,0.7)] transition-all duration-300 dark:bg-amber-400 dark:shadow-none"
              style={{ width: `${levelPct}%` }}
            />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-[18px] border border-amber-300/65 bg-gradient-to-br from-[#c91463] to-[#87104b] p-2.5 text-center text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none"
            >
              <s.icon className="mx-auto h-3.5 w-3.5 text-amber-300 dark:text-amber-300" />
              <p className="mt-1 truncate text-[12px] font-bold text-white dark:text-sky-50">{s.value}</p>
              <p className="text-[8.5px] uppercase tracking-wide text-amber-100/85 dark:text-sky-200/70">{s.label}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 text-[13px] font-bold">Badges</h2>
        <div className="mt-2 grid grid-cols-4 gap-2 sb-stagger">
          {BADGES.map((badge) => {
            const cur = Math.min(badge.target, badge.current(profile));
            const earned = badge.test(profile);
            return (
              <div
                key={badge.key}
                className={cn(
                  "rounded-[18px] border p-2 text-center transition-all",
                  earned
                    ? "border-amber-200/85 bg-gradient-to-br from-[#d91468] to-[#7c0b43] text-white shadow-[0_0_16px_-4px_rgba(251,191,36,0.55)] dark:border-amber-300/35 dark:bg-[#0c2661]"
                    : "border-dashed border-pink-300/90 bg-gradient-to-br from-[#fff5f9] to-[#ffe4ef] text-[#7c1d4c] opacity-80 dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50/60",
                )}
              >
                <badge.icon
                  className={cn(
                    "mx-auto h-4 w-4",
                    earned ? "text-amber-300" : "text-[#c2185b]/70 dark:text-sky-300/70",
                  )}
                />
                <p className="mt-0.5 text-[8.5px] font-bold leading-tight">{badge.label}</p>
                <p
                  className={cn(
                    "mt-0.5 text-[8px] font-semibold tabular-nums",
                    earned ? "text-amber-200 dark:text-amber-300" : "text-[#8e2458]/75 dark:text-sky-200/70",
                  )}
                >
                  {cur}/{badge.target}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-[13px] font-bold">Recent quizzes</h2>
          <Link to="/practice" className="text-[11px] font-semibold text-[#c2185b] dark:text-amber-300">
            Practice
          </Link>
        </div>
        <div className="mt-2 space-y-1.5">
          {attempts.map((a) => (
            <div
              key={a.id}
              className="flex items-center gap-2.5 rounded-2xl border border-amber-300/65 bg-gradient-to-r from-[#c91463] via-[#9e1254] to-[#6d0d46] p-2.5 text-white shadow-[0_8px_18px_-12px_rgba(201,20,99,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl border border-amber-200/70 bg-gradient-to-br from-amber-300 to-yellow-200 text-[11px] font-extrabold text-[#470623] dark:border-amber-300/30 dark:bg-[#0c2661] dark:text-amber-300">
                {a.percent}%
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-white dark:text-sky-50">{a.quiz_title}</p>
                <p className="text-[9.5px] text-pink-100/85 dark:text-sky-200/70">
                  {a.correct}/{a.total} correct · {prettyDate(a.created_date)}
                </p>
              </div>
              <span className="shrink-0 rounded-full border border-amber-200/50 bg-amber-300/15 px-2 py-0.5 text-[10.5px] font-bold text-amber-200 dark:text-amber-300">
                +{a.xp_earned}
              </span>
            </div>
          ))}
          {attempts.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-pink-300 bg-white/70 p-3 text-center text-[11px] text-muted-foreground dark:border-sky-400/20 dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50/60">
              No quizzes yet. Finish a lesson to start your record.
            </p>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: "Cards mastered", value: profile.cards_mastered || 0 },
            { label: "Focus minutes", value: profile.focus_minutes || 0 },
            {
              label: "Best streak",
              value: `${profile.best_streak || 0}d`,
              onClick: () => {
                const next = simulateNextDayStreak();
                setPlayerState(next);
                toast.success(`Streak advanced to ${next.profile.streak}d`);
              },
            },
          ].map((s) => (
            <div
              key={s.label}
              onClick={s.onClick}
              role={s.onClick ? "button" : undefined}
              className={cn(
                "rounded-[18px] border border-amber-300/65 bg-gradient-to-br from-[#b5145b] to-[#6e0b43] p-2.5 text-center text-white shadow-[0_8px_18px_-12px_rgba(181,20,91,0.75)] dark:border-sky-400/20 dark:bg-[#081a45] dark:bg-none dark:text-sky-50 dark:shadow-none",
                s.onClick && "sb-press cursor-pointer",
              )}
            >
              <p className="text-[13px] font-bold text-white dark:text-sky-50">{s.value}</p>
              <p className="text-[8.5px] uppercase tracking-wide text-amber-100/85 dark:text-sky-200/70">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}