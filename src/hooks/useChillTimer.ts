import { useCallback, useEffect, useRef, useState } from 'react';

const IDLE_TIMEOUT_MS = 18_000;
const TIMER_STORAGE_KEY = 'infinite-crossword-timer-v1';

interface TimerState {
  activeSeconds: number;
  isPaused: boolean;
  recordActivity: () => void;
  resetTimer: () => void;
}

export function useChillTimer(): TimerState {
  const [activeSeconds, setActiveSeconds] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(TIMER_STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed >= 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return 0;
  });

  const [isPaused, setIsPaused] = useState(false);
  const lastActivityRef = useRef<number>(Date.now());

  const recordActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
    setIsPaused(false);
  }, []);

  const resetTimer = useCallback(() => {
    setActiveSeconds(0);
    lastActivityRef.current = Date.now();
    setIsPaused(false);
    try {
      localStorage.setItem(TIMER_STORAGE_KEY, '0');
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        setIsPaused(true);
      } else {
        lastActivityRef.current = Date.now();
        setIsPaused(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.hidden) {
        setIsPaused(true);
        return;
      }
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs >= IDLE_TIMEOUT_MS) {
        setIsPaused(true);
        return;
      }
      setIsPaused(false);
      setActiveSeconds((prev) => {
        const next = prev + 1;
        try {
          localStorage.setItem(TIMER_STORAGE_KEY, String(next));
        } catch {
          // ignore
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  return { activeSeconds, isPaused, recordActivity, resetTimer };
}

export function formatDuration(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}
