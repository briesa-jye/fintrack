"use client";
import { useState } from "react";
import { usePortfolio } from "@/lib/portfolio";
import type { Share } from "@/lib/data";
import { dividends, heldOverYear, shareValue, sum } from "@/lib/calc";
import { useToday } from "@/lib/store";
import { useEditor } from "@/components/useEditor";
import { AddButton, Change, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import { Donut } from "@/components/charts";
import Dropdown from "@/components/Dropdown";
import type { Field } from "@/components/RecordModal";
import { compact, date, money, pct, price, signedMoney } from "@/lib/format";

const fields: Field[] = [
  { k: "code", label: "Code", required: true, hint: "e.g. VAS" },
  { k: "name", label: "Name", required: true },
  { k: "type", label: "Type", type: "select", options: ["Share", "ETF", "LIC", "Managed fund"], def: "ETF" },
  { k: "market", label: "Market", type: "select", options: ["ASX", "US", "Other"], def: "ASX" },
  { k: "units", label: "Units", type: "number", required: true },
  { k: "price", label: "Price now (AUD)", type: "number", required: true },
  { k: "cost", label: "Total cost base (AUD)", type: "number", required: true },
  { k: "acquired", label: "Date acquired", type: "date" },
  { k: "yieldPct", label: "Dividend yield %", type: "number" },
  { k: "franked", label: "Franked %", type: "number" },
  { k: "sector", label: "Sector or theme" },
];
const palette = ["#ff5fa8", "#a3155c", "#080808", "#b79cf5", "#ffb38a", "#ffc3de", "#6b3a8c", "#cdbfc5"];

export default function Shares() {
  const { p } = usePortfolio();
  const today = useToday();
  const editor = useEditor("shares", "holding", fields, { day: 0 });
  const [sort, setSort] = useState("value");
  const [type, setType] = useState("All");

  const value = sum(p.shares, shareValue);
  const cost = sum(p.shares, (s) => s.cost);
  const day = sum(p.shares, (s) => (shareValue(s) * (s.day || 0)) / 100);
  const div = dividends(p.shares);
  const gain = (s: Share) => (s.cost ? ((shareValue(s) - s.cost) / s.cost) * 100 : 0);
  const list = p.shares
    .filter((s) => type === "All" || s.type === type)
    .sort((a, b) => (sort === "value" ? shareValue(b) - shareValue(a) : sort === "gain" ? gain(b) - gain(a) : a.code.localeCompare(b.code)));
  const sectors = Object.entries(p.shares.reduce<Record<string, number>>((m, s) => { const k = s.sector || "Unclassified"; m[k] = (m[k] ?? 0) + shareValue(s); return m; }, {}))
    .sort((a, b) => b[1] - a[1]).map(([label, v], i) => ({ label, v, color: palette[i % palette.length] }));

  return (
    <>
      <PageHead title="Shares and funds" action={<AddButton onClick={editor.add}>Add holding</AddButton>}>
        Shares, ETFs, LICs and managed funds, with cost base, income and how long you’ve held each one.
      </PageHead>

      <div className="p-grid g4">
        <Stat tone="dark" label="Market value" value={<M v={value} />} note={<><span className={`chg ${day >= 0 ? "up" : "down"}`}><M v={day} fmt={signedMoney} /></span> last close (demo)</>} />
        <Stat label="Unrealised gain" value={<M v={value - cost} fmt={signedMoney} />} note={cost ? <Change v={((value - cost) / cost) * 100} suffix=" on cost" /> : "No cost base yet"} />
        <Stat label="Dividends a year" value={<M v={div.cash} />} note={`${pct(value ? (div.cash / value) * 100 : 0)} yield, estimated`} />
        <Stat tone="lime" label="Franking credits" value={<M v={div.credits} />} note={<><M v={div.grossedUp} /> grossed-up income</>} />
      </div>

      <div className="toolbar" style={{ marginTop: 20 }}>
        <Dropdown variant="pill" label="Type" value={type} onChange={setType} options={["All", "Share", "ETF", "LIC", "Managed fund"]} />
        <Dropdown variant="pill" label="Sort" value={sort} onChange={setSort} options={[{ value: "value", label: "Largest first" }, { value: "gain", label: "Best performing" }, { value: "code", label: "A to Z" }]} />
      </div>

      <div className="card">
        <div className="card-head"><h3>Holdings</h3><span className="pill-tag">{list.length} shown</span></div>
        {list.length === 0 ? <Empty what="holdings" /> : (
          <div className="tbl-wrap">
            <table className="tbl tbl-stack">
              <thead><tr><th>Holding</th><th className="r">Units × price</th><th className="r">Value</th><th className="r">Gain</th><th className="r">Held</th><th><span className="sr">Edit</span></th></tr></thead>
              <tbody>
                {list.map((s) => (
                  <tr key={s.id}>
                    <td><b>{s.code}</b><small>{s.name} · {s.market} · {s.type}</small></td>
                    <td className="r" data-l="Units × price">{s.units.toLocaleString("en-AU")} × {price(s.price)}</td>
                    <td className="r" data-l="Value"><b><M v={shareValue(s)} /></b></td>
                    <td className="r" data-l="Gain"><Change v={gain(s)} /><small><M v={shareValue(s) - s.cost} fmt={signedMoney} /></small></td>
                    <td className="r" data-l="Held">{today && s.acquired ? <span className={`tag ${heldOverYear(s.acquired, today) ? "ok" : "watch"}`}>{heldOverYear(s.acquired, today) ? "Over 12 mths" : "Under 12 mths"}</span> : "—"}<small>since {date(s.acquired)}</small></td>
                    <td className="r act"><EditButton name={s.code} onClick={() => editor.edit(s)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="p-grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>By sector or theme</h3></div>
          <div className="alloc">
            <div className="amt-v"><Donut data={sectors} centre={compact(value)} sub="invested" /></div>
            <div className="alloc-list">
              {sectors.map((x) => <div key={x.label}><i style={{ background: x.color }} /><span>{x.label}</span><b><M v={x.v} /></b><small>{pct(value ? (x.v / value) * 100 : 0, 0)}</small></div>)}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Estimated income by holding</h3></div>
          {[...p.shares].sort((a, b) => shareValue(b) * b.yieldPct - shareValue(a) * a.yieldPct).map((s) => (
            <div className="row-item" key={s.id}>
              <div><b>{s.code}</b><small>{pct(s.yieldPct)} yield · {pct(s.franked, 0)} franked</small></div>
              <span className="amt-v">{money((shareValue(s) * s.yieldPct) / 100)}</span>
            </div>
          ))}
        </div>
      </div>
      <Disclaimer>Prices are demo values, not live quotes. Yields are not guaranteed.</Disclaimer>
      {editor.modal}
    </>
  );
}
