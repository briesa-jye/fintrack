import type { Share } from "./data";

/** Splits one CSV line, honouring double quotes. */
function cells(line: string) {
  const out: string[] = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') quoted = false;
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { out.push(cur.trim()); cur = ""; }
    else cur += c;
  }
  out.push(cur.trim());
  return out;
}

export function parseHoldings(text: string): { rows: Omit<Share, "id">[]; skipped: number; error?: string } {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter((l) => l.trim());
  const head = cells(lines[0] ?? "").map((h) => h.toLowerCase());
  const col = (n: string) => head.indexOf(n);
  if (["code", "units", "price"].some((n) => col(n) < 0)) return { rows: [], skipped: 0, error: "the header row needs code, units and price." };
  const num = (s: string | undefined) => { const n = Number((s ?? "").replace(/[$,\s]/g, "")); return Number.isFinite(n) ? n : 0; };
  const rows: Omit<Share, "id">[] = [];
  let skipped = 0;
  for (const line of lines.slice(1)) {
    const c = cells(line);
    const get = (n: string) => (col(n) >= 0 ? c[col(n)] ?? "" : "");
    const code = get("code").toUpperCase();
    const units = num(get("units"));
    const price = num(get("price"));
    if (!code || units <= 0 || price <= 0) { skipped++; continue; }
    const acquired = /^\d{4}-\d{2}-\d{2}$/.test(get("acquired")) ? get("acquired") : "";
    rows.push({ code, name: get("name") || code, market: "ASX", type: "Share", units, price, cost: num(get("cost")) || units * price, acquired, yieldPct: 0, franked: 0, day: 0, sector: "" });
  }
  return { rows, skipped };
}
