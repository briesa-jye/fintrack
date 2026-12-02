# Fintrack

A wealth platform: shares, property, super, cash, crypto, other assets and debt in one place.
Next.js, React, TypeScript and Tailwind, following the same structure as BIOVELU with a pink palette.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000. Sign in with any details; this preview has no real authentication.

## What's in it

- Marketing site: home, pricing, sign in, sign up.
- Platform (`/dashboard`): overview, shares, property, super, cash, crypto, other assets, debt,
  cash flow, goals, tax time, protection, documents, connections, Finn and settings.

## Preview limits

- All data is example data, stored in `localStorage`. No backend, no live prices, no bank feeds.
- Net worth history is illustrative.
- Tax, super and projection figures are simplified estimates for 2026–27 (see `lib/calc.ts`).
  Check rates and rules against the ATO before relying on them.
- Plan prices, security statements and quotes are placeholders.

Calculations live as pure functions in `lib/calc.ts` so they can move server side later.
