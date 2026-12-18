import { Link, useLocation } from "@tanstack/react-router";
import { Home, ShoppingBag, User, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function AppShell({ children }) {
  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-secondary/60 via-background to-sand/40 md:flex md:justify-center">
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-background md:max-w-[440px] md:border-x md:border-border/70 md:shadow-[0_0_80px_-40px_rgba(232,23,96,0.35)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-primary/10 via-lagoon/20 to-transparent"
        />
        <div className="relative flex-1 touch-pan-y overflow-y-auto overflow-x-hidden overscroll-contain no-scrollbar">
          {children}
        </div>
        <TabBar />
      </div>
    </div>
  );
}

function useKeyboardOpen() {
  const [kbOpen, setKbOpen] = useState(false);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const check = () => setKbOpen(vv.height < window.innerHeight * 0.78);
    vv.addEventListener("resize", check);
    window.addEventListener("resize", check);
    return () => {
      vv.removeEventListener("resize", check);
      window.removeEventListener("resize", check);
    };
  }, []);
  return kbOpen;
}

function TabBar() {
  const kbOpen = useKeyboardOpen();
  const { pathname } = useLocation();
  return (
    <nav
      aria-label="Main"
      hidden={kbOpen}
      className="shrink-0 border-t border-border/80 bg-card/95 px-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md"
    >
      <div className="grid grid-cols-4 gap-1">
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
                  "flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200",
                  active ? "bg-primary text-primary-foreground shadow-sm shadow-primary/40" : "text-muted-foreground",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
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
