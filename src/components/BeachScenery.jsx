import { cn } from "@/lib/utils";

/**
 * Decorative scenery: the eight-ray Philippine sun, palm fronds, a parol star
 * and a wave line. Purely visual, sits behind content.
 */
export default function BeachScenery({ className = "", variant = "hero" }) {
  const hero = variant === "hero";
  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      <svg
        className={cn("absolute text-sun", hero ? "-right-12 -top-16 h-48 w-48 opacity-55" : "-right-14 -top-16 h-52 w-52 opacity-35")}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <circle cx="50" cy="50" r="17" />
        {Array.from({ length: 8 }).map((_, i) => (
          <path key={i} d="M50 15 55.5 33 44.5 33Z" transform={`rotate(${i * 45} 50 50)`} />
        ))}
      </svg>

      <svg
        className={cn(
          "absolute text-palm",
          hero ? "-left-5 top-1/2 h-24 w-24 opacity-25" : "-left-7 -top-7 h-32 w-32 opacity-20",
        )}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <path d="M2 2c28 4 50 22 58 46C42 34 20 20 2 2Z" />
        <path d="M2 2c24 16 38 38 40 60C28 46 12 26 2 2Z" />
        <path d="M2 2c38-6 60 4 76 20C56 18 28 12 2 2Z" />
      </svg>

      <svg
        className={cn(
          "absolute",
          hero ? "bottom-3 right-4 h-16 w-16 text-primary-foreground/30" : "bottom-3 right-3 h-14 w-14 text-primary/15",
        )}
        viewBox="0 0 100 100"
        fill="currentColor"
      >
        <rect x="30" y="30" width="40" height="40" rx="5" />
        <rect x="30" y="30" width="40" height="40" rx="5" transform="rotate(45 50 50)" />
      </svg>

      <svg
        className={cn(
          "absolute inset-x-0 bottom-0 w-full",
          hero ? "h-9 text-primary-foreground/25" : "h-7 text-sea/20",
        )}
        viewBox="0 0 400 40"
        preserveAspectRatio="none"
        fill="currentColor"
      >
        <path d="M0 24q25-12 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V40H0Z" />
      </svg>
    </div>
  );
}