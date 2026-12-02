"use client";
import { usePortfolio, useSettings } from "@/lib/portfolio";
import { CONCESSIONAL_CAP, FY, NON_CONCESSIONAL_CAP, SG_RATE, annualFee, netSuperContribution, project, sum } from "@/lib/calc";
import { useEditor } from "@/components/useEditor";
import { useLocal } from "@/lib/store";
import { AddButton, Disclaimer, EditButton, Empty, M, PageHead, Stat } from "@/components/kit";
import { AreaChart } from "@/components/charts";
import type { Field } from "@/components/RecordModal";
import { money, pct } from "@/lib/format";

const fields: Field[] = [
  { k: "name", label: "Fund name", required: true },
  { k: "option", label: "Investment option", def: "Balanced" },
  { k: "owner", label: "Whose super?", type: "select", options: ["You", "Partner", "SMSF"], def: "You" },
  { k: "balance", label: "Balance", type: "number", required: true },
  { k: "employerYtd", label: `Employer contributions ${FY}`, type: "number", hint: "So far this financial year" },
  { k: "sacrificeYtd", label: "Salary sacrifice and deductible", type: "number" },
  { k: "afterTaxYtd", label: "After-tax contributions", type: "number" },
  { k: "feePct", label: "Percentage fee %", type: "number" },
  { k: "feeFixed", label: "Fixed fees per year", type: "number" },
  { k: "return1y", label: "1-year return %", type: "number" },
  { k: "return5y", label: "5-year return % p.a.", type: "number" },
  { k: "nomination", label: "Beneficiary nomination", type: "select", options: ["Binding", "Non-lapsing", "Non-binding", "None"], def: "None" },
];

export default function Super() {
  const { p } = usePortfolio();
  const [s, setS] = useSettings();
  const [sacrifice, setSacrifice] = useLocal<number>("super-sacrifice", 5000);
  const editor = useEditor("supers", "super fund", fields);
  const mine = p.supers.filter((x) => x.owner !== "Partner");
  const balance = sum(p.supers, (x) => x.balance);
  const concessional = sum(mine, (x) => x.employerYtd + x.sacrificeYtd);
  const afterTax = sum(mine, (x) => x.afterTaxYtd);
  const fees = sum(p.supers, annualFee);
  const years = Math.max(0, s.retireAge - s.age);
  const mineBal = sum(mine, (x) => x.balance);
  const base = project(mineBal, netSuperContribution(s.salary, 0), s.superReturn, years);
  const extra = project(mineBal, netSuperContribution(s.salary, sacrifice), s.superReturn, years);
  const deflate = (v: number) => v / Math.pow(1.025, years);
  const end = extra[extra.length - 1];
  const roomLeft = Math.max(0, CONCESSIONAL_CAP - s.salary * SG_RATE);

  const slider = (label: string, value: number, min: number, max: number, step: number, show: string, set: (n: number) => void) => (
    <label className="slider-row">
      <span>{label}<b>{show}</b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => set(+e.target.value)} aria-label={label} aria-valuetext={show} />
    </label>
  );

  return (
    <>
      <PageHead title="Super" action={<AddButton onClick={editor.add}>Add fund</AddButton>}>
        Every fund you hold, your contributions against this year’s caps, fees, nominations and where it could be at retirement.
      </PageHead>
      <div className="p-grid g4">
        <Stat tone="dark" label="Total super" value={<M v={balance} />} note={`${p.supers.length} ${p.supers.length === 1 ? "fund" : "funds"}`} />
        <Stat label={`Concessional ${FY}`} value={<M v={concessional} />} note={`of ${money(CONCESSIONAL_CAP)} cap`} />
        <Stat label="Fees a year" value={<M v={fees} />} note={`${pct(balance ? (fees / balance) * 100 : 0, 2)} of your balance`} />
        <Stat tone="lime" label={`At age ${s.retireAge}`} value={<M v={deflate(end)} />} note="Projected, in today’s dollars" />
      </div>

      <div className="p-grid g2" style={{ marginTop: 16, alignItems: "start" }}>
        {p.supers.map((x) => (
          <div className="card" key={x.id}>
            <div className="asset-top">
              <div><span className="eyebrow">{x.owner === "You" ? "Your" : x.owner === "Partner" ? "Partner’s" : "SMSF"} · {x.option}</span><h3>{x.name}</h3></div>
              <EditButton name={x.name} onClick={() => editor.edit(x)} />
            </div>
            <div className="stat-big"><M v={x.balance} /></div>
            <div className="kv">
              <div><small>1 year</small><b>{pct(x.return1y)}</b></div>
              <div><small>5 years p.a.</small><b>{pct(x.return5y)}</b></div>
              <div><small>Fees / yr</small><b><M v={annualFee(x)} /></b></div>
              <div><small>This FY in</small><b><M v={x.employerYtd + x.sacrificeYtd + x.afterTaxYtd} /></b></div>
              <div><small>Nomination</small><b><span className={`tag ${x.nomination === "None" ? "low" : x.nomination === "Non-binding" ? "watch" : "ok"}`}>{x.nomination}</span></b></div>
            </div>
          </div>
        ))}
        {p.supers.length === 0 && <div className="card"><Empty what="super funds" /></div>}
      </div>

      <div className="p-grid g-main" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>Projection to age {s.retireAge}</h3><span className="pill-tag">Future dollars</span></div>
          <div className="amt-v">{years > 0 ? <AreaChart data={extra.map((v, i) => ({ d: `${s.age + i}`, v }))} label="Projected super balance by age" /> : <div className="empty"><b>Set a retirement age above your age</b></div>}</div>
          <p className="delta" style={{ marginTop: 12 }}>With <M v={sacrifice} /> a year extra: <b><M v={end} /></b>. Without: <b><M v={base[base.length - 1]} /></b>. Difference: <b><M v={end - base[base.length - 1]} /></b>.</p>
        </div>
        <div className="card">
          <div className="card-head"><h3>Your assumptions</h3></div>
          {slider("Age", s.age, 18, 74, 1, `${s.age}`, (n) => setS({ ...s, age: n }))}
          {slider("Retire at", s.retireAge, 50, 75, 1, `${s.retireAge}`, (n) => setS({ ...s, retireAge: n }))}
          {slider("Salary before super", s.salary, 30000, 350000, 1000, money(s.salary), (n) => setS({ ...s, salary: n }))}
          {slider("Extra salary sacrifice", sacrifice, 0, 25000, 500, money(sacrifice), setSacrifice)}
          {slider("Return after fees", s.superReturn, 2, 10, 0.5, `${s.superReturn}% p.a.`, (n) => setS({ ...s, superReturn: n }))}
        </div>
      </div>

      <div className="p-grid g2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-head"><h3>Contribution caps {FY}</h3></div>
          <div className="cap">
            <div><span>Concessional (before tax)</span><b><M v={concessional} /> / {money(CONCESSIONAL_CAP)}</b></div>
            <div className={`meter ${concessional > CONCESSIONAL_CAP ? "warn" : "lime"}`}><i style={{ width: `${Math.min(100, (concessional / CONCESSIONAL_CAP) * 100)}%` }} /></div>
            <small>Employer, salary sacrifice and personal deductible contributions. Unused amounts may be carried forward if you’re eligible.</small>
          </div>
          <div className="cap">
            <div><span>Non-concessional (after tax)</span><b><M v={afterTax} /> / {money(NON_CONCESSIONAL_CAP)}</b></div>
            <div className="meter lime"><i style={{ width: `${Math.min(100, (afterTax / NON_CONCESSIONAL_CAP) * 100)}%` }} /></div>
            <small>Limits depend on your total super balance and any bring-forward you’ve used.</small>
          </div>
        </div>
        <div className="card">
          <div className="card-head"><h3>Things to check</h3></div>
          <div className="row-item"><div>Employer contributions at {pct(SG_RATE * 100, 0)}<small>About <M v={s.salary * SG_RATE} /> a year on your salary</small></div></div>
          <div className="row-item"><div>Room under the cap for salary sacrifice<small>About <M v={roomLeft} /> this year, before any carry-forward</small></div></div>
          {sacrifice > roomLeft && <p className="note-box warn" style={{ marginTop: 8 }}>The extra amount in your projection would take you over the {money(CONCESSIONAL_CAP)} concessional cap on this salary.</p>}
          <div className="row-item"><div>Before you consolidate<small>Closing a fund can cancel the insurance inside it. Check first.</small></div></div>
        </div>
      </div>
      <Disclaimer>Projections assume steady returns and salary and ignore changes to law, insurance premiums and tax on high incomes. Today’s dollars assume 2.5% inflation. They are not a forecast.</Disclaimer>
      {editor.modal}
    </>
  );
}
