"use client";
import { useState } from "react";
import Link from "next/link";
import { Logo, Reveal } from "./ui";
import { goalOptions } from "@/lib/options";

export function Cta() {
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (g: string) => setSel((s) => (s.includes(g) ? s.filter((x) => x !== g) : [...s, g]));
  return (
    <section className="cta on-dark section-lg bg-primary">
      <div className="wrap">
        <div>
          <Reveal><h2>Pick a goal. See the whole picture.</h2></Reveal>
          <Reveal delay={80}><p className="sub">Create your account, add what you own and owe, and get an overview built around what you’re working towards.</p></Reveal>
        </div>
        <Reveal delay={120}>
          <div className="cta-form">
            <h4>Choose your goals.</h4>
            <p className="hint">You can change these any time.</p>
            <div className="chips">
              {goalOptions.map((g) => (
                <button type="button" key={g} className={`chip-btn ${sel.includes(g) ? "on" : ""}`} aria-pressed={sel.includes(g)} onClick={() => toggle(g)}>{g}</button>
              ))}
            </div>
            <div style={{ marginTop: 22, display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link className="btn btn-lime btn-lg" href={`/signup${sel.length ? `?goal=${encodeURIComponent(sel[0])}` : ""}`}>Sign up</Link>
              <Link className="btn btn-ghost-light btn-lg" href="/signin">Sign in</Link>
            </div>
            <p className="fine">No credit card needed.</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Platform", [["Net worth", "/#platform"], ["Shares and funds", "/#assets"], ["Property", "/#assets"], ["Super", "/#assets"], ["Debt", "/#assets"], ["Meet Finn", "/#platform"]]],
    ["Goals", [["Build wealth", "/signup"], ["Clear debt", "/signup"], ["Buy a home", "/signup"], ["Retire well", "/signup"], ["All goals", "/#goals"]]],
    ["Company", [["About", "/#faq"], ["Pricing", "/pricing"], ["Journal", "/#resources"], ["Sign up", "/signup"]]],
    ["Resources", [["FAQ", "/#faq"], ["Key figures", "/#learn"], ["Security", "/#faq"], ["Sign in", "/signin"]]],
  ];
  return (
    <>
      <section className="trust on-dark">
        <div className="wrap"><span>Being designed around recognised security and privacy standards.</span><span>Preview release · data stays in your browser</span></div>
      </section>
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div><Logo /><p className="blurb">Wealth tracking for people who want to see everything they own and owe, and plan from there.</p></div>
            {cols.map(([h, l]) => (
              <div key={h}>
                <h6>{h}</h6>
                <ul>{l.map(([t, href]) => <li key={t}><Link href={href}>{t}</Link></li>)}</ul>
              </div>
            ))}
          </div>
          <div className="footer-bottom">
            <span>© 2026 Fintrack. All rights reserved.</span>
            <nav><Link href="/">Privacy</Link><Link href="/">Terms</Link></nav>
          </div>
          <p className="disclaimer">Fintrack provides general information and calculators only. It is not personal financial product advice, tax advice, credit assistance or legal advice, and does not take your objectives, financial situation or needs into account. Estimates and projections are illustrations based on assumptions and are not guarantees. Past performance is not a reliable indicator of future performance. Consider speaking to a licensed financial adviser or registered tax agent before acting.</p>
        </div>
        <div className="footer-mark" aria-hidden><span>fintrack</span></div>
      </footer>
    </>
  );
}
