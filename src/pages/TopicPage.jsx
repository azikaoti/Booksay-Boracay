import { useState, useEffect } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  Check,
  Download,
  Sparkles,
  Wand2,
  Loader2,
  Target,
  PartyPopper,
  RotateCcw,
  FolderOpen,
  Film,
  Play,
  Link2,
} from "lucide-react";
import PageHeader from "@/components/PageHeader";
import QuizRunner from "@/components/QuizRunner";
import { cn } from "@/lib/utils";
import { DEFAULT_FOLDERS, saveFlashcardsToLessonFolder } from "@/data/decksStore";
import { awardProgress, loadLessonProgress, recordLessonResult } from "@/data/progressStore";

const NOTE_PROMPTS = [
  "Explain it like I am 5",
  "Three examples I will remember",
  "One question I still have",
  "How would I teach this to a friend?",
];

const TABS = [
  { key: "read", label: "Read" },
  { key: "summary", label: "Summary" },
  { key: "notes", label: "Notes" },
  { key: "practice", label: "Practice" },
];

const MODULES_BY_ID = {
  "topic-1": {
    locked: false,
    progress: { status: "in_progress", quiz_percent: 0 },
    module: {
      id: "topic-1",
      title: "White Beach Greetings",
      subject: "Aklanon & English",
      grade: 1,
      term: 1,
      emoji: "🌊",
      description:
        "Learn friendly everyday greetings and polite phrases you can use along the shore and around the island.",
      lessons: [
        {
          id: "l1",
          title: "Time-of-Day Greetings",
          content:
            "Use 'Maayong aga' in the morning and 'Maayong hapon' in the afternoon. A warm smile and calm pace make greetings natural.",
        },
        {
          id: "l2",
          title: "Saying Thank You & Asking Help",
          content:
            "'Salamat' means thank you, and 'Salamat gid' adds extra warmth. When asking directions, keep questions short and clear.",
        },
      ],
      key_points: [
        "Match the greeting to the time of day.",
        "Add 'gid' to 'Salamat' for extra warmth.",
        "Short, polite phrases are easiest to remember in conversation.",
      ],
      flashcards: [
        { id: "f1", front: "Maayong aga", back: "Good morning" },
        { id: "f2", front: "Salamat gid", back: "Thank you very much" },
        { id: "f3", front: "Diin ro beach?", back: "Where is the beach?" },
      ],
      quiz: [
        {
          prompt: "Which phrase means 'Good morning'?",
          options: ["Maayong aga", "Salamat gid", "Dali lang", "Uli run"],
          answerIndex: 0,
        },
        {
          prompt: "What does 'Salamat gid' express?",
          options: ["A goodbye", "Thank you very much", "A question about price", "A request to wait"],
          answerIndex: 1,
        },
      ],
    },
    next: { id: "topic-2", title: "Paraw & Island Directions" },
  },
  "topic-2": {
    locked: false,
    progress: { status: "not_started", quiz_percent: 0 },
    module: {
      id: "topic-2",
      title: "Paraw & Island Directions",
      subject: "Aklanon & English",
      grade: 1,
      term: 1,
      emoji: "⛵",
      description:
        "Explore traditional twin-outrigger sailboats and everyday phrases for getting around Boracay.",
      lessons: [
        {
          id: "l2-1",
          title: "Sailing on a Paraw",
          content:
            "A paraw uses twin outriggers and wind power without a motor, gliding smoothly past White Beach and Puka Shell.",
        },
        {
          id: "l2-2",
          title: "Asking Directions Politely",
          content:
            "Start with 'Palihog' (please) and 'Diin ro...' (where is...) when asking a local resident or boat operator.",
        },
      ],
      key_points: [
        "A paraw relies on wind and two outriggers rather than an engine.",
        "Use 'Diin ro...' to ask where a place is.",
        "Polite openers make asking for directions friendly and clear.",
      ],
      flashcards: [
        { id: "f2-1", front: "Diin ro...", back: "Where is..." },
        { id: "f2-2", front: "Palihog", back: "Please" },
        { id: "f2-3", front: "Paraw", back: "Traditional twin-outrigger sailboat" },
      ],
      quiz: [
        {
          prompt: "What powers a paraw sailboat?",
          options: ["The wind", "An outboard motor", "Paddles only", "Tidal pumps"],
          answerIndex: 0,
        },
        {
          prompt: "Which word means 'Please'?",
          options: ["Palihog", "Salamat", "Uli", "Aga"],
          answerIndex: 0,
        },
      ],
    },
    next: null,
  },
};

function getModuleBundle(topicId) {
  if (topicId && MODULES_BY_ID[topicId]) {
    return MODULES_BY_ID[topicId];
  }
  return MODULES_BY_ID["topic-1"];
}

function LocalQuizResult({ percent, correct, total, xp, streak, onRetry }) {
  return (
    <div
      className="rounded-[26px] border border-pink-200/90 bg-white/95 p-5 text-center shadow-[0_10px_24px_-14px_rgba(190,24,93,0.38)] dark:border-slate-800 dark:bg-[#0c1d42] dark:shadow-none"
      data-sb-day-hero="true"
    >
      <p className="text-3xl font-extrabold text-[#db1468] dark:text-amber-300">{percent}%</p>
      <p className="mt-1 text-xs font-bold text-[#3b0720] dark:text-slate-100">
        {correct} of {total} correct ·{" "}
        <span className="text-[#db1468] dark:text-amber-300">+{xp} XP</span> · {streak} day streak
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="sb-press mt-4 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-3 text-[13px] font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
      >
        <RotateCcw className="h-4 w-4" /> Try again
      </button>
      <Link
        to="/learn/$grade/$term"
        className="sb-press mt-2.5 block rounded-2xl border border-pink-200 bg-[#fff4f8] py-2.5 text-[12px] font-bold text-[#831843] hover:bg-pink-100/70 dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200 dark:hover:bg-slate-800"
      >
        Back to home
      </Link>
    </div>
  );
}

function LocalCelebration({ show, title, subtitle, onClose }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-[320px] rounded-[28px] border border-pink-200 bg-white p-6 text-center text-[#3b0720] shadow-xl dark:border-slate-700 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl border border-pink-200 bg-[#ffe4ef] text-[#db1468] dark:border-amber-300/30 dark:bg-[#071633] dark:text-amber-300">
          <PartyPopper className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-base font-extrabold">{title}</h3>
        <p className="mt-1 text-xs font-medium text-[#831843] dark:text-slate-300/80">{subtitle}</p>
        <button
          type="button"
          onClick={onClose}
          className="sb-press mt-4 w-full rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] py-2.5 text-xs font-extrabold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none"
        >
          Keep going
        </button>
      </div>
    </div>
  );
}

function downloadModule(lessonModule) {
  const lines = [
    `${lessonModule.title} — Grade ${lessonModule.grade}, Term ${lessonModule.term}`,
    "",
    lessonModule.description || "",
    "",
    "KEY POINTS",
    ...(lessonModule.key_points || []).map((k) => `• ${k}`),
    "",
    ...(lessonModule.lessons || []).flatMap((l) => [`## ${l.title}`, l.content, ""]),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${lessonModule.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function getVideosStorageKey(lessonModule) {
  return `booksay_boracay_topic_videos_${lessonModule?.id || lessonModule?.title || "default"}`;
}

function loadStoredVideos(storageKey) {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getEmbedUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return null;
  const ytMatch = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/);
  if (ytMatch) {
    return `https://www.youtube.com/embed/${ytMatch[1]}`;
  }
  return null;
}

function isDirectVideoFile(url) {
  const raw = String(url || "").trim().toLowerCase();
  return /\.(mp4|webm|ogg)(\?.*)?$/.test(raw) || raw.startsWith("blob:");
}

function downloadVideoOrGuide(video, moduleTitle) {
  const targetUrl = String(video?.url || "").trim();
  if (!targetUrl) return;

  if (isDirectVideoFile(targetUrl)) {
    const a = document.createElement("a");
    a.href = targetUrl;
    a.download = `${(video.title || moduleTitle || "lesson-video").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.mp4`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    toast.success("Downloading lesson video");
    return;
  }

  const lines = [
    `${moduleTitle || "Lesson"} — Video Study Link`,
    `Title: ${video.title || "Learning Video"}`,
    `URL: ${targetUrl}`,
    "",
    "Open the URL above in your browser or YouTube app to watch offline/later.",
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(video.title || moduleTitle || "lesson-video").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-link.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast.success("Downloaded video link sheet");
}

export default function TopicPage() {
  const params = useParams({ strict: false });
  const data = getModuleBundle(params?.topicId);
  const lessonModule = data.module;
  const videoStorageKey = getVideosStorageKey(lessonModule);

  const [deckFolder, setDeckFolder] = useState(DEFAULT_FOLDERS[0]);
  const [videos, setVideos] = useState(() => loadStoredVideos(videoStorageKey));
  const [activeVideoId, setActiveVideoId] = useState(null);
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [tab, setTab] = useState("read");
  const [quizMode, setQuizMode] = useState(false);
  const [result, setResult] = useState(null);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    setVideos(loadStoredVideos(videoStorageKey));
    setActiveVideoId(null);
    setTab("read");
    setQuizMode(false);
    setResult(null);
  }, [videoStorageKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(videoStorageKey, JSON.stringify(videos));
    } catch {}
  }, [videos, videoStorageKey]);

  const handleAddVideo = (e) => {
    e.preventDefault();
    const cleanUrl = videoUrl.trim();
    if (!cleanUrl) return;
    const item = {
      id: `vid-${Date.now()}`,
      title: videoTitle.trim() || "Lesson Learning Video",
      url: cleanUrl,
    };
    setVideos((prev) => [item, ...prev]);
    setActiveVideoId(item.id);
    setVideoTitle("");
    setVideoUrl("");
    toast.success("Video added to lesson");
  };

  const finishQuiz = ({ correct, total }) => {
    const safeTotal = Math.max(1, total || (lessonModule.quiz || []).length || 1);
    const safeCorrect = correct || 0;
    const percent = Math.round((safeCorrect / safeTotal) * 100);
    const passed = percent >= 60;
    const xpEarned = passed ? 25 : 10;
    recordLessonResult(lessonModule.id, percent);
    const updated = awardProgress({
      xpEarned,
      questId: passed ? "d1" : null,
      attempt: {
        id: `att-${Date.now()}`,
        quiz_title: lessonModule.title,
        percent,
        correct: safeCorrect,
        total: safeTotal,
        xp_earned: xpEarned,
        created_date: new Date().toISOString(),
      },
    });
    setResult({
      percent,
      correct: safeCorrect,
      total: safeTotal,
      xp_earned: xpEarned,
      streak: updated.profile.streak,
      passed,
    });
    setQuizMode(false);
    if (passed) {
      setShowCelebration(true);
    }
  };

  const handleSaveDeck = () => {
    const cardsToSave = Array.isArray(lessonModule.flashcards) ? lessonModule.flashcards : [];
    if (!cardsToSave.length) {
      toast.error("No flashcards to save in this lesson.");
      return;
    }
    saveFlashcardsToLessonFolder({
      title: lessonModule?.title ? `${lessonModule.title} Cards` : "Lesson Flashcards",
      subject: lessonModule?.subject || "Lesson",
      folder: deckFolder,
      emoji: lessonModule?.emoji || "🃏",
      cards: cardsToSave,
    });
    toast.success(`Saved ${cardsToSave.length} cards to ${deckFolder}`);
  };

  const cardSurface =
    "rounded-[24px] border border-pink-200/90 bg-white/95 p-4 text-[#3b0720] shadow-[0_8px_20px_-14px_rgba(190,24,93,0.35)] dark:border-slate-800 dark:bg-[#0c1d42] dark:text-slate-100 dark:shadow-none";

  const pillSurface =
    "border border-pink-200 bg-[#ffe4ef] text-[#831843] dark:border-slate-700 dark:bg-[#071633] dark:text-sky-200";

  const primaryBtn =
    "sb-press rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-none dark:bg-sky-500 dark:text-[#050e24] dark:shadow-none";

  return (
    <div
      data-page="topic-page"
      className="sb-rise min-h-full bg-[#fff4f8] pb-10 text-[#3b0720] dark:bg-[#050e24] dark:text-slate-100"
    >
      <PageHeader
        title={lessonModule.title}
        subtitle={`${lessonModule.subject || "Lesson"} · Grade ${lessonModule.grade} · Term ${lessonModule.term}`}
        back={`/learn/${lessonModule.grade || 1}/${lessonModule.term || 1}`}
        emoji={lessonModule.emoji}
      />

      <div className="px-4 pt-4">
        <div className="flex items-center gap-1 rounded-full border border-pink-200 bg-[#ffe4ef] p-1 dark:border-slate-800 dark:bg-[#0c1d42]">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "sb-press flex-1 rounded-full py-1.5 text-[11.5px] font-extrabold transition-all",
                tab === t.key
                  ? "bg-white text-[#c91463] shadow-sm dark:bg-sky-500 dark:text-[#050e24]"
                  : "text-[#831843] hover:text-[#3b0720] dark:text-sky-200/80 dark:hover:text-white",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "read" ? (
          <div className="mt-4 space-y-3">
            <div className={cardSurface}>
              <p className="text-[12.5px] leading-relaxed text-[#3b0720]/90 dark:text-slate-200">
                {lessonModule.description}
              </p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadModule(lessonModule)}
                  className={cn(
                    "sb-press inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold hover:bg-pink-100 dark:hover:bg-slate-800",
                    pillSurface,
                  )}
                >
                  <Download className="h-3.5 w-3.5" /> Download module
                </button>
              </div>
            </div>

            {(lessonModule.lessons || []).map((lesson, i) => (
              <article key={lesson.id || i} className={cardSurface}>
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-lg border border-pink-200 bg-[#ffe4ef] text-[11px] font-extrabold text-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                    {i + 1}
                  </span>
                  <h2 className="text-[13.5px] font-extrabold">{lesson.title}</h2>
                </div>
                <p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-[#3b0720]/85 dark:text-slate-200/90">
                  {lesson.content}
                </p>
              </article>
            ))}

            <div className={cn(cardSurface, "space-y-3")}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-1.5 text-[13.5px] font-extrabold">
                  <Film className="h-4 w-4 text-[#db1468] dark:text-amber-300" /> Learning videos
                </h2>
                <span className="text-[10.5px] font-bold text-[#831843] dark:text-sky-200/75">
                  {videos.length} {videos.length === 1 ? "video" : "videos"}
                </span>
              </div>

              <form
                onSubmit={handleAddVideo}
                className="space-y-2 rounded-2xl border border-pink-200/80 bg-[#fff4f8] p-3 dark:border-slate-800 dark:bg-[#071633]"
              >
                <p className="text-[11px] font-bold text-[#3b0720] dark:text-slate-100">
                  Add a video link (MP4, WebM, or YouTube)
                </p>
                <input
                  type="text"
                  value={videoTitle}
                  onChange={(e) => setVideoTitle(e.target.value)}
                  placeholder="Video title (optional)"
                  className="h-8 w-full rounded-xl border border-pink-200 bg-white px-2.5 text-[11.5px] text-[#3b0720] placeholder:text-pink-300 outline-none focus:border-[#db1468] dark:border-slate-700 dark:bg-[#0c1d42] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                />
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://... (video link)"
                    className="h-8 min-w-0 flex-1 rounded-xl border border-pink-200 bg-white px-2.5 text-[11.5px] text-[#3b0720] placeholder:text-pink-300 outline-none focus:border-[#db1468] dark:border-slate-700 dark:bg-[#0c1d42] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    disabled={!videoUrl.trim()}
                    className={cn("px-3 text-[11px] font-extrabold disabled:opacity-40", primaryBtn)}
                  >
                    Add
                  </button>
                </div>
              </form>

              {videos.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-pink-300/80 bg-[#fff8fb] p-3 text-center text-[11.5px] font-medium text-[#831843] dark:border-slate-700 dark:bg-[#071633]/60 dark:text-slate-300">
                  No videos linked to this lesson yet. Paste a link above to watch or save it.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {videos.map((vid) => {
                    const isOpen = activeVideoId === vid.id;
                    const embedSrc = getEmbedUrl(vid.url);
                    const directFile = isDirectVideoFile(vid.url);
                    return (
                      <div
                        key={vid.id}
                        className="space-y-2 rounded-2xl border border-pink-200/80 bg-[#fff8fb] p-3 dark:border-slate-800 dark:bg-[#071633]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[12px] font-extrabold">{vid.title}</p>
                            <p className="truncate text-[10.5px] text-[#831843] dark:text-slate-400">
                              {vid.url}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setActiveVideoId(isOpen ? null : vid.id)}
                              className={cn(
                                "inline-flex items-center gap-1 px-2.5 py-1.5 text-[10.5px] font-extrabold",
                                primaryBtn,
                              )}
                            >
                              <Play className="h-3 w-3" /> {isOpen ? "Hide" : "Watch"}
                            </button>
                            <button
                              type="button"
                              onClick={() => downloadVideoOrGuide(vid, lessonModule.title)}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[10.5px] font-bold hover:bg-pink-100 dark:hover:bg-slate-800",
                                pillSurface,
                              )}
                              title="Download video or link sheet"
                            >
                              <Download className="h-3 w-3" />
                            </button>
                          </div>
                        </div>

                        {isOpen ? (
                          <div className="overflow-hidden rounded-xl border border-pink-200 bg-black dark:border-slate-700">
                            {embedSrc ? (
                              <iframe
                                src={embedSrc}
                                title={vid.title}
                                className="aspect-video w-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            ) : directFile ? (
                              <video src={vid.url} controls className="aspect-video w-full" />
                            ) : (
                              <div className="space-y-2 bg-white p-3 text-center dark:bg-[#0c1d42]">
                                <p className="text-[11px] text-[#831843] dark:text-slate-300">
                                  This link opens directly in an external player or browser.
                                </p>
                                <a
                                  href={vid.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={cn(
                                    "inline-flex items-center gap-1 px-3 py-1.5 text-[11px] font-extrabold",
                                    primaryBtn,
                                  )}
                                >
                                  <Link2 className="h-3.5 w-3.5" /> Open video link
                                </a>
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setTab("summary")}
              className={cn("w-full py-3 text-[13px] font-extrabold", primaryBtn)}
            >
              Got it — show the summary
            </button>
          </div>
        ) : null}

        {tab === "summary" ? (
          <div className="mt-4 space-y-3">
            <div className={cardSurface}>
              <h2 className="flex items-center gap-1.5 text-[13.5px] font-extrabold">
                <Sparkles className="h-4 w-4 text-[#db1468] dark:text-amber-300" /> Key points
              </h2>
              <ul className="mt-2.5 space-y-2">
                {(lessonModule.key_points || []).map((point, i) => (
                  <li key={i} className="flex gap-2 text-[12.5px] leading-relaxed">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#db1468] dark:text-amber-300" />
                    <span className="text-[#3b0720]/90 dark:text-slate-200">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {(lessonModule.flashcards || []).length ? (
              <div className={cardSurface}>
                <h2 className="text-[13.5px] font-extrabold">Quick cards</h2>
                <div className="mt-2 space-y-1.5">
                  {(lessonModule.flashcards || []).slice(0, 4).map((c) => (
                    <div
                      key={c.id}
                      className="rounded-xl border border-pink-200/80 bg-[#fff4f8] px-3 py-2 text-[#3b0720] dark:border-slate-800 dark:bg-[#071633] dark:text-slate-100"
                    >
                      <p className="text-[12px] font-bold">{c.front}</p>
                      <p className="text-[11px] text-[#831843] dark:text-slate-300/80">{c.back}</p>
                    </div>
                  ))}
                </div>

                <label className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-pink-200/80 bg-[#fff4f8] px-3 py-2 text-[#3b0720] dark:border-slate-800 dark:bg-[#071633] dark:text-slate-100">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold">
                    <FolderOpen className="h-3.5 w-3.5 text-[#db1468] dark:text-amber-300" /> Folder
                  </span>
                  <select
                    value={deckFolder}
                    onChange={(e) => setDeckFolder(e.target.value)}
                    className="max-w-[190px] truncate rounded-lg border border-pink-200 bg-white px-2 py-1 text-[11px] font-bold text-[#831843] outline-none dark:border-slate-700 dark:bg-[#0c1d42] dark:text-sky-200"
                  >
                    {DEFAULT_FOLDERS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={handleSaveDeck}
                  className={cn(
                    "mt-2.5 w-full py-2.5 text-[12px] font-extrabold hover:bg-pink-100 dark:hover:bg-slate-800",
                    pillSurface,
                  )}
                >
                  Save these as a deck
                </button>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => setTab("notes")}
              className={cn("w-full py-3 text-[13px] font-extrabold", primaryBtn)}
            >
              Write my fun notes
            </button>
          </div>
        ) : null}

        {tab === "notes" ? <NotesTab lessonModule={lessonModule} cardSurface={cardSurface} pillSurface={pillSurface} primaryBtn={primaryBtn} /> : null}

        {tab === "practice" ? (
          <div className="mt-4">
            {result ? (
              <LocalQuizResult
                percent={result.percent}
                correct={result.correct}
                total={result.total}
                xp={result.xp_earned}
                streak={result.streak}
                onRetry={() => {
                  setResult(null);
                  setQuizMode(true);
                }}
              />
            ) : quizMode ? (
              <QuizRunner questions={lessonModule.quiz || []} onFinish={finishQuiz} />
            ) : (
              <div className={cn(cardSurface, "p-5 text-center")}>
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-3xl border border-pink-200 bg-[#ffe4ef] text-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-amber-300">
                  <Target className="h-6 w-6" />
                </div>
                <h2 className="mt-3 text-[15px] font-extrabold">Lesson practice</h2>
                <p className="mx-auto mt-1.5 max-w-[260px] text-[12px] font-medium leading-relaxed text-[#831843] dark:text-slate-300/80">
                  {(lessonModule.quiz || []).length} questions. Score 60% or more to finish the lesson and unlock the next one.
                </p>
                {(loadLessonProgress()[lessonModule.id]?.quiz_percent || data.progress?.quiz_percent) ? (
                  <p className="mt-2 text-[11px] font-extrabold text-[#db1468] dark:text-amber-300">
                    Best so far: {data.progress.quiz_percent}%
                  </p>
                ) : null}
                <button
                  type="button"
                  onClick={() => setQuizMode(true)}
                  disabled={(lessonModule.quiz || []).length === 0}
                  className={cn(
                    "mt-4 w-full py-3 text-[13px] font-extrabold disabled:opacity-40",
                    primaryBtn,
                  )}
                >
                  {(lessonModule.quiz || []).length ? "Start practice quiz" : "No quiz yet"}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>

      <LocalCelebration
        show={showCelebration}
        title="Lesson complete!"
        subtitle={data.next ? `“${data.next.title}” just unlocked.` : "You finished this term's lessons."}
        onClose={() => setShowCelebration(false)}
      />
    </div>
  );
}

function NotesTab({ lessonModule, cardSurface, pillSurface, primaryBtn }) {
  const storageKey = `booksay_boracay_topic_notes_${lessonModule?.id || lessonModule?.title || "default"}`;
  const readNotes = () => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(storageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [notes, setNotes] = useState(readNotes);

  useEffect(() => {
    setNotes(readNotes());
  }, [storageKey]);

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(notes));
    } catch {}
  }, [notes, storageKey]);

  const save = async () => {
    if (!text.trim()) return;
    setSaving(true);
    try {
      await new Promise((r) => setTimeout(r, 150));
      setNotes((prev) => [{ id: `note-${Date.now()}`, body: text.trim() }, ...prev]);
      setText("");
      toast.success("Notes saved — nice thinking!");
    } catch {
      toast.error("Could not save your notes. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      <div className={cardSurface}>
        <h2 className="flex items-center gap-1.5 text-[13.5px] font-extrabold">
          <Wand2 className="h-4 w-4 text-[#db1468] dark:text-amber-300" /> Notes that are actually fun
        </h2>
        <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-[#831843] dark:text-slate-300/80">
          Write it your way. Pick a prompt, use your own words, keep it short.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {NOTE_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setText((t) => (t ? `${t}\n\n${p}: ` : `${p}: `))}
              className={cn(
                "sb-press rounded-full px-2.5 py-1 text-[10.5px] font-bold hover:bg-pink-100 dark:hover:bg-slate-800",
                pillSurface,
              )}
            >
              {p}
            </button>
          ))}
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder={`Write your takeaway for ${lessonModule.title}…`}
          className="mt-2.5 w-full resize-none rounded-2xl border border-pink-200 bg-[#fff8fb] p-3 text-[12.5px] leading-relaxed text-[#3b0720] placeholder:text-pink-300 outline-none focus:ring-2 focus:ring-[#db1468] dark:border-slate-700 dark:bg-[#071633] dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:ring-sky-400"
        />
        <button
          type="button"
          onClick={save}
          disabled={saving || !text.trim()}
          className={cn(
            "mt-2 flex w-full items-center justify-center gap-2 py-2.5 text-[12.5px] font-extrabold disabled:opacity-40",
            primaryBtn,
          )}
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Save my notes
        </button>
      </div>

      {notes.length ? (
        <div className="space-y-2">
          <h3 className="px-1 text-[12px] font-extrabold text-[#831843] dark:text-slate-200">
            Saved for this lesson
          </h3>
          {notes.map((n) => (
            <div key={n.id} className={cardSurface}>
              <p className="whitespace-pre-line text-[12px] leading-relaxed text-[#3b0720]/90 dark:text-slate-200">
                {n.body}
              </p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
