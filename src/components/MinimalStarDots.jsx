import { useEffect, useState } from "react";

const SCATTERED_DOTS = [
  { left: "11%", top: "14%", size: 2, dur: "4.2s", delay: "-0.6s", tone: "white" },
  { left: "27%", top: "9%", size: 2, dur: "5.4s", delay: "-2.1s", tone: "gold" },
  { left: "46%", top: "16%", size: 2, dur: "3.9s", delay: "-1.3s", tone: "sky" },
  { left: "73%", top: "11%", size: 2, dur: "4.8s", delay: "-3.0s", tone: "white" },
  { left: "89%", top: "18%", size: 2, dur: "5.1s", delay: "-0.9s", tone: "gold" },
  { left: "16%", top: "33%", size: 2, dur: "4.6s", delay: "-2.7s", tone: "sky" },
  { left: "38%", top: "29%", size: 2, dur: "5.6s", delay: "-1.8s", tone: "white" },
  { left: "62%", top: "35%", size: 2, dur: "4.4s", delay: "-3.4s", tone: "gold" },
  { left: "84%", top: "31%", size: 2, dur: "5.0s", delay: "-0.4s", tone: "sky" },
  { left: "9%", top: "54%", size: 2, dur: "4.9s", delay: "-2.4s", tone: "gold" },
  { left: "29%", top: "58%", size: 2, dur: "4.1s", delay: "-1.1s", tone: "white" },
  { left: "53%", top: "52%", size: 2, dur: "5.3s", delay: "-3.8s", tone: "sky" },
  { left: "77%", top: "59%", size: 2, dur: "4.7s", delay: "-1.6s", tone: "white" },
  { left: "91%", top: "49%", size: 2, dur: "5.8s", delay: "-2.9s", tone: "gold" },
  { left: "19%", top: "76%", size: 2, dur: "4.3s", delay: "-0.8s", tone: "white" },
  { left: "44%", top: "79%", size: 2, dur: "5.2s", delay: "-3.1s", tone: "gold" },
  { left: "67%", top: "74%", size: 2, dur: "4.5s", delay: "-2.0s", tone: "sky" },
  { left: "85%", top: "82%", size: 2, dur: "5.5s", delay: "-1.4s", tone: "white" },
];

function dotColor(tone) {
  if (tone === "gold") return "rgba(254, 240, 138, 0.85)";
  if (tone === "sky") return "rgba(186, 230, 253, 0.85)";
  return "rgba(255, 255, 255, 0.85)";
}

export default function MinimalStarDots() {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" &&
    (document.documentElement.classList.contains("dark") ||
      document.documentElement.classList.contains("dark-mode"))
  );

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const sync = () => {
      setIsDark(
        document.documentElement.classList.contains("dark") ||
          document.documentElement.classList.contains("dark-mode")
      );
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  if (!isDark) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        zIndex: 0,
      }}
      className="sb-star-dots-layer"
    >
      {SCATTERED_DOTS.map((d, i) => (
        <span
          key={i}
          style={{
            position: "absolute",
            left: d.left,
            top: d.top,
            width: `${d.size}px`,
            height: `${d.size}px`,
            borderRadius: "9999px",
            pointerEvents: "none",
            backgroundColor: dotColor(d.tone),
            "--sb-dot-dur": d.dur,
            "--sb-dot-delay": d.delay,
          }}
          className="sb-star-dot"
        />
      ))}
    </div>
  );
}
