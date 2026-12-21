import ActiveFocusBanner from "@/components/ActiveFocusBanner";
import { Link, useLocation } from "@tanstack/react-router";
import { Compass, ShoppingBag, User } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const TABS = [
  { to: "/", label: "Home", icon: Compass, exact: true },
  { to: "/shop", label: "Shop", icon: ShoppingBag },
  { to: "/profile", label: "Profile", icon: User },
];

export default function AppShell({ children }) {
  return (
    <div className="min-h-dvh w-full bg-[#ebe1d1] dark:bg-[#040d1a] md:flex md:justify-center">
      <div className="relative flex h-dvh w-full flex-col overflow-hidden bg-[#fcf8f0] text-[#1c1917] dark:bg-[#061326] dark:text-sky-50 md:max-w-[440px] md:border-x-2 md:border-stone-300 dark:md:border-sky-400/20">
        <div className="relative flex-1 touch-pan-y overflow-y-auto overflow-x-hidden overscroll-contain no-scrollbar">
          {children}
        </div>
        <ActiveFocusBanner />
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
      className="shrink-0 border-t-2 border-rose-200/80 bg-[#f7f0e2] px-2 pb-[max(1.1rem,env(safe-area-inset-bottom))] pt-1.5 dark:border-sky-400/20 dark:bg-[#071633]"
    >
      <div className="grid grid-cols-3 gap-1">
        {TABS.map((tab) => {
          const active = tab.exact ? pathname === "/" : pathname.startsWith(tab.to);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.to}
              to={tab.to}
              className="sb-press flex flex-col items-center gap-1 rounded-xl py-0.5 outline-none"
              aria-current={active ? "page" : undefined}
            >
              <span
                className={cn(
                  "flex h-8 w-14 items-center justify-center rounded-xl border transition-colors",
                  active
                    ? "border-[#831843] bg-[#db2777] text-white shadow-[2px_2px_0px_#831843] dark:border-amber-300 dark:bg-amber-400 dark:text-slate-950 dark:shadow-[2px_2px_0px_#92400e]"
                    : "border-transparent text-stone-600 hover:text-[#be185d] dark:text-sky-200/65 dark:hover:text-sky-100",
                )}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={2.2} />
              </span>
              <span
                className={cn(
                  "text-[10.5px] font-bold leading-none transition-colors",
                  active
                    ? "text-[#be185d] dark:text-amber-300"
                    : "text-stone-600 dark:text-sky-200/65",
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
