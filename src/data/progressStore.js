const PRACTICE_KEY = "booksay_boracay_practice_progress_v1";
const PLAYER_KEY = "booksay_boracay_player_progress_v1";
const SHOP_KEY = "booksay_boracay_shop_state_v1";
const UPDATE_EVENT = "booksay-practice-progress-updated";

export const DEFAULT_PRACTICE_TOPICS = [
  {
    id: "topic-1",
    title: "White Beach Greetings",
    grade: 1,
    term: 1,
    emoji: "🌊",
    questions: 3,
    best: 0,
    status: "not_started",
  },
  {
    id: "topic-2",
    title: "Paraw & Island Directions",
    grade: 1,
    term: 1,
    emoji: "⛵",
    questions: 4,
    best: 0,
    status: "not_started",
  },
];

export const DEFAULT_PLAYER_STATE = {
  profile: {
    id: "local-player",
    display_name: "Boracay Learner",
    title: "Island Explorer",
    avatar: "🌴",
    streak: 0,
    best_streak: 0,
    last_active_date: null,
    xp: 0,
    accuracy: 0,
    focus_minutes: 0,
    quizzes_taken: 0,
    cards_mastered: 0,
  },
  quests: [
    {
      id: "d1",
      period: "daily",
      title: "Finish 1 lesson",
      progress: 0,
      target: 1,
      xp_reward: 25,
    },
    {
      id: "d2",
      period: "daily",
      title: "Master 5 flashcards",
      progress: 0,
      target: 5,
      xp_reward: 20,
    },
    {
      id: "d3",
      period: "daily",
      title: "Play a word game",
      progress: 0,
      target: 1,
      xp_reward: 15,
    },
    {
      id: "w1",
      period: "weekly",
      title: "Complete 4 lessons this week",
      progress: 0,
      target: 4,
      xp_reward: 75,
    },
    {
      id: "w2",
      period: "weekly",
      title: "Log 60 focus minutes",
      progress: 0,
      target: 60,
      xp_reward: 60,
    },
  ],
  attempts: [],
};

function notifyProgressChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }
}

function readShopXp() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SHOP_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.xp === "number" ? Math.max(0, parsed.xp) : null;
  } catch {
    return null;
  }
}

function syncShopXp(xp) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(SHOP_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    window.localStorage.setItem(SHOP_KEY, JSON.stringify({ ...parsed, xp: Math.max(0, Number(xp) || 0) }));
    window.dispatchEvent(new Event("booksay-shop-updated"));
  } catch {}
}

function normalizeTopics(list) {
  const source = Array.isArray(list) && list.length ? list : DEFAULT_PRACTICE_TOPICS;
  return source.map((item) => {
    const clampedBest = Math.max(0, Math.min(100, Number(item.best) || 0));
    const derivedStatus =
      clampedBest >= 60 ? "completed" : clampedBest > 0 ? "in_progress" : item.status || "not_started";
    return {
      ...item,
      best: clampedBest,
      status: derivedStatus,
    };
  });
}

function normalizePlayerState(rawState) {
  const base = DEFAULT_PLAYER_STATE;
  const rawProfile = rawState?.profile || {};
  const baseXp = Math.max(0, Number(rawProfile.xp) || 0);
  const hasExistingProgress =
    (Array.isArray(rawState?.attempts) && rawState.attempts.length > 0) ||
    (Number(rawProfile.streak) || 0) > 0 ||
    (Number(rawProfile.quizzes_taken) || 0) > 0 ||
    (Number(rawProfile.focus_minutes) || 0) > 0 ||
    (Number(rawProfile.cards_mastered) || 0) > 0 ||
    (Array.isArray(rawState?.quests) && rawState.quests.some((q) => (Number(q.progress) || 0) > 0));
  const resolvedXp = hasExistingProgress ? baseXp : 0;

  const rawQuests = Array.isArray(rawState?.quests) && rawState.quests.length ? rawState.quests : base.quests;
  const quests = rawQuests.map((q) => {
    const target = Math.max(1, Number(q.target) || 1);
    const progress = Math.max(0, Math.min(target, Number(q.progress) || 0));
    return { ...q, target, progress };
  });

  const attempts = Array.isArray(rawState?.attempts) ? rawState.attempts : [];

  return {
    profile: {
      ...base.profile,
      ...rawProfile,
      xp: resolvedXp,
      streak: Math.max(0, Number(rawProfile.streak) || 0),
      best_streak: Math.max(0, Number(rawProfile.best_streak) || 0),
      accuracy: Math.max(0, Math.min(100, Number(rawProfile.accuracy) || 0)),
      focus_minutes: Math.max(0, Number(rawProfile.focus_minutes) || 0),
      quizzes_taken: Math.max(0, Number(rawProfile.quizzes_taken) || 0),
      cards_mastered: Math.max(0, Number(rawProfile.cards_mastered) || 0),
    },
    quests,
    attempts,
  };
}

export function loadPracticeTopics() {
  if (typeof window === "undefined") return normalizeTopics(DEFAULT_PRACTICE_TOPICS);
  try {
    const raw = window.localStorage.getItem(PRACTICE_KEY);
    if (!raw) {
      const initial = normalizeTopics(DEFAULT_PRACTICE_TOPICS);
      window.localStorage.setItem(PRACTICE_KEY, JSON.stringify(initial));
      return initial;
    }
    return normalizeTopics(JSON.parse(raw));
  } catch {
    return normalizeTopics(DEFAULT_PRACTICE_TOPICS);
  }
}

export function savePracticeTopics(topics) {
  const normalized = normalizeTopics(topics);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PRACTICE_KEY, JSON.stringify(normalized));
      notifyProgressChange();
    } catch {}
  }
  return normalized;
}

export function loadPlayerState() {
  if (typeof window === "undefined") return normalizePlayerState(DEFAULT_PLAYER_STATE);
  try {
    const raw = window.localStorage.getItem(PLAYER_KEY);
    if (!raw) {
      const initial = normalizePlayerState(DEFAULT_PLAYER_STATE);
      window.localStorage.setItem(PLAYER_KEY, JSON.stringify(initial));
      return initial;
    }
    return normalizePlayerState(JSON.parse(raw));
  } catch {
    return normalizePlayerState(DEFAULT_PLAYER_STATE);
  }
}

export function savePlayerState(nextState) {
  const normalized = normalizePlayerState(nextState);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(PLAYER_KEY, JSON.stringify(normalized));
      syncShopXp(normalized.profile.xp);
      notifyProgressChange();
    } catch {}
  }
  return normalized;
}

export function updateProfileInfo(updates) {
  const current = loadPlayerState();
  return savePlayerState({
    ...current,
    profile: {
      ...current.profile,
      ...updates,
    },
  });
}


function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function dayDiffFromKey(prevKey, todayKey) {
  if (!prevKey || !todayKey) return null;
  const [py, pm, pd] = prevKey.split("-").map(Number);
  const [ty, tm, td] = todayKey.split("-").map(Number);
  if (!py || !pm || !pd || !ty || !tm || !td) return null;
  const prevUtc = Date.UTC(py, pm - 1, pd);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((todayUtc - prevUtc) / 86400000);
}

export function computeNextStreak(profile, activeDate = new Date()) {
  const todayKey = getLocalDayKey(activeDate);
  const currentStreak = Math.max(0, Number(profile?.streak) || 0);
  const currentBest = Math.max(currentStreak, Number(profile?.best_streak) || 0);
  const lastKey = profile?.last_active_date || null;

  if (!lastKey) {
    const nextStreak = 1;
    return {
      streak: nextStreak,
      best_streak: Math.max(currentBest, nextStreak),
      last_active_date: todayKey,
    };
  }

  const diff = dayDiffFromKey(lastKey, todayKey);
  if (diff === 0) {
    const nextStreak = Math.max(1, currentStreak);
    return {
      streak: nextStreak,
      best_streak: Math.max(currentBest, nextStreak),
      last_active_date: todayKey,
    };
  }

  if (diff === 1) {
    const nextStreak = Math.max(1, currentStreak) + 1;
    return {
      streak: nextStreak,
      best_streak: Math.max(currentBest, nextStreak),
      last_active_date: todayKey,
    };
  }

  // diff > 1 (or unparseable/future reset): start fresh streak for today
  const nextStreak = 1;
  return {
    streak: nextStreak,
    best_streak: Math.max(currentBest, nextStreak),
    last_active_date: todayKey,
  };
}

export function awardProgress({
  xpEarned = 0,
  focusMinutes = 0,
  questId = null,
  questIncrement = 1,
  attempt = null,
} = {}) {
  const current = loadPlayerState();
  let bonusXp = 0;

  const quests = current.quests.map((q) => {
    if (q.id !== questId) return q;
    const prevProgress = q.progress;
    const nextProgress = Math.min(q.target, prevProgress + questIncrement);
    if (prevProgress < q.target && nextProgress >= q.target) {
      bonusXp += Number(q.xp_reward) || 0;
    }
    return { ...q, progress: nextProgress };
  });

  const attempts = attempt ? [attempt, ...current.attempts].slice(0, 20) : current.attempts;
  const quizzesTaken = attempt ? current.profile.quizzes_taken + 1 : current.profile.quizzes_taken;
  const accuracy =
    attempts.length > 0
      ? Math.round(attempts.reduce((sum, a) => sum + (Number(a.percent) || 0), 0) / attempts.length)
      : current.profile.accuracy;

  const streakUpdate = computeNextStreak(current.profile);
  const nextStreak = streakUpdate.streak;
  const nextBestStreak = streakUpdate.best_streak;

  return savePlayerState({
    ...current,
    profile: {
      ...current.profile,
      xp: current.profile.xp + Math.max(0, Number(xpEarned) || 0) + bonusXp,
      focus_minutes: current.profile.focus_minutes + Math.max(0, Number(focusMinutes) || 0),
      streak: nextStreak,
      best_streak: nextBestStreak,
      last_active_date: streakUpdate.last_active_date,
      quizzes_taken: quizzesTaken,
      accuracy,
    },
    quests,
    attempts,
  });
}

export function recordPracticeResult(topicId, percent, meta = {}) {
  const score = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const current = loadPracticeTopics();
  let topicTitle = meta.title || "Practice Quiz";

  const next = current.map((topic) => {
    if (topic.id !== topicId) return topic;
    topicTitle = topic.title;
    const best = Math.max(Number(topic.best) || 0, score);
    const status = best >= 60 ? "completed" : "in_progress";
    return {
      ...topic,
      best,
      status,
    };
  });
  savePracticeTopics(next);

  const xpEarned = score >= 60 ? 25 : 10;
  awardProgress({
    xpEarned,
    questId: score >= 60 ? "d1" : null,
    attempt: {
      id: `att-${Date.now()}`,
      quiz_title: topicTitle,
      percent: score,
      correct: meta.correct ?? 0,
      total: meta.total ?? 1,
      xp_earned: xpEarned,
      created_date: new Date().toISOString(),
    },
  });

  return next;
}



export function resetProgressState() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(PLAYER_KEY);
      window.localStorage.removeItem(PRACTICE_KEY);
      window.localStorage.removeItem(SHOP_KEY);
      window.localStorage.removeItem(LESSONS_KEY);
    } catch {}
  }
  const fresh = savePlayerState({
    ...DEFAULT_PLAYER_STATE,
    profile: { ...DEFAULT_PLAYER_STATE.profile, xp: 0, streak: 0, best_streak: 0 },
  });
  savePracticeTopics(DEFAULT_PRACTICE_TOPICS);
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new Event(UPDATE_EVENT));
      window.dispatchEvent(new Event("booksay-shop-updated"));
    } catch {}
  }
  return fresh;
}

export function simulateNextDayStreak() {
  const current = loadPlayerState();
  const baseDate = current.profile.last_active_date
    ? new Date(`${current.profile.last_active_date}T12:00:00`)
    : new Date();
  baseDate.setDate(baseDate.getDate() + 1);
  const streakUpdate = computeNextStreak(current.profile, baseDate);
  return savePlayerState({
    ...current,
    profile: {
      ...current.profile,
      streak: streakUpdate.streak,
      best_streak: streakUpdate.best_streak,
      last_active_date: streakUpdate.last_active_date,
    },
  });
}


const LESSONS_KEY = "booksay_boracay_lesson_progress_v1";

export function loadLessonProgress() {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LESSONS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function recordLessonResult(topicId, percent) {
  if (!topicId) return {};
  const score = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const current = loadLessonProgress();
  const prev = current[topicId] || { status: "not_started", quiz_percent: 0 };
  const best = Math.max(Number(prev.quiz_percent) || 0, score);
  const status = best >= 60 || prev.status === "completed" ? "completed" : "in_progress";
  const next = {
    ...current,
    [topicId]: {
      status,
      quiz_percent: best,
      updated_at: new Date().toISOString(),
    },
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LESSONS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {}
  }
  return next;
}

export function subscribePracticeTopics(listener) {
  if (typeof window === "undefined") return () => {};
  const onChange = () => listener(loadPracticeTopics());
  window.addEventListener(UPDATE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(UPDATE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function subscribePlayerState(listener) {
  if (typeof window === "undefined") return () => {};
  const onChange = () => listener(loadPlayerState());
  window.addEventListener(UPDATE_EVENT, onChange);
  window.addEventListener("booksay-shop-updated", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(UPDATE_EVENT, onChange);
    window.removeEventListener("booksay-shop-updated", onChange);
    window.removeEventListener("storage", onChange);
  };
}


const STUDENT_KEY = "booksay_boracay_student_session_v1";

export function loadStudentSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.name ? parsed : null;
  } catch {
    return null;
  }
}

export function signInStudent({ name, grade = "1", section = "" } = {}) {
  const cleanName = String(name || "").trim();
  if (!cleanName) return null;
  const session = {
    id: `student-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "user"}`,
    name: cleanName,
    grade: String(grade || "1"),
    section: String(section || "").trim(),
    signedInAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STUDENT_KEY, JSON.stringify(session));
    } catch {}
  }
  const current = loadPlayerState();
  savePlayerState({
    ...current,
    profile: {
      ...current.profile,
      name: cleanName,
      grade: session.grade,
      section: session.section,
    },
  });
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {}
  }
  return session;
}

export function signOutStudent() {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STUDENT_KEY);
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {}
  }
}


export function isBrowserOnline() {
  if (typeof navigator === "undefined") return true;
  return Boolean(navigator.onLine);
}

export function exportProgressBundle() {
  if (typeof window === "undefined") return null;
  try {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      player: window.localStorage.getItem(PLAYER_KEY),
      practice: window.localStorage.getItem(PRACTICE_KEY),
      shop: window.localStorage.getItem(SHOP_KEY),
      lessons: window.localStorage.getItem(LESSONS_KEY),
      student: typeof loadStudentSession === "function" ? loadStudentSession() : null,
    };
  } catch {
    return null;
  }
}

export function importProgressBundle(bundle) {
  if (typeof window === "undefined" || !bundle || typeof bundle !== "object") return false;
  try {
    if (typeof bundle.player === "string") {
      window.localStorage.setItem(PLAYER_KEY, bundle.player);
    }
    if (typeof bundle.practice === "string") {
      window.localStorage.setItem(PRACTICE_KEY, bundle.practice);
    }
    if (typeof bundle.shop === "string") {
      window.localStorage.setItem(SHOP_KEY, bundle.shop);
    }
    if (typeof bundle.lessons === "string") {
      window.localStorage.setItem(LESSONS_KEY, bundle.lessons);
    }
    window.dispatchEvent(new Event(UPDATE_EVENT));
    window.dispatchEvent(new Event("booksay-shop-updated"));
    return true;
  } catch {
    return false;
  }
}
