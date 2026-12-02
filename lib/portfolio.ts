"use client";
import { useCallback } from "react";
import { defaultSettings, seed, type Portfolio, type Section, type Settings } from "./data";
import { useLocal } from "./store";

type Row<K extends Section> = Portfolio[K][number];

export function usePortfolio() {
  const [p, setP, ready] = useLocal<Portfolio>("portfolio", seed);

  const save = useCallback(<K extends Section>(section: K, row: Row<K>) => {
    setP((prev) => {
      const list = prev[section] as Row<K>[];
      const exists = list.some((x) => x.id === row.id);
      return { ...prev, [section]: exists ? list.map((x) => (x.id === row.id ? row : x)) : [...list, row] };
    });
  }, [setP]);

  const remove = useCallback((section: Section, id: string) => {
    setP((prev) => ({ ...prev, [section]: (prev[section] as { id: string }[]).filter((x) => x.id !== id) }));
  }, [setP]);

  return { p, setP, save, remove, ready };
}

export const useSettings = () => useLocal<Settings>("settings", defaultSettings);
