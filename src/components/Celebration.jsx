import { useEffect } from "react";
import Kubo from "@/components/Kubo";

export default function Celebration({ show, title = "Nice work!", subtitle = "", onClose }) {
  useEffect(() => {
    if (!show) return;
    const id = window.setTimeout(() => onClose?.(), 3200);
    return () => window.clearTimeout(id);
  }, [show, onClose]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 px-6 backdrop-blur-sm">
      <button
        type="button"
        onClick={onClose}
        className="sb-pop w-full max-w-[320px] rounded-[28px] border border-border bg-card p-6 text-center shadow-2xl"
      >
        <div className="flex justify-center">
          <Kubo size={110} mood="cheer" />
        </div>
        <h2 className="mt-2 text-lg font-bold">{title}</h2>
        {subtitle ? <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{subtitle}</p> : null}
        <span className="mt-4 inline-block rounded-full bg-primary px-4 py-2 text-[12px] font-bold text-primary-foreground">
          Keep going
        </span>
      </button>
    </div>
  );
}