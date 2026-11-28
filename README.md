# makefun-household-budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/basyarferdi-hub/makefun-household-budget/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/basyarferdi-hub/makefun-household-budget/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Hearth & Ledger** — a working household budget site for one family, the
Hartonos of Yogyakarta, keeping their money in rupiah. It is a planner, not a
poster: every total, share, warning and finish date on its pages is worked out
by the site itself from the plan and the spending, so the pages can never
disagree with each other.

- **Dashboard** — November 2026 at a glance: money in, money out, what was
  kept aside, the categories over plan, a spending donut with a full legend,
  plan-against-actual bars for all ten categories, six months of cash flow,
  the bills still to pay and the family's recent activity.
- **Budget Planner** — a living plan for three months (September–November
  2026): switch months, edit any category's monthly plan, or log an expense
  as it happens, and the totals, progress bars and over-plan warnings update
  on the spot.
- **Bills & Schedule** — all nine regular November bills in due order, with
  autopay flags, due labels counted from today, and paid checkboxes that
  drop the month's remaining bill total as you tick them.
- **Savings Goals** — four goal pots (emergency fund, a family trip, a new
  laptop, the children's education fund) with progress, what's left, and the
  month each fills up — plus a simulator: add a little extra per month and
  every finish line moves closer.

## Run it

```sh
node serve.ts
```

then open http://localhost:8080 — or serve `app/` with any static server,
`app/` at its root. No build step and no network: every script, style and
figure is a file in this repository, and the layout works on a phone as well.

Layout: `main.ts` hands the site in (copies `app/` + `screenshots/` to the
output and writes `dossier.json` via the kit's `vendor/makefun-frontend.ts`);
the site's own source is split by job under `app/` — `data.js` (the family's
figures), `charts.js` (hand-drawn SVG charts, no library), `views.js` (one
renderer per page, plus each page's controls), `format.js` (rupiah
formatting), `main.js` (the router and shared state), `style.css`.
Screenshots in `screenshots/` are real captures of this site running in a
browser, desktop and phone. MIT licensed.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
