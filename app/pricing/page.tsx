import Header from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SignUp } from "@/components/ui";

export const metadata = { title: "Pricing | Fintrack" };

const plans = [
  { n: "Starter", tag: "See your net worth.", a: "$0", per: "free", f: ["Up to 10 assets and debts", "Net worth and allocation", "Debt list and payoff dates", "One goal"] },
  { n: "Plus", pop: true, tag: "The full picture for your household.", a: "$12", per: "AUD /month", f: ["Unlimited assets and debts", "Property, super and share detail", "Cash flow, goals and projections", "Tax-time summary and CSV import", "Protection and estate checklist", "Finn, your money explainer"] },
  { n: "Wealth", tag: "For complex affairs.", a: "$29", per: "AUD /month", f: ["Everything in Plus", "Partner and family profiles (planned)", "Trust, company and SMSF views (planned)", "Adviser and accountant sharing (planned)", "Early access to automatic feeds"] },
];

export default function Pricing() {
  return (
    <>
      <Header />
      <section className="page-hero"><div className="wrap"><h1>Simple pricing for your whole wealth.</h1><p>Indicative pricing in Australian dollars. Final plans may change before launch, and nothing is charged in this preview.</p></div></section>
      <section className="wrap" style={{ paddingBottom: 120 }}>
        <div className="price-grid">
          {plans.map((p) => (
            <div key={p.n} className={`price ${p.pop ? "pop" : ""}`}>
              {p.pop && <span className="popbadge">Most popular</span>}
              <h3>{p.n}</h3>
              <p className="tagline">{p.tag}</p>
              <div className="amt">{p.a}<small> {p.per}</small></div>
              <ul>{p.f.map((x) => <li key={x}>{x}</li>)}</ul>
              <SignUp variant={p.pop ? "lime" : "dark"} size="lg" />
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </>
  );
}
