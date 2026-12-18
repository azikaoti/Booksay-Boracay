import { useState } from "react";
import { LogIn, LogOut, UserCheck } from "lucide-react";
import { loadStudentSession, signInStudent, signOutStudent } from "@/data/progressStore";

export default function StudentSignInCard({ onSessionChange }) {
  const [session, setSession] = useState(() => loadStudentSession());
  const [name, setName] = useState(() => loadStudentSession()?.name || "");
  const [grade, setGrade] = useState(() => loadStudentSession()?.grade || "1");
  const [section, setSection] = useState(() => loadStudentSession()?.section || "");
  const [error, setError] = useState("");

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

  return (
    <div className="rounded-[24px] border border-border bg-card p-4 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-2xl bg-secondary text-primary">
            <UserCheck className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-bold">Student Sign In</p>
            <p className="text-[11px] text-muted-foreground">
              {session
                ? `Signed in as ${session.name} · Grade ${session.grade}${session.section ? ` (${session.section})` : ""}`
                : "Sign in to save your student name and grade"}
            </p>
          </div>
        </div>
        {session ? (
          <button
            type="button"
            onClick={handleSignOut}
            className="sb-press inline-flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-1.5 text-[11px] font-semibold text-muted-foreground hover:text-foreground"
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
            className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground">Grade</label>
            <select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary"
            >
              <option value="1">Grade 1</option>
              <option value="2">Grade 2</option>
              <option value="3">Grade 3</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-muted-foreground">Section (Optional)</label>
            <input
              type="text"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              placeholder="e.g. Boracay A"
              className="mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-[12.5px] outline-none focus:border-primary"
            />
          </div>
        </div>

        {error ? <p className="text-[11px] font-medium text-destructive">{error}</p> : null}

        <button
          type="submit"
          className="sb-press inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-[12.5px] font-bold text-primary-foreground"
        >
          <LogIn className="h-3.5 w-3.5" />
          {session ? "Update Student Sign In" : "Sign In as Student"}
        </button>
      </form>
    </div>
  );
}
