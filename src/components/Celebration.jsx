import { useEffect, useState } from "react";
import Kubo from "@/components/Kubo";

function readMotionEnabled() {
  try {
    return window.localStorage.getItem("sb-motion") !== "false";
  } catch {
    return true;
  }
}

export default function Celebration({ show, title = "Nice work!", subtitle = "", onClose }) {
  const [motionEnabled, setMotionEnabled] = useState(() => readMotionEnabled());

  useEffect(() => {
    const syncMotion = () => setMotionEnabled(readMotionEnabled());
    window.addEventListener("sb-motion-change", syncMotion);
    window.addEventListener("storage", syncMotion);
    return () => {
      window.removeEventListener("sb-motion-change", syncMotion);
      window.removeEventListener("storage", syncMotion);
    };
  }, []);

  useEffect(() => {
    if (!show) return;
    const delay = motionEnabled ? 3200 : 1200;
    const id = window.setTimeout(() => onClose?.(), delay);
    return () => window.clearTimeout(id);
  }, [show, onClose, motionEnabled]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 px-6 backdrop-blur-sm">
      <button
        type="button"
        onClick={onClose}
        className={[
          motionEnabled ? "sb-pop " : "",
          "w-full max-w-[320px] rounded-[28px] border border-border bg-card p-6 text-center shadow-2xl dark:border-sky-400/25 dark:bg-[#081a45] dark:text-sky-50",
        ].join("")}
      >
        <div className="flex justify-center">
          <Kubo size={110} mood="cheer" />
        </div>
        <h2 className="mt-2 text-lg font-bold">{title}</h2>
        {subtitle ? (
          <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground dark:text-sky-200/75">
            {subtitle}
          </p>
        ) : null}
        <span className="mt-4 inline-block rounded-full border border-amber-300/60 bg-gradient-to-r from-[#c91463] to-[#8e1254] px-4 py-2 text-[12px] font-bold text-white shadow-[0_6px_14px_-8px_rgba(201,20,99,0.75)] dark:border-sky-400/40 dark:bg-sky-500 dark:bg-none dark:text-[#050e24] dark:shadow-none">
          Keep going
        </span>
      </button>
    </div>
  );
}
