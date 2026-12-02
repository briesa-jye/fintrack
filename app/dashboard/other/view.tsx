"use client";
import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio";
import { sum } from "@/lib/calc";
import { useToday } from "@/lib/store";
import { useEditor } from "@/components/useEditor";
import { AddButton, Change, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import Dropdown from "@/components/Dropdown";
import type { Field } from "@/components/RecordModal";
import { otherCategories } from "@/lib/options";
import { date, signedMoney } from "@/lib/format";

const fields: Field[] = [
  { k: "name", label: "Name", required: true },
  { k: "category", label: "Category", type: "select", options: otherCategories, def: "Other" },
  { k: "value", label: "Estimated value", type: "number", required: true },
  { k: "cost", label: "What you paid or lent", type: "number" },
  { k: "valued", label: "Valued on", type: "date" },
  { k: "income", label: "Income per year", type: "number" },
];

export default function Other() {
  const { p } = usePortfolio();
  const editor = useEditor("others", "asset", fields);
  const today = useToday();
  const [cat, setCat] = useState("All");
  const total = sum(p.others, (o) => o.value);
  const cost = sum(p.others, (o) => o.cost);
  const cats = [...new Set(p.others.map((o) => o.category))];
  const list = p.others.filter((o) => cat === "All" || o.category === cat);
  const stale = (iso: string) => !!today && !!iso && (Date.parse(today) - Date.parse(iso)) / 864e5 > 180;

  return (
    <>
      <PageHead title="Other assets" action={<AddButton onClick={editor.add}>Add asset</AddButton>}>
        Vehicles, bullion, art, collectibles, bonds, business interests, money owed to you and anything else of value.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Total value" value={<M v={total} />} note={`${p.others.length} items`} />
        <Stat label="Change on cost" value={<M v={total - cost} fmt={signedMoney} />} note="Vehicles usually lose value" />
        <Stat label="Income a year" value={<M v={sum(p.others, (o) => o.income)} />} note="Distributions and interest" />
        <Stat tone="lime" label="Needs revaluing" value={p.others.filter((o) => stale(o.valued)).length} note="Valued over six months ago" />
      </div>
      <div className="toolbar" style={{ marginTop: 20 }}>
        <Dropdown variant="pill" label="Category" value={cat} onChange={setCat} options={["All", ...cats]} />
      </div>
      {list.length === 0 ? <div className="card"><Empty what="assets here" /></div> : (
        <div className="p-grid g3">
          {list.map((o) => (
            <div className="card" key={o.id}>
              <div className="asset-top">
                <div><span className="eyebrow">{o.category}</span><h3>{o.name}</h3></div>
                <EditButton name={o.name} onClick={() => editor.edit(o)} />
              </div>
              <div className="stat-big"><M v={o.value} /></div>
              <div className="delta">{o.cost ? <><Change v={((o.value - o.cost) / o.cost) * 100} /> on <M v={o.cost} /></> : "No cost recorded"}</div>
              <div className="row-item" style={{ marginTop: 12, borderTop: "1px solid #f2eef0" }}>
                <span>Valued {date(o.valued)}</span>
                {stale(o.valued) && <span className="due soon">Update</span>}
              </div>
              {o.income > 0 && <div className="row-item"><span>Income a year</span><b><M v={o.income} /></b></div>}
            </div>
          ))}
        </div>
      )}
      <Disclaimer>Values are your own estimates. Some assets can be hard to sell quickly or at the value shown.</Disclaimer>
      {editor.modal}
    </>
  );
}
