"use client";
import { useId } from "react";
import { compact } from "@/lib/format";

export function Ring({ value, max = 100, size = 150, stroke = 12, color = "#ff5fa8", track = "rgba(255,255,255,.14)", label = "#fff", text }: { value: number; max?: number; size?: number; stroke?: number; color?: string; track?: string; label?: string; text?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const frac = Math.max(0, Math.min(1, value / max));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={text ?? `${Math.round(value)} out of ${max}`} style={{ flex: "none" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(.2,.8,.2,1)" }} />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill={label} style={{ fontFamily: "var(--font-heading)", fontSize: size * 0.2, fontWeight: 600, letterSpacing: "-0.03em" }}>{text ?? Math.round(value)}</text>
    </svg>
  );
}

export function Donut({ data, size = 190, stroke = 26, centre, sub }: { data: { label: string; v: number; color: string }[]; size?: number; stroke?: number; centre: string; sub: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const total = data.reduce((a, d) => a + d.v, 0) || 1;
  const parts = data.filter((d) => d.v > 0);
  const offsets = parts.map((_, i) => parts.slice(0, i).reduce((a, d) => a + (d.v / total) * c, 0));
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Allocation: ${data.map((d) => `${d.label} ${Math.round((d.v / total) * 100)}%`).join(", ")}`} style={{ flex: "none", maxWidth: "100%" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f1ecee" strokeWidth={stroke} />
      {parts.map((d, i) => (
        <circle key={d.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={d.color} strokeWidth={stroke} strokeDasharray={`${Math.max(0, (d.v / total) * c - 2)} ${c}`} strokeDashoffset={-offsets[i]} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      ))}
      <text x="50%" y="48%" textAnchor="middle" style={{ fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 600, letterSpacing: "-0.03em" }}>{centre}</text>
      <text x="50%" y="61%" textAnchor="middle" fill="#6d6468" style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>{sub}</text>
    </svg>
  );
}

/** Area chart for money over time, with a few x labels and the end values called out. */
export function AreaChart({ data, height = 220, onDark = false, label = "Trend chart" }: { data: { d: string; v: number }[]; height?: number; onDark?: boolean; label?: string }) {
  const id = useId();
  const w = 600;
  const pad = 30;
  const vs = data.map((x) => x.v);
  const lo = Math.min(...vs);
  const hi = Math.max(...vs);
  const spread = hi - lo || Math.abs(hi) || 1;
  const min = lo - spread * 0.15;
  const max = hi + spread * 0.15;
  const x = (i: number) => pad + (i * (w - pad * 2)) / Math.max(1, data.length - 1);
  const y = (v: number) => height - 26 - ((v - min) / (max - min)) * (height - 52);
  const pts = data.map((p, i) => `${x(i)},${y(p.v)}`).join(" ");
  const every = Math.max(1, Math.round(data.length / 6));
  const ink = onDark ? "#fff" : "#080808";
  const last = data.length - 1;
  return (
    <svg className={`chart ${onDark ? "on-ink" : ""}`} viewBox={`0 0 ${w} ${height}`} role="img" aria-label={`${label}: from ${compact(data[0].v)} to ${compact(data[last].v)}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff5fa8" stopOpacity=".5" /><stop offset="1" stopColor="#ff5fa8" stopOpacity="0" /></linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((t) => <line key={t} x1={pad} x2={w - pad} y1={26 + t * (height - 52)} y2={26 + t * (height - 52)} stroke={onDark ? "rgba(255,255,255,.1)" : "#eee9eb"} />)}
      <polygon points={`${pad},${height - 26} ${pts} ${x(last)},${height - 26}`} fill={`url(#${id})`} />
      <polyline points={pts} fill="none" stroke={onDark ? "#ff5fa8" : ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {data.map((p, i) => (i % every === 0 && last - i >= every * 0.6) || i === last ? <text key={i} x={x(i)} y={height - 6} textAnchor="middle">{p.d}</text> : null)}
      {[0, last].map((i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(data[i].v)} r={i === last ? 6 : 4} fill={i === last ? "#ff5fa8" : "#fff"} stroke={ink} strokeWidth="2" />
          <text x={x(i)} y={y(data[i].v) - 12} textAnchor={i === 0 ? "start" : "end"} style={{ fill: ink, fontWeight: 600, fontSize: 12 }}>{compact(data[i].v)}</text>
        </g>
      ))}
    </svg>
  );
}

export function Spark({ data, w = 90, h = 30 }: { data: number[]; w?: number; h?: number }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => `${(i * (w - 8)) / (data.length - 1) + 4},${h - 5 - ((v - min) / span) * (h - 10)}`);
  const last = pts[pts.length - 1].split(",");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden>
      <polyline points={pts.join(" ")} fill="none" stroke="#080808" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill="#ff5fa8" stroke="#080808" strokeWidth="1.4" />
    </svg>
  );
}

export function Bars({ data, height = 170 }: { data: { d: string; v: number; hi?: boolean }[]; height?: number }) {
  const max = Math.max(1, ...data.map((b) => b.v));
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))`, gap: 8, alignItems: "end", height }}>
      {data.map((b) => (
        <div key={b.d} style={{ display: "grid", gap: 6, justifyItems: "center", height: "100%", alignContent: "end", minWidth: 0 }}>
          <small className="bar-lbl">{compact(b.v)}</small>
          <div style={{ width: "100%", maxWidth: 64, height: `${(b.v / max) * (height - 50)}px`, background: b.hi ? "var(--secondary)" : "#080808", borderRadius: 10, transition: "height .8s cubic-bezier(.2,.8,.2,1)" }} />
          <small className="bar-lbl">{b.d}</small>
        </div>
      ))}
    </div>
  );
}
