import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "sb-intro-wave-seen";

function readIsDark() {
  if (typeof document === "undefined") return false;
  const html = document.documentElement;
  const body = document.body;
  return (
    html.classList.contains("dark") ||
    html.classList.contains("dark-mode") ||
    html.getAttribute("data-theme") === "dark" ||
    Boolean(body && (body.classList.contains("dark") || body.classList.contains("dark-mode")))
  );
}

export function runThemeSwitch(applyTheme) {
  if (typeof window === "undefined") {
    applyTheme?.();
    return;
  }
  const reduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    applyTheme?.();
    return;
  }
  window.dispatchEvent(
    new CustomEvent("sb:cover-theme-switch", {
      detail: { applyTheme },
    })
  );
}

export default function IntroWave() {
  const [phase, setPhase] = useState("idle"); // "idle" | "open" | "switch"
  const [animId, setAnimId] = useState(0);
  const [isDark, setIsDark] = useState(() => readIsDark());

  const prevDarkRef = useRef(isDark);
  const timersRef = useRef([]);
  const skipObserverRef = useRef(false);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const playSwitch = (nextDark) => {
    clearTimers();
    setIsDark(nextDark);
    setAnimId((n) => n + 1);
    setPhase("switch");

    const done = window.setTimeout(() => {
      setPhase("idle");
    }, 520);
    timersRef.current.push(done);
  };

  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return undefined;

    const initialDark = readIsDark();
    prevDarkRef.current = initialDark;
    setIsDark(initialDark);

    const reduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduced && !window.sessionStorage.getItem(STORAGE_KEY)) {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
      setAnimId((n) => n + 1);
      setPhase("open");

      const tOpen = window.setTimeout(() => {
        setPhase("idle");
      }, 540);
      timersRef.current.push(tOpen);
    }

    const onCoverSwitch = (event) => {
      const applyTheme = event?.detail?.applyTheme;
      const targetDark = !readIsDark();

      clearTimers();
      setIsDark(targetDark);
      setAnimId((n) => n + 1);
      setPhase("switch");

      const tApply = window.setTimeout(() => {
        skipObserverRef.current = true;
        if (typeof applyTheme === "function") {
          applyTheme();
        }
        const nowDark = readIsDark();
        prevDarkRef.current = nowDark;
        setIsDark(nowDark);
        window.setTimeout(() => {
          skipObserverRef.current = false;
        }, 40);
      }, 185);

      const tEnd = window.setTimeout(() => {
        setPhase("idle");
      }, 520);

      timersRef.current.push(tApply, tEnd);
    };

    const onClassMutated = () => {
      const nowDark = readIsDark();
      if (skipObserverRef.current) {
        prevDarkRef.current = nowDark;
        setIsDark(nowDark);
        return;
      }
      if (phase !== 'idle') { prevDarkRef.current = nowDark; setIsDark(nowDark); return; }
      if (phase !== 'idle') { prevDarkRef.current = nowDark; setIsDark(nowDark); return; }
      if (nowDark !== prevDarkRef.current) {
        prevDarkRef.current = nowDark;
        if (!reduced) {
          playSwitch(nowDark);
        } else {
          setIsDark(nowDark);
        }
      }
    };

    window.addEventListener("sb:cover-theme-switch", onCoverSwitch);

    const observer = new MutationObserver(onClassMutated);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });
    if (document.body) {
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      });
    }

    return () => {
      clearTimers();
      observer.disconnect();
      window.removeEventListener("sb:cover-theme-switch", onCoverSwitch);
    };
  }, []);

  if (phase === "idle") return null;

  const sideGrad = isDark
    ? "linear-gradient(90deg, #38bdf8 0%, #0284c7 22%, #092a75 100%)"
    : "linear-gradient(90deg, #ff8fab 0%, #ff1e7a 22%, #d81b60 100%)";

  const animName =
    phase === "open"
      ? "sbSideSwipeOpen 0.54s cubic-bezier(0.22, 1, 0.36, 1) forwards"
      : "sbSideSwipeSwitch 0.52s cubic-bezier(0.22, 1, 0.36, 1) forwards";

  return (
    <div
      key={`${animId}-${phase}`}
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 overflow-hidden"
    >
      <style>{`
        @keyframes sbSideSwipeOpen {
          0% {
            opacity: 1;
            transform: translate3d(0%, 0, 0);
          }
          100% {
            opacity: 0;
            transform: translate3d(-108%, 0, 0);
          }
        }

        @keyframes sbSideSwipeSwitch {
          0% {
            opacity: 0.95;
            transform: translate3d(104%, 0, 0);
          }
          38% {
            opacity: 1;
            transform: translate3d(0%, 0, 0);
          }
          100% {
            opacity: 0;
            transform: translate3d(-108%, 0, 0);
          }
        }
      `}</style>

      <div
        style={{
          background: sideGrad,
          animation: animName,
        }}
        className="h-full w-full will-change-transform"
      />
    </div>
  );
}
