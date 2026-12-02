"use client";
import { usePortfolio } from "@/lib/portfolio";
import { useSettings } from "@/lib/portfolio";
import { helpRepayment, payoff, sum, totals, type Strategy } from "@/lib/calc";
import { useLocal, useToday } from "@/lib/store";
import { useEditor } from "@/components/useEditor";
import { AddButton, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import { AreaChart } from "@/components/charts";
import type { Field } from "@/components/RecordModal";
import { debtChoices } from "@/lib/options";
import { duration, money, pct } from "@/lib/format";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const after = (today: string | null, months: number) => {
  if (!today) return "—";
  const [y, m] = today.split("-").map(Number);
  const i = m - 1 + months;
  return `${MONTHS[i % 12]} ${y + Math.floor(i / 12)}`;
};

export default function Debts() {
  const { p } = usePortfolio();
  const [s] = useSettings();
  const today = useToday();
  const [extra, setExtra] = useLocal<number>("payoff-extra", 500);
  const [strategy, setStrategy] = useLocal<Strategy>("payoff-strategy", "avalanche");
  const fields: Field[] = [
    { k: "name", label: "Name", required: true },
    { k: "lender", label: "Lender" },
    { k: "type", label: "Type", type: "select", options: debtChoices, def: "Personal loan" },
    { k: "balance", label: "Balance owing", type: "number", required: true },
    { k: "rate", label: "Interest or indexation %", type: "number" },
    { k: "monthly", label: "Repayment per month", type: "number" },
    { k: "limit", label: "Credit limit", type: "number", hint: "Cards and lines of credit" },
    { k: "propertyId", label: "Secured against", type: "select", options: [{ value: "", label: "Nothing" }, ...p.properties.map((x) => ({ value: x.id, label: x.name }))] },
    { k: "deductible", label: "Interest tax deductible?", type: "select", options: ["No", "Yes", "Partly"], def: "No" },
  ];
  const editor = useEditor("debts", "debt", fields);

  const total = totals(p).debts;
  const monthly = sum(p.debts, (d) => d.monthly);
  const interest = sum(p.debts.filter((d) => d.type !== "HECS-HELP"), (d) => (d.balance * d.rate) / 100);
  const avg = sum(p.debts, (d) => d.balance * d.rate) / (total || 1);
  const plan = payoff(p.debts, extra, strategy);
  const none = payoff(p.debts, 0, strategy);
  const step = Math.max(1, Math.round(plan.balances.length / 24));
  const curve = plan.balances.map((v, i) => ({ v, i })).filter((x) => x.i % step === 0 || x.i === plan.balances.length - 1).map((x) => ({ d: after(today, x.i).slice(-4), v: x.v }));
  const hasHelp = p.debts.some((d) => d.type === "HECS-HELP");

  return (
    <>
      <PageHead title="Debt" action={<AddButton onClick={editor.add}>Add debt</AddButton>}>
        Mortgages, investment and margin loans, car and personal loans, cards, buy now pay later and HECS-HELP.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Total owing" value={<M v={total} />} note={`${p.debts.length} debts`} />
        <Stat label="Repayments a month" value={<M v={monthly} />} />
        <Stat label="Interest a year" value={<M v={interest} />} note={`${pct(avg, 2)} average rate`} />
        <Stat tone="lime" label="Debt-free" value={plan.never ? "Not yet" : after(today, plan.months)} note={plan.never ? "Repayments don’t cover interest" : `${duration(plan.months)} on this plan`} />
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Your debts</h3></div>
        {p.debts.length === 0 ? <Empty what="debts" /> : (
          <div className="tbl-wrap">
            <table className="tbl tbl-stack">
              <thead><tr><th>Debt</th><th className="r">Rate</th><th className="r">Per month</th><th className="r">Deductible</th><th className="r">Balance</th><th><span className="sr">Edit</span></th></tr></thead>
              <tbody>
                {[...p.debts].sort((a, b) => b.balance - a.balance).map((d) => (
                  <tr key={d.id}>
                    <td><b>{d.name}</b><small>{d.type}{d.lender ? ` · ${d.lender}` : ""}{d.limit ? ` · ${pct((d.balance / d.limit) * 100, 0)} of limit used` : ""}</small></td>
                    <td className="r" data-l="Rate">{pct(d.rate, 2)}</td>
                    <td className="r" data-l="Per month">{d.monthly ? <M v={d.monthly} /> : "Via tax"}</td>
                    <td className="r" data-l="Deductible">{d.deductible}</td>
                    <td className="r" data-l="Balance"><b><M v={d.balance} /></b></td>
                    <td className="r act"><EditButton name={d.name} onClick={() => editor.edit(d)} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td>Total</td><td /><td className="r"><M v={monthly} /></td><td /><td className="r"><M v={total} /></td><td /></tr></tfoot>
            </table>
          </div>
        )}
      </div>

      <div className="p-grid g-main" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>Payoff path</h3><span className="pill-tag">Excludes HECS-HELP</span></div>
          <div className="amt-v">{curve.length > 1 ? <AreaChart data={curve} label="Total debt over time on this plan" /> : <div className="empty"><b>Nothing to pay off</b></div>}</div>
          <div className="kv">
            <div><small>Interest on this plan</small><b><M v={plan.interest} /></b></div>
            <div><small>Interest saved by extra</small><b><M v={Math.max(0, none.interest - plan.interest)} /></b></div>
            <div><small>Time saved</small><b>{duration(Math.max(0, none.months - plan.months))}</b></div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Test a plan</h3></div>
          <div className="seg" role="group" aria-label="Strategy">
            <button className={strategy === "avalanche" ? "on" : ""} aria-pressed={strategy === "avalanche"} onClick={() => setStrategy("avalanche")}>Avalanche</button>
            <button className={strategy === "snowball" ? "on" : ""} aria-pressed={strategy === "snowball"} onClick={() => setStrategy("snowball")}>Snowball</button>
          </div>
          <p className="soft" style={{ marginTop: 10 }}>{strategy === "avalanche" ? "Extra money goes to the highest rate first." : "Extra money goes to the smallest balance first."}</p>
          <label className="slider-row" style={{ marginTop: 16 }}>
            <span>Extra per month<b>{money(extra)}</b></span>
            <input type="range" min={0} max={5000} step={50} value={extra} onChange={(e) => setExtra(+e.target.value)} aria-label="Extra repayment per month" aria-valuetext={money(extra)} />
          </label>
          <div style={{ marginTop: 14 }}>
            {plan.cleared.map((c) => <div className="row-item" key={c.name}><span>{c.name}</span><span className="due">{after(today, c.month)}</span></div>)}
          </div>
        </div>
      </div>

      {hasHelp && (
        <p className="note-box" style={{ marginTop: 16 }}>HECS-HELP is repaid through the tax system based on your income and is indexed rather than charged interest. On a repayment income of {money(s.salary)}, the 2026–27 compulsory repayment would be about <b><M v={helpRepayment(s.salary)} /></b>. Repayment income can differ from salary.</p>
      )}
      <Disclaimer>Payoff results assume fixed rates and repayments, and ignore fees, break costs and offset balances.</Disclaimer>
      {editor.modal}
    </>
  );
}
