"use client";
import { useEffect, useId, useState } from "react";
import { usePopover } from "./Dropdown";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DOW = ["M", "T", "W", "T", "F", "S", "S"];
const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
type D = { y: number; m: number; d: number };
const parse = (s: string): D | null => {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  return r ? { y: +r[1], m: +r[2] - 1, d: +r[3] } : null;
};
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const cmp = (a: D, b: D) => a.y - b.y || a.m - b.m || a.d - b.d;
const shift = (c: D, days: number): D => { const t = new Date(c.y, c.m, c.d + days); return { y: t.getFullYear(), m: t.getMonth(), d: t.getDate() }; };
const shiftMonth = (c: D, n: number): D => { const t = new Date(c.y, c.m + n, 1); return { y: t.getFullYear(), m: t.getMonth(), d: Math.min(c.d, daysIn(t.getFullYear(), t.getMonth())) }; };
const pretty = (d: D) => `${d.d} ${MONTHS[d.m].slice(0, 3)} ${d.y}`;

const Arrow = ({ dir }: { dir: "l" | "r" }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden style={{ transform: dir === "l" ? "scaleX(-1)" : undefined }}><path d="M6 3l5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/**
 * Date picker in the Fintrack style. Value is an ISO date string (YYYY-MM-DD).
 * `maxToday` stops future dates; `startYear` is where the calendar opens when nothing is chosen yet
 * (handy for dates of birth).
 */
export default function DatePicker({ value, onChange, label, placeholder = "Select a date", maxToday = false, minYear = 1900, startYear, className = "" }: {
  value: string; onChange: (v: string) => void; label: string; placeholder?: string; maxToday?: boolean; minYear?: number; startYear?: number; className?: string;
}) {
  const id = useId();
  const { open, setOpen, up, root } = usePopover();
  const [mode, setMode] = useState<"days" | "months" | "years">("days");
  const [today, setToday] = useState<D | null>(null);
  const [view, setView] = useState<{ y: number; m: number }>({ y: 2000, m: 0 });
  const [cursor, setCursor] = useState<D>({ y: 2000, m: 0, d: 1 });
  const sel = parse(value);

  // Everything that reads the clock happens here, when the picker opens (never during render).
  useEffect(() => {
    if (!open) return;
    const n = new Date();
    const t = { y: n.getFullYear(), m: n.getMonth(), d: n.getDate() };
    setToday(t);
    const base: D = sel ?? (startYear ? { y: startYear, m: 0, d: 1 } : t);
    setCursor(base);
    setView({ y: base.y, m: base.m });
    setMode("days");
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const disabled = (d: D) => (maxToday && today && cmp(d, today) > 0) || d.y < minYear;
  const maxYear = maxToday && today ? today.y : (today?.y ?? 2100) + (maxToday ? 0 : 20);

  function choose(d: D) {
    if (disabled(d)) return;
    onChange(toIso(d.y, d.m, d.d));
    setOpen(false);
  }
  function move(c: D) {
    if (disabled(c)) return;
    setCursor(c);
    setView({ y: c.y, m: c.m });
  }
  function onKey(e: React.KeyboardEvent) {
    if (!open) { if (["ArrowDown", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); } return; }
    if (mode !== "days") { if (e.key === "Escape") setOpen(false); return; }
    const k = e.key;
    if (k === "ArrowLeft") { e.preventDefault(); move(shift(cursor, -1)); }
    else if (k === "ArrowRight") { e.preventDefault(); move(shift(cursor, 1)); }
    else if (k === "ArrowUp") { e.preventDefault(); move(shift(cursor, -7)); }
    else if (k === "ArrowDown") { e.preventDefault(); move(shift(cursor, 7)); }
    else if (k === "PageUp") { e.preventDefault(); move(shiftMonth(cursor, e.shiftKey ? -12 : -1)); }
    else if (k === "PageDown") { e.preventDefault(); move(shiftMonth(cursor, e.shiftKey ? 12 : 1)); }
    else if (k === "Home") { e.preventDefault(); move({ ...cursor, d: 1 }); }
    else if (k === "End") { e.preventDefault(); move({ ...cursor, d: daysIn(cursor.y, cursor.m) }); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); choose(cursor); }
    else if (k === "Escape" || k === "Tab") setOpen(false);
  }

  // 6 weeks, Monday first
  const first = (new Date(view.y, view.m, 1).getDay() + 6) % 7;
  const cells: D[] = Array.from({ length: 42 }, (_, i) => shift({ y: view.y, m: view.m, d: 1 }, i - first));
  const years = Array.from({ length: Math.max(1, maxYear - minYear + 1) }, (_, i) => maxYear - i);

  const stepMonth = (n: number) => { const v = shiftMonth({ y: view.y, m: view.m, d: 1 }, n); setView({ y: v.y, m: v.m }); };
  const atMax = maxToday && today ? view.y === today.y && view.m === today.m : false;
  const atMin = view.y === minYear && view.m === 0;

  return (
    <div className={`dd dp ${open ? "open" : ""} ${className}`} ref={root}>
      <button type="button" className="dd-trigger" role="combobox" aria-haspopup="dialog" aria-expanded={open} aria-controls={`${id}-p`} aria-label={`${label}: ${sel ? pretty(sel) : placeholder}`} onClick={() => setOpen((o) => !o)} onKeyDown={onKey}>
        <span className={`dd-value ${sel ? "" : "ph"}`}>{sel ? pretty(sel) : placeholder}</span>
        <svg className="dd-chev" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden><rect x="2" y="3" width="12" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.5" /><path d="M2 6.5h12M5.5 1.8v2.4M10.5 1.8v2.4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
      </button>

      {open && (
        <div className={`dd-menu dp-menu ${up ? "up" : ""}`} role="dialog" aria-label={`Choose ${label}`} id={`${id}-p`}>
          <div className="dp-head">
            {mode === "days" ? (
              <>
                <div className="dp-title">
                  <button type="button" onClick={() => setMode("months")} aria-label="Choose month">{MONTHS[view.m]}</button>
                  <button type="button" onClick={() => setMode("years")} aria-label="Choose year">{view.y}</button>
                </div>
                <div className="dp-nav">
                  <button type="button" onClick={() => stepMonth(-1)} disabled={atMin} aria-label="Previous month"><Arrow dir="l" /></button>
                  <button type="button" onClick={() => stepMonth(1)} disabled={atMax} aria-label="Next month"><Arrow dir="r" /></button>
                </div>
              </>
            ) : (
              <div className="dp-title"><button type="button" onClick={() => setMode("days")}>← Back to calendar</button></div>
            )}
          </div>

          {mode === "days" && (
            <>
              <div className="dp-dow">{DOW.map((d, i) => <span key={i}>{d}</span>)}</div>
              <div className="dp-grid" role="grid">
                {cells.map((c) => {
                  const out = c.m !== view.m;
                  const isSel = sel && cmp(c, sel) === 0;
                  const isToday = today && cmp(c, today) === 0;
                  const isCur = cmp(c, cursor) === 0;
                  const dis = disabled(c);
                  return (
                    <button type="button" key={toIso(c.y, c.m, c.d)} tabIndex={-1} disabled={dis} aria-label={pretty(c)} aria-pressed={!!isSel}
                      className={`${out ? "out" : ""} ${isSel ? "sel" : ""} ${isToday ? "today" : ""} ${isCur && !isSel ? "cur" : ""}`}
                      onMouseDown={(e) => e.preventDefault()} onClick={() => choose(c)}>{c.d}</button>
                  );
                })}
              </div>
            </>
          )}

          {mode === "months" && (
            <div className="dp-pick m">
              {MONTHS.map((n, i) => (
                <button type="button" key={n} className={i === view.m ? "sel" : ""} disabled={!!(maxToday && today && view.y === today.y && i > today.m)} onClick={() => { setView({ ...view, m: i }); setCursor({ y: view.y, m: i, d: Math.min(cursor.d, daysIn(view.y, i)) }); setMode("days"); }}>{n.slice(0, 3)}</button>
              ))}
            </div>
          )}

          {mode === "years" && (
            <div className="dp-pick y">
              {years.map((yr) => (
                <button type="button" key={yr} ref={(el) => { if (el && yr === view.y) el.scrollIntoView({ block: "center" }); }} className={yr === view.y ? "sel" : ""} onClick={() => { setView({ ...view, y: yr }); setCursor({ y: yr, m: view.m, d: Math.min(cursor.d, daysIn(yr, view.m)) }); setMode("months"); }}>{yr}</button>
              ))}
            </div>
          )}

          <div className="dd-foot">
            <button type="button" onClick={() => { onChange(""); setOpen(false); }} disabled={!value}>Clear</button>
            {maxToday && today && <button type="button" className="done" onClick={() => choose(today)}>Today</button>}
          </div>
        </div>
      )}
    </div>
  );
}
