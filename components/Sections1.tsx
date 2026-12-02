"use client";
import { useEffect, useState } from "react";
import { Reveal, SignUp, Arrow, Chev } from "./ui";

const people = [
  ["Daniel", "First-home saver", "Watch the deposit build month by month.", "DM"],
  ["Sophie", "Property investor", "Equity, yield and loans side by side.", "SO"],
  ["Marcus", "Paying down debt", "Pick a payoff order and see the date.", "MA"],
  ["Olivia", "Nearing retirement", "Super, shares and cash in one view.", "OL"],
  ["James", "ETF investor", "Parcels, dividends and franking sorted.", "JA"],
  ["Amelia", "Business owner", "Personal wealth, kept clear of the books.", "AM"],
];

export function Band() {
  const row = [...people, ...people];
  return (
    <section className="logo-band">
      <div className="wrap band-top">
        <Reveal><h2>No two balance sheets look alike. Yours shouldn’t have to live in a spreadsheet.</h2></Reveal>
        <div className="persona-mask" aria-label="Who Fintrack is for">
          <div className="persona-track">
            {row.map(([n, r, t, i], k) => (
              <div className="persona" key={k} aria-hidden={k >= people.length}>
                <span className="avatar">{i}</span>
                <div><b>{n}</b><small>{r}</small><p>{t}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const typed = ["Adding your super…", "Importing CommSec CSV…", "Updating home value…", "Listing your HECS-HELP…"];

function Typer() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  useEffect(() => {
    const full = typed[i];
    const t = n < full.length
      ? setTimeout(() => setN(n + 1), 70)
      : setTimeout(() => { setI((i + 1) % typed.length); setN(0); }, 1400);
    return () => clearTimeout(t);
  }, [i, n]);
  return (
    <div className="type-in">
      <span>{typed[i].slice(0, n)}<span className="caret" /></span>
      <span className="go"><Arrow /></span>
    </div>
  );
}

export function Opportunity() {
  return (
    <section className="pshow on-dark section-md" id="how">
      <div className="wrap">
        <Reveal><h2 className="h-h2">Your money is already everywhere.</h2></Reveal>
        <Reveal delay={80}><p className="sub">Broker, bank, super fund, exchange, lender, filing cabinet. Fintrack puts it on one page so you can see how it all fits together.</p></Reveal>
        <div className="pcards">
          <Reveal className="pcard">
            <div className="pcard-vis"><Typer /></div>
            <h3>Add anything in seconds</h3>
            <p>Type it in or import a file. If it has a value, or you owe money on it, it belongs here.</p>
          </Reveal>
          <Reveal delay={100} className="pcard">
            <div className="pcard-vis">
              <div className="ui-card bio-card">
                <div className="row"><span>Net worth</span><span className="live">Example</span></div>
                <div className="big">$1.57m</div>
                <div className="split"><i style={{ width: "58%" }} /><i style={{ width: "18%" }} /><i style={{ width: "14%" }} /><i style={{ width: "10%" }} /></div>
                <small style={{ display: "block", marginTop: 12 }}>Property · Shares · Super · Everything else</small>
                <div className="toast"><b>This month</b>▲ $14,300</div>
              </div>
            </div>
            <h3>See what you’re really worth</h3>
            <p>Assets minus debts, split by class, with equity and loan-to-value worked out for you.</p>
          </Reveal>
          <Reveal delay={200} className="pcard">
            <div className="pcard-vis">
              <div className="ui-card bio-card">
                <div className="row"><span>Retirement path</span><span className="eyebrow" style={{ fontSize: ".62rem" }}>Illustrative</span></div>
                <div className="mini-bars">{[18, 24, 31, 39, 48, 59, 71, 84, 100].map((h, k) => <i key={k} style={{ height: `${h}%` }} />)}</div>
                <small style={{ display: "block", marginTop: 12 }}>Super · Investments · Savings rate</small>
              </div>
            </div>
            <h3>Plan what happens next</h3>
            <p>Change your savings, extra repayments or salary sacrifice and watch the projection move.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const goalList: [string, string, string, string][] = [
  ["Build wealth", "M4 18l5-6 4 3 7-9", "Net worth", "Up 18% in two years"],
  ["Buy a home", "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z", "Deposit goal", "$48,500 of $140,000"],
  ["Pay off debt", "M5 12h14M13 6l6 6-6 6", "Debt-free date", "Avalanche saves the most interest"],
  ["Grow investments", "M3 12h4l2-6 4 12 2-6h6", "Dividends", "Franking credits counted"],
  ["Retire well", "M12 3v3M12 18v3M3 12h3M18 12h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "Super at 65", "Projected from today"],
  ["Financial independence", "M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z", "Freedom number", "25× your yearly spend"],
  ["Tax-time ready", "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6", "Capital gains", "Parcels over 12 months flagged"],
  ["Protect your family", "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "Estate checklist", "Will, nomination, attorney"],
];

export function Goals() {
  const [active, setActive] = useState(0);
  return (
    <section className="goals" id="goals">
      <div className="wrap">
        <div className="goals-head">
          <Reveal><h2 className="h-h2">Pick the goal you want to own.</h2></Reveal>
          <Reveal delay={100} className="copy">
            <p>A first-home saver and a couple five years from retirement need different views of the same kinds of money.</p>
            <p>Fintrack shapes your overview around what you’re working towards, and shows the numbers that move it.</p>
            <div style={{ marginTop: 8 }}><SignUp variant="dark" /></div>
          </Reveal>
        </div>
        <div className="goals-body">
          <Reveal className="picker">
            <small>What do you want to work on?</small>
            {goalList.map(([g, path], i) => (
              <button key={g} className={active === i ? "active" : ""} aria-pressed={active === i} onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
                <svg className="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={path} /></svg>
                {g}
                <span className="chev"><Chev /></span>
              </button>
            ))}
          </Reveal>
          <Reveal delay={120}>
            <div className="dotmap" aria-hidden>
              <div className="glow" />
              <div key={active} className="goal-pop fade-swap">
                <span className="eyebrow">{goalList[active][0]} · Example</span>
                <b>{goalList[active][2]}</b>
                <span>{goalList[active][3]}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

const doors = [
  { c: "d1", h: "I want to see everything.", b: "One honest number.", p: "Add your accounts, holdings, property and debts. Fintrack works out your net worth and how it’s split.", ui: ["Asset classes", "6 of 6"], w: "100%" },
  { c: "d2", h: "I want to get ahead.", b: "Make each dollar count.", p: "Track cash flow, test extra repayments and salary sacrifice, and set goals with dates on them.", ui: ["Savings rate", "21%"], w: "62%" },
  { c: "d3", h: "I want to be ready.", b: "Tax time, retirement, the unexpected.", p: "Keep parcels, franking, insurance and beneficiaries tidy, with a summary to take to your accountant or adviser.", ui: ["Checklist", "4 of 6"], w: "66%" },
];

export function Doors() {
  const scroll = (d: number) => document.getElementById("doors")?.scrollBy({ left: d * 450, behavior: "smooth" });
  return (
    <div className="doors">
      <div className="doors-track" id="doors">
        {doors.map((d) => (
          <div key={d.c} className={`door ${d.c}`}>
            <div>
              <h3>{d.h}</h3>
              <p><b>{d.b}</b>{d.p}</p>
            </div>
            <div className="art">
              <div className="orb" />
              <div className="ui-card">
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600 }}><span>{d.ui[0]}</span><span>{d.ui[1]}</span></div>
                <div className="bar"><i style={{ width: d.w }} /></div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="wrap doors-arrows">
        <button className="arrow-btn" aria-label="Previous" onClick={() => scroll(-1)}><Arrow dir="left" /></button>
        <button className="arrow-btn" aria-label="Next" onClick={() => scroll(1)}><Arrow /></button>
      </div>
    </div>
  );
}

export function Story() {
  return (
    <section className="section-md" style={{ paddingBottom: "clamp(2rem,4vw,4rem)" }}>
      <div className="wrap story-grid">
        <Reveal><h2 className="h-h2" style={{ maxWidth: "9em" }}>Everything you own. Everything you owe.</h2></Reveal>
        <Reveal delay={100} className="copy">
          <p>Built for people who want the whole picture before they make a decision.</p>
          <p><strong>Different lives. Different assets. Same problem.</strong></p>
          <p>Your finances are scattered. Fintrack brings them together.</p>
          <div style={{ marginTop: 8 }}><SignUp variant="dark" /></div>
        </Reveal>
      </div>
    </section>
  );
}

export function Stats() {
  const s = [["6", "Asset classes, from property to collectibles"], ["10", "Debt types, including HECS-HELP"], ["12", "Months of cash flow at a glance"], ["1", "Net worth figure that stays up to date as you do"]];
  return (
    <section className="mkt on-dark section-md bg-primary">
      <div className="wrap">
        <div className="mkt-head">
          <Reveal><h2 className="h-h2" style={{ maxWidth: "9em" }}>The depth is in the detail. The view is simple.</h2></Reveal>
          <Reveal delay={100}><p>Most apps show your bank balance. Wealth is the house, the loan against it, the super you rarely check and the parcels you bought years ago.<b>You see all of it. You and your adviser decide what to do.</b></p></Reveal>
        </div>
        <div className="stats">
          {s.map(([n, l], i) => (
            <Reveal key={l} delay={i * 80} className="stat">
              <div className="n">{n}</div>
              <p>{l}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
