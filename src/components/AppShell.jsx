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
    <div className="min-h-dvh w-full bg-[#ffdce9] dark:bg-[#050f29] md:flex md:justify-center">
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#fff0f6] text-[#1f1224] dark:bg-[#050f29] dark:text-sky-50 md:max-w-[440px] md:border-x md:border-pink-300 dark:md:border-sky-400/20">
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
      className="shrink-0 border-t border-pink-300 bg-[#fff5f9] px-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 dark:border-sky-400/20 dark:bg-[#07163a]"
    >
      <div className="grid grid-cols-4 gap-1">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === "/" : pathname.startsWith(tab.to);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className="sb-press flex flex-col items-center gap-1 rounded-2xl py-0.5 outline-none focus:outline-none focus-visible:outline-none"
              aria-current={active ? "page" : undefined}
            >
              <span
                className={cn(
                  "flex h-8 w-14 items-center justify-center rounded-full border transition-colors",
                  active
                    ? "border-[#c2185b] bg-[#ff1e7a] text-white dark:border-amber-300 dark:bg-amber-400 dark:text-slate-950"
                    : "border-transparent text-[#7a3b55] hover:text-[#c2185b] dark:text-sky-200/65 dark:hover:text-sky-100",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </span>
              <span
                className={cn(
                  "text-[10px] font-semibold leading-none transition-colors",
                  active
                    ? "text-[#c2185b] dark:text-amber-300"
                    : "text-[#7a3b55] dark:text-sky-200/65",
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