import { createContext, useCallback, useContext, useEffect, useState } from "react";

const STORAGE_KEY = "booksay_boracay_progress_v1";

const DEFAULT_FOCUS = {
  isRunning: false,
  durationMinutes: 25,
  remainingSec: 25 * 60,
  endAt: null,
  goal: "Review notes",
};

const DEFAULT_PROGRESS = {
  xp: 180,
  streak: 3,
  focusMinutes: 24,
  completedBlocks: 1,
  ownedItems: [],
  quests: [
    { id: "q1", title: "Finish 1 lesson", progress: 1, target: 1, xp_reward: 25 },
    { id: "q2", title: "Master 5 flashcards", progress: 3, target: 5, xp_reward: 20 },
    { id: "q3", title: "Play a word game", progress: 0, target: 1, xp_reward: 15 },
  ],
  focusSession: DEFAULT_FOCUS,
};

const ProgressContext = createContext(null);

function loadProgress() {
  if (typeof window === "undefined") return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw);
    const fs = parsed.focusSession || DEFAULT_FOCUS;
    return {
      xp: typeof parsed.xp === "number" ? parsed.xp : DEFAULT_PROGRESS.xp,
      streak: typeof parsed.streak === "number" ? parsed.streak : DEFAULT_PROGRESS.streak,
      focusMinutes:
        typeof parsed.focusMinutes === "number"
          ? parsed.focusMinutes
          : DEFAULT_PROGRESS.focusMinutes,
      completedBlocks:
        typeof parsed.completedBlocks === "number"
          ? parsed.completedBlocks
          : DEFAULT_PROGRESS.completedBlocks,
      ownedItems: Array.isArray(parsed.ownedItems) ? parsed.ownedItems : [],
      quests:
        Array.isArray(parsed.quests) && parsed.quests.length
          ? parsed.quests
          : DEFAULT_PROGRESS.quests,
      focusSession: {
        isRunning: Boolean(fs.isRunning),
        durationMinutes:
          typeof fs.durationMinutes === "number" ? fs.durationMinutes : 25,
        remainingSec:
          typeof fs.remainingSec === "number" ? fs.remainingSec : 25 * 60,
        endAt: typeof fs.endAt === "number" ? fs.endAt : null,
        goal: typeof fs.goal === "string" && fs.goal ? fs.goal : "Review notes",
      },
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
            q.id === questId
              ? { ...q, progress: Math.min(q.target, (q.progress || 0) + 1) }
              : q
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

  const setFocusSession = useCallback((updater) => {
    setState((prev) => {
      const nextSession =
        typeof updater === "function" ? updater(prev.focusSession) : updater;
      return {
        ...prev,
        focusSession: {
          ...prev.focusSession,
          ...nextSession,
        },
      };
    });
  }, []);

  const completeFocusBlock = useCallback((mins, xpAmount) => {
    const validMins = Math.max(1, Number(mins) || 0);
    const earned = Math.max(0, Number(xpAmount) || 0);
    setState((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp + earned),
      focusMinutes: (prev.focusMinutes || 0) + validMins,
      completedBlocks: (prev.completedBlocks || 0) + 1,
      focusSession: {
        ...prev.focusSession,
        isRunning: false,
        endAt: null,
        remainingSec: (prev.focusSession?.durationMinutes || validMins) * 60,
      },
    }));
  }, []);

  return (
    <ProgressContext.Provider
      value={{
        ...state,
        awardXp,
        spendXp,
        purchaseItem,
        setFocusSession,
        completeFocusBlock,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}