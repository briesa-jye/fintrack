// Pure calculations. No React, storage or clock access, so they can move server side later.
import type { Debt, Portfolio, Property, Share, SuperFund } from "./data";

export const sum = <T,>(list: T[], f: (x: T) => number) => list.reduce((a, x) => a + (f(x) || 0), 0);

export const shareValue = (s: Share) => s.units * s.price;
export const propertyValue = (p: Property) => (p.value * p.share) / 100;

export function totals(p: Portfolio) {
  const t = {
    shares: sum(p.shares, shareValue),
    property: sum(p.properties, propertyValue),
    supers: sum(p.supers, (x) => x.balance),
    cash: sum(p.cash, (x) => x.balance),
    crypto: sum(p.crypto, (x) => x.units * x.price),
    others: sum(p.others, (x) => x.value),
  };
  const assets = t.shares + t.property + t.supers + t.cash + t.crypto + t.others;
  const debts = sum(p.debts, (x) => x.balance);
  const home = sum(p.properties.filter((x) => x.kind === "Home"), propertyValue);
  const homeDebt = sum(p.debts.filter((d) => p.properties.some((x) => x.id === d.propertyId && x.kind === "Home")), (d) => d.balance);
  return { ...t, assets, debts, net: assets - debts, home, homeDebt };
}

export const assetClasses = [
  { key: "property", label: "Property", href: "/dashboard/property", color: "#ff5fa8" },
  { key: "shares", label: "Shares and funds", href: "/dashboard/shares", color: "#a3155c" },
  { key: "supers", label: "Super", href: "/dashboard/super", color: "#080808" },
  { key: "cash", label: "Cash", href: "/dashboard/cash", color: "#b79cf5" },
  { key: "crypto", label: "Crypto", href: "/dashboard/crypto", color: "#ffb38a" },
  { key: "others", label: "Other assets", href: "/dashboard/other", color: "#cdbfc5" },
] as const;

export const loanFor = (p: Property, debts: Debt[]) => sum(debts.filter((d) => d.propertyId === p.id), (d) => d.balance);

export function propertyStats(p: Property, debts: Debt[]) {
  const value = propertyValue(p);
  const loans = debts.filter((d) => d.propertyId === p.id);
  const loan = sum(loans, (d) => d.balance);
  const rent = (p.rentWeekly * 52 * p.share) / 100;
  const interest = sum(loans, (d) => (d.balance * d.rate) / 100);
  const costs = (p.expenses * p.share) / 100;
  return { value, loan, equity: value - loan, lvr: value ? (loan / value) * 100 : 0, rent, interest, costs, grossYield: value ? (rent / value) * 100 : 0, netYield: value ? ((rent - costs) / value) * 100 : 0, cashflow: rent - costs - interest };
}

/** Annual cash dividends and the franking credits attached (30% company rate). */
export function dividends(list: Share[]) {
  const cash = sum(list, (s) => (shareValue(s) * s.yieldPct) / 100);
  const credits = sum(list, (s) => ((shareValue(s) * s.yieldPct) / 100) * (s.franked / 100) * (30 / 70));
  return { cash, credits, grossedUp: cash + credits };
}

// ── Tax, 2026-27 resident rates. Estimates only: no offsets, levies shade-in or surcharge. ──
export const FY = "2026–27";
export const SG_RATE = 0.12;
export const CONCESSIONAL_CAP = 32500;
export const NON_CONCESSIONAL_CAP = 130000;
const brackets: [number, number][] = [[18200, 0], [45000, 0.15], [135000, 0.3], [190000, 0.37], [Infinity, 0.45]];

export function incomeTax(taxable: number) {
  let tax = 0;
  let from = 0;
  for (const [to, rate] of brackets) {
    if (taxable > from) tax += (Math.min(taxable, to) - from) * rate;
    from = to;
  }
  return tax;
}
export const medicare = (taxable: number) => (taxable > 35000 ? taxable * 0.02 : 0);
export const taxWithMedicare = (taxable: number) => incomeTax(taxable) + medicare(taxable);
export const marginalRate = (taxable: number) => brackets.find(([to]) => taxable <= to)![1];

export function helpRepayment(income: number) {
  if (income <= 69528) return 0;
  if (income > 186051) return income * 0.1;
  if (income <= 129717) return (income - 69528) * 0.15;
  return 9028 + (income - 129717) * 0.17;
}

/** More than 12 months between acquisition and `today` (ISO dates). */
export function heldOverYear(acquired: string, today: string) {
  if (!acquired || !today) return false;
  const [y, m, d] = acquired.split("-");
  return today > `${+y + 1}-${m}-${d}`;
}

/** Extra tax if a gain were realised now, under the rules in force before 1 July 2027. */
export function cgtEstimate(proceeds: number, cost: number, acquired: string, today: string, otherIncome: number) {
  const gain = proceeds - cost;
  const discounted = gain > 0 && heldOverYear(acquired, today);
  const taxable = gain > 0 ? (discounted ? gain / 2 : gain) : 0;
  return { gain, discounted, taxable, tax: taxWithMedicare(otherIncome + taxable) - taxWithMedicare(otherIncome) };
}

// ── Projections ──
export function project(start: number, annualAdd: number, ratePct: number, years: number) {
  const out = [start];
  let v = start;
  for (let i = 0; i < years; i++) { v = v * (1 + ratePct / 100) + annualAdd; out.push(v); }
  return out;
}

/** Annual contributions after 15% contributions tax on concessional amounts. */
export const netSuperContribution = (salary: number, sacrifice: number) => (salary * SG_RATE + sacrifice) * 0.85;
export const annualFee = (s: SuperFund) => (s.balance * s.feePct) / 100 + s.feeFixed;

export type Strategy = "avalanche" | "snowball";

/** Month-by-month payoff. Paid-off repayments roll onto the next debt in the chosen order. */
export function payoff(debts: Debt[], extra: number, strategy: Strategy) {
  const list = debts.filter((d) => d.balance > 0 && d.type !== "HECS-HELP").map((d) => ({ ...d }));
  const order = [...list].sort((a, b) => (strategy === "avalanche" ? b.rate - a.rate : a.balance - b.balance));
  const budget = sum(list, (d) => d.monthly) + extra;
  let interest = 0;
  let months = 0;
  const balances = [sum(list, (d) => d.balance)];
  const cleared: { name: string; month: number }[] = [];
  while (list.some((d) => d.balance > 0.5) && months < 600) {
    months++;
    let pool = budget;
    for (const d of list) {
      if (d.balance <= 0) continue;
      const i = (d.balance * d.rate) / 1200;
      interest += i;
      d.balance += i;
      const pay = Math.min(d.monthly, d.balance, pool);
      d.balance -= pay;
      pool -= pay;
    }
    for (const o of order) {
      const d = list.find((x) => x.id === o.id)!;
      if (pool <= 0) break;
      const pay = Math.min(d.balance, pool);
      d.balance -= pay;
      pool -= pay;
    }
    for (const d of list) if (d.balance <= 0.5 && !cleared.some((c) => c.name === d.name)) cleared.push({ name: d.name, month: months });
    balances.push(sum(list, (d) => Math.max(0, d.balance)));
  }
  return { months, interest, cleared, balances, never: months >= 600 };
}

export function cashflow(p: Portfolio) {
  const income = sum(p.flows.filter((f) => f.kind === "Income"), (f) => f.monthly);
  const expense = sum(p.flows.filter((f) => f.kind === "Expense"), (f) => f.monthly);
  return { income, expense, surplus: income - expense, rate: income ? ((income - expense) / income) * 100 : 0 };
}
