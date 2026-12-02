"use client";
import { usePortfolio } from "@/lib/portfolio";
import { sum, totals } from "@/lib/calc";
import { useLocal, useToday } from "@/lib/store";
import { useEditor } from "@/components/useEditor";
import { AddButton, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import type { Field } from "@/components/RecordModal";
import { date } from "@/lib/format";

const fields: Field[] = [
  { k: "type", label: "Type of cover", type: "select", options: ["Life", "Total and permanent disability", "Income protection", "Trauma", "Home and contents", "Landlord", "Car", "Health", "Other"], def: "Life" },
  { k: "insurer", label: "Insurer", required: true },
  { k: "cover", label: "Cover amount", type: "number", hint: "Yearly benefit for income protection" },
  { k: "premium", label: "Premium per year", type: "number" },
  { k: "renews", label: "Renews on", type: "date" },
  { k: "held", label: "Held", type: "select", options: ["Outside super", "Inside super"], def: "Outside super" },
];
const estate: [string, string, string][] = [
  ["will", "A current will", "Reviewed after big life changes such as a home, marriage, separation or children."],
  ["epoa", "Enduring power of attorney", "Someone to manage money matters if you can’t."],
  ["medical", "Medical decision maker or advance care plan", "Names differ between states and territories."],
  ["nomination", "Super beneficiary nominations", "Super usually sits outside your will."],
  ["guardian", "Guardians for children", "If you have children under 18."],
  ["records", "A record of accounts and contacts", "So the people you trust know where to look."],
];

export default function Protection() {
  const { p } = usePortfolio();
  const editor = useEditor("policies", "policy", fields);
  const today = useToday();
  const [done, setDone] = useLocal<string[]>("estate", ["will", "records"]);
  const premiums = sum(p.policies, (x) => x.premium);
  const life = sum(p.policies.filter((x) => x.type === "Life"), (x) => x.cover);
  const debts = totals(p).debts;
  const soon = (iso: string) => { if (!today || !iso) return false; const d = (Date.parse(iso) - Date.parse(today)) / 864e5; return d >= 0 && d <= 45; };

  return (
    <>
      <PageHead title="Protection and estate" action={<AddButton onClick={editor.add}>Add policy</AddButton>}>
        Insurance, renewals and the paperwork that decides what happens to your wealth.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Life cover" value={<M v={life} />} note={<>against <M v={debts} /> of debt</>} />
        <Stat label="Premiums a year" value={<M v={premiums} />} note={`${p.policies.length} policies`} />
        <Stat label="Renewing soon" value={p.policies.filter((x) => soon(x.renews)).length} note="In the next 45 days" />
        <Stat tone="lime" label="Estate checklist" value={`${done.length} of ${estate.length}`} note="Ticked as done" />
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Policies</h3></div>
        {p.policies.length === 0 ? <Empty what="policies" /> : (
          <div className="tbl-wrap">
            <table className="tbl tbl-stack">
              <thead><tr><th>Policy</th><th>Held</th><th className="r">Cover</th><th className="r">Premium / yr</th><th className="r">Renews</th><th><span className="sr">Edit</span></th></tr></thead>
              <tbody>
                {p.policies.map((x) => (
                  <tr key={x.id}>
                    <td><b>{x.type}</b><small>{x.insurer}</small></td>
                    <td data-l="Held">{x.held}</td>
                    <td className="r" data-l="Cover"><M v={x.cover} /></td>
                    <td className="r" data-l="Premium / yr"><M v={x.premium} /></td>
                    <td className="r" data-l="Renews">{soon(x.renews) ? <span className="tag watch">{date(x.renews)}</span> : date(x.renews)}</td>
                    <td className="r act"><EditButton name={`${x.type} policy`} onClick={() => editor.edit(x)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-head"><h3>Estate checklist</h3><span className="pill-tag">{done.length}/{estate.length}</span></div>
        {estate.map(([id, t, d]) => (
          <label className="check-row" key={id}>
            <input type="checkbox" checked={done.includes(id)} onChange={() => setDone((x) => (x.includes(id) ? x.filter((y) => y !== id) : [...x, id]))} />
            <span><b>{t}</b><small>{d}</small></span>
          </label>
        ))}
      </div>
      <Disclaimer>Fintrack can’t tell you how much cover you need or draft estate documents. Speak to a licensed adviser and a solicitor.</Disclaimer>
      {editor.modal}
    </>
  );
}
