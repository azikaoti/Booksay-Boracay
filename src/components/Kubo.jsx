import { cn } from "@/lib/utils";

/**
 * Kubo — StudyBuddy's mascot: a cheerful crab in a sunhat.
 * mood: "happy" | "cheer" | "sleepy"
 */
export default function Kubo({ size = 96, className = "", bob = true, mood = "happy" }) {
  const eyeY = mood === "sleepy" ? 47 : 45;
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={cn(bob && "sb-bob", className)}
      aria-hidden="true"
      role="presentation"
    >
      <ellipse cx="60" cy="107" rx="28" ry="4.5" fill="hsl(var(--foreground))" opacity="0.09" />

      {/* legs */}
      <g stroke="hsl(var(--primary))" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M34 84 q-11 5 -13 13" />
        <path d="M45 90 q-6 7 -5 13" />
        <path d="M86 84 q11 5 13 13" />
        <path d="M75 90 q6 7 5 13" />
      </g>

      {/* claws */}
      <g fill="hsl(var(--primary))">
        <path d="M26 62 q-11 -6 -12 -16 q8 1 13 6 q4 -6 11 -4 q-1 9 -8 13 z" />
        <path d="M94 62 q11 -6 12 -16 q-8 1 -13 6 q-4 -6 -11 -4 q1 9 8 13 z" />
      </g>

      {/* body */}
      <rect x="32" y="50" width="56" height="42" rx="20" fill="hsl(var(--primary))" />
      <rect x="39" y="57" width="42" height="16" rx="8" fill="hsl(var(--primary-foreground))" opacity="0.16" />

      {/* eyes */}
      <g>
        <circle cx="49" cy={eyeY} r="8.5" fill="hsl(var(--primary-foreground))" />
        <circle cx="71" cy={eyeY} r="8.5" fill="hsl(var(--primary-foreground))" />
        {mood === "sleepy" ? (
          <g stroke="hsl(var(--foreground))" strokeWidth="2.4" strokeLinecap="round">
            <path d={`M45 ${eyeY} q4 3 8 0`} />
            <path d={`M67 ${eyeY} q4 3 8 0`} />
          </g>
        ) : (
          <g fill="hsl(var(--foreground))">
            <circle cx="50.5" cy={eyeY + 0.5} r="3.6" />
            <circle cx="72.5" cy={eyeY + 0.5} r="3.6" />
          </g>
        )}
      </g>

      {/* smile */}
      <path
        d={mood === "cheer" ? "M52 74 q8 9 16 0 q-8 3 -16 0" : "M53 74 q7 6 14 0"}
        stroke="hsl(var(--foreground))"
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
      {/* blush */}
      <g fill="hsl(var(--coral))" opacity="0.3">
        <circle cx="42" cy="70" r="4" />
        <circle cx="78" cy="70" r="4" />
      </g>

      {/* sunhat */}
      <g>
        <ellipse cx="60" cy="47" rx="27" ry="6" fill="hsl(var(--sand))" />
        <path d="M43 46 q2 -17 17 -17 q15 0 17 17 z" fill="hsl(var(--sand))" />
        <path d="M43 42 q17 6 34 0" stroke="hsl(var(--coral))" strokeWidth="3.4" fill="none" opacity="0.75" />
      </g>
    </svg>
  );
}