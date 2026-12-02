"use client";
import { usePortfolio } from "@/lib/portfolio";
import { cashflow, sum } from "@/lib/calc";
import { useEditor } from "@/components/useEditor";
import { AddButton, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import type { Field } from "@/components/RecordModal";
import { date, pct } from "@/lib/format";

const fields: Field[] = [
  { k: "name", label: "Account name", required: true },
  { k: "institution", label: "Institution", required: true },
  { k: "type", label: "Type", type: "select", options: ["Transaction", "Savings", "Offset", "Term deposit", "Foreign currency", "Physical cash"], def: "Savings" },
  { k: "balance", label: "Balance (AUD)", type: "number", required: true },
  { k: "rate", label: "Interest rate % p.a.", type: "number" },
  { k: "maturity", label: "Maturity date", type: "date", hint: "Term deposits only" },
];

export default function Cash() {
  const { p } = usePortfolio();
  const editor = useEditor("cash", "account", fields);
  const total = sum(p.cash, (c) => c.balance);
  const interest = sum(p.cash, (c) => (c.balance * c.rate) / 100);
  const offset = sum(p.cash.filter((c) => c.type === "Offset"), (c) => c.balance);
  const homeRate = p.debts.find((d) => d.type === "Home loan")?.rate ?? 0;
  const spend = cashflow(p).expense;

  return (
    <>
      <PageHead title="Cash" action={<AddButton onClick={editor.add}>Add account</AddButton>}>
        Everyday accounts, savings, offsets and term deposits.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Total cash" value={<M v={total} />} note={`${p.cash.length} accounts`} />
        <Stat label="Interest a year" value={<M v={interest} />} note={`${pct(total ? (interest / total) * 100 : 0, 2)} average`} />
        <Stat label="In offset" value={<M v={offset} />} note={homeRate ? <>saves about <M v={(offset * homeRate) / 100} /> a year</> : "No home loan listed"} />
        <Stat tone="lime" label="Months of expenses" value={spend ? (total / spend).toFixed(1) : "—"} note="Covered by cash today" />
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Accounts</h3></div>
        {p.cash.length === 0 ? <Empty what="accounts" /> : (
          <div className="tbl-wrap">
            <table className="tbl tbl-stack">
              <thead><tr><th>Account</th><th>Type</th><th className="r">Rate</th><th className="r">Matures</th><th className="r">Balance</th><th><span className="sr">Edit</span></th></tr></thead>
              <tbody>
                {p.cash.map((c) => (
                  <tr key={c.id}>
                    <td><b>{c.name}</b><small>{c.institution}</small></td>
                    <td data-l="Type"><span className="type-dot">{c.type}</span></td>
                    <td className="r" data-l="Rate">{c.rate ? pct(c.rate, 2) : "—"}</td>
                    <td className="r" data-l="Matures">{c.maturity ? date(c.maturity) : "—"}</td>
                    <td className="r" data-l="Balance"><b><M v={c.balance} /></b></td>
                    <td className="r act"><EditButton name={c.name} onClick={() => editor.edit(c)} /></td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr><td>Total</td><td /><td /><td /><td className="r"><M v={total} /></td><td /></tr></tfoot>
            </table>
          </div>
        )}
      </div>
      <p className="note-box" style={{ marginTop: 16 }}>The Financial Claims Scheme protects deposits up to a limit per account holder at each authorised deposit-taking institution. Check how it applies if you hold large amounts with one bank.</p>
      <Disclaimer />
      {editor.modal}
    </>
  );
}
