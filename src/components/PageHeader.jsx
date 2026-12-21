import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import Glyph from "@/components/Glyph";

export default function PageHeader({
  title,
  subtitle,
  back = "/",
  action = null,
  emoji = null,
  className = "",
}) {
  return (
    <header
      className={`sb-page-header sticky top-0 z-20 flex items-center gap-2 border-b-2 border-rose-900/25 bg-gradient-to-r from-[#be185d] via-[#db2777] to-[#9d174d] px-3.5 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] text-white shadow-[0_3px_0_rgba(131,24,67,0.35)] dark:border-sky-400/20 dark:bg-[#050f29]/95 dark:bg-none dark:text-sky-50 dark:shadow-none ${className}`}
    >
      <Link
        to={back}
        aria-label="Back"
        className="sb-press grid h-8 w-8 shrink-0 place-items-center rounded-full border border-amber-200/80 bg-[#fcf8f0] text-[#9d174d] shadow-[2px_2px_0_rgba(131,24,67,0.45)] dark:border-sky-400/25 dark:bg-[#0c2661] dark:text-amber-300 dark:shadow-none"
      >
        <ChevronLeft className="h-4 w-4" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="font-display truncate text-[14px] font-bold leading-none text-white dark:text-white">
          {emoji ? (
            <span className="mr-1.5 inline-flex align-[-2px] text-amber-200 dark:text-amber-300">
              <Glyph value={emoji} className="h-3.5 w-3.5" />
            </span>
          ) : null}
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-0.5 truncate text-[10px] leading-tight text-rose-100/90 dark:text-sky-200/75">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="flex shrink-0 items-center gap-1.5">{action}</div> : null}
    </header>
  );
}
