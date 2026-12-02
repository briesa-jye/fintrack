"use client";
import { useState } from "react";
import { usePortfolio, useSettings } from "@/lib/portfolio";
import { FY, cgtEstimate, dividends, helpRepayment, marginalRate, propertyStats, sum, taxWithMedicare } from "@/lib/calc";
import { useToday } from "@/lib/store";
import { Disclaimer, M, PageHead, Stat } from "@/components/kit";
import Dropdown from "@/components/Dropdown";
import { useToast } from "@/components/toast";
import { date, money, pct, signedMoney } from "@/lib/format";

export default function Tax() {
  const { p } = usePortfolio();
  const [s, setS] = useSettings();
  const today = useToday();
  const toast = useToast();
  const [pick, setPick] = useState("");
  const [portion, setPortion] = useState(100);

  const lots = [
    ...p.shares.map((x) => ({ id: x.id, label: `${x.code} · ${x.name}`, value: x.units * x.price, cost: x.cost, acquired: x.acquired })),
    ...p.properties.filter((x) => x.kind !== "Home").map((x) => ({ id: x.id, label: x.name, value: (x.value * x.share) / 100, cost: (x.cost * x.share) / 100, acquired: x.acquired })),
  ];
  const lot = lots.find((l) => l.id === pick) ?? lots[0];
  const sale = lot && today ? cgtEstimate((lot.value * portion) / 100, (lot.cost * portion) / 100, lot.acquired, today, s.salary) : null;

  const div = dividends(p.shares);
  const interestIncome = sum(p.cash, (c) => (c.balance * c.rate) / 100);
  const props = p.properties.filter((x) => x.rentWeekly > 0).map((x) => propertyStats(x, p.debts));
  const rent = sum(props, (x) => x.rent);
  const rentDeductions = sum(props, (x) => x.costs + x.interest);
  const otherIncome = sum(p.others, (o) => o.income);
  const help = p.debts.some((d) => d.type === "HECS-HELP") ? helpRepayment(s.salary) : 0;

  const summary: [string, number][] = [
    ["Salary (before tax)", s.salary],
    ["Dividends received", div.cash],
    ["Franking credits", div.credits],
    ["Interest earned", interestIncome],
    ["Rent received", rent],
    ["Rental interest and expenses", -rentDeductions],
    ["Other investment income", otherIncome],
  ];
  const taxable = Math.max(0, sum(summary, (r) => r[1]));
  const tax = Math.max(0, taxWithMedicare(taxable) - div.credits);

  function download() {
    const csv = [["Item", `Estimate ${FY} (AUD)`], ...summary.map(([n, v]) => [n, Math.round(v)]), ["Estimated taxable income", Math.round(taxable)]]
      .map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "fintrack-tax-summary.csv" }).click();
    URL.revokeObjectURL(url);
    toast("Tax summary downloaded");
  }

  return (
    <>
      <PageHead title="Tax time" action={<button className="btn btn-sm btn-ghost-dark" onClick={download}>Download CSV</button>}>
        A running picture of {FY} for you and your tax agent: investment income, franking, deductions and capital gains.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Estimated taxable income" value={<M v={taxable} />} note="A full year at today’s figures" />
        <Stat label="Estimated tax" value={<M v={tax} />} note="Incl. Medicare levy, after franking" />
        <Stat label="Marginal rate" value={pct(marginalRate(taxable) * 100, 0)} note="Plus 2% Medicare levy" />
        <Stat tone="lime" label="HELP repayment" value={<M v={help} />} note={help ? "Estimated, on salary only" : "None estimated"} />
      </div>

      <div className="p-grid g2" style={{ marginTop: 16, alignItems: "start" }}>
        <div className="card">
          <div className="card-head"><h3>Income and deductions</h3><span className="pill-tag">{FY}</span></div>
          <label className="slider-row">
            <span>Salary before tax<b>{money(s.salary)}</b></span>
            <input type="range" min={0} max={350000} step={1000} value={s.salary} onChange={(e) => setS({ ...s, salary: +e.target.value })} aria-label="Salary before tax" aria-valuetext={money(s.salary)} />
          </label>
          <div style={{ marginTop: 10 }}>
            {summary.map(([n, v]) => <div className="row-item" key={n}><span>{n}</span><b><M v={v} fmt={v < 0 ? signedMoney : money} /></b></div>)}
          </div>
        </div>

        <div className="card">
          <div className="card-head"><h3>What if I sold?</h3><span className="pill-tag">Capital gains</span></div>
          {!lot ? <div className="empty"><b>Nothing to sell yet</b>Add shares or an investment property.</div> : (
            <>
              <Dropdown label="Asset" value={lot.id} onChange={setPick} options={lots.map((l) => ({ value: l.id, label: l.label }))} />
              <label className="slider-row" style={{ marginTop: 16 }}>
                <span>Portion sold<b>{portion}%</b></span>
                <input type="range" min={5} max={100} step={5} value={portion} onChange={(e) => setPortion(+e.target.value)} aria-label="Portion sold" />
              </label>
              <div style={{ marginTop: 10 }}>
                <div className="row-item"><span>Acquired</span><b>{date(lot.acquired)}</b></div>
                <div className="row-item"><span>Proceeds</span><b><M v={(lot.value * portion) / 100} /></b></div>
                <div className="row-item"><span>{sale && sale.gain < 0 ? "Capital loss" : "Capital gain"}</span><b>{sale ? <M v={sale.gain} fmt={signedMoney} /> : "—"}</b></div>
                <div className="row-item"><div>50% discount<small>Held more than 12 months</small></div><span className={`tag ${sale?.discounted ? "ok" : "watch"}`}>{sale?.discounted ? "Applied" : "Not applied"}</span></div>
                <div className="row-item"><span>Added to taxable income</span><b>{sale ? <M v={sale.taxable} /> : "—"}</b></div>
                <div className="row-item"><span>Estimated extra tax</span><b style={{ fontSize: "1.2rem" }}>{sale ? <M v={sale.tax} /> : "—"}</b></div>
              </div>
            </>
          )}
        </div>
      </div>

      <p className="note-box warn" style={{ marginTop: 16 }}><b>Capital gains rules change from 1 July 2027.</b> The 50% discount is being replaced by cost base indexation and a 30% minimum tax for gains accruing from that date, with gains accrued earlier still eligible for the discount. This estimator uses the rules for sales before then. Ask a registered tax agent how the change affects your assets.</p>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Records to gather</h3></div>
        <div className="p-grid g2" style={{ gap: "0 28px" }}>
          {["Dividend and distribution statements", "Annual tax statements for ETFs and managed funds", "Buy and sell contract notes", "Rental income and expense statements", "Loan interest statements", "Depreciation schedule", "Notice of intent for personal super deductions", "Crypto transaction history"].map((x) => <div className="row-item" key={x}><span>{x}</span></div>)}
        </div>
      </div>
      <Disclaimer>Estimates use 2026–27 resident rates and a simplified 2% Medicare levy, without offsets, surcharges, depreciation or carried-forward losses. They are not a tax return.</Disclaimer>
    </>
  );
}
