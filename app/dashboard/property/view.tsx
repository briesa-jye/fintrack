"use client";
import { usePortfolio } from "@/lib/portfolio";
import { propertyStats, sum } from "@/lib/calc";
import { useEditor } from "@/components/useEditor";
import { AddButton, Change, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import type { Field } from "@/components/RecordModal";
import { date, pct, signedMoney } from "@/lib/format";

const fields: Field[] = [
  { k: "name", label: "Name", required: true, hint: "A nickname, e.g. Northcote home" },
  { k: "kind", label: "Use", type: "select", options: ["Home", "Investment", "Holiday home", "Land", "Commercial"], def: "Home" },
  { k: "state", label: "State or territory", type: "select", options: ["NSW", "VIC", "QLD", "WA", "SA", "TAS", "ACT", "NT", "Overseas"], def: "NSW" },
  { k: "value", label: "Estimated value", type: "number", required: true },
  { k: "cost", label: "Purchase price and costs", type: "number" },
  { k: "acquired", label: "Date purchased", type: "date" },
  { k: "rentWeekly", label: "Rent per week", type: "number" },
  { k: "expenses", label: "Yearly running costs", type: "number", hint: "Rates, insurance, strata, management, repairs" },
  { k: "share", label: "Your ownership %", type: "number", def: 100 },
];

export default function Property() {
  const { p } = usePortfolio();
  const editor = useEditor("properties", "property", fields);
  const stats = p.properties.map((x) => ({ x, s: propertyStats(x, p.debts) }));
  const value = sum(stats, (r) => r.s.value);
  const loan = sum(stats, (r) => r.s.loan);
  const rent = sum(stats, (r) => r.s.rent);
  const investCash = sum(stats.filter((r) => r.x.rentWeekly > 0), (r) => r.s.cashflow);

  return (
    <>
      <PageHead title="Property" action={<AddButton onClick={editor.add}>Add property</AddButton>}>
        Your home and investment properties, each matched to the loans against it. Add or link loans on the Debt page.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Property value" value={<M v={value} />} note="Your share, your estimates" />
        <Stat label="Equity" value={<M v={value - loan} />} note={<><M v={loan} /> in linked loans</>} />
        <Stat label="Loan-to-value" value={pct(value ? (loan / value) * 100 : 0, 0)} note="Across all properties" />
        <Stat tone="lime" label="Investment cash flow" value={<M v={investCash} fmt={signedMoney} />} note={<>a year, before tax · <M v={rent} /> rent</>} />
      </div>

      <div className="p-grid g2" style={{ marginTop: 16, alignItems: "start" }}>
        {stats.map(({ x, s }) => (
          <div className="card" key={x.id}>
            <div className="asset-top">
              <div><span className="eyebrow">{x.kind} · {x.state}{x.share !== 100 ? ` · ${x.share}% yours` : ""}</span><h3>{x.name}</h3></div>
              <EditButton name={x.name} onClick={() => editor.edit(x)} />
            </div>
            <div className="stat-big"><M v={s.value} /></div>
            <div className="delta">{x.cost ? <><Change v={((x.value - x.cost) / x.cost) * 100} /> since {date(x.acquired)}</> : "Add the purchase price to see growth"}</div>
            <div className="cap" style={{ marginTop: 18 }}>
              <div><span>Loan-to-value</span><b>{pct(s.lvr, 0)}</b></div>
              <div className={`meter ${s.lvr > 80 ? "warn" : "lime"}`}><i style={{ width: `${Math.min(100, s.lvr)}%` }} /></div>
              <small>{s.lvr > 80 ? "Above 80%. Lenders commonly treat this as higher risk." : "Equity is the part of the value the loan doesn’t cover."}</small>
            </div>
            <div className="kv">
              <div><small>Equity</small><b><M v={s.equity} /></b></div>
              <div><small>Loan</small><b><M v={s.loan} /></b></div>
              <div><small>Interest / yr</small><b><M v={s.interest} /></b></div>
              <div><small>Running costs</small><b><M v={s.costs} /></b></div>
              {x.rentWeekly > 0 ? (
                <>
                  <div><small>Gross yield</small><b>{pct(s.grossYield)}</b></div>
                  <div><small>Net yield</small><b>{pct(s.netYield)}</b></div>
                  <div><small>Rent / yr</small><b><M v={s.rent} /></b></div>
                  <div><small>Cash flow / yr</small><b><M v={s.cashflow} fmt={signedMoney} /></b></div>
                </>
              ) : (
                <div><small>Cost to hold / yr</small><b><M v={s.interest + s.costs} /></b></div>
              )}
            </div>
            {x.rentWeekly > 0 && s.cashflow < 0 && <p className="note-box" style={{ marginTop: 16 }}>Costs and interest are above rent, so this property is negatively geared. Negative gearing rules for residential property change from 1 July 2027, so check how they apply with your tax agent.</p>}
          </div>
        ))}
        {stats.length === 0 && <div className="card"><Empty what="properties" /></div>}
      </div>
      <Disclaimer>Values are your own estimates, not valuations. Interest is estimated from the current balance and rate.</Disclaimer>
      {editor.modal}
    </>
  );
}
