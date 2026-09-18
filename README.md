# Cactus Chiropractic Clinic — website

A speculative redesign built by Blair Digital Studios for Cactus Chiropractic Clinic,
8426 W Peoria Ave Suite B, Peoria, AZ.

**This is a demonstration build and is not affiliated with, endorsed by, or operated on behalf
of the practice.** It runs in demo mode by default: the appointment flow validates exactly as
it would live, and then delivers nothing anywhere. The confirmation screen says so plainly, so
nobody can be left believing the practice received a request that it did not.

## Running it

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npx tsc --noEmit     # typecheck
npx eslint src       # lint
```

## The one rule this codebase is built around

Every factual claim rendered on this site traces to a verified public source, documented in
`../research/cactus-source-of-truth.md`. Anything that could not be verified was left off
rather than guessed at — no founding year, no credentials, no star ratings, no prices, no named
insurers, no condition lists, no clinical outcome claims, and no photographs of the practice or
the doctor.

All of it lives in **one file**: `src/data/business.ts`. Address, phone, hours, care areas,
first-visit steps and review themes are read from there by every page. When the practice
confirms a change, that is the only file to touch.

`business.longevity.publish` is the switch for the "over thirty years" claim the practice's own
former site made. It is `false` on purpose and stays that way until the owner confirms a
founding year.

## Structure

```
src/
  data/business.ts          the single source of business fact
  lib/
    appointment.ts          schema, validation, normalisation — shared client + server
    guard.ts                rate limiting, idempotency, bot heuristics
    log.ts                  structured logging, no PII
    mode.ts                 demo vs production; production fails closed
    analytics.ts            dataLayer seam; enums and booleans only
    crm/                    provider-agnostic delivery (GoHighLevel | webhook)
  app/
    page.tsx                home
    care/ new-patients/ about/ reviews/
    request-appointment/    the conversion flow
    api/appointment-requests/route.ts
  components/
```

## Photography

No usable photograph of this practice exists publicly, so none ships. `PhotoSlot` renders a
composed, clearly-labelled placeholder that states in the markup which photograph belongs
there, and holds its aspect ratio so nothing reflows when a real image replaces it. Nothing here
is AI-generated or borrowed from another practice.

## Going live

See `../docs/cactus-ghl-integration.md`. In short: the practice authorises it, the domain is
confirmed as theirs, a CRM destination is configured, and `SITE_MODE=production` is set last.
Without a destination, production mode refuses requests with a 503 rather than showing a
patient a success screen for a lead that went nowhere.

Neither `cactuschiropractic.com` (a parked lander) nor `cactuschiro.com` (expired) may be
registered, transferred or repointed by Blair. Ownership is unconfirmed.
