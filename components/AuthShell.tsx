import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./ui";

export default function AuthShell({ children, title, sub, alt, wide = false, aside }: { children: ReactNode; title: string; sub: string; alt: ReactNode; wide?: boolean; aside?: ReactNode }) {
  return (
    <div className="auth">
      <aside className="auth-side on-dark">
        <div className="auth-glow" />
        <Link href="/" aria-label="Fintrack home"><Logo /></Link>
        <div className="auth-quote">
          {aside ?? (
            <>
              <h2>Everything you own. One clear picture.</h2>
              <p>Shares, property, super, cash, crypto and debt in one place, with your net worth, goals and tax-time summary built from them.</p>
              <div className="auth-pills"><span>Net worth</span><span>Super and shares</span><span>Property equity</span><span>Debt payoff</span></div>
            </>
          )}
        </div>
        <small>General information only. Not financial advice.</small>
      </aside>
      <main className="auth-main">
        <div className={`auth-card ${wide ? "wide" : ""}`}>
          <h1>{title}</h1>
          <p className="auth-sub">{sub}</p>
          {children}
          <p className="auth-alt">{alt}</p>
        </div>
      </main>
    </div>
  );
}
