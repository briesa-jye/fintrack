import type { Portfolio } from "./data";

export type Upcoming = { id: string; title: string; date: string; days: number; href: string };

/** Renewals, maturities and the end of the financial year, soonest first. `today` is an ISO date. */
export function upcoming(p: Portfolio, today: string): Upcoming[] {
  const [y, m] = today.split("-").map(Number);
  const eofy = `${m > 6 ? y + 1 : y}-06-30`;
  const list = [
    ...p.policies.map((x) => ({ id: x.id, title: `${x.type} insurance renews (${x.insurer})`, date: x.renews, href: "/dashboard/protection" })),
    ...p.cash.map((x) => ({ id: x.id, title: `${x.name} matures`, date: x.maturity, href: "/dashboard/cash" })),
    { id: "eofy", title: "End of financial year", date: eofy, href: "/dashboard/tax" },
  ];
  return list
    .filter((x) => x.date && x.date >= today)
    .map((x) => ({ ...x, days: Math.round((Date.parse(x.date) - Date.parse(today)) / 864e5) }))
    .sort((a, b) => a.days - b.days);
}
