import { useEffect, useState } from "react";

const FRONT_STREAM = [
  { left: "6%", size: 6, dur: "9.5s", delay: "-1.1s", sway: 8, tint: "sky" },
  { left: "14%", size: 7, dur: "11.2s", delay: "-5.4s", sway: -9, tint: "gold" },
  { left: "23%", size: 5, dur: "8.9s", delay: "-2.6s", sway: 7, tint: "sky" },
  { left: "32%", size: 7, dur: "10.6s", delay: "-7.2s", sway: -8, tint: "gold" },
  { left: "41%", size: 6, dur: "11.8s", delay: "-3.9s", sway: 9, tint: "sky" },
  { left: "50%", size: 5, dur: "9.2s", delay: "-6.3s", sway: -7, tint: "gold" },
  { left: "59%", size: 7, dur: "11.0s", delay: "-1.8s", sway: 8, tint: "sky" },
  { left: "68%", size: 6, dur: "9.7s", delay: "-8.1s", sway: -6, tint: "gold" },
  { left: "77%", size: 7, dur: "11.5s", delay: "-4.5s", sway: 9, tint: "sky" },
  { left: "86%", size: 5, dur: "9.0s", delay: "-6.9s", sway: -8, tint: "gold" },
  { left: "94%", size: 6, dur: "10.4s", delay: "-2.9s", sway: 6, tint: "sky" },
];

const DEEP_STREAM = [
  { left: "10%", size: 8, dur: "13.5s", delay: "-3.4s", sway: -10, tint: "sky" },
  { left: "20%", size: 9, dur: "15.0s", delay: "-9.5s", sway: 9, tint: "gold" },
  { left: "30%", size: 7, dur: "12.8s", delay: "-6.2s", sway: -8, tint: "sky" },
  { left: "40%", size: 9, dur: "15.5s", delay: "-2.2s", sway: 11, tint: "sky" },
  { left: "50%", size: 7, dur: "13.2s", delay: "-8.4s", sway: -9, tint: "gold" },
  { left: "60%", size: 8, dur: "14.8s", delay: "-4.8s", sway: 8, tint: "sky" },
  { left: "70%", size: 7, dur: "12.5s", delay: "-10.6s", sway: -7, tint: "gold" },
  { left: "80%", size: 9, dur: "14.2s", delay: "-5.7s", sway: 9, tint: "sky" },
  { left: "90%", size: 7, dur: "13.0s", delay: "-7.9s", sway: -8, tint: "gold" },
];

function renderStream(list, className) {
  return list.map((b, i) => {
    const isGold = b.tint === "gold";
    return (
      <span
        key={i}
        style={{
          position: "absolute",
          bottom: "-12px",
          left: b.left,
          width: `${b.size}px`,
          height: `${b.size}px`,
          borderRadius: "9999px",
          pointerEvents: "none",
          "--sb-dur": b.dur,
          "--sb-delay": b.delay,
          "--sb-sway": `${b.sway}px`,
          border: isGold
            ? "1.2px solid rgba(254, 240, 138, 0.62)"
            : "1.2px solid rgba(186, 230, 253, 0.62)",
          background: isGold
            ? "radial-gradient(circle at 28% 28%, rgba(255, 255, 255, 0.72), rgba(251, 191, 36, 0.16) 70%, transparent 100%)"
            : "radial-gradient(circle at 28% 28%, rgba(255, 255, 255, 0.72), rgba(56, 189, 248, 0.16) 70%, transparent 100%)",
          boxShadow: "inset 0 0 5px rgba(255, 255, 255, 0.35)",
        }}
        className={className}
      />
    );
  });
}

export default function PageBubbles() {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" &&
    (document.documentElement.classList.contains("dark") ||
      document.documentElement.classList.contains("dark-mode"))
  );

  const [isHome, setIsHome] = useState(() => {
    if (typeof window === "undefined") return true;
    const path = window.location.pathname || "/";
    return path === "/" || path.toLowerCase().includes("home");
  });

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    const sync = () => {
      setIsDark(
        document.documentElement.classList.contains("dark") ||
          document.documentElement.classList.contains("dark-mode")
      );
      const hasHomeAttr = Boolean(document.querySelector('[data-page="home"], .sb-home'));
      const path = typeof window !== "undefined" ? window.location.pathname || "/" : "/";
      setIsHome(hasHomeAttr || path === "/" || path.toLowerCase().includes("home"));
    };
    sync();

    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);

    return () => {
      obs.disconnect();
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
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
      className={isHome ? "sb-home-stream" : ""}
    >
      <div
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        className="sb-uw-layer sb-uw-deep"
      >
        {renderStream(DEEP_STREAM, "sb-uw-bubble-deep")}
      </div>
      <div
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        className="sb-uw-layer sb-uw-front"
      >
        {renderStream(FRONT_STREAM, "sb-uw-bubble-front")}
      </div>
    </div>
  );
}
