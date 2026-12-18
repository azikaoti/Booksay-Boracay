const STORAGE_KEY = "booksay_boracay_practice_progress_v1";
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

export function loadPracticeTopics() {
  if (typeof window === "undefined") return normalizeTopics(DEFAULT_PRACTICE_TOPICS);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = normalizeTopics(DEFAULT_PRACTICE_TOPICS);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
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
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      window.dispatchEvent(new Event(UPDATE_EVENT));
    } catch {}
  }
  return normalized;
}

export function recordPracticeResult(topicId, percent) {
  const score = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const current = loadPracticeTopics();
  const next = current.map((topic) => {
    if (topic.id !== topicId) return topic;
    const best = Math.max(Number(topic.best) || 0, score);
    const status = best >= 60 ? "completed" : "in_progress";
    return {
      ...topic,
      best,
      status,
    };
  });
  return savePracticeTopics(next);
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
