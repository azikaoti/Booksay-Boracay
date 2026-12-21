import { useState } from "react";
import { BookOpen, ArrowRight } from "lucide-react";

const SESSION_KEY = "sb-active-account";

export function loadActiveAccount() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveActiveAccount(account) {
  try {
    if (!account) {
      window.localStorage.removeItem(SESSION_KEY);
    } else {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(account));
    }
  } catch {}
}

export default function SignInGate({ onSignedIn, children }) {
  const [account, setAccount] = useState(() => loadActiveAccount());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  if (account) {
    return children;
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) {
      setError("Isueat anay ro imo pangaean ag email.");
      return;
    }
    const nextAccount = {
      id: cleanEmail.toLowerCase(),
      display_name: cleanName,
      email: cleanEmail,
      role: "student",
    };
    saveActiveAccount(nextAccount);
    setAccount(nextAccount);
    setError("");
    onSignedIn?.(nextAccount);
  };

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#fff0f6] p-5 text-[#1f1224] dark:bg-[#050f29] dark:text-sky-50">
      <div className="w-full max-w-[360px]">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#b80d4f] text-white dark:bg-amber-400 dark:text-slate-950">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#b80d4f] dark:text-amber-300">
              Boracay JHS Reading
            </p>
            <h1 className="text-xl font-extrabold tracking-tight">Booksay Boracay</h1>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#6b344b] dark:text-sky-200/75">
          Mag-sulod anay para ma-save ro imo streak, flashcards, ag score iya sa device.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-5 space-y-3 rounded-2xl border border-pink-200 bg-white p-4 shadow-sm dark:border-sky-400/20 dark:bg-[#081a45]"
        >
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#7a3b55] dark:text-sky-200/80">
              Student Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Juan Dela Cruz"
              className="mt-1 w-full rounded-lg border border-pink-200 bg-[#fff8fb] px-3 py-2 text-sm outline-none focus:border-[#b80d4f] dark:border-sky-400/20 dark:bg-[#050f29] dark:text-sky-50"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wide text-[#7a3b55] dark:text-sky-200/80">
              School or Personal Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="juan@school.edu.ph"
              className="mt-1 w-full rounded-lg border border-pink-200 bg-[#fff8fb] px-3 py-2 text-sm outline-none focus:border-[#b80d4f] dark:border-sky-400/20 dark:bg-[#050f29] dark:text-sky-50"
            />
          </div>
          {error ? <p className="text-xs font-semibold text-[#c2185b] dark:text-amber-300">{error}</p> : null}
          <button
            type="submit"
            className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#b80d4f] py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-95 dark:bg-amber-400 dark:text-slate-950"
          >
            Mag-umpisa Basa <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
