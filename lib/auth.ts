"use client";
import { useCallback, useEffect, useState } from "react";

export type User = { name: string; email: string; goal: string };
const KEY = "fintrack:user";

export function readUser(): User | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}
export function saveUser(u: User) {
  localStorage.setItem(KEY, JSON.stringify(u));
  window.dispatchEvent(new Event("fintrack:auth"));
}
export function signOut() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("fintrack:auth"));
}
export function nameFromEmail(email: string) {
  const base = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  if (!base) return "Member";
  return base.replace(/\b\w/g, (c) => c.toUpperCase());
}

/** ready=false until localStorage has been read on the client. */
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const sync = useCallback(() => setUser(readUser()), []);
  useEffect(() => {
    sync();
    setReady(true);
    window.addEventListener("fintrack:auth", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("fintrack:auth", sync);
      window.removeEventListener("storage", sync);
    };
  }, [sync]);
  return { user, ready };
}
