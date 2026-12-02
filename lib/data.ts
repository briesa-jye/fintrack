// Illustrative demo data for the Fintrack platform. Not real holdings, prices or accounts.

export type Share = { id: string; code: string; name: string; market: string; type: string; units: number; price: number; cost: number; acquired: string; yieldPct: number; franked: number; day: number; sector: string };
export type Property = { id: string; name: string; kind: string; state: string; value: number; cost: number; acquired: string; rentWeekly: number; expenses: number; share: number };
export type SuperFund = { id: string; name: string; option: string; owner: string; balance: number; employerYtd: number; sacrificeYtd: number; afterTaxYtd: number; feePct: number; feeFixed: number; return1y: number; return5y: number; nomination: string };
export type CashAccount = { id: string; name: string; institution: string; type: string; balance: number; rate: number; maturity: string };
export type Coin = { id: string; code: string; name: string; platform: string; units: number; price: number; cost: number; day: number };
export type OtherAsset = { id: string; name: string; category: string; value: number; cost: number; valued: string; income: number };
export type Debt = { id: string; name: string; lender: string; type: string; balance: number; rate: number; monthly: number; limit: number; propertyId: string; deductible: string };
export type Flow = { id: string; name: string; kind: string; category: string; monthly: number };
export type Goal = { id: string; name: string; type: string; target: number; saved: number; monthly: number; by: string };
export type Policy = { id: string; type: string; insurer: string; cover: number; premium: number; renews: string; held: string };

export type Portfolio = {
  shares: Share[]; properties: Property[]; supers: SuperFund[]; cash: CashAccount[]; crypto: Coin[];
  others: OtherAsset[]; debts: Debt[]; flows: Flow[]; goals: Goal[]; policies: Policy[];
};
export type Section = keyof Portfolio;

export const seed: Portfolio = {
  shares: [
    { id: "s1", code: "VAS", name: "Vanguard Australian Shares ETF", market: "ASX", type: "ETF", units: 620, price: 108.4, cost: 54870, acquired: "2022-03-14", yieldPct: 3.6, franked: 75, day: 0.4, sector: "Australian equities" },
    { id: "s2", code: "VGS", name: "Vanguard MSCI International ETF", market: "ASX", type: "ETF", units: 410, price: 148.2, cost: 42310, acquired: "2022-08-02", yieldPct: 1.7, franked: 0, day: 0.7, sector: "International equities" },
    { id: "s3", code: "CBA", name: "Commonwealth Bank of Australia", market: "ASX", type: "Share", units: 130, price: 162.5, cost: 12480, acquired: "2021-05-20", yieldPct: 3.0, franked: 100, day: -0.6, sector: "Financials" },
    { id: "s4", code: "BHP", name: "BHP Group", market: "ASX", type: "Share", units: 240, price: 44.1, cost: 10960, acquired: "2023-02-09", yieldPct: 4.2, franked: 100, day: 1.2, sector: "Materials" },
    { id: "s5", code: "AAPL", name: "Apple Inc.", market: "US", type: "Share", units: 45, price: 392.6, cost: 11240, acquired: "2023-10-17", yieldPct: 0.4, franked: 0, day: 0.3, sector: "Technology" },
    { id: "s6", code: "CSL", name: "CSL Limited", market: "ASX", type: "Share", units: 35, price: 212.3, cost: 9870, acquired: "2026-03-05", yieldPct: 2.1, franked: 10, day: -1.1, sector: "Health care" },
  ],
  properties: [
    { id: "p1", name: "Northcote home", kind: "Home", state: "VIC", value: 1185000, cost: 905000, acquired: "2020-11-06", rentWeekly: 0, expenses: 6400, share: 100 },
    { id: "p2", name: "Woolloongabba unit", kind: "Investment", state: "QLD", value: 638000, cost: 472000, acquired: "2022-06-24", rentWeekly: 620, expenses: 9800, share: 100 },
  ],
  supers: [
    { id: "u1", name: "AustralianSuper", option: "Balanced", owner: "You", balance: 214600, employerYtd: 7450, sacrificeYtd: 2500, afterTaxYtd: 0, feePct: 0.55, feeFixed: 52, return1y: 8.9, return5y: 7.8, nomination: "Binding" },
    { id: "u2", name: "Hostplus (old job)", option: "Indexed Balanced", owner: "You", balance: 18350, employerYtd: 0, sacrificeYtd: 0, afterTaxYtd: 0, feePct: 0.12, feeFixed: 78, return1y: 11.2, return5y: 8.4, nomination: "None" },
  ],
  cash: [
    { id: "c1", name: "Everyday", institution: "ING", type: "Transaction", balance: 6240, rate: 0, maturity: "" },
    { id: "c2", name: "Home loan offset", institution: "Macquarie", type: "Offset", balance: 48500, rate: 0, maturity: "" },
    { id: "c3", name: "Emergency fund", institution: "UBank", type: "Savings", balance: 22000, rate: 4.85, maturity: "" },
    { id: "c4", name: "12-month term deposit", institution: "Judo Bank", type: "Term deposit", balance: 30000, rate: 4.9, maturity: "2027-04-18" },
  ],
  crypto: [
    { id: "k1", code: "BTC", name: "Bitcoin", platform: "Independent Reserve", units: 0.18, price: 138000, cost: 11200, day: -2.3 },
    { id: "k2", code: "ETH", name: "Ethereum", platform: "CoinSpot", units: 1.6, price: 4900, cost: 5400, day: -1.4 },
    { id: "k3", code: "SOL", name: "Solana", platform: "CoinSpot", units: 14, price: 215, cost: 2650, day: 3.1 },
  ],
  others: [
    { id: "o1", name: "2022 Mazda CX-5", category: "Vehicle", value: 29500, cost: 42800, valued: "2026-10-01", income: 0 },
    { id: "o2", name: "Gold bullion, 5 oz", category: "Precious metals", value: 24800, cost: 14100, valued: "2026-11-28", income: 0 },
    { id: "o3", name: "Share in family business", category: "Private business", value: 65000, cost: 40000, valued: "2026-06-30", income: 4200 },
    { id: "o4", name: "Corporate bond portfolio", category: "Bonds and fixed income", value: 25000, cost: 25000, valued: "2026-11-30", income: 1500 },
    { id: "o5", name: "Watch collection", category: "Collectibles", value: 14500, cost: 11200, valued: "2026-02-15", income: 0 },
    { id: "o6", name: "Loan to Alex", category: "Money owed to you", value: 5000, cost: 8000, valued: "2026-11-01", income: 0 },
  ],
  debts: [
    { id: "d1", name: "Home loan", lender: "Macquarie", type: "Home loan", balance: 548000, rate: 5.74, monthly: 3890, limit: 0, propertyId: "p1", deductible: "No" },
    { id: "d2", name: "Investment loan", lender: "CommBank", type: "Investment loan", balance: 392000, rate: 6.19, monthly: 2420, limit: 0, propertyId: "p2", deductible: "Yes" },
    { id: "d3", name: "Car loan", lender: "Plenti", type: "Car loan", balance: 14200, rate: 8.4, monthly: 610, limit: 0, propertyId: "", deductible: "No" },
    { id: "d4", name: "HECS-HELP", lender: "ATO", type: "HECS-HELP", balance: 18700, rate: 3.2, monthly: 0, limit: 0, propertyId: "", deductible: "No" },
    { id: "d5", name: "Rewards card", lender: "ANZ", type: "Credit card", balance: 3150, rate: 20.99, monthly: 500, limit: 12000, propertyId: "", deductible: "No" },
  ],
  flows: [
    { id: "f1", name: "Salary (take home)", kind: "Income", category: "Salary", monthly: 9150 },
    { id: "f2", name: "Rent received", kind: "Income", category: "Rent", monthly: 2687 },
    { id: "f3", name: "Dividends and interest", kind: "Income", category: "Investments", monthly: 760 },
    { id: "f4", name: "Home loan repayment", kind: "Expense", category: "Debt repayments", monthly: 3890 },
    { id: "f5", name: "Investment loan repayment", kind: "Expense", category: "Debt repayments", monthly: 2420 },
    { id: "f6", name: "Car and card repayments", kind: "Expense", category: "Debt repayments", monthly: 1110 },
    { id: "f7", name: "Investment property costs", kind: "Expense", category: "Property", monthly: 817 },
    { id: "f8", name: "Groceries and dining", kind: "Expense", category: "Food", monthly: 1350 },
    { id: "f9", name: "Utilities, rates and internet", kind: "Expense", category: "Household", monthly: 690 },
    { id: "f10", name: "Insurance premiums", kind: "Expense", category: "Insurance", monthly: 390 },
    { id: "f11", name: "Transport", kind: "Expense", category: "Transport", monthly: 340 },
    { id: "f12", name: "Subscriptions and lifestyle", kind: "Expense", category: "Lifestyle", monthly: 520 },
  ],
  goals: [
    { id: "g1", name: "Emergency fund: six months", type: "Safety net", target: 36000, saved: 22000, monthly: 600, by: "2028-06-30" },
    { id: "g2", name: "Japan trip", type: "Travel", target: 12000, saved: 7400, monthly: 500, by: "2027-10-01" },
    { id: "g3", name: "Deposit for next investment", type: "Property", target: 140000, saved: 48500, monthly: 1500, by: "2029-07-01" },
  ],
  policies: [
    { id: "i1", type: "Life", insurer: "AustralianSuper", cover: 500000, premium: 486, renews: "2027-07-01", held: "Inside super" },
    { id: "i2", type: "Total and permanent disability", insurer: "AustralianSuper", cover: 350000, premium: 412, renews: "2027-07-01", held: "Inside super" },
    { id: "i3", type: "Income protection", insurer: "TAL", cover: 96000, premium: 1740, renews: "2027-02-12", held: "Outside super" },
    { id: "i4", type: "Home and contents", insurer: "NRMA", cover: 780000, premium: 2140, renews: "2027-01-09", held: "Outside super" },
    { id: "i5", type: "Landlord", insurer: "Terri Scheer", cover: 450000, premium: 640, renews: "2027-06-24", held: "Outside super" },
    { id: "i6", type: "Car", insurer: "RACV", cover: 31000, premium: 1180, renews: "2026-12-19", held: "Outside super" },
  ],
};

export const emptyPortfolio: Portfolio = { shares: [], properties: [], supers: [], cash: [], crypto: [], others: [], debts: [], flows: [], goals: [], policies: [] };

/** Month labels and growth factors for the illustrative history. The last point is always today's figures. */
export const history = {
  months: ["Jan 25", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan 26", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  assets: [0.842, 0.846, 0.838, 0.841, 0.852, 0.861, 0.87, 0.878, 0.884, 0.897, 0.902, 0.908, 0.915, 0.921, 0.912, 0.924, 0.935, 0.944, 0.952, 0.96, 0.967, 0.974, 0.986, 1],
  debts: [1.062, 1.059, 1.056, 1.053, 1.05, 1.047, 1.044, 1.042, 1.039, 1.036, 1.033, 1.031, 1.028, 1.025, 1.023, 1.02, 1.018, 1.015, 1.013, 1.01, 1.008, 1.005, 1.003, 1],
};

export type Settings = { age: number; retireAge: number; salary: number; superReturn: number; investReturn: number };
export const defaultSettings: Settings = { age: 36, retireAge: 65, salary: 148000, superReturn: 6.5, investReturn: 6 };
