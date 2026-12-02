"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/ui";
import { signOut, useUser } from "@/lib/auth";
import { useLocal, useToday } from "@/lib/store";
import { upcoming } from "@/lib/upcoming";
import { ToastProvider } from "@/components/toast";
import CommandPalette from "@/components/CommandPalette";
import { navGroups, navItems } from "@/components/nav";
import { usePortfolio } from "@/lib/portfolio";
import { totals } from "@/lib/calc";
import { M } from "@/components/kit";
import { compact, date } from "@/lib/format";

const tabs = ["/dashboard", "/dashboard/shares", "/dashboard/property", "/dashboard/super"];

const Icon = ({ d }: { d: string }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, ready } = useUser();
  const router = useRouter();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [cmd, setCmd] = useState(false);
  const [bell, setBell] = useState(false);
  const [read, setRead] = useLocal<string[]>("notes-read", []);
  const [hidden, setHidden] = useLocal<boolean>("hide-balances", false);
  const { p } = usePortfolio();
  const t = totals(p);
  const today = useToday();
  const notes = [
    ...(today ? upcoming(p, today).filter((u) => u.days <= 60).map((u) => ({ id: `${u.id}-${u.date}`, t: u.title, d: `${date(u.date)}, in ${u.days} days.` })) : []),
    ...p.supers.filter((x) => x.nomination === "None").map((x) => ({ id: `nom-${x.id}`, t: "Check a super nomination", d: `${x.name} has no beneficiary nomination.` })),
  ].slice(0, 5);

  useEffect(() => {
    if (ready && !user) router.replace("/signin");
  }, [ready, user, router]);
  useEffect(() => { setOpen(false); setBell(false); }, [path]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmd((v) => !v); }
      if (e.key === "Escape") { setBell(false); setOpen(false); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const gate = !ready || !user;
  const initials = (user?.name ?? "").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const isOn = (href: string) => (href === "/dashboard" ? path === href : path.startsWith(href));
  const current = navItems.find((n) => isOn(n.href));
  const unread = notes.filter((n) => !read.includes(n.id)).length;
  const debtRatio = t.assets ? Math.min(100, (t.debts / t.assets) * 100) : 0;

  return (
    <ToastProvider>
      <div className={`p-shell ${hidden ? "private" : ""}`}>
        {gate && <div className="p-loading p-overlay"><Logo /></div>}
        <a href="#main" className="skip">Skip to content</a>
        <aside className={`p-side ${open ? "open" : ""}`} aria-label="Sidebar">
          <Link href="/dashboard" className="p-brand" aria-label="Fintrack overview"><Logo /></Link>
          <nav aria-label="Platform">
            {navGroups.map((g) => (
              <div key={g.h || "top"} className="p-navgroup">
                {g.h && <span className="p-navh">{g.h}</span>}
                {g.items.map((n) => (
                  <Link key={n.href} href={n.href} className={isOn(n.href) ? "on" : ""} aria-current={isOn(n.href) ? "page" : undefined}>
                    <Icon d={n.d} />{n.label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="p-side-foot">
            <div className="p-goal">
              <span className="eyebrow">Net worth</span>
              <b><M v={t.net} /></b>
              <div className="p-bar"><i style={{ width: `${100 - debtRatio}%` }} /></div>
              <small><M v={t.assets} fmt={compact} /> assets · <M v={t.debts} fmt={compact} /> debt</small>
            </div>
          </div>
        </aside>
        {open && <div className="p-scrim" onClick={() => setOpen(false)} />}
        <div className="p-main">
          <header className="p-top">
            <button className="p-burger" aria-label="Open menu" onClick={() => setOpen(true)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 17h16" /></svg>
            </button>
            <span className="p-crumb">{current?.label ?? "Overview"}</span>
            <button className="p-search" onClick={() => setCmd(true)} aria-label="Search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <span>Search</span><kbd>⌘K</kbd>
            </button>
            <div className="p-top-r">
              <button className="p-icon-btn" aria-pressed={hidden} aria-label={hidden ? "Show balances" : "Hide balances"} title={hidden ? "Show balances" : "Hide balances"} onClick={() => setHidden(!hidden)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={hidden ? "M3 3l18 18M10.5 6.2A10 10 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-3 3.6M6.6 7.7A16 16 0 0 0 2.500 12s3.500 6 9.500 6a9 9 0 0 0 4-.9M9.900 10a3 3 0 0 0 4.100 4.100" : "M2.5 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"} /></svg>
              </button>
              <div className="p-bell-wrap">
                <button className="p-icon-btn" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`} aria-expanded={bell} onClick={() => setBell((v) => !v)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7zM10 20a2 2 0 0 0 4 0" /></svg>
                  {unread > 0 && <i className="p-dot" />}
                </button>
                {bell && (
                  <div className="p-pop">
                    <div className="p-pop-head"><b>Notifications</b><button onClick={() => setRead(notes.map((n) => n.id))}>Mark all read</button></div>
                    {notes.length === 0 && <div className="p-note"><span>Nothing due. We’ll let you know.</span></div>}
                    {notes.map((n) => (
                      <div key={n.id} className={`p-note ${read.includes(n.id) ? "" : "new"}`}><b>{n.t}</b><span>{n.d}</span></div>
                    ))}
                  </div>
                )}
              </div>
              <Link href="/dashboard/documents" className="btn btn-sm btn-dark p-upload">Import data</Link>
              <div className="p-user">
                <button className="avatar" aria-label="Account menu" aria-haspopup="menu">{initials || "M"}</button>
                <div className="p-user-pop" role="menu">
                  <b>{user?.name}</b><small>{user?.email}</small>
                  <Link href="/dashboard/settings" role="menuitem">Settings</Link>
                  <Link href="/dashboard/settings#privacy" role="menuitem">Privacy &amp; my data</Link>
                  <button role="menuitem" onClick={() => { signOut(); router.push("/"); }}>Sign out</button>
                </div>
              </div>
            </div>
          </header>
          <main id="main" className="p-content" key={path}>{children}</main>
        </div>
        <nav className="p-tabbar" aria-label="Quick navigation">
          {navItems.filter((n) => tabs.includes(n.href)).map((n) => (
            <Link key={n.href} href={n.href} className={isOn(n.href) ? "on" : ""} aria-current={isOn(n.href) ? "page" : undefined}><Icon d={n.d} /><span>{n.label.split(" ")[0]}</span></Link>
          ))}
          <button onClick={() => setOpen(true)} aria-label="More"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg><span>More</span></button>
        </nav>
        <CommandPalette open={cmd} onClose={() => setCmd(false)} />
      </div>
    </ToastProvider>
  );
}
