export type NavItem = { label: string; href: string; d: string };

export const navGroups: { h: string; items: NavItem[] }[] = [
  { h: "", items: [{ label: "Overview", href: "/dashboard", d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" }] },
  { h: "Assets", items: [
    { label: "Shares and funds", href: "/dashboard/shares", d: "M3 17l6-6 4 4 8-9M15 6h6v6" },
    { label: "Property", href: "/dashboard/property", d: "M4 21V9l8-5 8 5v12M9 21v-6h6v6M2 21h20" },
    { label: "Super", href: "/dashboard/super", d: "M12 3a9 9 0 1 0 9 9h-9zM15 3.5a9 9 0 0 1 5.5 5.5H15z" },
    { label: "Cash", href: "/dashboard/cash", d: "M3 6h18v12H3zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM6 9v.01M18 15v.01" },
    { label: "Crypto", href: "/dashboard/crypto", d: "M12 2l8.5 5v10L12 22l-8.5-5V7zM9.5 8.5h4a1.8 1.8 0 0 1 0 3.5h-4zm0 3.500h4.500a1.8 1.8 0 0 1 0 3.5H9.5z" },
    { label: "Other assets", href: "/dashboard/other", d: "M6 3h12l4 6-10 12L2 9zM2 9h20M9 9l3 12 3-12" },
  ] },
  { h: "Money", items: [
    { label: "Debt", href: "/dashboard/debts", d: "M3 6h18v12H3zM3 10h18M7 15h4" },
    { label: "Cash flow", href: "/dashboard/cashflow", d: "M7 4v13m0 0l-3-3m3 3l3-3M17 20V7m0 0l-3 3m3-3l3 3" },
    { label: "Goals", href: "/dashboard/goals", d: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" },
    { label: "Tax time", href: "/dashboard/tax", d: "M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3" },
    { label: "Protection", href: "/dashboard/protection", d: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5" },
  ] },
  { h: "Manage", items: [
    { label: "Documents", href: "/dashboard/documents", d: "M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" },
    { label: "Connections", href: "/dashboard/connections", d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" },
    { label: "Ask Finn", href: "/dashboard/finn", d: "M4 5h16v11H9l-5 4z" },
    { label: "Settings", href: "/dashboard/settings", d: "M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" },
  ] },
];
export const navItems = navGroups.flatMap((g) => g.items);
