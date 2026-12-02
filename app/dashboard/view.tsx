"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useUser } from "@/lib/auth";
import { useLocal, useToday } from "@/lib/store";
import { upcoming } from "@/lib/upcoming";
import { usePortfolio } from "@/lib/portfolio";
import { history } from "@/lib/data";
import { assetClasses, cashflow, dividends, propertyStats, sum, totals } from "@/lib/calc";
import { AreaChart, Donut } from "@/components/charts";
import { Disclaimer, M, Stat } from "@/components/kit";
import { compact, date, money, pct, signedMoney } from "@/lib/format";
import { useToast } from "@/components/toast";

const steps = [
  { id: "assets", t: "Check your assets", d: "Add what you own, or swap any example figures for yours.", href: "/dashboard/shares" },
  { id: "debts", t: "List your debts", d: "Add rates and repayments to compare payoff plans.", href: "/dashboard/debts" },
  { id: "goal", t: "Set a goal", d: "Give it a target and a date.", href: "/dashboard/goals" },
  { id: "estate", t: "Check your protection", d: "Insurance, nominations and your will.", href: "/dashboard/protection" },
];
const ranges = [["6M", 6], ["1Y", 12], ["2Y", 24]] as const;

export default function Overview() {
  const { user } = useUser();
  const { p } = usePortfolio();
  const toast = useToast();
  const today = useToday();
  const [greet, setGreet] = useState("Welcome back");
  const [done, setDone] = useLocal<string[]>("onboarding", ["assets"]);
  const [hide, setHide] = useLocal<boolean>("onboarding-hide", false);
  const [inclHome, setHome] = useLocal<boolean>("incl-home", true);
  const [inclSuper, setSuper] = useLocal<boolean>("incl-super", true);
  const [range, setRange] = useState(12);
  useEffect(() => {
    const hour = new Date().getHours();
    setGreet(hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening");
  }, []);

  const t = totals(p);
  const flow = cashflow(p);
  const div = dividends(p.shares);
  const net = t.net - (inclHome ? 0 : t.home - t.homeDebt) - (inclSuper ? 0 : t.supers);
  const series = history.months.map((d, i) => {
    const assets = (t.assets - (inclHome ? 0 : t.home) - (inclSuper ? 0 : t.supers)) * history.assets[i];
    const debts = (t.debts - (inclHome ? 0 : t.homeDebt)) * history.debts[i];
    return { d, v: assets - debts };
  }).slice(-Math.min(history.months.length, range + 1));
  const monthChange = series[series.length - 1].v - series[series.length - 2].v;
  const rangeChange = series[series.length - 1].v - series[0].v;
  const first = user?.name.split(" ")[0] ?? "";
  const done_ = Math.round((done.length / steps.length) * 100);
  const mix = assetClasses.map((c) => ({ ...c, v: t[c.key] }));
  const props = p.properties.map((x) => propertyStats(x, p.debts));
  const liquid = t.cash + t.shares + t.crypto;

  const attention: { t: string; d: string; href: string; tag: string }[] = [];
  p.debts.filter((d) => d.type === "Credit card" && d.balance > 0).forEach((d) => attention.push({ t: `${d.name} at ${pct(d.rate, 2)}`, d: `${money(d.balance)} owing. This is a high-rate balance.`, href: "/dashboard/debts", tag: "Debt" }));
  p.supers.filter((s) => s.nomination === "None").forEach((s) => attention.push({ t: `No beneficiary on ${s.name}`, d: "Super doesn’t automatically follow your will.", href: "/dashboard/super", tag: "Super" }));
  if (p.supers.length > 1) attention.push({ t: `${p.supers.length} super funds`, d: "Multiple funds can mean multiple fees. Check insurance before moving anything.", href: "/dashboard/super", tag: "Super" });
  const top = [...p.shares].sort((a, b) => b.units * b.price - a.units * a.price)[0];
  if (top && t.shares && (top.units * top.price) / t.shares > 0.25) attention.push({ t: `${top.code} is ${pct(((top.units * top.price) / t.shares) * 100, 0)} of your shares`, d: "Worth knowing how concentrated you are.", href: "/dashboard/shares", tag: "Shares" });
  if (flow.surplus < 0) attention.push({ t: "Spending is above income", d: `Short by ${money(-flow.surplus)} a month.`, href: "/dashboard/cashflow", tag: "Cash flow" });

  return (
    <>
      <div className="p-head">
        <div>
          <h1>{greet}{first ? `, ${first}` : ""}.</h1>
          <p>Your goal is <b>{(user?.goal ?? "Build wealth").toLowerCase()}</b>. Here is everything you own and owe, and what could use a look.</p>
        </div>
        <button className="btn btn-sm btn-ghost-dark" onClick={() => window.print()}>Print or save as PDF</button>
      </div>

      {!hide && done_ < 100 && (
        <div className="card onboard">
          <div className="head">
            <div><h3>Get set up</h3><small style={{ color: "var(--primary-semi-dark)" }}>{done.length} of {steps.length} done · {done_}%</small></div>
            <button className="btn btn-sm btn-ghost-dark" onClick={() => { setHide(true); toast("Checklist hidden."); }}>Dismiss</button>
          </div>
          <div className="meter lime" style={{ marginTop: 12 }}><i style={{ width: `${done_}%` }} /></div>
          <div className="onboard-steps">
            {steps.map((s) => {
              const ok = done.includes(s.id);
              return (
                <Link key={s.id} href={s.href} className={`ob ${ok ? "done" : ""}`} onClick={() => !ok && setDone((x) => [...x, s.id])}>
                  <span className="tick">{ok && <svg width="12" height="12" viewBox="0 0 14 14" fill="none"><path d="M3 7.2l2.6 2.6L11 4.4" stroke="#080808" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>}</span>
                  <div><b>{s.t}</b><small>{s.d}</small></div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div className="p-grid g-main">
        <div className="card dark">
          <div className="card-head">
            <span className="eyebrow">Net worth{!inclHome || !inclSuper ? ` · without ${[!inclHome && "your home", !inclSuper && "super"].filter(Boolean).join(" and ")}` : ""}</span>
            <div className="range-seg" role="group" aria-label="History range">
              {ranges.map(([l, n]) => <button key={l} className={range === n ? "on" : ""} aria-pressed={range === n} onClick={() => setRange(n)}>{l}</button>)}
            </div>
          </div>
          <div className="hero-figure"><M v={net} /></div>
          <div className="delta"><span className={`chg ${monthChange >= 0 ? "up" : "down"}`}><M v={monthChange} fmt={signedMoney} /></span> this month · <M v={rangeChange} fmt={signedMoney} /> over the period shown</div>
          <div className="amt-v"><AreaChart data={series} height={210} onDark label="Net worth history, illustrative" /></div>
          <div className="toggles">
            <button className={`tog ${inclHome ? "on" : ""}`} aria-pressed={inclHome} onClick={() => setHome(!inclHome)}>Include home</button>
            <button className={`tog ${inclSuper ? "on" : ""}`} aria-pressed={inclSuper} onClick={() => setSuper(!inclSuper)}>Include super</button>
            <small style={{ color: "rgba(255,255,255,.55)", fontSize: ".74rem" }}>History is illustrative</small>
          </div>
        </div>
        <div className="p-grid" style={{ alignContent: "start" }}>
          <div className="card lime">
            <span className="eyebrow">Assets</span>
            <div className="stat-big"><M v={t.assets} /></div>
            <span className="eyebrow" style={{ display: "block", marginTop: 20 }}>Debts</span>
            <div className="stat-big"><M v={t.debts} /></div>
            <div className="meter" style={{ marginTop: 16 }}><i style={{ width: `${t.assets ? Math.min(100, (t.debts / t.assets) * 100) : 0}%` }} /></div>
            <div className="delta">Debt is {pct(t.assets ? (t.debts / t.assets) * 100 : 0, 0)} of your assets</div>
          </div>
          <div className="card">
            <span className="eyebrow">Monthly surplus</span>
            <div className="stat-big"><M v={flow.surplus} /></div>
            <div className="delta">Savings rate {pct(flow.rate, 0)} · <Link href="/dashboard/cashflow" className="inline-link">Cash flow</Link></div>
          </div>
        </div>
      </div>

      <div className="p-grid g4" style={{ marginTop: 16 }}>
        <Stat label="Property equity" value={<M v={sum(props, (x) => x.equity)} />} note={`${p.properties.length} ${p.properties.length === 1 ? "property" : "properties"}`} />
        <Stat label="Super" value={<M v={t.supers} />} note={`${p.supers.length} ${p.supers.length === 1 ? "fund" : "funds"}`} />
        <Stat label="Available at short notice" value={<M v={liquid} />} note="Cash, shares and crypto" />
        <Stat label="Dividends a year" value={<M v={div.cash} />} note={<><M v={div.credits} /> franking credits</>} />
      </div>

      <div className="p-grid g-main" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>Where your wealth sits</h3><span className="pill-tag">Gross assets</span></div>
          <div className="alloc">
            <div className="amt-v"><Donut data={mix.map((m) => ({ label: m.label, v: m.v, color: m.color }))} centre={compact(t.assets)} sub="total assets" /></div>
            <div className="alloc-list">
              {mix.map((m) => (
                <Link href={m.href} key={m.key}><i style={{ background: m.color }} /><span>{m.label}</span><b><M v={m.v} /></b><small>{pct(t.assets ? (m.v / t.assets) * 100 : 0, 0)}</small></Link>
              ))}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Worth a look</h3><Link href="/dashboard/finn">Ask Finn</Link></div>
          {attention.length === 0 && <div className="empty"><b>Nothing flagged</b>We’ll list things to check here.</div>}
          <div className="prio">
            {attention.slice(0, 4).map((a, i) => (
              <Link href={a.href} key={a.t}>
                <span className="n">{i + 1}</span>
                <div><b>{a.t}</b><p>{a.d}</p></div>
                <span className="pill-tag">{a.tag}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="p-grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>Goals</h3><Link href="/dashboard/goals">All goals</Link></div>
          {p.goals.slice(0, 3).map((g) => (
            <div className="cap" key={g.id}>
              <div><b>{g.name}</b><span><M v={g.saved} /> of <M v={g.target} /></span></div>
              <div className="meter lime"><i style={{ width: `${Math.min(100, g.target ? (g.saved / g.target) * 100 : 0)}%` }} /></div>
            </div>
          ))}
          {p.goals.length === 0 && <div className="empty"><b>No goals yet</b>Add one from the Goals page.</div>}
        </div>
        <div className="card">
          <div className="card-head"><h3>Coming up</h3><Link href="/dashboard/protection">Protection</Link></div>
          {today && upcoming(p, today).slice(0, 4).map((u) => (
            <Link className="row-item" href={u.href} key={u.id}><span>{u.title}</span><span className={`due ${u.days <= 45 ? "soon" : ""}`}>{date(u.date)}</span></Link>
          ))}
          <div className="row-item"><div>Employer super<small>Due with each pay. Check it’s arriving.</small></div><span className="due">Each payday</span></div>
        </div>
      </div>
      <Disclaimer />
    </>
  );
}
