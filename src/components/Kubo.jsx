import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Kubo — StudyBuddy's mascot: a cheerful crab in a sunhat.
 * mood: "happy" | "cheer" | "sleepy"
 */
export default function Kubo({ size = 96, className = "", bob = true, mood = "happy" }) {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" &&
    (document.documentElement.classList.contains("dark") ||
      document.documentElement.classList.contains("dark-mode"))
  );

  useEffect(() => {
    const sync = () => {
      const darkActive =
        document.documentElement.classList.contains("dark") ||
        document.documentElement.classList.contains("dark-mode");
      setIsDark(darkActive);
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  const shellFill = isDark ? "#0284c7" : "#b80d57";
  const hatFill = isDark ? "#7dd3fc" : "#fbbf24";
  const hatBand = isDark ? "#0c4a6e" : "#700634";
  const featureStroke = isDark ? "#e0f2fe" : "#3b0a22";

  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={cn(
        "block select-none",
        bob && "sb-bob",
        isDark && "drop-shadow-[0_0_14px_rgba(56,189,248,0.65)]",
        className,
      )}
      aria-hidden="true"
      role="presentation"
    >
      <ellipse
        cx="60"
        cy="108"
        rx="26"
        ry="4"
        fill={isDark ? "#38bdf8" : "#c2185b"}
        opacity={isDark ? "0.24" : "0.14"}
      />

      {/* legs */}
      <g stroke={shellFill} strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M35 86 q-10 5 -12 12" />
        <path d="M46 92 q-5 6 -4 12" />
        <path d="M85 86 q10 5 12 12" />
        <path d="M74 92 q5 6 4 12" />
      </g>

      {/* claws */}
      <g fill={shellFill}>
        <path d="M26 65 q-11 -6 -12 -16 q8 1 13 6 q4 -6 11 -4 q-1 9 -8 13 z" />
        <path d="M94 65 q11 -6 12 -16 q-8 1 -13 6 q-4 -6 -11 -4 q1 9 8 13 z" />
      </g>

      {/* eye-less body */}
      <rect x="33" y="54" width="54" height="40" rx="20" fill={shellFill} />

      {/* smile */}
      <path
        d={mood === "cheer" ? "M52 76 q8 8 16 0 q-8 3 -16 0" : "M53 76 q7 5.5 14 0"}
        stroke={featureStroke}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.9"
      />

      {/* blush */}
      <g fill={isDark ? "#bae6fd" : "#ff85b3"} opacity={isDark ? "0.42" : "0.5"}>
        <circle cx="43" cy="72" r="3.6" />
        <circle cx="77" cy="72" r="3.6" />
      </g>

      {/* sunhat */}
      <g>
        <ellipse cx="60" cy="52" rx="28" ry="5.5" fill={hatFill} />
        <path d="M43 51 q2 -17 17 -17 q15 0 17 17 z" fill={hatFill} />
        <path
          d="M43 47 q17 6 34 0"
          stroke={hatBand}
          strokeWidth="3.4"
          fill="none"
          opacity="0.9"
        />
      </g>
    </svg>
  );
}
