// Scripted demo replies that read the person's own figures. No advice, no model calls.
import type { Portfolio, Settings } from "./data";
import { CONCESSIONAL_CAP, cashflow, dividends, propertyStats, sum, totals } from "./calc";
import { money, pct } from "./format";

export function finnReply(q: string, p: Portfolio, s: Settings): string {
  const t = totals(p);
  const f = cashflow(p);
  if (/should i|recommend|which (share|stock|fund|etf|coin)|buy or sell|best/i.test(q)) return "I can’t recommend products or tell you what to buy, sell or switch. I can explain how something works and show your own figures. For a recommendation, speak with a licensed financial adviser.";
  if (/net worth|worth/i.test(q)) return `Your net worth is ${money(t.net)}: ${money(t.assets)} of assets less ${money(t.debts)} of debt. Net worth counts both sides, which is why paying down a loan lifts it just as saving does.`;
  if (/frank|dividend/i.test(q)) { const d = dividends(p.shares); return `A franking credit reflects company tax already paid on a dividend. Your holdings are estimated to pay ${money(d.cash)} a year with ${money(d.credits)} of credits attached. See Tax time for how it flows through.`; }
  if (/lvr|loan.to.value|equity|property/i.test(q)) { const r = p.properties.map((x) => propertyStats(x, p.debts)); const v = sum(r, (x) => x.value); const l = sum(r, (x) => x.loan); return `Loan-to-value is the loan divided by the property’s value. Across your properties it’s ${pct(v ? (l / v) * 100 : 0, 0)}, leaving ${money(v - l)} of equity.`; }
  if (/super|concessional|sacrifice|cap/i.test(q)) return `You hold ${money(t.supers)} in super. The concessional cap for 2026–27 is ${money(CONCESSIONAL_CAP)} and includes your employer’s contributions. On a salary of ${money(s.salary)}, check the Super page for the room left.`;
  if (/debt|loan|owe|pay ?off|avalanche|snowball/i.test(q)) { const hi = [...p.debts].sort((a, b) => b.rate - a.rate)[0]; return `You owe ${money(t.debts)}.${hi ? ` The highest rate is ${hi.name} at ${pct(hi.rate, 2)}.` : ""} Avalanche pays highest rates first; snowball pays smallest balances first. The Debt page lets you compare them.`; }
  if (/spend|saving|budget|cash ?flow|surplus/i.test(q)) return `You have ${money(f.income)} coming in and ${money(f.expense)} going out each month, leaving ${money(f.surplus)}. That’s a savings rate of ${pct(f.rate, 0)}.`;
  if (/capital gain|cgt|tax/i.test(q)) return "A capital gain is usually the sale price less your cost base. The rules change from 1 July 2027, so the date of a sale matters. Tax time has an estimator, and a registered tax agent can confirm your position.";
  if (/emergency/i.test(q)) return `Your cash is ${money(t.cash)}, about ${f.expense ? (t.cash / f.expense).toFixed(1) : "0"} months of spending. Three to six months is a commonly quoted range, though the right amount depends on your circumstances.`;
  return "I can explain your net worth, super, property equity, debts, dividends and franking, cash flow or capital gains. Which would you like?";
}
