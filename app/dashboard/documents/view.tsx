"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/toast";
import { useLocal } from "@/lib/store";
import { usePortfolio } from "@/lib/portfolio";
import { Disclaimer, PageHead } from "@/components/kit";
import { parseHoldings } from "@/lib/csv";

type Doc = { id: string; name: string; type: string; date: string; size: string };
const starting: Doc[] = [
  { id: "a", name: "FY26 dividend statements.pdf", type: "Shares", date: "14 Jul 2026", size: "1.2 MB" },
  { id: "b", name: "AustralianSuper annual statement.pdf", type: "Super", date: "2 Sep 2026", size: "640 KB" },
  { id: "c", name: "Woolloongabba depreciation schedule.pdf", type: "Property", date: "30 Jun 2026", size: "2.1 MB" },
  { id: "d", name: "Home and contents policy.pdf", type: "Insurance", date: "9 Jan 2026", size: "310 KB" },
];
const kind = (name: string) => {
  const n = name.toLowerCase();
  if (/super/.test(n)) return "Super";
  if (/loan|mortgage/.test(n)) return "Loan";
  if (/rent|property|rates|strata|valuation/.test(n)) return "Property";
  if (/policy|insur/.test(n)) return "Insurance";
  if (/dividend|holding|trade|broker|share/.test(n)) return "Shares";
  if (/tax|payg|notice/.test(n)) return "Tax";
  return "Other";
};
const size = (b: number) => (b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`);

export default function Documents() {
  const toast = useToast();
  const { save } = usePortfolio();
  const [files, setFiles] = useLocal<Doc[]>("documents", starting);
  const [over, setOver] = useState(false);
  const [report, setReport] = useState<{ ok: boolean; text: string } | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function add(list: FileList | null) {
    if (!list || list.length === 0) return;
    const today = new Date().toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" });
    for (const [i, f] of Array.from(list).entries()) {
      let type = kind(f.name);
      if (/\.csv$/i.test(f.name) && f.size < 2e6) {
        const { rows, skipped, error } = parseHoldings(await f.text());
        if (rows.length) {
          rows.forEach((r, k) => save("shares", { ...r, id: `csv${Date.now()}-${k}` }));
          type = "Holdings import";
          setReport({ ok: true, text: `Imported ${rows.length} holding${rows.length === 1 ? "" : "s"} from ${f.name}${skipped ? `, skipped ${skipped} incomplete row${skipped === 1 ? "" : "s"}` : ""}.` });
        } else setReport({ ok: false, text: `${f.name} wasn’t imported as holdings: ${error ?? "no complete rows found"}` });
      }
      setFiles((p) => [{ id: `${Date.now()}-${i}`, name: f.name, type, date: today, size: size(f.size) }, ...p]);
    }
    toast(`${list.length} file${list.length === 1 ? "" : "s"} added`);
  }

  function template() {
    const url = URL.createObjectURL(new Blob(["code,name,units,price,cost,acquired\nIOZ,iShares Core S&P/ASX 200,100,34.20,3100,2024-03-12\n"], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "fintrack-holdings-template.csv" }).click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <PageHead title="Documents">Import holdings from a CSV and keep statements, schedules and policies listed in one place.</PageHead>
      {report && <div className={`flash ${report.ok ? "ok" : "bad"}`} role="status"><span>{report.text} {report.ok && <Link href="/dashboard/shares" className="inline-link">View holdings</Link>}</span><button aria-label="Dismiss" onClick={() => setReport(null)}>×</button></div>}
      <div className="p-grid g-main">
        <div className="p-grid" style={{ alignContent: "start" }}>
          <div
            className={`drop ${over ? "over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          >
            <div className="circ"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#080808" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" /></svg></div>
            <h3>Drop your files here</h3>
            <p>A holdings CSV is read into your shares. Other files are listed by name; this preview doesn’t store or read their contents.</p>
            <div className="type-chips">{["Holdings CSV", "Dividend statements", "Super statements", "Loan statements", "Valuations", "Policies"].map((t) => <span key={t}>{t}</span>)}</div>
            <button className="btn btn-dark" onClick={() => input.current?.click()}>Choose files</button>
            <input ref={input} type="file" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
          </div>
          <div className="card">
            <div className="card-head"><h3>Your files</h3><span className="pill-tag">{files.length} files</span></div>
            {files.length === 0 && <div className="empty"><b>No files yet</b>Add your first one above.</div>}
            {files.map((f) => (
              <div className="file-row" key={f.id}>
                <span className="file-ico">{f.name.split(".").pop()?.slice(0, 4).toUpperCase()}</span>
                <div><b>{f.name}</b><small>{f.type} · {f.date} · {f.size}</small></div>
                <button className="x-btn" aria-label={`Remove ${f.name}`} onClick={() => { setFiles((p) => p.filter((x) => x.id !== f.id)); toast("File removed"); }}>×</button>
              </div>
            ))}
          </div>
        </div>
        <div className="card" style={{ alignSelf: "start" }}>
          <div className="card-head"><h3>Holdings CSV format</h3></div>
          <p className="soft">A header row with <b>code</b>, <b>units</b> and <b>price</b>. Optional: name, cost, acquired (YYYY-MM-DD). Prices and costs in AUD. Imports are added as new holdings.</p>
          <div style={{ marginTop: 16 }}><button className="btn btn-dark" onClick={template}>Download template</button></div>
        </div>
      </div>
      <Disclaimer />
    </>
  );
}
