"use client";
import { useCallback, useState } from "react";
import RecordModal, { type Field } from "./RecordModal";
import { useToast } from "./toast";
import { usePortfolio } from "@/lib/portfolio";
import type { Portfolio, Section } from "@/lib/data";

/** Add/edit/delete for one section of the portfolio. Render `modal` somewhere on the page. */
export function useEditor<K extends Section>(section: K, noun: string, fields: Field[], defaults: Partial<Portfolio[K][number]> = {}) {
  const { save, remove } = usePortfolio();
  const toast = useToast();
  const [state, setState] = useState<{ row: Portfolio[K][number] | null } | null>(null);
  const close = useCallback(() => setState(null), []);
  const Noun = noun[0].toUpperCase() + noun.slice(1);

  const modal = state && (
    <RecordModal
      title={state.row ? `Edit ${noun}` : `Add ${noun}`}
      fields={fields}
      initial={state.row as Record<string, string | number> | null}
      onClose={close}
      onSave={(r) => { save(section, { ...defaults, ...r } as unknown as Portfolio[K][number]); toast(`${Noun} saved`); }}
      onDelete={state.row ? () => { remove(section, state.row!.id); toast(`${Noun} deleted`); } : undefined}
    />
  );
  return { add: () => setState({ row: null }), edit: (row: Portfolio[K][number]) => setState({ row }), modal };
}
