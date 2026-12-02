"use client";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

export type Opt = { value: string; label: string; hint?: string };

const Chevron = ({ open }: { open: boolean }) => (
  <svg className="dd-chev" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden style={{ transform: open ? "rotate(180deg)" : undefined }}>
    <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Check = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><path d="M3 7.2l2.6 2.6L11 4.4" stroke="#080808" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/** Shared open/close, outside-click, flip-up and keyboard behaviour. */
export function usePopover() {
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const r = root.current?.getBoundingClientRect();
    if (r) setUp(window.innerHeight - r.bottom < 300 && r.top > 300);
    const down = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [open]);
  return { open, setOpen, up, root };
}

type Common = {
  label: string;               // accessible name, also used as the small prefix on "pill" variants
  options: Opt[] | string[];
  placeholder?: string;
  variant?: "field" | "pill";
  className?: string;
  disabled?: boolean;
};
const norm = (o: Opt[] | string[]): Opt[] => (o as (Opt | string)[]).map((x) => (typeof x === "string" ? { value: x, label: x } : x));

/** Single-select dropdown in the Fintrack style. */
export default function Dropdown({ value, onChange, options, label, placeholder = "Select", variant = "field", className = "", disabled }: Common & { value: string; onChange: (v: string) => void }) {
  const opts = norm(options);
  const id = useId();
  const { open, setOpen, up, root } = usePopover();
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const selected = opts.find((o) => o.value === value);

  useEffect(() => { if (open) setActive(Math.max(0, opts.findIndex((o) => o.value === value))); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open) (list.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" }); }, [active, open]);

  function pick(o: Opt) { onChange(o.value); setOpen(false); }
  function onKey(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); } return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(opts.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(opts.length - 1); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (opts[active]) pick(opts[active]); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
    else if (e.key.length === 1) { const i = opts.findIndex((o) => o.label.toLowerCase().startsWith(e.key.toLowerCase())); if (i >= 0) setActive(i); }
  }

  return (
    <div className={`dd ${variant} ${open ? "open" : ""} ${className}`} ref={root}>
      <button type="button" className="dd-trigger" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-l`} aria-label={`${label}: ${selected?.label ?? placeholder}`} aria-activedescendant={open ? `${id}-o${active}` : undefined} disabled={disabled} onClick={() => setOpen((o) => !o)} onKeyDown={onKey}>
        {variant === "pill" && <span className="dd-prefix">{label}</span>}
        <span className={`dd-value ${selected ? "" : "ph"}`}>{selected?.label ?? placeholder}</span>
        <Chevron open={open} />
      </button>
      {open && (
        <ul className={`dd-menu ${up ? "up" : ""}`} role="listbox" id={`${id}-l`} aria-label={label} ref={list}>
          {opts.map((o, i) => (
            <li key={o.value} id={`${id}-o${i}`} role="option" aria-selected={o.value === value} className={`${i === active ? "act" : ""} ${o.value === value ? "sel" : ""}`} onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(o)}>
              <span>{o.label}{o.hint && <small>{o.hint}</small>}</span>
              {o.value === value && <Check />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Multi-select dropdown with checkboxes, an optional maximum and a clear action. */
export function MultiDropdown({ values, onChange, options, label, placeholder = "Select", variant = "field", max, className = "", disabled, footer }: Common & { values: string[]; onChange: (v: string[]) => void; max?: number; footer?: ReactNode }) {
  const opts = norm(options);
  const id = useId();
  const { open, setOpen, up, root } = usePopover();
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const full = max !== undefined && values.length >= max;

  useEffect(() => { if (open) setActive(0); }, [open]);
  useEffect(() => { if (open) (list.current?.children[active] as HTMLElement | undefined)?.scrollIntoView({ block: "nearest" }); }, [active, open]);

  const toggle = (v: string) => {
    if (values.includes(v)) onChange(values.filter((x) => x !== v));
    else if (!full) onChange([...values, v]);
  };
  function onKey(e: React.KeyboardEvent) {
    if (disabled) return;
    if (!open) { if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); } return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(opts.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (opts[active]) toggle(opts[active].value); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  }

  const summary = values.length === 0 ? null : values.length <= 2 ? values.map((v) => opts.find((o) => o.value === v)?.label ?? v).join(", ") : `${values.length} selected`;

  return (
    <div className={`dd multi ${variant} ${open ? "open" : ""} ${className}`} ref={root}>
      <button type="button" className="dd-trigger" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-l`} aria-label={`${label}: ${summary ?? placeholder}`} disabled={disabled} onClick={() => setOpen((o) => !o)} onKeyDown={onKey}>
        {variant === "pill" && <span className="dd-prefix">{label}</span>}
        <span className={`dd-value ${summary ? "" : "ph"}`}>{summary ?? placeholder}</span>
        {values.length > 0 && <span className="dd-count">{values.length}</span>}
        <Chevron open={open} />
      </button>
      {open && (
        <div className={`dd-menu ${up ? "up" : ""}`}>
          {max !== undefined && <div className="dd-note">Choose up to {max}{full ? " · limit reached" : ""}</div>}
          <ul role="listbox" aria-multiselectable="true" aria-label={label} id={`${id}-l`} ref={list}>
            {opts.map((o, i) => {
              const on = values.includes(o.value);
              const blocked = !on && full;
              return (
                <li key={o.value} role="option" aria-selected={on} aria-disabled={blocked} className={`${i === active ? "act" : ""} ${on ? "sel" : ""} ${blocked ? "off" : ""}`} onMouseEnter={() => setActive(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => toggle(o.value)}>
                  <span className={`dd-box ${on ? "on" : ""}`}>{on && <Check />}</span>
                  <span>{o.label}{o.hint && <small>{o.hint}</small>}</span>
                </li>
              );
            })}
          </ul>
          <div className="dd-foot">
            <button type="button" onClick={() => onChange([])} disabled={values.length === 0}>Clear</button>
            {footer}
            <button type="button" className="done" onClick={() => setOpen(false)}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
