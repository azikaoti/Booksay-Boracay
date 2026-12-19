import { cn } from "@/lib/utils";

/**
 * Decorative scenery: Philippine sun by day, luminous crescent moon & stars by night.
 */
export default function BeachScenery({ className = "", variant = "hero" }) {
  const hero = variant === "hero";
  return (
    <div className={cn("pointer-events-none absolute inset-0 z-0 overflow-hidden", className)} aria-hidden="true">
                  {/* Daytime Philippine Flag Sun (clean non-overlapping 8-ray clusters) */}
      <svg
        className={cn(
          "absolute text-sun dark:hidden",
          hero ? "-right-10 -top-10 h-48 w-48 opacity-55" : "-right-10 -top-10 h-48 w-48 opacity-35",
        )}
        viewBox="0 0 120 120"
        fill="currentColor"
      >
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i} transform={`rotate(${i * 45} 60 60)`}>
            {/* Main center ray */}
            <path d="M60 8 63.2 38 56.8 38Z" />
            {/* Slim left & right side rays separated cleanly from center ray */}
            <path d="M51.5 18 54.8 38.5 50.5 39.2Z" opacity="0.88" />
            <path d="M68.5 18 69.5 39.2 65.2 38.5Z" opacity="0.88" />
          </g>
        ))}
        <circle cx="60" cy="60" r="16.5" />
      </svg>

            {/* Nighttime Large Luminous Crescent Moon & Starfield aligned behind Kubo */}
      <svg
        className={cn(
          "pointer-events-none absolute hidden dark:block",
          hero
            ? "-right-8 -top-10 h-52 w-64 text-sky-100 drop-shadow-[0_0_24px_rgba(186,230,253,0.95)]"
            : "-right-6 -top-8 h-44 w-56 text-sky-200/90 drop-shadow-[0_0_16px_rgba(125,211,252,0.8)]",
        )}
        viewBox="0 0 180 140"
        fill="none"
      >
        <defs>
          <radialGradient id="sb-moon-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e0f2fe" stopOpacity="0.62" />
            <stop offset="55%" stopColor="#38bdf8" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* Soft moonlit halo directly behind Kubo */}
        <circle cx="122" cy="58" r="54" fill="url(#sb-moon-aura)" />
        {/* Large crescent moon framing night Kubo */}
        <path
          d="M132 18a38 38 0 1 0 32.5 56.5A31 31 0 1 1 132 18Z"
          fill="currentColor"
          opacity="0.98"
        />
        {/* Starfield */}
        <circle cx="66" cy="26" r="2.4" fill="#ffffff" opacity="0.95" />
        <circle cx="88" cy="14" r="1.8" fill="#e0f2fe" opacity="0.9" />
        <circle cx="48" cy="52" r="1.9" fill="#bae6fd" opacity="0.9" />
        <circle cx="74" cy="72" r="2.2" fill="#ffffff" opacity="0.88" />
        <circle cx="164" cy="96" r="2" fill="#e0f2fe" opacity="0.88" />
        <circle cx="96" cy="106" r="1.7" fill="#bae6fd" opacity="0.85" />
      </svg>

{/* Palm Fronds */}
      <svg
        className={cn(
          "absolute text-palm",
          hero ? "-left-5 top-1/2 h-24 w-24 opacity-25 dark:opacity-15" : "-left-7 -top-7 h-32 w-32 opacity-20",
        )}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M2 2c28 4 50 22 58 46C42 34 20 20 2 2Z" />
        <path d="M2 2c24 16 38 38 40 60C28 46 12 26 2 2Z" />
        <path d="M2 2c38-6 60 4 76 20C56 18 28 12 2 2Z" />
      </svg>

      {/* Shoreline Wave */}
      <svg
        className={cn(
          "absolute inset-x-0 bottom-0 w-full",
          hero ? "h-9 text-primary-foreground/25 dark:text-sky-300/20" : "h-7 text-sea/20",
        )}
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 24q25-12 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V40H0Z" />
      </svg>
      {/* Dark-mode small spontaneous rising bubbles */}
      <div
        aria-hidden="true"
        className="sb-dark-bubbles pointer-events-none absolute inset-0 z-[2] hidden overflow-hidden dark:block"
      >
        <span className="sb-bubble sb-bubble--1" />
        <span className="sb-bubble sb-bubble--2" />
        <span className="sb-bubble sb-bubble--3" />
        <span className="sb-bubble sb-bubble--4" />
        <span className="sb-bubble sb-bubble--5" />
        <span className="sb-bubble sb-bubble--6" />
        <span className="sb-bubble sb-bubble--7" />
        <span className="sb-bubble sb-bubble--8" />
      </div>
      {/* Night-mode full-screen continuous rising bubble illusion */}
      <div
        aria-hidden="true"
        className="sb-night-screen-bubbles pointer-events-none fixed inset-0 z-30 hidden overflow-hidden dark:block"
      >
        <span className="sb-night-bubble sb-nb--1" />
        <span className="sb-night-bubble sb-nb--2" />
        <span className="sb-night-bubble sb-nb--3" />
        <span className="sb-night-bubble sb-nb--4" />
        <span className="sb-night-bubble sb-nb--5" />
        <span className="sb-night-bubble sb-nb--6" />
        <span className="sb-night-bubble sb-nb--7" />
        <span className="sb-night-bubble sb-nb--8" />
        <span className="sb-night-bubble sb-nb--9" />
        <span className="sb-night-bubble sb-nb--10" />
        <span className="sb-night-bubble sb-nb--11" />
        <span className="sb-night-bubble sb-nb--12" />
        <span className="sb-night-bubble sb-nb--13" />
        <span className="sb-night-bubble sb-nb--14" />
      </div>
    </div>
  );
}
