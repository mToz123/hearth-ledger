// Views — one render function per route. Each returns HTML for #app.
// All controls carry data-action attributes; main.js wires them up once.

import { CATEGORIES, HISTORY } from './data.js';
import {
  budgetStatus, loadState, money, money0, monthIncome, monthSpending,
  spentByCategory, upcomingBills,
} from './store.js';

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

function cat(id) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}

function chip(c) {
  return `<span class="cat-chip" style="--c:${c.color}"><span class="cat-icon">${c.icon}</span>${esc(c.label)}</span>`;
}

function txRow(t) {
  const c = cat(t.category);
  const sign = t.type === 'income' ? '+' : '−';
  return `<li class="tx-row">
    <span class="tx-icon" style="--c:${c.color}">${c.icon}</span>
    <span class="tx-main"><strong>${esc(t.payee)}</strong><small>${esc(t.date)} · ${esc(c.label)}${t.note ? ' · ' + esc(t.note) : ''}</small></span>
    <span class="tx-amount ${t.type}">${sign}${money(t.amount)}</span>
    <span class="tx-actions">
      <button type="button" data-action="edit-tx" data-id="${t.id}">Edit</button>
      <button type="button" data-action="delete-tx" data-id="${t.id}">Delete</button>
    </span>
  </li>`;
}

function bar(pct, over) {
  const w = Math.min(100, Math.max(0, pct));
  return `<div class="bar" role="img" aria-label="${Math.round(pct)} percent used"><div class="bar-fill${over ? ' over' : ''}" style="width:${w}%"></div></div>`;
}

// --- Dashboard ---------------------------------------------------------------

export function viewDashboard() {
  const s = loadState();
  const income = monthIncome(s);
  const spent = monthSpending(s);
  const left = income - spent;
  const rate = income > 0 ? Math.round((left / income) * 100) : 0;
  const today = 26; // demo "today" is Nov 26, 2026
  const upcoming = upcomingBills(s, today);
  const dueSoon = upcoming.reduce((sum, b) => sum + b.amount, 0);

  const topCats = CATEGORIES
    .filter((c) => c.id !== 'income' && c.id !== 'housing')
    .map((c) => ({ c, spent: spentByCategory(s, c.id) }))
    .filter((x) => x.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .slice(0, 5);

  const recent = [...s.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, 6);

  return `
  <section class="page-head">
    <h1>November at a glance</h1>
    <p class="lede">Income ${money(income)}, spending ${money(spent)}. ${left >= 0 ? money(left) + ' left to play with.' : 'Over by ' + money(-left) + ' — time to trim.'}</p>
  </section>
  <section class="stat-grid" aria-label="Month totals">
    <article class="stat"><span>Income</span><strong class="good">${money(income)}</strong><small>Paychecks + freelance</small></article>
    <article class="stat"><span>Spending</span><strong>${money(spent)}</strong><small>Rent included</small></article>
    <article class="stat"><span>Remaining</span><strong class="${left >= 0 ? 'good' : 'bad'}">${money(left)}</strong><small>${rate}% saved this month</small></article>
    <article class="stat"><span>Bills still due</span><strong>${money(dueSoon)}</strong><small>${upcoming.length} bills unpaid this month</small></article>
  </section>
  <div class="two-col">
    <section class="card">
      <h2>Where the money went</h2>
      <ul class="rank-list">
        ${topCats.map(({ c, spent: v }) => `<li><span class="rank-label">${chip(c)}</span>${bar((v / spent) * 100, false)}<strong>${money(v)}</strong></li>`).join('')}
      </ul>
      <p><a class="btn" href="#/budgets">See all budgets →</a></p>
    </section>
    <section class="card">
      <h2>Coming up</h2>
      <ul class="bill-mini">
        ${upcoming.slice(0, 4).map((b) => `<li><span><strong>${esc(b.name)}</strong><small>due Nov ${b.dueDay} · ${b.daysLeft < 0 ? 'overdue by ' + (-b.daysLeft) + ' days' : b.daysLeft === 0 ? 'due today' : 'in ' + b.daysLeft + ' days'}</small></span><strong>${money(b.amount)}</strong></li>`).join('')}
      </ul>
      <p><a class="btn" href="#/bills">All bills →</a></p>
    </section>
  </div>
  <section class="card">
    <h2>Recent transactions</h2>
    <ul class="tx-list">${recent.map(txRow).join('')}</ul>
    <p><a class="btn" href="#/transactions">All transactions →</a></p>
  </section>`;
}

// --- Transactions ------------------------------------------------------------

export function viewTransactions(filter) {
  const s = loadState();
  let list = [...s.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter.category) list = list.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => (t.payee + ' ' + (t.note || '')).toLowerCase().includes(q));
  }
  const spent = list.filter((t) => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
  const earned = list.filter((t) => t.type === 'income').reduce((a, t) => a + t.amount, 0);

  return `
  <section class="page-head">
    <h1>Transactions</h1>
    <p class="lede">${list.length} shown · ${money(earned)} in, ${money(spent)} out.</p>
  </section>
  <section class="card">
    <form id="txForm" class="form-grid" data-editing="">
      <h2 id="txFormTitle">Add a transaction</h2>
      <label>Date <input type="date" name="date" value="2026-11-26" required></label>
      <label>Payee <input type="text" name="payee" placeholder="e.g. Green Mart" required maxlength="60"></label>
      <label>Category
        <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${esc(c.label)}</option>`).join('')}</select>
      </label>
      <label>Type
        <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select>
      </label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Note <input type="text" name="note" placeholder="Optional" maxlength="80"></label>
      <span class="form-actions">
        <button class="btn primary" type="submit">Save transaction</button>
        <button class="btn" type="button" data-action="cancel-edit" hidden>Cancel edit</button>
      </span>
    </form>
  </section>
  <section class="card">
    <div class="filter-row">
      <label>Category
        <select id="filterCategory">
          <option value="">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.id}"${filter.category === c.id ? ' selected' : ''}>${esc(c.label)}</option>`).join('')}
        </select>
      </label>
      <label>Search
        <input type="search" id="filterSearch" placeholder="Payee or note…" value="${esc(filter.q || '')}">
      </label>
    </div>
    <ul class="tx-list">${list.length ? list.map(txRow).join('') : '<li class="empty">Nothing matches — try a different filter.</li>'}</ul>
  </section>`;
}

// --- Budgets -----------------------------------------------------------------

export function viewBudgets() {
  const s = loadState();
  const totalLimit = s.budgets.reduce((a, b) => a + b.limit, 0);
  const totalSpent = s.budgets.reduce((a, b) => a + spentByCategory(s, b.category), 0);
  return `
  <section class="page-head">
    <h1>Budgets for November</h1>
    <p class="lede">${money(totalSpent)} spent of ${money(totalLimit)} planned across ${s.budgets.length} categories. Rent is fixed at ${money(1450)} and sits outside the flexible budgets.</p>
  </section>
  <section class="budget-grid">
    ${s.budgets.map((b) => {
      const st = budgetStatus(s, b);
      const c = cat(b.category);
      return `<article class="card budget-card">
        <h2>${chip(c)}</h2>
        <p class="budget-nums"><strong>${money(st.spent)}</strong> of ${money(b.limit)}</p>
        ${bar(st.pct, st.over)}
        <p class="budget-status ${st.over ? 'bad' : 'good'}">${st.over ? 'Over by ' + money(-st.left) : money(st.left) + ' left · ' + Math.round(st.pct) + '% used'}</p>
        <form class="budget-edit" data-category="${b.category}">
          <label>Monthly limit ($) <input type="number" name="limit" min="0" step="1" value="${b.limit}" required></label>
          <button class="btn" type="submit">Update</button>
        </form>
      </article>`;
    }).join('')}
  </section>
  <section class="card">
    <h2>A note on the numbers</h2>
    <p>Budgets cover the flexible stuff — food, fun, getting around. Housing and the fixed bills are on the <a href="#/bills">Bills</a> page, so a big rent payment never makes the grocery budget look broken.</p>
  </section>`;
}

// --- Goals -------------------------------------------------------------------

export function viewGoals() {
  const s = loadState();
  const totalSaved = s.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = s.goals.reduce((a, g) => a + g.target, 0);
  return `
  <section class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} across ${s.goals.length} goals.</p>
  </section>
  <section class="goal-grid">
    ${s.goals.map((g) => {
      const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
      const done = g.saved >= g.target;
      return `<article class="card goal-card">
        <h2>${esc(g.name)} ${done ? '<span class="done-badge">✓ Done</span>' : ''}</h2>
        <p>${esc(g.note)}</p>
        <p class="budget-nums"><strong>${money(g.saved)}</strong> of ${money(g.target)}</p>
        ${bar(pct, false)}
        <p class="budget-status">${Math.round(pct)}% there · ${money(g.target - g.saved)} to go</p>
        ${done ? '<p class="good">Goal reached — nice work.</p>' : `<form class="goal-funds" data-goal="${g.id}">
          <label>Add funds ($) <input type="number" name="amount" min="1" step="1" placeholder="50" required></label>
          <button class="btn primary" type="submit">Add funds</button>
        </form>`}
      </article>`;
    }).join('')}
  </section>
  <section class="card">
    <form id="goalForm" class="form-grid">
      <h2>Start a new goal</h2>
      <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
      <label>Target ($) <input type="number" name="target" min="1" step="1" placeholder="500" required></label>
      <label>Why it matters <input type="text" name="note" placeholder="Optional" maxlength="100"></label>
      <span class="form-actions"><button class="btn primary" type="submit">Add goal</button></span>
    </form>
  </section>`;
}

// --- Bills -------------------------------------------------------------------

export function viewBills() {
  const s = loadState();
  const today = 26;
  const unpaid = upcomingBills(s, today);
  const dueTotal = unpaid.reduce((a, b) => a + b.amount, 0);
  const paidTotal = s.bills.filter((b) => b.paid).reduce((a, b) => a + b.amount, 0);
  return `
  <section class="page-head">
    <h1>Recurring bills</h1>
    <p class="lede">${money(dueTotal)} still due this month · ${money(paidTotal)} already paid. Mark a bill paid and it moves down the list.</p>
  </section>
  <section class="card">
    <ul class="bill-list">
      ${[...s.bills].sort((a, b) => a.dueDay - b.dueDay).map((b) => {
        const daysLeft = b.dueDay - today;
        return `<li class="bill-row${b.paid ? ' paid' : ''}">
          <span class="bill-when"><strong>Nov ${b.dueDay}</strong><small>${b.paid ? 'Paid ✓' : daysLeft < 0 ? 'Overdue' : daysLeft === 0 ? 'Due today' : 'in ' + daysLeft + ' days'}</small></span>
          <span class="bill-main"><strong>${esc(b.name)}</strong><small>${esc(b.note)}${b.autopay ? ' · autopay on' : ' · pay by hand'}</small></span>
          <strong class="bill-amount">${money(b.amount)}</strong>
          <button class="btn" type="button" data-action="toggle-bill" data-id="${b.id}">${b.paid ? 'Undo' : 'Mark paid'}</button>
        </li>`;
      }).join('')}
    </ul>
  </section>
  <section class="card">
    <h2>How the household handles bills</h2>
    <p>Rent lands on the 1st and is paid by standing order. Everything on autopay is checked here once a week; the two manual ones (phones, gym) get paid in their apps the day they are due.</p>
  </section>`;
}

// --- Reports -----------------------------------------------------------------

export function viewReports() {
  const s = loadState();
  const slices = CATEGORIES
    .filter((c) => c.id !== 'income')
    .map((c) => ({ label: c.label, value: spentByCategory(s, c.id), color: c.color }))
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);
  const spent = monthSpending(s);
  const history = HISTORY.map((m) => ({ ...m }));
  // November's bar uses the live totals so the charts never disagree with the lists.
  history[history.length - 1] = { month: 'Nov', income: monthIncome(s), spending: spent };

  return `
  <section class="page-head">
    <h1>Reports — June to November</h1>
    <p class="lede">Six months of income against spending, drawn from the same numbers as every other page.</p>
  </section>
  <section class="card">
    <h2>Where November's money went</h2>
    <canvas id="chartDonut" data-chart="donut" aria-label="Donut chart of spending by category" role="img"></canvas>
    <ul class="legend">
      ${slices.map((x) => `<li><span class="swatch" style="background:${x.color}"></span>${esc(x.label)} — ${money(x.value)} (${Math.round((x.value / spent) * 100)}%)</li>`).join('')}
    </ul>
  </section>
  <section class="card">
    <h2>Income vs spending, by month</h2>
    <canvas id="chartBars" data-chart="bars" aria-label="Bar chart of income versus spending by month" role="img"></canvas>
    <p class="legend-note"><span class="swatch" style="background:#2e7d4f"></span> Income &nbsp; <span class="swatch" style="background:#c2703d"></span> Spending</p>
    <table class="month-table">
      <thead><tr><th>Month</th><th>Income</th><th>Spending</th><th>Saved</th></tr></thead>
      <tbody>
        ${history.map((m) => `<tr><td>${m.month}</td><td>${money(m.income)}</td><td>${money(m.spending)}</td><td class="${m.income - m.spending >= 0 ? 'good' : 'bad'}">${money(m.income - m.spending)}</td></tr>`).join('')}
      </tbody>
    </table>
  </section>
  <section class="card">
    <h2>Cash flow — what stayed in the bank</h2>
    <canvas id="chartLine" data-chart="line" aria-label="Line chart of monthly cash flow" role="img"></canvas>
    <p>November is the strongest month of the half-year: ${money(history[5].income - history[5].spending)} stayed in the bank, helped by a freelance job and no big surprises.</p>
  </section>`;
}

export const REPORT_SLICES = (s) => CATEGORIES
  .filter((c) => c.id !== 'income')
  .map((c) => ({ label: c.label, value: spentByCategory(s, c.id), color: c.color }))
  .filter((x) => x.value > 0)
  .sort((a, b) => b.value - a.value);
