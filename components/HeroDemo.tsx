"use client";
import { useEffect, useState } from "react";

const scenes = [
  { ini: "AK", name: "Amara Khan", sub: "Goal: Retire well · Example", steps: [["Super funds added", "2 funds"], ["Shares and ETFs priced", "14 holdings"], ["Home and loan linked", "58% LVR"], ["Net worth calculated", "$1.24m"]], msgs: ["Adding your super…", "Pricing your portfolio…", "Matching loans to property…", "Adding it all up…"], done: "Your full picture is ready" },
  { ini: "MW", name: "Marcus Webb", sub: "Goal: Clear debt · Example", steps: [["Debts listed", "5 debts"], ["Highest rate found", "20.99%"], ["Payoff order set", "Avalanche"], ["Debt-free date", "Aug 2031"]], msgs: ["Listing what you owe…", "Comparing interest rates…", "Testing payoff strategies…", "Finding your date…"], done: "Your payoff plan is ready" },
  { ini: "PN", name: "Priya Nair", sub: "Goal: Tax time · Example", steps: [["Dividends collected", "$6,210"], ["Franking credits", "$1,480"], ["Deductible interest", "$24,265"], ["CGT parcels checked", "9 parcels"]], msgs: ["Collecting dividends…", "Working out franking…", "Tallying investment interest…", "Checking your parcels…"], done: "Your tax summary is ready" },
];

const STEP_MS = 1700;

export default function HeroDemo() {
  const [scene, setScene] = useState(0);
  const [i, setI] = useState(0);
  const [fade, setFade] = useState(false);
  const s = scenes[scene];
  const n = s.steps.length;

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    let inner: ReturnType<typeof setTimeout>;
    if (i < n) {
      t = setTimeout(() => setI((v) => v + 1), i === 0 ? 1100 : STEP_MS);
    } else {
      t = setTimeout(() => {
        setFade(true);
        inner = setTimeout(() => {
          setScene((v) => (v + 1) % scenes.length);
          setI(0);
          setFade(false);
        }, 450);
      }, 3200);
    }
    return () => { clearTimeout(t); clearTimeout(inner); };
  }, [i, n, scene]);

  const complete = i >= n;
  const msg = complete ? s.done : s.msgs[Math.min(i, n - 1)];

  return (
    <div className={`hero-cards ${fade ? "out" : ""}`}>
      <div className="ui-card hc-1">
        <div className="who">
          <span className="avatar">{s.ini}</span>
          <div><b>{s.name}</b><small>{s.sub}</small></div>
        </div>
        <ul className="hc-list">
          {s.steps.slice(0, i).map(([label, detail], k) => {
            const live = k === i - 1 && !complete;
            return (
              <li key={`${scene}-${k}`} className="hc-step">
                <span className="hc-label">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden><circle cx="7" cy="7" r="7" fill={live ? "#ff5fa8" : "#ffc3de"} /><path d="M4 7.2l2 2 4-4.2" stroke="#080808" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  {label}
                </span>
                {live ? <span className="live">Live</span> : <span className="hc-detail">{detail}</span>}
              </li>
            );
          })}
        </ul>
      </div>
      <div className={`ui-card hc-2 ${complete ? "ok" : ""}`}>
        {complete ? (
          <span className="dots3 tick"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 6.2l2.4 2.4 4.6-4.8" stroke="#ff5fa8" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        ) : (
          <span className="dots3"><b /><b /><b /></span>
        )}
        <span key={msg} className="hc-msg">{msg}</span>
      </div>
    </div>
  );
}
