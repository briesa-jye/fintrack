"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Logo, SignUp, Chev } from "./ui";

const platform = [
  { h: "Track", items: [["Net worth", "Everything you own and owe, in one number."], ["Shares, ETFs and funds", "Holdings, parcels, dividends and franking credits."], ["Property", "Values, loans, equity, rent and yield."], ["Super", "Balances, contributions, fees and nominations."]] },
  { h: "Everything else", items: [["Cash and term deposits", "Accounts, offsets, rates and maturities."], ["Crypto", "Coins across exchanges and wallets."], ["Other assets", "Cars, gold, art, businesses and money owed to you."], ["Debt", "Mortgages, HECS-HELP, cards and loans."]] },
  { h: "Plan", items: [["Cash flow", "What comes in, what goes out, what’s left."], ["Goals and projections", "See where today’s habits could take you."], ["Tax time", "Capital gains, franking and deductible interest."], ["Protection and estate", "Insurance, wills and beneficiaries."]] },
];
const goals = [
  ["Build wealth", "Watch every asset grow in one place."],
  ["Clear debt", "Compare payoff strategies and see your date."],
  ["Buy a home or invest", "Track your deposit, equity and borrowing mix."],
  ["Retire well", "Project your super and investments."],
  ["Get ready for tax time", "Keep records tidy all year."],
  ["Protect your family", "Know your cover and your beneficiaries."],
];

export default function Header({ light = false }: { light?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<null | "platform" | "goals">(null);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const hdrState = menu ? "" : scrolled ? "scrolled" : light ? "light" : "";
  return (
    <>
      <header className={`hdr ${hdrState}`} onMouseLeave={() => setOpen(null)} onKeyDown={(e) => e.key === "Escape" && setOpen(null)}>
        <div className="wrap hdr-in">
          <div className="hdr-left">
            <Link href="/" aria-label="Fintrack home" onClick={() => setMenu(false)}><Logo /></Link>
            <nav aria-label="Main">
              <div onMouseEnter={() => setOpen("platform")}>
                <button aria-expanded={open === "platform"} onFocus={() => setOpen("platform")}>Platform <Chev down /></button>
              </div>
              <div onMouseEnter={() => setOpen("goals")}>
                <button aria-expanded={open === "goals"} onFocus={() => setOpen("goals")}>Goals <Chev down /></button>
              </div>
              <div onMouseEnter={() => setOpen(null)}><Link href="/pricing">Pricing</Link></div>
              <div onMouseEnter={() => setOpen(null)}><Link href="/#assets">Assets</Link></div>
              <div onMouseEnter={() => setOpen(null)}><Link href="/#faq">FAQ</Link></div>
            </nav>
          </div>
          <div className="hdr-cta">
            <Link href="/signin" className="btn btn-sm hdr-signin">Sign in</Link>
            <SignUp />
          </div>
          <button className="hdr-burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menu ? <path d="M6 6l14 14M20 6L6 20" /> : <path d="M4 9h18M4 17h18" />}
            </svg>
          </button>
        </div>
        <div className={`mega ${open === "platform" ? "open" : ""}`} inert={open !== "platform"}>
          {platform.map((c) => (
            <div key={c.h}>
              <h6>{c.h}</h6>
              {c.items.map(([t, d]) => (
                <Link key={t} href="/#assets" onClick={() => setOpen(null)}><b>{t}</b><span>{d}</span></Link>
              ))}
            </div>
          ))}
        </div>
        <div className={`mega mega-goals ${open === "goals" ? "open" : ""}`} inert={open !== "goals"}>
          {goals.map(([t, d]) => (
            <Link key={t} href="/signup" onClick={() => setOpen(null)}><b>{t}</b><span>{d}</span></Link>
          ))}
        </div>
      </header>
      <div className={`mobile-menu ${menu ? "open" : ""}`} inert={!menu}>
        {[["Platform", "/#platform"], ["Goals", "/#goals"], ["Assets", "/#assets"], ["Pricing", "/pricing"], ["FAQ", "/#faq"]].map(([t, h]) => (
          <Link key={t} href={h} onClick={() => setMenu(false)}>{t}</Link>
        ))}
        <div style={{ marginTop: 20, display: "flex", gap: 10 }}><Link href="/signin" className="btn btn-lg btn-ghost-light" onClick={() => setMenu(false)}>Sign in</Link><SignUp size="lg" /></div>
      </div>
    </>
  );
}
