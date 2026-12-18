import { createContext, useContext, useEffect, useState } from "react";

const SessionTimerContext = createContext(null);

export function SessionTimerProvider({ children }) {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <SessionTimerContext.Provider value={{ elapsedSeconds, setElapsedSeconds }}>
      {children}
    </SessionTimerContext.Provider>
  );
}

export function useSessionTimer() {
  return useContext(SessionTimerContext);
}
