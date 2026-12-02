"use client";
import { usePortfolio, useSettings } from "@/lib/portfolio";
import { cashflow, project, sum, totals } from "@/lib/calc";
import { useToday } from "@/lib/store";
import { useEditor } from "@/components/useEditor";
import { AddButton, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import { AreaChart } from "@/components/charts";
import type { Field } from "@/components/RecordModal";
import { date, money, pct } from "@/lib/format";

const fields: Field[] = [
  { k: "name", label: "Goal", required: true },
  { k: "type", label: "Type", type: "select", options: ["Safety net", "Property", "Debt", "Travel", "Education", "Retirement", "Purchase", "Other"], def: "Other" },
  { k: "target", label: "Target amount", type: "number", required: true },
  { k: "saved", label: "Saved so far", type: "number" },
  { k: "monthly", label: "Adding per month", type: "number" },
  { k: "by", label: "Target date", type: "date" },
];

const monthsBetween = (from: string, to: string) => {
  const [a, b] = [from.split("-").map(Number), to.split("-").map(Number)];
  return (b[0] - a[0]) * 12 + (b[1] - a[1]);
};

export default function Goals() {
  const { p } = usePortfolio();
  const [s, setS] = useSettings();
  const today = useToday();
  const editor = useEditor("goals", "goal", fields);
  const t = totals(p);
  const flow = cashflow(p);
  const investable = t.shares + t.supers + t.cash + t.crypto;
  const years = Math.max(1, s.retireAge - s.age);
  const path = project(investable, Math.max(0, flow.surplus) * 12, s.investReturn, years);
  const spendYear = sum(p.flows.filter((x) => x.kind === "Expense" && x.category !== "Debt repayments" && x.category !== "Property"), (x) => x.monthly) * 12;
  const freedom = spendYear * 25;
  const real = path.map((v, i) => v / Math.pow(1.025, i));
  const reach = real.findIndex((v) => v >= freedom);

  return (
    <>
      <PageHead title="Goals and projections" action={<AddButton onClick={editor.add}>Add goal</AddButton>}>
        Give each goal a target and a date, then see where your wider investments could be heading.
      </PageHead>

      <div className="p-grid g3" style={{ alignItems: "stretch" }}>
        {p.goals.map((g) => {
          const done = g.target ? Math.min(100, (g.saved / g.target) * 100) : 0;
          const left = Math.max(0, g.target - g.saved);
          const months = today && g.by ? monthsBetween(today, g.by) : null;
          const need = months !== null && months > 0 ? left / months : null;
          const status = done >= 100 ? "Reached" : need === null ? (months !== null && months <= 0 ? "Past date" : "No date") : g.monthly >= need ? "On track" : "Behind";
          return (
            <div className="card goal-card" key={g.id}>
              <div className="asset-top">
                <div><span className="eyebrow">{g.type}</span><h3>{g.name}</h3></div>
                <EditButton name={g.name} onClick={() => editor.edit(g)} />
              </div>
              <div className="stat-big" style={{ marginTop: 0 }}><M v={g.saved} /> <small>of <M v={g.target} /></small></div>
              <div className="meter lime"><i style={{ width: `${done}%` }} /></div>
              <div className="row-item" style={{ borderTop: 0, padding: 0 }}><span>{pct(done, 0)} · by {date(g.by)}</span><span className={`tag ${status === "On track" || status === "Reached" ? "ok" : "watch"}`}>{status}</span></div>
              <p className="delta" style={{ marginTop: 0 }}>Adding <M v={g.monthly} /> a month{need !== null && done < 100 ? <> · needs <M v={need} /></> : null}</p>
            </div>
          );
        })}
        {p.goals.length === 0 && <div className="card"><Empty what="goals" /></div>}
      </div>

      <div className="p-grid g-main" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>Your investable wealth to age {s.retireAge}</h3><span className="pill-tag">Future dollars</span></div>
          <div className="amt-v"><AreaChart data={path.map((v, i) => ({ d: `${s.age + i}`, v }))} label="Projected investable wealth by age" /></div>
          <p className="delta" style={{ marginTop: 12 }}>Shares, super, cash and crypto of <M v={investable} /> today, plus your current surplus of <M v={Math.max(0, flow.surplus)} /> a month. Property and debt aren’t included.</p>
        </div>
        <div className="p-grid" style={{ alignContent: "start" }}>
          <div className="card">
            <div className="card-head"><h3>Assumptions</h3></div>
            <label className="slider-row">
              <span>Return p.a.<b>{s.investReturn}%</b></span>
              <input type="range" min={0} max={10} step={0.5} value={s.investReturn} onChange={(e) => setS({ ...s, investReturn: +e.target.value })} aria-label="Assumed yearly return" />
            </label>
            <label className="slider-row">
              <span>Retire at<b>{s.retireAge}</b></span>
              <input type="range" min={40} max={75} value={s.retireAge} onChange={(e) => setS({ ...s, retireAge: +e.target.value })} aria-label="Retirement age" />
            </label>
          </div>
          <Stat tone="dark" label="25× yearly living costs" value={<M v={freedom} />} note={<>{reach === 0 ? "Your investable wealth is above this today." : reach > 0 ? `This projection passes it around age ${s.age + reach}.` : `Not reached by age ${s.retireAge} on these assumptions.`} Living costs of {money(spendYear)} a year, in today’s dollars.</>} />
        </div>
      </div>
      <Disclaimer>Projections are illustrations, not forecasts. Real returns vary and can be negative. The 25× figure is a rule of thumb, and super can’t usually be accessed before preservation age.</Disclaimer>
      {editor.modal}
    </>
  );
}
