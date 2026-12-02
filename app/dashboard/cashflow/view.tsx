"use client";
import { usePortfolio } from "@/lib/portfolio";
import { cashflow, sum } from "@/lib/calc";
import { useEditor } from "@/components/useEditor";
import { Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import { Bars } from "@/components/charts";
import type { Field } from "@/components/RecordModal";
import { pct } from "@/lib/format";
import type { Flow } from "@/lib/data";

const fields: Field[] = [
  { k: "name", label: "Name", required: true },
  { k: "kind", label: "Money in or out", type: "select", options: ["Income", "Expense"], def: "Expense" },
  { k: "category", label: "Category", type: "select", options: ["Salary", "Rent", "Investments", "Government", "Debt repayments", "Property", "Household", "Food", "Transport", "Insurance", "Health", "Education", "Lifestyle", "Other"], def: "Other" },
  { k: "monthly", label: "Amount per month", type: "number", required: true },
];

export default function CashFlow() {
  const { p } = usePortfolio();
  const editor = useEditor("flows", "item", fields);
  const f = cashflow(p);
  const cats = Object.entries(p.flows.filter((x) => x.kind === "Expense").reduce<Record<string, number>>((m, x) => { m[x.category] = (m[x.category] ?? 0) + x.monthly; return m; }, {})).sort((a, b) => b[1] - a[1]);

  const list = (kind: string, items: Flow[]) => (
    <div className="card">
      <div className="card-head"><h3>{kind === "Income" ? "Money in" : "Money out"}</h3><b><M v={sum(items, (x) => x.monthly)} /></b></div>
      {items.length === 0 && <Empty what="items" />}
      {items.map((x) => (
        <div className="row-item" key={x.id}>
          <div>{x.name}<small>{x.category}</small></div>
          <div className="file-actions"><b><M v={x.monthly} /></b><EditButton name={x.name} onClick={() => editor.edit(x)} /></div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      <PageHead title="Cash flow" action={<button className="btn btn-sm btn-dark" onClick={editor.add}>+ Add item</button>}>
        A monthly picture of what comes in, what goes out and what’s left to put to work.
      </PageHead>
      <div className="p-grid g4">
        <Stat label="Income a month" value={<M v={f.income} />} />
        <Stat label="Spending a month" value={<M v={f.expense} />} />
        <Stat tone="dark" label="Surplus a month" value={<M v={f.surplus} />} note={<><M v={f.surplus * 12} /> a year</>} />
        <Stat tone="lime" label="Savings rate" value={pct(f.rate, 0)} note="Share of income left over" />
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Where it goes</h3><span className="pill-tag">Per month</span></div>
        <div className="amt-v scroll-x"><div style={{ minWidth: cats.length * 72 }}><Bars data={cats.map(([d, v], i) => ({ d: d === "Debt repayments" ? "Debt" : d, v, hi: i === 0 }))} height={200} /></div></div>
      </div>
      <div className="p-grid g2" style={{ marginTop: 16, alignItems: "start" }}>
        {list("Income", p.flows.filter((x) => x.kind === "Income"))}
        {list("Expense", p.flows.filter((x) => x.kind === "Expense"))}
      </div>
      <Disclaimer>Enter amounts as monthly averages. For yearly bills, divide by twelve.</Disclaimer>
      {editor.modal}
    </>
  );
}
