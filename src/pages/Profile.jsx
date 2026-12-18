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
import Glyph from "@/components/Glyph";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const AVATARS = ["🌴", "🌊", "⛵", "☀️", "🐚", "🌺", "🐢", "🐠", "🦀", "🥥", "🌅", "🏝️"];

const prettyDate = (value) => {
  if (!value) return "Recently";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

const BADGES = [
  { key: "spark", label: "First Flame", icon: Flame, test: (p) => (p.streak || 0) >= 1 },
  { key: "week", label: "Week Warrior", icon: CalendarDays, test: (p) => (p.best_streak || 0) >= 7 },
  { key: "month", label: "Unstoppable", icon: Mountain, test: (p) => (p.best_streak || 0) >= 30 },
  { key: "quiz", label: "Quiz Whiz", icon: Target, test: (p) => (p.quizzes_taken || 0) >= 10 },
  { key: "cards", label: "Card Shark", icon: Layers, test: (p) => (p.cards_mastered || 0) >= 25 },
  { key: "xp", label: "Rising Star", icon: Star, test: (p) => (p.xp || 0) >= 500 },
  { key: "scholar", label: "Scholar", icon: GraduationCap, test: (p) => (p.xp || 0) >= 2000 },
];

const INITIAL_PROFILE = {
  id: "local-player",
  display_name: "Boracay Learner",
  title: "Island Explorer",
  avatar: "🌴",
  streak: 3,
  best_streak: 7,
  xp: 180,
  accuracy: 88,
  focus_minutes: 24,
  quizzes_taken: 2,
  cards_mastered: 12,
};

const SAMPLE_ATTEMPTS = [
  {
    id: "att-1",
    quiz_title: "White Beach Greetings",
    percent: 90,
    correct: 9,
    total: 10,
    xp_earned: 30,
    created_date: "2026-12-16T10:00:00Z",
  },
  {
    id: "att-2",
    quiz_title: "Market & Boat Phrases",
    percent: 85,
    correct: 17,
    total: 20,
    xp_earned: 40,
    created_date: "2026-12-18T08:30:00Z",
  },
];


function useSyncedXp(fallbackXp = 180) {
  const readXp = () => {
    try {
      const raw = window.localStorage.getItem("booksay_boracay_shop_state_v1");
      if (!raw) return fallbackXp;
      const parsed = JSON.parse(raw);
      return typeof parsed.xp === "number" ? parsed.xp : fallbackXp;
    } catch {
      return fallbackXp;
    }
  };
  const [syncedXp, setSyncedXp] = React.useState(readXp);
  React.useEffect(() => {
    const update = () => setSyncedXp(readXp());
    window.addEventListener("booksay-shop-updated", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("booksay-shop-updated", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return syncedXp;
}

export default function Profile() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [attempts] = useState(SAMPLE_ATTEMPTS);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(INITIAL_PROFILE.display_name);
  const [avatar, setAvatar] = useState(INITIAL_PROFILE.avatar);
  const [title, setTitle] = useState(INITIAL_PROFILE.title);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(profile.display_name || "");
    setAvatar(profile.avatar || "🌴");
    setTitle(profile.title || "");
  }, [profile]);

  const save = async () => {
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      setProfile((prev) => ({
        ...prev,
        display_name: name.trim() || prev.display_name,
        avatar,
        title: title.trim() || prev.title,
      }));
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
    <div className="pb-8">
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
                className="sb-press grid h-9 w-9 place-items-center rounded-full border border-border bg-card"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] rounded-[28px]">
              <DialogHeader>
                <DialogTitle className="text-left text-base">Edit profile</DialogTitle>
              </DialogHeader>
              <div className="space-y-2.5">
                <div>
                  <Label className="text-[11px]">Display name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 h-9 rounded-xl" />
                </div>
                <div>
                  <Label className="text-[11px]">Title</Label>
                  <Input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="mt-1 h-9 rounded-xl"
                    placeholder="Curious Explorer"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Avatar</Label>
                  <div className="mt-1 grid grid-cols-6 gap-2">
                    {AVATARS.map((a) => (
                      <button
                        key={a}
                        type="button"
                        onClick={() => setAvatar(a)}
                        className={cn(
                          "grid h-9 place-items-center rounded-xl border text-lg",
                          avatar === a ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-foreground",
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
                  className="sb-press w-full rounded-2xl bg-primary py-2.5 text-[13px] font-bold text-primary-foreground disabled:opacity-50"
                >
                  Save changes
                </button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      <div className="px-5 pt-5">
        <div className="rounded-[28px] border border-border bg-card p-5 text-center">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-[28px] bg-secondary text-primary ring-1 ring-border">
            <Glyph value={profile.avatar} className="h-9 w-9" />
          </div>
          <h2 className="mt-3 text-lg font-bold">{profile.display_name}</h2>
          <p className="text-[11.5px] font-medium text-primary">{profile.title}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Level {level} · {xp} XP total
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-primary" style={{ width: `${levelPct}%` }} />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-[18px] border border-border bg-card p-2.5 text-center">
              <s.icon className="mx-auto h-3.5 w-3.5 text-primary" />
              <p className="mt-1 truncate text-[12px] font-bold">{s.value}</p>
              <p className="text-[8.5px] uppercase tracking-wide text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-6 text-[13px] font-bold">Badges</h2>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {BADGES.map((badge) => {
            const earned = badge.test(profile);
            return (
              <div
                key={badge.key}
                className={cn(
                  "rounded-[18px] border p-2 text-center",
                  earned ? "border-primary/40 bg-primary/5" : "border-dashed border-border bg-card/50 opacity-60",
                )}
              >
                <badge.icon className={cn("mx-auto h-4 w-4", earned ? "text-primary" : "text-muted-foreground")} />
                <p className="mt-0.5 text-[8.5px] font-bold leading-tight">{badge.label}</p>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-[13px] font-bold">Recent quizzes</h2>
          <Link to="/" className="text-[11px] font-semibold text-primary">
            Practice
          </Link>
        </div>
        <div className="mt-2 space-y-1.5">
          {attempts.map((a) => (
            <div key={a.id} className="flex items-center gap-2.5 rounded-2xl border border-border bg-card p-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-secondary text-[11px] font-bold">{a.percent}%</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold">{a.quiz_title}</p>
                <p className="text-[9.5px] text-muted-foreground">
                  {a.correct}/{a.total} correct · {prettyDate(a.created_date)}
                </p>
              </div>
              <span className="shrink-0 text-[10.5px] font-bold text-primary">+{a.xp_earned}</span>
            </div>
          ))}
          {attempts.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-3 text-center text-[11px] text-muted-foreground">
              No quizzes yet. Finish a lesson to start your record.
            </p>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          {[
            { label: "Cards mastered", value: profile.cards_mastered || 0 },
            { label: "Focus minutes", value: profile.focus_minutes || 0 },
            { label: "Best streak", value: `${profile.best_streak || 0}d` },
          ].map((s) => (
            <div key={s.label} className="rounded-[18px] bg-secondary/60 p-2.5 text-center">
              <p className="text-[13px] font-bold">{s.value}</p>
              <p className="text-[8.5px] uppercase tracking-wide text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
