"use client";
import type { ReactNode } from "react";
import { money, signedPct } from "@/lib/format";

/** A money amount that can be blurred by the "hide balances" switch. */
export const M = ({ v, fmt = money }: { v: number; fmt?: (n: number) => string }) => <span className="amt-v">{fmt(v)}</span>;

export const Change = ({ v, suffix = "" }: { v: number; suffix?: string }) => <span className={`chg ${v >= 0 ? "up" : "down"}`}>{signedPct(v)}{suffix}</span>;

export function PageHead({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="p-head">
      <div><h1>{title}</h1><p>{children}</p></div>
      {action}
    </div>
  );
}

export function Stat({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: "dark" | "lime" }) {
  return (
    <div className={`card ${tone ?? ""}`}>
      <span className="eyebrow">{label}</span>
      <div className="stat-big">{value}</div>
      {note && <div className="delta">{note}</div>}
    </div>
  );
}

export const AddButton = ({ onClick, children }: { onClick: () => void; children: ReactNode }) => (
  <button className="btn btn-sm btn-dark" onClick={onClick}>+ {children}</button>
);

export const EditButton = ({ onClick, name }: { onClick: () => void; name: string }) => (
  <button className="edit-btn" onClick={onClick} aria-label={`Edit ${name}`}>
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /></svg>
  </button>
);

export const Empty = ({ what }: { what: string }) => <div className="empty"><b>No {what} yet</b>Add your first one and your net worth updates straight away.</div>;

export const Disclaimer = ({ children }: { children?: ReactNode }) => (
  <p className="disc">{children} Demo data shown for illustration. Fintrack provides general information only. It is not personal financial, tax, credit or legal advice, and doesn&rsquo;t take your objectives or circumstances into account.</p>
);
