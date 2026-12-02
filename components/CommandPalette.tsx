"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { navItems } from "./nav";
import { usePortfolio } from "@/lib/portfolio";

const actions: [string, string, string][] = [
  ["Import a statement or CSV", "/dashboard/documents", "Action"],
  ["Compare debt payoff strategies", "/dashboard/debts", "Action"],
  ["Project my super at retirement", "/dashboard/super", "Action"],
  ["Estimate capital gains tax", "/dashboard/tax", "Action"],
  ["Download my data", "/dashboard/settings#privacy", "Action"],
];

export default function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState("");
  const [i, setI] = useState(0);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const { p } = usePortfolio();
  const items = useMemo(() => {
    const pages = navItems.map((n) => [n.label, n.href, "Page"] as [string, string, string]);
    const holdings: [string, string, string][] = [
      ...p.shares.map((s) => [`${s.code} · ${s.name}`, "/dashboard/shares", "Holding"] as [string, string, string]),
      ...p.properties.map((x) => [x.name, "/dashboard/property", "Property"] as [string, string, string]),
      ...p.supers.map((x) => [x.name, "/dashboard/super", "Super"] as [string, string, string]),
      ...p.cash.map((x) => [`${x.name} · ${x.institution}`, "/dashboard/cash", "Account"] as [string, string, string]),
      ...p.crypto.map((x) => [`${x.code} · ${x.name}`, "/dashboard/crypto", "Crypto"] as [string, string, string]),
      ...p.others.map((x) => [x.name, "/dashboard/other", "Asset"] as [string, string, string]),
      ...p.debts.map((x) => [x.name, "/dashboard/debts", "Debt"] as [string, string, string]),
    ];
    const all = [...pages, ...actions, ...holdings];
    const s = q.trim().toLowerCase();
    return (s ? all.filter(([n, , t]) => n.toLowerCase().includes(s) || t.toLowerCase().includes(s)) : all).slice(0, 12);
  }, [q, p]);

  useEffect(() => { if (open) { setQ(""); setI(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  useEffect(() => setI(0), [q]);

  function go(href: string) { onClose(); router.push(href); }
  if (!open) return null;
  return (
    <div className="cmd-wrap" onMouseDown={onClose}>
      <div className="cmd" role="dialog" aria-label="Search" onMouseDown={(e) => e.stopPropagation()}>
        <input
          ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages, holdings, accounts and debts…" aria-label="Search"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setI((v) => Math.min(items.length - 1, v + 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setI((v) => Math.max(0, v - 1)); }
            else if (e.key === "Enter" && items[i]) go(items[i][1]);
            else if (e.key === "Escape") onClose();
          }}
        />
        <ul>
          {items.length === 0 && <li className="cmd-empty">No results for “{q}”</li>}
          {items.map(([n, h, t], k) => (
            <li key={n + h + t}><button className={k === i ? "on" : ""} onMouseEnter={() => setI(k)} onClick={() => go(h)}><span>{n}</span><small>{t}</small></button></li>
          ))}
        </ul>
        <div className="cmd-foot"><span>↑↓ to move</span><span>↵ to open</span><span>esc to close</span></div>
      </div>
    </div>
  );
}
