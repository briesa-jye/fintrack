"use client";
import { usePortfolio } from "@/lib/portfolio";
import { sum, totals } from "@/lib/calc";
import { useEditor } from "@/components/useEditor";
import { AddButton, Change, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import type { Field } from "@/components/RecordModal";
import { pct, price, signedMoney } from "@/lib/format";

const fields: Field[] = [
  { k: "code", label: "Symbol", required: true, hint: "e.g. BTC" },
  { k: "name", label: "Name", required: true },
  { k: "platform", label: "Exchange or wallet" },
  { k: "units", label: "Amount held", type: "number", required: true },
  { k: "price", label: "Price now (AUD)", type: "number", required: true },
  { k: "cost", label: "Total cost base (AUD)", type: "number" },
];

export default function Crypto() {
  const { p } = usePortfolio();
  const editor = useEditor("crypto", "coin", fields, { day: 0 });
  const value = sum(p.crypto, (c) => c.units * c.price);
  const cost = sum(p.crypto, (c) => c.cost);
  const day = sum(p.crypto, (c) => (c.units * c.price * (c.day || 0)) / 100);
  const share = totals(p).assets ? (value / totals(p).assets) * 100 : 0;
  const platforms = Object.entries(p.crypto.reduce<Record<string, number>>((m, c) => { const k = c.platform || "Not set"; m[k] = (m[k] ?? 0) + c.units * c.price; return m; }, {})).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHead title="Crypto" action={<AddButton onClick={editor.add}>Add coin</AddButton>}>
        Coins held across exchanges and your own wallets, with cost base for each.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Market value" value={<M v={value} />} note={<><span className={`chg ${day >= 0 ? "up" : "down"}`}><M v={day} fmt={signedMoney} /></span> 24 hours (demo)</>} />
        <Stat label="Unrealised gain" value={<M v={value - cost} fmt={signedMoney} />} note={cost ? <Change v={((value - cost) / cost) * 100} suffix=" on cost" /> : "No cost base yet"} />
        <Stat label="Share of your assets" value={pct(share)} note="Crypto prices can move sharply" />
        <Stat tone="lime" label="Platforms" value={platforms.length} note="Exchanges and wallets" />
      </div>
      <div className="p-grid g-main" style={{ marginTop: 16, alignItems: "start" }}>
        <div className="card">
          <div className="card-head"><h3>Coins</h3></div>
          {p.crypto.length === 0 ? <Empty what="coins" /> : (
            <div className="tbl-wrap">
              <table className="tbl tbl-stack">
                <thead><tr><th>Coin</th><th className="r">Held × price</th><th className="r">Value</th><th className="r">Gain</th><th><span className="sr">Edit</span></th></tr></thead>
                <tbody>
                  {p.crypto.map((c) => (
                    <tr key={c.id}>
                      <td><b>{c.code}</b><small>{c.name} · {c.platform || "No platform"}</small></td>
                      <td className="r" data-l="Held × price">{c.units} × <span>{price(c.price)}</span></td>
                      <td className="r" data-l="Value"><b><M v={c.units * c.price} /></b></td>
                      <td className="r" data-l="Gain">{c.cost ? <Change v={((c.units * c.price - c.cost) / c.cost) * 100} /> : "—"}<small><M v={c.units * c.price - c.cost} fmt={signedMoney} /></small></td>
                      <td className="r act"><EditButton name={c.code} onClick={() => editor.edit(c)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card">
          <div className="card-head"><h3>Where it’s held</h3></div>
          {platforms.map(([n, v]) => (
            <div className="cap" key={n}>
              <div><span>{n}</span><b><M v={v} /></b></div>
              <div className="meter lime"><i style={{ width: `${value ? (v / value) * 100 : 0}%` }} /></div>
            </div>
          ))}
          <p className="note-box" style={{ marginTop: 18 }}>Never enter seed phrases or private keys here. Fintrack only needs amounts.</p>
        </div>
      </div>
      <Disclaimer>Prices are demo values, not live quotes. Swapping one coin for another can be a capital gains event.</Disclaimer>
      {editor.modal}
    </>
  );
}
