"use client";
import { useCallback, useEffect, useRef, useState } from "react";

const EVT = "fintrack:store";

/**
 * localStorage-backed state. Starts with `init` (so server and client match), then loads the saved value.
 * Every component using the same key stays in step.
 */
export function useLocal<T>(key: string, init: T) {
  const [val, setVal] = useState<T>(init);
  const [ready, setReady] = useState(false);
  const latest = useRef<T>(init);
  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(`fintrack:${key}`);
        latest.current = raw !== null ? (JSON.parse(raw) as T) : latest.current;
        setVal(latest.current);
      } catch {}
    };
    load();
    setReady(true);
    const on = (e: Event) => { if ((e as CustomEvent).detail === key) load(); };
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, [key]);
  const set = useCallback(
    (next: T | ((p: T) => T)) => {
      const v = typeof next === "function" ? (next as (p: T) => T)(latest.current) : next;
      latest.current = v;
      setVal(v);
      try { localStorage.setItem(`fintrack:${key}`, JSON.stringify(v)); } catch {}
      window.dispatchEvent(new CustomEvent(EVT, { detail: key }));
    },
    [key],
  );
  return [val, set, ready] as const;
}

/** Today's date, read after mount only so prerendered markup never depends on the clock. */
export function useToday() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    const n = new Date();
    setToday(`${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, "0")}-${String(n.getDate()).padStart(2, "0")}`);
  }, []);
  return today;
}
