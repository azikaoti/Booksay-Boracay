import { Link, useLocation } from "@tanstack/react-router";
import { Home, Users, Trophy, ShoppingBag, User, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/social", label: "Social", icon: Users },
  { to: "/leagues", label: "Leagues", icon: Trophy },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-lagoon/35 via-secondary to-sand/50 md:flex md:items-center md:justify-center md:py-6">
      <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-background md:h-[880px] md:min-h-0 md:max-h-[92vh] md:w-[400px] md:rounded-[2.75rem] md:border-[6px] md:border-foreground/90 md:shadow-[0_30px_90px_-24px_rgba(8,110,130,0.45)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-lagoon/30 via-sea/10 to-transparent"
        />
        <div className="relative flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">{children}</div>
        <TabBar />
      </div>
    </div>
  );
}

function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      className="shrink-0 border-t border-border bg-card/95 px-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur"
    >
      <div className="grid grid-cols-6 gap-0.5">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === "/" : pathname.startsWith(tab.to);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className="sb-press flex flex-col items-center gap-1 rounded-2xl py-0.5"
              aria-current={active ? "page" : undefined}
            >
              <span
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-2xl transition-colors duration-200",
                  active ? "bg-primary text-primary-foreground shadow-sm shadow-primary/40" : "text-muted-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.3} />
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold leading-none transition-colors",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}