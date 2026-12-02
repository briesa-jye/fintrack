"use client";
import { useState } from "react";
import Link from "next/link";
import { Reveal, SignUp, Arrow } from "./ui";

const tabs = [
  { k: "Track", big: "6", label: "asset classes", q: "My super, two properties and a pile of ETFs finally sit on the same page.", h: "Bring everything you own into one place.", p: "Shares, property, super, cash, crypto and the things that don’t fit a category. Each one has its own view with the numbers that matter for it.", l: ["Parcels, cost base and unrealised gain", "Property equity, LVR and rental yield", "Super contributions against your caps"] },
  { k: "Understand", big: "1", label: "net worth", q: "Seeing equity after the loans was a different feeling from seeing the house price.", h: "See how it all fits together.", p: "Allocation, history, concentration and debt against assets. Switch your home or super out to see what’s actually investable.", l: ["Allocation across every class", "Net worth history", "Investable wealth view"] },
  { k: "Plan", big: "30yr", label: "projections", q: "I moved the extra repayment slider and watched years disappear off the loan.", h: "Test a change before you make it.", p: "Projections for super and investments, a debt payoff comparison and goals with target dates, all using your own figures and assumptions you control.", l: ["Retirement projection", "Avalanche or snowball payoff", "Goals and savings rate"] },
  { k: "Finn", big: "24/7", label: "your money explainer", q: "I asked Finn what a franking credit was and got a straight answer using my own numbers.", h: "Ask Finn. Learn as you go.", p: "Finn explains concepts in plain English and points you to the right page. Finn doesn’t recommend products or tell you what to buy.", l: ["Plain-English explanations", "Answers that use your figures", "Clear on when to see a professional"] },
  { k: "Live feeds", soon: true, big: "CDR", label: "planned", q: "Automatic bank and broker feeds are on the roadmap. Today you add and import.", h: "Automatic feeds, when they’re ready.", p: "Direct connections to banks, brokers and super funds will only switch on once they meet the Consumer Data Right and security requirements that apply.", l: ["Not available today", "Read-only access by design", "You choose what is shared"] },
];

export function Features() {
  const [t, setT] = useState(0);
  const f = tabs[t];
  return (
    <section className="feat section-md bg-white" id="platform">
      <div className="wrap">
        <Reveal><h2 className="h-h2">Everything it takes to run your wealth.</h2></Reveal>
        <div className="pills" role="tablist">
          {tabs.map((x, i) => (
            <button key={x.k} role="tab" aria-selected={t === i} className={`pill ${t === i ? "active" : ""}`} onClick={() => setT(i)}>
              {x.k}{x.soon && <span className="soon">SOON</span>}
            </button>
          ))}
        </div>
        <div className="feat-stage" key={f.k}>
          <div className="feat-card glass fade-swap">
            <div>
              <div className="big">{f.big}</div>
              <div className="big-label">{f.label}</div>
            </div>
            <div>
              <q>{f.q}</q>
              <div className="who"><b>Sample feedback</b>Illustrative, not a real customer</div>
            </div>
          </div>
          <div className="feat-card visual fade-swap">
            <span className="label-tag">{f.k}</span>
            <h3>{f.h}</h3>
            <p>{f.p}</p>
            <div className="feat-list">{f.l.map((x) => <span key={x}>{x}</span>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

const classes: [string, string, string, string[]][] = [
  ["01", "Shares, ETFs and funds", "ASX and international holdings, LICs and managed funds, with cost base and income.", ["Unrealised gain by holding", "Dividends and franking credits", "12-month CGT flag"]],
  ["02", "Property", "Your home and investment properties, matched to the loans against them.", ["Equity and loan-to-value", "Rent, yield and cash flow", "Ownership share"]],
  ["03", "Super", "Every fund you hold, including the one from your old job.", ["Contributions against caps", "Fees and returns compared", "Projection to retirement"]],
  ["04", "Cash", "Everyday, savings, offsets and term deposits.", ["Interest rate on each account", "Term deposit maturities", "Months of expenses covered"]],
  ["05", "Crypto", "Coins held across exchanges and your own wallets.", ["Cost base per coin", "Platform split", "Share of your wealth"]],
  ["06", "Other assets", "Vehicles, bullion, art, collectibles, bonds, private business and money owed to you.", ["Your own valuations", "Valuation dates", "Income from each"]],
  ["07", "Debt", "Mortgages, investment and margin loans, car, personal, cards, buy now pay later and HECS-HELP.", ["Rates and repayments", "Payoff strategies", "Deductible vs not"]],
  ["08", "Cash flow, goals and tax", "What’s left each month, where it’s heading and what to hand your accountant.", ["Savings rate", "Goals with dates", "Tax-time summary"]],
  ["09", "Protection and estate", "The part most trackers forget: what happens if something goes wrong.", ["Insurance cover and renewals", "Beneficiary nominations", "Will and attorney checklist"]],
];

export function Modules() {
  return (
    <section className="mods section-md bg-white" id="assets">
      <div className="wrap">
        <Reveal><h2 className="h-h2" style={{ maxWidth: "10em" }}>If it’s part of your wealth, it has a home.</h2></Reveal>
        <Reveal delay={80}><p style={{ marginTop: 16, maxWidth: "36em", color: "var(--primary-dark)", fontSize: "var(--text-sm)" }}>Nine areas, each with its own view, all feeding one net worth figure.</p></Reveal>
        <div className="mod-grid">
          {classes.map(([k, n, d, l], i) => (
            <Reveal key={k} delay={(i % 3) * 90}>
              <div className="mod">
                <div className="mod-top"><span className="eyebrow">{k}</span></div>
                <h3>{n}</h3>
                <p>{d}</p>
                <ul>{l.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const steps = [
  { k: "Add", ico: "↑", h: "From scattered accounts to one balance sheet.", items: [["Enter or import", "Add holdings by hand or import your holdings from a CSV."], ["Link loans to property", "Equity and loan-to-value follow automatically."], ["Keep records with them", "Statements, valuations and policies filed alongside."]] },
  { k: "Analyse", ico: "◎", h: "Every dollar, accounted for.", items: [["Allocation", "See where your wealth is concentrated."], ["Income", "Rent, dividends, interest and franking credits."], ["Cost of debt", "Rates, interest and what’s deductible."]] },
  { k: "Plan", ico: "✦", h: "A plan that moves with you.", items: [["Projections", "Super and investments, with assumptions you set."], ["Payoff strategies", "Compare paying highest rate or smallest balance first."], ["Goals", "Target, date and what it takes each month."]] },
];
const rows = [
  ["Property", "$1,823,000", "58", "▲ 4.1%"],
  ["Shares", "$184,776", "30", "▲ 9.6%"],
  ["Super", "$232,950", "36", "▲ 8.9%"],
  ["Cash", "$106,740", "20", "▲ 1.2%"],
  ["Crypto", "$35,690", "10", "▼ 6.3%"],
  ["Other", "$163,800", "18", "▲ 2.4%"],
];

export function Platform() {
  const [t, setT] = useState(0);
  const [o, setO] = useState(0);
  const s = steps[t];
  return (
    <section className="smg section-md bg-accent">
      <div className="wrap">
        <div className="smg-head">
          <Reveal><h2 className="h-h2">Add it, understand it, act on it. One account.</h2></Reveal>
          <Reveal delay={100}><p>Everything your household balance sheet needs in one place.</p></Reveal>
        </div>
        <div className="smg-tabs">
          {steps.map((x, i) => (
            <button key={x.k} className={`smg-tab ${t === i ? "active" : ""}`} aria-pressed={t === i} onClick={() => { setT(i); setO(0); }}>
              <i>{x.ico}</i>{x.k}
            </button>
          ))}
        </div>
        <div className="smg-stage" key={s.k}>
          <div className="smg-left fade-swap">
            <h3>{s.h}</h3>
            <div className="smg-items">
              {s.items.map(([h, p], i) => (
                <button key={h} className={`smg-item ${o === i ? "open" : ""}`} aria-expanded={o === i} onClick={() => setO(i)}>
                  <b>{h}<span>{o === i ? "−" : "+"}</span></b>
                  <p>{p}</p>
                </button>
              ))}
            </div>
            <div className="smg-cta"><SignUp variant="dark" /></div>
          </div>
          <div className="smg-right fade-swap">
            <div className="dash" aria-label="Product preview (illustrative)">
              <div className="dash-side">
                <div className="logo">fintrack<i /></div>
                {["Overview", "Shares", "Property", "Super", "Debt", "Goals"].map((x, i) => <span key={x} className={i === 0 ? "on" : ""}>{x}</span>)}
              </div>
              <div className="dash-main">
                <h5>Assets · Example data</h5>
                <div className="trow th"><span>Class</span><span>Value</span><span>Share</span><span>12 months</span></div>
                {rows.map(([m, v, w, c]) => (
                  <div className="trow" key={m}>
                    <b style={{ fontWeight: 600 }}>{m}</b>
                    <span>{v}</span>
                    <div className="share-bar"><i style={{ width: `${w}%` }} /></div>
                    <span className={`tag ${c.startsWith("▲") ? "ok" : "watch"}`}>{c}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="float-img"><span className="eyebrow">Net worth</span><b>$1.57m</b>after $976k of debt</div>
          </div>
        </div>
      </div>
    </section>
  );
}

const sources: [string, number][] = [["Share broker CSVs", 0], ["Bank statements", 0], ["Super statements", 0], ["Property valuations", 0], ["Loan statements", 0], ["Exchange exports", 0], ["Dividend statements", 0], ["Insurance policies", 0], ["Spreadsheets", 0], ["Manual entry", 0], ["Open banking feeds", 1], ["Broker sync", 1], ["Live market prices", 1], ["Property estimates", 1]];
const sci: [string, string, string, boolean][] = [
  ["Net worth", "A − D", "Everything you own, less everything you owe. The one number that counts both sides.", true],
  ["Property", "LVR", "Loan-to-value ratio shows how much of a property the lender is still exposed to.", false],
  ["Dividends", "30%", "Franking credits reflect company tax already paid on a dividend.", false],
  ["Super", "12%", "The super guarantee rate your employer pays on ordinary time earnings.", false],
  ["Contributions", "$32.5k", "The general concessional contributions cap for 2026–27.", false],
  ["Capital gains", "12 mo", "Holding period that matters when working out a capital gains discount.", false],
  ["Cash", "6 mo", "A commonly used yardstick for an emergency fund, measured in expenses.", false],
  ["Independence", "25×", "A rule of thumb for the portfolio that might support your yearly spend. Not a guarantee.", true],
];

export function Sources() {
  return (
    <section className="sources section-md" id="learn">
      <div className="wrap">
        <Reveal><h2 className="h-h2">Every source. Every number.</h2></Reveal>
        <Reveal delay={80}><p className="sub">Type it in or import it today. Automatic feeds are marked as coming soon.</p></Reveal>
        <div className="src-grid">
          {sources.map(([s, later], i) => (
            <Reveal key={s} delay={(i % 7) * 40}><span className={`src ${later ? "later" : ""}`}><i />{s}{later ? <span className="soon" style={{ background: "#f1ecee" }}>SOON</span> : null}</span></Reveal>
          ))}
        </div>
        <div className="sci-grid">
          {sci.map(([h, n, p, dark], i) => (
            <Reveal key={h} delay={(i % 4) * 70}>
              <div className={`sci ${dark ? "dark" : ""}`}>
                <div><span className="eyebrow">{h}</span><h4 className="n">{n}</h4></div>
                <p>{p}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Security() {
  const c = [
    ["27001", "ISO 27001", "Intended certification for information security management."],
    ["SOC2", "SOC 2 Type II", "Planned assessment. No audit report is available yet."],
    ["APP", "Privacy Act", "Being designed around the Australian Privacy Principles."],
    ["CDR", "Consumer Data Right", "Bank feeds would run through the CDR framework. Not accredited today."],
  ];
  return (
    <section className="sec section-md bg-white">
      <div className="wrap">
        <Reveal><h2 className="h-h2">Security built for financial data.</h2></Reveal>
        <Reveal delay={80}><p className="sub">Your balance sheet is about as private as information gets. This preview keeps everything in your own browser.</p></Reveal>
        <div className="sec-grid">
          {c.map(([s, h, p], i) => (
            <Reveal key={h} delay={i * 80}>
              <div className="sec-card">
                <div className="top"><span className="seal">{s.length > 4 ? s.slice(0, 3) : s}</span><span className="badge">PLANNED</span></div>
                <div><h4>{h}</h4><p>{p}</p></div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const quotes = [
  { hl: true, e: "Sample · Property investor", q: "I knew what the unit was worth. I didn’t know what it cost me each month until the loan sat next to the rent.", i: "EM" },
  { e: "Sample · Retiring soon", q: "Two super funds, a term deposit and my shares in one projection. I finally had something to take to my adviser.", i: "RT" },
  { e: "Sample · Paying off debt", q: "Seeing the card rate next to the car loan made the order obvious.", i: "JL" },
];

export function Testimonials() {
  return (
    <section className="tst-section section-md bg-white">
      <div className="wrap tst-head">
        <Reveal><h2 className="h-h2" style={{ maxWidth: "10em" }}>What we want members to say.</h2></Reveal>
      </div>
      <div className="tst-track">
        {quotes.map((x) => (
          <div key={x.q} className={`tst ${x.hl ? "hl" : ""}`}>
            <div>
              <span className="eyebrow">{x.e}</span>
              <blockquote>“{x.q}”</blockquote>
            </div>
            <div>
              <div className="foot"><span className="avatar">{x.i}</span><div><b>Fintrack member</b>Sample feedback</div></div>
              <small className="note">Placeholder copy for the preview. Replace with real member quotes before launch.</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  ["What is Fintrack?", "A wealth platform for individuals and households. You add what you own and what you owe, and Fintrack shows your net worth, how it’s split, what it earns and where it could be heading."],
  ["Is Fintrack financial advice?", "No. Fintrack provides general information and calculators. It doesn’t consider your objectives or circumstances, recommend products or tell you what to buy or sell. For advice, see a licensed financial adviser, and for tax, a registered tax agent."],
  ["What can I track?", "Shares, ETFs, LICs and managed funds, property, super, cash and term deposits, crypto, vehicles, bullion, art, collectibles, bonds, private business interests, money owed to you, and every kind of debt including HECS-HELP."],
  ["Does it connect to my bank?", "Not yet. In this preview you add figures yourself or import files, and the Connections page shows how linking will work using demo data. Automatic feeds will only launch once the relevant requirements are met."],
  ["How current are the values?", "Values are what you last entered or imported. Live market prices and property estimates are planned."],
  ["How are tax figures worked out?", "They are estimates using Australian resident rates for 2026–27, without offsets or surcharges. Capital gains rules change from 1 July 2027, so check any sale with a registered tax agent."],
  ["How is my data handled?", "In this preview your data stays in your browser’s storage and isn’t sent anywhere. You can export or delete it at any time from Settings."],
  ["How do I get started?", "Create an account, pick your goal and add your first asset. The demo portfolio is there so you can look around before you do."],
];

export function Faq() {
  const [o, setO] = useState<number | null>(0);
  return (
    <section className="faq section-md bg-white" id="faq">
      <div className="wrap faq-grid">
        <Reveal><h2 className="h-h2" style={{ maxWidth: "7em" }}>Frequently asked questions</h2></Reveal>
        <div className="faq-list">
          {faqs.map(([q, a], i) => (
            <div key={q} className={`faq-item ${o === i ? "open" : ""}`}>
              <button aria-expanded={o === i} onClick={() => setO(o === i ? null : i)}>
                {q}<span className="plus"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden><path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg></span>
              </button>
              <div className="ans"><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const posts = [
  ["linear-gradient(150deg,#ffd3ac,#ff9cc8 60%,#f5a6dd)", "How to work out your net worth, properly", "What to count, what to leave out and how to value the things that don’t have a price tag."],
  ["linear-gradient(150deg,#cbbcff,#f5a6dd 70%,#ffd3ac)", "Super explained: contributions, caps and nominations", "The parts of your super worth checking once a year, in plain English."],
  ["linear-gradient(150deg,#ffe7b0,#ff9cc8 80%,#d9a0f0)", "Offset, redraw or invest? The questions to ask", "How each one behaves, and what to raise with an adviser before you choose."],
];

export function Blog() {
  return (
    <section className="blog section-md bg-white" id="resources">
      <div className="wrap">
        <div className="blog-head">
          <Reveal><h2 className="h-h2" style={{ maxWidth: "8em" }}>From the Fintrack journal</h2></Reveal>
          <Link href="/signup" className="btn btn-ghost-dark">View all</Link>
        </div>
        <div className="blog-grid">
          {posts.map(([g, h, p], i) => (
            <Reveal key={h} delay={i * 90}>
              <Link href="/signup" className="post">
                <div className="thumb" style={{ background: g }} />
                <h3>{h}</h3>
                <p>{p}</p>
                <span className="more">Learn more <Arrow /></span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
