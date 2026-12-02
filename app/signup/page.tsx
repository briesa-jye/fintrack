"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import Dropdown, { MultiDropdown } from "@/components/Dropdown";
import { nameFromEmail, saveUser } from "@/lib/auth";
import { debtChoices, goalOptions, holdingChoices } from "@/lib/options";
import { defaultSettings, emptyPortfolio, type Settings } from "@/lib/data";
import { useSettings, usePortfolio } from "@/lib/portfolio";

const steps = [
  { t: "Tell us about you.", s: "The basics, so we can set up your account.", n: "About you" },
  { t: "What do you have today?", s: "This shapes your overview. Everything here is optional.", n: "What you have" },
  { t: "Where do you want to be?", s: "Your goals and a few figures for your projections.", n: "Where you want to be" },
];
const asides = [
  { h: "Let’s build your balance sheet.", p: "A few quick questions so Fintrack can set up your overview." },
  { h: "Start from where you are.", p: "Tell us what you own and owe. You can add the numbers once you’re in." },
  { h: "Aim at something real.", p: "Your goals and timeline set the starting point for projections. Change them any time." },
];

function Flow() {
  const router = useRouter();
  const params = useSearchParams();
  const [, setSettings] = useSettings();
  const { setP } = usePortfolio();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [holdings, setHoldings] = useState<string[]>([]);
  const [debts, setDebts] = useState<string[]>([]);
  const [start, setStart] = useState("demo");
  const preset = params.get("goal");
  const [goals, setGoals] = useState<string[]>(preset && goalOptions.includes(preset) ? [preset] : []);
  const [age, setAge] = useState("");
  const [retire, setRetire] = useState("65");
  const [salary, setSalary] = useState("");
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");

  function next(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (step === 0) {
      if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email)) return setError("Add your name and a valid email.");
      if (pw.length < 8) return setError("Use at least 8 characters for your password.");
    }
    if (step < 2) { setStep(step + 1); window.scrollTo({ top: 0 }); return; }
    if (!terms) return setError("Please accept the terms to continue.");
    const n = (s: string, d: number) => { const v = Number(s.replace(/\D/g, "")); return v > 0 ? v : d; };
    const settings: Settings = { ...defaultSettings, age: n(age, defaultSettings.age), retireAge: n(retire, 65), salary: n(salary, defaultSettings.salary) };
    setSettings(settings);
    if (start === "empty") setP(emptyPortfolio);
    saveUser({ name: name.trim() || nameFromEmail(email), email, goal: goals[0] ?? "Build wealth" });
    router.push("/dashboard");
  }

  return (
    <AuthShell
      wide
      title={steps[step].t}
      sub={steps[step].s}
      alt={<>Already have an account? <Link href="/signin">Sign in</Link></>}
      aside={
        <>
          <div className="su-aside-steps">
            {steps.map((x, i) => <span key={x.n} className={i === step ? "on" : i < step ? "done" : ""}><i>{i < step ? "✓" : i + 1}</i>{x.n}</span>)}
          </div>
          <h2 style={{ marginTop: 34 }}>{asides[step].h}</h2>
          <p>{asides[step].p}</p>
        </>
      }
    >
      <div className="su-progress" aria-hidden>{steps.map((x, i) => <i key={x.n} className={i <= step ? "on" : ""} />)}</div>
      <div className="su-step-label" aria-live="polite">Step {step + 1} of 3</div>
      <form className="auth-form su-form" key={step} onSubmit={next} noValidate>
        {step === 0 && (
          <>
            <label htmlFor="n">Full name</label>
            <input id="n" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            <label htmlFor="e">Email</label>
            <input id="e" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <label htmlFor="p">Password</label>
            <input id="p" type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
            <small className="su-hint">Demo account. It lives in this browser and the password isn’t stored.</small>
          </>
        )}
        {step === 1 && (
          <>
            <label>What you own</label>
            <MultiDropdown label="What you own" values={holdings} onChange={setHoldings} options={holdingChoices} placeholder="Choose all that apply" />
            <label>What you owe</label>
            <MultiDropdown label="What you owe" values={debts} onChange={setDebts} options={debtChoices} placeholder="Choose all that apply" />
            <label>How would you like to start?</label>
            <Dropdown label="How would you like to start?" value={start} onChange={setStart} options={[{ value: "demo", label: "With example figures", hint: "Look around first" }, { value: "empty", label: "With an empty portfolio", hint: "Enter your own" }]} />
          </>
        )}
        {step === 2 && (
          <>
            <label>Your goals</label>
            <MultiDropdown label="Your goals" values={goals} onChange={setGoals} options={goalOptions} max={3} placeholder="Choose up to 3" />
            <div className="su-row three">
              <div><label htmlFor="sal">Salary before tax</label><input id="sal" inputMode="numeric" placeholder="e.g. 95000" value={salary} onChange={(e) => setSalary(e.target.value)} /></div>
              <div><label htmlFor="age">Age</label><input id="age" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} /></div>
              <div><label htmlFor="ret">Retire at</label><input id="ret" inputMode="numeric" value={retire} onChange={(e) => setRetire(e.target.value)} /></div>
            </div>
            <div className="su-consents">
              <label className="su-check"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} /><span>I understand Fintrack gives general information, not financial advice, and I accept the terms for this preview.</span></label>
            </div>
          </>
        )}
        {error && <p className="rec-error" role="alert" style={{ color: "var(--danger)", fontWeight: 600, fontSize: ".86rem", marginTop: 12 }}>{error}</p>}
        <div className="su-actions">
          {step > 0 ? <button type="button" className="linkbtn" onClick={() => { setError(""); setStep(step - 1); }}>← Back</button> : <span />}
          <button className="btn btn-dark btn-lg" type="submit">{step < 2 ? "Continue" : "Create account"}</button>
        </div>
      </form>
    </AuthShell>
  );
}

export default function SignUpPage() {
  return <Suspense fallback={null}><Flow /></Suspense>;
}
