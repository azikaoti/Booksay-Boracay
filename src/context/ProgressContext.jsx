import { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "booksay_boracay_progress_v1";

const DEFAULT_PROGRESS = {
  xp: 180,
  streak: 3,
  ownedItems: [],
  quests: [
    { id: "q1", title: "Finish 1 lesson", progress: 1, target: 1, xp_reward: 25 },
    { id: "q2", title: "Master 5 flashcards", progress: 3, target: 5, xp_reward: 20 },
    { id: "q3", title: "Play a word game", progress: 0, target: 1, xp_reward: 15 },
  ],
};

const ProgressContext = createContext(null);

function loadProgress() {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    return {
      xp: typeof parsed.xp === "number" ? parsed.xp : DEFAULT_PROGRESS.xp,
      streak: typeof parsed.streak === "number" ? parsed.streak : DEFAULT_PROGRESS.streak,
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
      quests: Array.isArray(parsed.quests) && parsed.quests.length ? parsed.quests : DEFAULT_PROGRESS.quests,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(loadProgress);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const awardXp = useCallback((amount, questId) => {
    setState((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp + (Number(amount) || 0)),
      quests: questId
        ? prev.quests.map((q) =>
            q.id === questId ? { ...q, progress: Math.min(q.target, (q.progress || 0) + 1) } : q
          )
        : prev.quests,
    }));
  }, []);

  const spendXp = useCallback((amount) => {
    let ok = false;
    setState((prev) => {
      if (prev.xp < amount) return prev;
      ok = true;
      return { ...prev, xp: prev.xp - amount };
    });
    return ok;
  }, []);

  const purchaseItem = useCallback((itemId, cost) => {
    let status = { ok: false, reason: "insufficient_xp" };
    setState((prev) => {
      if (prev.ownedItems.includes(itemId)) {
        status = { ok: false, reason: "already_owned" };
        return prev;
      }
      if (prev.xp < cost) {
        status = { ok: false, reason: "insufficient_xp" };
        return prev;
      }
      status = { ok: true };
      return {
        ...prev,
        xp: prev.xp - cost,
        ownedItems: [...prev.ownedItems, itemId],
      };
    });
    return status;
  }, []);

  return (
    <ProgressContext.Provider value={{ ...state, awardXp, spendXp, purchaseItem }}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
