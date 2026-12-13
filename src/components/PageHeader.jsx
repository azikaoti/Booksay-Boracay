import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import Glyph from "@/components/Glyph";

export default function PageHeader({ title, subtitle, back = "/", action = null, emoji = null }) {
  return (
    <header className="sticky top-0 z-20 flex items-center gap-2.5 border-b border-border/70 bg-background/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md">
      <Link
        to={back}
        aria-label="Back"
        className="sb-press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground"
      >
        <ChevronLeft className="h-4 w-4" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="truncate text-[15px] font-bold leading-tight">
          {emoji ? (
            <span className="mr-1.5 inline-flex align-[-2px] text-primary">
              <Glyph value={emoji} className="h-4 w-4" />
            </span>
          ) : null}
          {title}
        </h1>
        {subtitle ? <p className="truncate text-[11px] text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </header>
  );
}