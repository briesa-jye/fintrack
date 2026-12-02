"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveUser, signOut, useUser } from "@/lib/auth";
import { useLocal } from "@/lib/store";
import { usePortfolio, useSettings } from "@/lib/portfolio";
import { emptyPortfolio, seed } from "@/lib/data";
import { goalOptions } from "@/lib/options";
import { useToast } from "@/components/toast";
import Dropdown from "@/components/Dropdown";
import { PageHead } from "@/components/kit";

const tabs = ["Profile", "Notifications", "Privacy & data"] as const;
type Tab = (typeof tabs)[number];
type Ask = null | "demo" | "empty" | "delete";

function Switch({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return <button className={`switch ${on ? "on" : ""}`} role="switch" aria-checked={on} aria-label={label} onClick={() => set(!on)} />;
}

export default function Settings() {
  const { user } = useUser();
  const router = useRouter();
  const toast = useToast();
  const { p, setP } = usePortfolio();
  const [s, setS] = useSettings();
  const [tab, setTab] = useState<Tab>("Profile");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [goal, setGoal] = useState("Build wealth");
  const [prefs, setPrefs] = useLocal<Record<string, boolean>>("notif-prefs", { renewals: true, weekly: true, caps: true, product: false });
  const [ask, setAsk] = useState<Ask>(null);

  useEffect(() => { if (user) { setName(user.name); setEmail(user.email); setGoal(user.goal); } }, [user]);
  useEffect(() => { if (window.location.hash === "#privacy") setTab("Privacy & data"); }, []);

  function exportData() {
    const data = { exportedAt: new Date().toISOString(), currency: "AUD", profile: user, settings: s, portfolio: p };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    Object.assign(document.createElement("a"), { href: url, download: "fintrack-my-data.json" }).click();
    URL.revokeObjectURL(url);
    toast("Your data export has downloaded");
  }
  function confirm() {
    if (ask === "delete") {
      Object.keys(localStorage).filter((k) => k.startsWith("fintrack:")).forEach((k) => localStorage.removeItem(k));
      signOut();
      router.push("/");
    } else {
      setP(ask === "demo" ? seed : emptyPortfolio);
      toast(ask === "demo" ? "Demo portfolio restored" : "Portfolio cleared. Add your own figures.");
    }
    setAsk(null);
  }
  const rows: [string, string, string][] = [
    ["renewals", "Renewals and maturities", "Insurance renewals and term deposits coming due."],
    ["weekly", "Weekly summary", "Net worth movement and anything to check."],
    ["caps", "Super cap reminders", "A nudge before the end of the financial year."],
    ["product", "Product news", "Occasional updates about new features."],
  ];
  const number = (label: string, k: "age" | "retireAge" | "salary") => (
    <>
      <label htmlFor={k}>{label}</label>
      <input id={k} inputMode="numeric" value={s[k] || ""} onChange={(e) => setS({ ...s, [k]: Number(e.target.value.replace(/\D/g, "")) })} />
    </>
  );
  const copy = {
    demo: ["Restore the demo portfolio?", "This replaces the assets, debts, goals and policies on this device with the example figures.", "Yes, restore"],
    empty: ["Start with an empty portfolio?", "This removes every asset, debt, goal, policy and cash flow item on this device. Download your data first if you want a copy.", "Yes, clear it"],
    delete: ["Delete everything?", "All your Fintrack data on this device will be permanently removed and you will be signed out.", "Yes, delete"],
  };

  return (
    <>
      <PageHead title="Settings">Manage your profile, notifications and the data Fintrack holds on this device.</PageHead>
      <div className="tabs-line" role="tablist">
        {tabs.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>)}
      </div>

      {tab === "Profile" && (
        <div className="p-grid g2" style={{ alignItems: "start" }}>
          <form className="card set-form" onSubmit={(e) => { e.preventDefault(); saveUser({ name, email, goal }); toast("Profile saved"); }}>
            <label htmlFor="n" style={{ marginTop: 0 }}>Full name</label>
            <input id="n" value={name} onChange={(e) => setName(e.target.value)} />
            <label htmlFor="e">Email</label>
            <input id="e" value={email} onChange={(e) => setEmail(e.target.value)} />
            <label>Main goal</label>
            <Dropdown label="Main goal" value={goal} onChange={setGoal} options={goalOptions} />
            <div style={{ marginTop: 20 }}><button className="btn btn-dark" type="submit">Save changes</button></div>
          </form>
          <div className="card set-form">
            <h3>Used in your projections</h3>
            {number("Age", "age")}
            {number("Retirement age", "retireAge")}
            {number("Salary before tax and super", "salary")}
            <p className="disc" style={{ marginTop: 6 }}>These save as you type and feed the Super, Goals, Debt and Tax pages.</p>
          </div>
        </div>
      )}

      {tab === "Notifications" && (
        <div className="card" style={{ maxWidth: 640 }}>
          {rows.map(([k, t, d]) => (
            <div className="toggle-row" key={k}>
              <div><b>{t}</b><small>{d}</small></div>
              <Switch on={!!prefs[k]} set={(v) => { setPrefs((x) => ({ ...x, [k]: v })); toast(`${t} ${v ? "on" : "off"}`); }} label={t} />
            </div>
          ))}
        </div>
      )}

      {tab === "Privacy & data" && (
        <div className="p-grid" style={{ maxWidth: 720 }}>
          <div className="card">
            <div className="card-head"><h3>Your data</h3></div>
            <div className="toggle-row"><div><b>Download my data</b><small>Your profile and portfolio as a JSON file.</small></div><button className="btn btn-sm btn-dark" onClick={exportData}>Download</button></div>
            <div className="toggle-row"><div><b>Start with an empty portfolio</b><small>Clear the example figures and enter your own.</small></div><button className="btn btn-sm btn-ghost-dark" onClick={() => setAsk("empty")}>Clear</button></div>
            <div className="toggle-row"><div><b>Restore the demo portfolio</b><small>Bring the example figures back.</small></div><button className="btn btn-sm btn-ghost-dark" onClick={() => setAsk("demo")}>Restore</button></div>
            <p className="disc" style={{ marginTop: 6 }}>This preview stores everything in your browser only. Nothing is sent to a server.</p>
          </div>
          <div className="card danger-zone">
            <div className="card-head"><h3>Delete my account and data</h3></div>
            <p style={{ fontSize: ".9rem", color: "var(--primary-dark)", maxWidth: "36em" }}>This removes your profile, portfolio and chat history from this device and signs you out. It can’t be undone.</p>
            <div style={{ marginTop: 16 }}><button className="btn btn-danger" onClick={() => setAsk("delete")}>Delete everything</button></div>
          </div>
        </div>
      )}

      {ask && (
        <div className="confirm" role="dialog" aria-modal="true" aria-label={copy[ask][0]} onClick={() => setAsk(null)} onKeyDown={(e) => e.key === "Escape" && setAsk(null)}>
          <div onClick={(e) => e.stopPropagation()}>
            <h3>{copy[ask][0]}</h3>
            <p>{copy[ask][1]}</p>
            <div className="acts"><button className="btn btn-ghost-dark" onClick={() => setAsk(null)} autoFocus>Cancel</button><button className="btn btn-danger" onClick={confirm}>{copy[ask][2]}</button></div>
          </div>
        </div>
      )}
    </>
  );
}
