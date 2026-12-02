"use client";
import { useState } from "react";
import { useLocal } from "@/lib/store";
import { useToast } from "@/components/toast";
import { Disclaimer, PageHead } from "@/components/kit";

type P = { id: string; name: string; cat: string; blurb: string; data: string[]; tint: string };
const providers: P[] = [
  { id: "banks", name: "Banks and credit unions", cat: "Open banking", blurb: "Balances and transactions through the Consumer Data Right.", data: ["Balances", "Transactions", "Loans"], tint: "#ffc3de" },
  { id: "brokers", name: "Share brokers", cat: "Investing", blurb: "Holdings, trades and dividends from your broker.", data: ["Holdings", "Trades", "Dividends"], tint: "#ffd3ac" },
  { id: "registries", name: "Share registries", cat: "Investing", blurb: "Distribution and dividend statements.", data: ["Dividends", "Tax statements"], tint: "#cbbcff" },
  { id: "supers", name: "Super funds", cat: "Super", blurb: "Balances, contributions and insurance.", data: ["Balance", "Contributions", "Insurance"], tint: "#f5a6dd" },
  { id: "exchanges", name: "Crypto exchanges", cat: "Crypto", blurb: "Read-only balances and history.", data: ["Balances", "Transactions"], tint: "#ffe7b0" },
  { id: "property", name: "Property estimates", cat: "Property", blurb: "Indicative values for your addresses.", data: ["Estimated value", "Rent estimate"], tint: "#ff9cc8" },
  { id: "accounting", name: "Accounting software", cat: "Business", blurb: "Bring in the value of a business you own.", data: ["Balance sheet"], tint: "#d9a0f0" },
  { id: "vehicles", name: "Vehicle valuations", cat: "Other assets", blurb: "Indicative values for cars and bikes.", data: ["Estimated value"], tint: "#eee9eb" },
];

export default function Connections() {
  const toast = useToast();
  const [on, setOn] = useLocal<Record<string, string[]>>("connections", {});
  const [open, setOpen] = useState<P | null>(null);
  const [scopes, setScopes] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const start = (x: P) => { setOpen(x); setScopes(on[x.id] ?? x.data); setConsent(false); };

  return (
    <>
      <PageHead title="Connections">How automatic updates will work. Nothing here connects to a real provider yet: this preview records your choice on this device only.</PageHead>
      <div className="note-box warn">Demo only. Fintrack will never ask for your banking password.</div>
      <div className="prov-grid">
        {providers.map((x) => (
          <div key={x.id} className={`prov ${on[x.id] ? "on" : ""}`}>
            <div className="prov-top">
              <span className="mono-tile" style={{ background: x.tint }}>{x.name[0]}</span>
              <div><b>{x.name}</b><small>{x.cat}</small></div>
              <span className={`st ${on[x.id] ? "st-connected" : "st-note"}`}>{on[x.id] ? "Demo on" : "Planned"}</span>
            </div>
            <p className="prov-blurb">{x.blurb}</p>
            <div className="dchips">{x.data.map((d) => <span key={d} className={on[x.id]?.includes(d) ? "on" : ""}>{d}</span>)}</div>
            <div className="prov-foot">
              <small>{on[x.id] ? `${on[x.id].length} data types chosen` : "Not connected"}</small>
              {on[x.id]
                ? <button className="btn btn-sm btn-ghost-dark" onClick={() => { setOn((p) => Object.fromEntries(Object.entries(p).filter(([k]) => k !== x.id))); toast(`${x.name} demo removed`); }}>Remove</button>
                : <button className="btn btn-sm btn-dark" onClick={() => start(x)}>Preview</button>}
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div className="wiz-wrap" onMouseDown={() => setOpen(null)} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
          <div className="wiz" role="dialog" aria-modal="true" aria-label={`Preview ${open.name}`} onMouseDown={(e) => e.stopPropagation()}>
            <button className="wiz-x" aria-label="Close" onClick={() => setOpen(null)} autoFocus>×</button>
            <div className="wiz-head">
              <span className="mono-tile lg" style={{ background: open.tint }}>{open.name[0]}</span>
              <div><h3>{open.name}</h3><p>Choose what Fintrack could read.</p></div>
            </div>
            <div className="wiz-scopes">
              {open.data.map((d) => (
                <label key={d} className={scopes.includes(d) ? "on" : ""}>
                  <input type="checkbox" checked={scopes.includes(d)} onChange={() => setScopes((s) => (s.includes(d) ? s.filter((y) => y !== d) : [...s, d]))} />
                  <div><b>{d}</b><small>Read only</small></div>
                </label>
              ))}
            </div>
            <label className="wiz-consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />I understand this is a preview and no real data will be shared or retrieved.</label>
            <div className="wiz-acts">
              <button className="btn btn-sm btn-ghost-dark" onClick={() => setOpen(null)}>Cancel</button>
              <button className="btn btn-sm btn-dark" disabled={!consent || scopes.length === 0} onClick={() => { setOn((p) => ({ ...p, [open.id]: scopes })); toast(`${open.name} demo switched on`); setOpen(null); }}>Switch on demo</button>
            </div>
          </div>
        </div>
      )}
      <Disclaimer />
    </>
  );
}
