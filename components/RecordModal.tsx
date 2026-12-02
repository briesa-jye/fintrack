"use client";
import { useEffect, useState } from "react";
import Dropdown from "./Dropdown";
import DatePicker from "./DatePicker";

export type Field = {
  k: string;
  label: string;
  type?: "text" | "number" | "date" | "select";
  options?: string[] | { value: string; label: string }[];
  hint?: string;
  required?: boolean;
  def?: string | number;
};
type Rec = Record<string, string | number>;

/** Add or edit any record from a list of field definitions. */
export default function RecordModal({ title, fields, initial, onSave, onDelete, onClose }: {
  title: string; fields: Field[]; initial: Rec | null; onSave: (r: Rec) => void; onDelete?: () => void; onClose: () => void;
}) {
  const [v, setV] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.k, String(initial?.[f.k] ?? f.def ?? "")])));
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) onClose(); };
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const out: Rec = { ...(initial ?? {}), id: String(initial?.id ?? `n${Date.now()}`) };
    for (const f of fields) {
      const raw = v[f.k].trim();
      if (f.required && !raw) return setError(`${f.label} is required.`);
      if (f.type === "number") {
        const n = raw === "" ? 0 : Number(raw.replace(/[$,\s%]/g, ""));
        if (!Number.isFinite(n)) return setError(`${f.label} needs to be a number.`);
        out[f.k] = n;
      } else out[f.k] = raw;
    }
    onSave(out);
    onClose();
  }

  return (
    <div className="wiz-wrap" onMouseDown={onClose}>
      <form className="wiz rec" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <button type="button" className="wiz-x" aria-label="Close" onClick={onClose}>×</button>
        <h3>{title}</h3>
        <div className="rec-grid">
          {fields.map((f, i) => (
            <div key={f.k} className="rec-field">
              <label htmlFor={`f-${f.k}`}>{f.label}</label>
              {f.type === "select" ? (
                <Dropdown label={f.label} value={v[f.k]} onChange={(x) => setV((s) => ({ ...s, [f.k]: x }))} options={f.options ?? []} />
              ) : f.type === "date" ? (
                <DatePicker label={f.label} value={v[f.k]} onChange={(x) => setV((s) => ({ ...s, [f.k]: x }))} minYear={1970} />
              ) : (
                <input id={`f-${f.k}`} autoFocus={i === 0} inputMode={f.type === "number" ? "decimal" : undefined} value={v[f.k]} onChange={(e) => { setV((s) => ({ ...s, [f.k]: e.target.value })); setError(""); }} />
              )}
              {f.hint && <small>{f.hint}</small>}
            </div>
          ))}
        </div>
        {error && <p className="rec-error" role="alert">{error}</p>}
        <div className="rec-acts">
          {onDelete && (confirm
            ? <button type="button" className="btn btn-sm btn-danger" onClick={() => { onDelete(); onClose(); }}>Yes, delete it</button>
            : <button type="button" className="linkbtn danger" onClick={() => setConfirm(true)}>Delete</button>)}
          <button type="button" className="btn btn-sm btn-ghost-dark" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-sm btn-dark">Save</button>
        </div>
      </form>
    </div>
  );
}
