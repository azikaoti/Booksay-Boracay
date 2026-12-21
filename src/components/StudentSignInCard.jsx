import { useEffect, useState } from "react";
import { Cloud, CloudOff, LogIn, LogOut, RefreshCw, UserCheck } from "lucide-react";
import { getAuth, getRedirectResult } from "firebase/auth";
import { getApps, initializeApp } from "firebase/app";
import { loadStudentSession, signInStudent, signOutStudent } from "@/data/progressStore";
import { getCloudSyncStatus, signInWithGmailAndSync } from "@/lib/firebaseCloudSync";

const GRADE_OPTIONS = [
  { value: "7", label: "Grade 7 (JHS)" },
  { value: "8", label: "Grade 8 (JHS)" },
  { value: "9", label: "Grade 9 (JHS)" },
  { value: "10", label: "Grade 10 (JHS)" },
  { value: "11", label: "Grade 11 (SHS)" },
  { value: "12", label: "Grade 12 (SHS)" },
];

export default function StudentSignInCard({ onSessionChange }) {
  const [session, setSession] = useState(() => loadStudentSession());
  const [name, setName] = useState(() => loadStudentSession()?.name || "");
  const [grade, setGrade] = useState(() => {
    const saved = String(loadStudentSession()?.grade || "7");
    return GRADE_OPTIONS.some((g) => g.value === saved) ? saved : "7";
  });
  const [section, setSection] = useState(() => loadStudentSession()?.section || "");
  const [error, setError] = useState("");
  const [syncStatus, setSyncStatus] = useState(() => getCloudSyncStatus());
  const [syncBanner, setSyncBanner] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const refreshStatus = () => setSyncStatus(getCloudSyncStatus());
    refreshStatus();
    window.addEventListener("online", refreshStatus);
    window.addEventListener("offline", refreshStatus);

    const env = import.meta.env || {};
    if (env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID) {
      try {
        const app = getApps().length
          ? getApps()[0]
          : initializeApp({
              apiKey: env.VITE_FIREBASE_API_KEY,
              authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
              projectId: env.VITE_FIREBASE_PROJECT_ID,
              storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
              messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
              appId: env.VITE_FIREBASE_APP_ID,
            });
        const auth = getAuth(app);
        getRedirectResult(auth)
          .then((res) => {
            if (res?.user) {
              handleGmailSync();
            }
          })
          .catch(() => {});
      } catch {}
    }

    return () => {
      window.removeEventListener("online", refreshStatus);
      window.removeEventListener("offline", refreshStatus);
    };
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your student name.");
      return;
    }
    setError("");
    const next = signInStudent({ name, grade, section });
    setSession(next);
    if (typeof onSessionChange === "function") onSessionChange(next);
  }

  function handleSignOut() {
    signOutStudent();
    setSession(null);
    if (typeof onSessionChange === "function") onSessionChange(null);
  }

  async function handleGmailSync() {
    setIsSyncing(true);
    setSyncBanner("");
    try {
      const res = await signInWithGmailAndSync();
      setSyncStatus(getCloudSyncStatus());
      setSyncBanner(res?.message || "");
      if (res?.ok && res?.restoredFromCloud && typeof onSessionChange === "function") {
        onSessionChange(loadStudentSession());
      }
    } finally {
      setIsSyncing(false);
    }
  }

  const canSyncGmail = syncStatus.online && syncStatus.configured && !isSyncing;

  return (
    <div className="rounded-[24px] border border-border bg-card p-4 shadow-sm dark:border-sky-400/22 dark:bg-[radial-gradient(120%_100%_at_0%_0%,rgba(14,116,214,0.28)_0%,rgba(7,23,64,0.94)_55%,rgba(5,15,42,0.98)_100%)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-secondary text-primary dark:bg-amber-400 dark:text-slate-950 dark:shadow-[0_0_16px_rgba(251,191,36,0.34)]">
            <UserCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-bold">Student Sign In</p>
            <p className="text-[11px] text-muted-foreground">
              {session
                ? `Signed in as ${session.name} · Grade ${session.grade}${session.section ? ` (${session.section})` : ""}`
                : "Sign in to save your student name and grade (Grades 7–12)"}
            </p>
          </div>
        </div>
        {session ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="sb-press inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground dark:border-sky-400/20 dark:bg-[#05102b] dark:text-sky-200/75 dark:hover:border-amber-300/40 dark:hover:text-amber-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        ) : null}
      </div>

      <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
        <div>
          <label className="block text-[11px] font-semibold text-muted-foreground">Student Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Mia Santos"
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary dark:border-sky-400/20 dark:bg-[#05102b] dark:text-sky-50 dark:focus:border-amber-400"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground">Grade (JHS–SHS)</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary dark:border-sky-400/20 dark:bg-[#05102b] dark:text-sky-50 dark:focus:border-amber-400"
            >
              {GRADE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground">Section (Optional)</label>
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="e.g. Boracay 9-A"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary dark:border-sky-400/20 dark:bg-[#05102b] dark:text-sky-50 dark:focus:border-amber-400"
            />
          </div>
        </div>

        {error ? <p className="text-[11px] font-medium text-destructive">{error}</p> : null}

        <button
          type="submit"
          className="sb-press inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white border border-amber-300/60 shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] px-4 py-2 text-[12.5px] font-bold text-primary-foreground dark:bg-amber-400 dark:text-slate-950 dark:shadow-[0_0_18px_rgba(251,191,36,0.34)]"
        >
          <LogIn className="h-3.5 w-3.5" />
          {session ? "Update Student Sign In" : "Sign In as Student"}
        </button>
      </form>

      <div className="mt-3.5 rounded-2xl border border-border bg-background/70 p-3 dark:border-sky-400/18 dark:bg-[#05102b]/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            {syncStatus.online ? (
              <Cloud className="h-3.5 w-3.5 shrink-0 text-primary dark:text-amber-300" />
            ) : (
              <CloudOff className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            <span>{syncStatus.message}</span>
          </div>
        </div>

        {syncStatus.lastSyncedAt ? (
          <p className="mt-1 text-[10.5px] text-muted-foreground">
            Last backup: {new Date(syncStatus.lastSyncedAt).toLocaleString()}
          </p>
        ) : null}

        {syncBanner ? (
          <p className="mt-1.5 text-[11px] font-medium text-foreground">{syncBanner}</p>
        ) : null}

        <button
          type="button"
          onClick={handleGmailSync}
          disabled={!canSyncGmail}
          className="sb-press mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-[12px] font-semibold transition-colors hover:border-amber-300/45 disabled:cursor-not-allowed disabled:opacity-50 dark:border-sky-400/25 dark:bg-[#081a45] dark:text-sky-100"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`} />
          {isSyncing ? "Syncing with Gmail..." : "Sync Progress with Gmail"}
        </button>
      </div>
    </div>
  );
}
