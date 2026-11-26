# hearth-ledger

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/mToz123/hearth-ledger/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/mToz123/hearth-ledger/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth Ledger — a household budget site. One household's money, kept in plain sight: income, spending, budgets, savings goals, recurring bills and six months of reports — all in the browser, with nothing leaving it.

## Run it

```sh
node serve.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>

## What it does

- **Dashboard** (`#/`): November at a glance — income vs spending, what's left, savings rate, where the money went, bills still due, recent transactions.
- **Transactions** (`#/transactions`): the full list with real figures; add, edit and delete work; filter by category and search by payee or note.
- **Budgets** (`#/budgets`): a monthly limit per category with progress bars and over/under status; edit any limit and the bars move.
- **Goals** (`#/goals`): savings goals with progress; add funds, or start a new goal.
- **Bills** (`#/bills`): recurring bills with due dates and a countdown; mark one paid and it moves down the list.
- **Reports** (`#/reports`): charts drawn by hand on canvas — spending by category, six months of income vs spending, and cash flow.

Everything is saved in the browser (localStorage, with an in-memory fallback), so edits survive a reload. The layout works on a phone, with a bottom navigation bar and touch-sized controls.

## Layout

- `app/index.html` — page shell, navigation, footer
- `app/style.css` — all styling, including the phone layout
- `app/data.js` — seed data: one household month, November 2026
- `app/store.js` — state, persistence and money math
- `app/views.js` — one render function per route
- `app/charts.js` — hand-rolled canvas charts (donut, bars, line)
- `app/main.js` — router and event wiring
- `main.ts` — builds the make.fun dossier into `/output`
- `screenshots/` — real browser renders of the site
- `shots.json` — which view each screenshot was taken of

## License

MIT — see `LICENSE`.
