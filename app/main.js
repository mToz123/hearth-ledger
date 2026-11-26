// Main — router + wiring. Hash routes: #/ #/transactions #/budgets #/goals #/bills #/reports.
// Renders from the store, then draws charts for the Reports route.
// All clicks and submits are handled by delegation on #app, so a re-render
// never leaves a dead button behind.

import { HISTORY } from './data.js';
import { drawBars, drawDonut, drawLine } from './charts.js';
import {
  addGoal, addGoalFunds, addTransaction, deleteTransaction, loadState,
  markBillPaid, money, monthIncome, monthSpending, resetState, setBudgetLimit,
  updateTransaction,
} from './store.js';
import { REPORT_SLICES, esc, viewBills, viewBudgets, viewDashboard, viewGoals, viewReports, viewTransactions } from './views.js';

const app = document.getElementById('app');
const filter = { category: '', q: '' };
let editingTxId = null;

const ROUTES = {
  '': viewDashboard,
  transactions: () => viewTransactions(filter),
  budgets: viewBudgets,
  goals: viewGoals,
  bills: viewBills,
  reports: viewReports,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '');
  return hash.split('/')[0] || '';
}

function render() {
  const route = currentRoute();
  const view = ROUTES[route] ?? viewDashboard;
  app.innerHTML = view();
  document.querySelectorAll('[data-route]').forEach((a) => {
    a.classList.toggle('active', (a.dataset.route || '') === route);
  });
  document.getElementById('navToggle')?.setAttribute('aria-expanded', 'false');
  document.querySelector('.topnav')?.classList.remove('open');
  if (route === 'reports') drawReports();
  window.scrollTo(0, 0);
}

function drawReports() {
  const s = loadState();
  const donut = document.getElementById('chartDonut');
  if (donut) drawDonut(donut, REPORT_SLICES(s), 'spent in Nov', money(monthSpending(s)));
  const bars = document.getElementById('chartBars');
  if (bars) {
    const history = HISTORY.map((m) => ({ ...m }));
    history[history.length - 1] = { month: 'Nov', income: monthIncome(s), spending: monthSpending(s) };
    drawBars(bars, history);
  }
  const line = document.getElementById('chartLine');
  if (line) {
    const history = HISTORY.map((m) => ({ ...m }));
    history[history.length - 1] = { month: 'Nov', income: monthIncome(s), spending: monthSpending(s) };
    drawLine(line, history);
  }
}

// --- form helpers ------------------------------------------------------------

function readForm(form) {
  const data = {};
  new FormData(form).forEach((v, k) => { data[k] = String(v).trim(); });
  return data;
}

function fillTxForm(t) {
  const form = document.getElementById('txForm');
  if (!form) return;
  form.dataset.editing = t.id;
  form.date.value = t.date;
  form.payee.value = t.payee;
  form.category.value = t.category;
  form.type.value = t.type;
  form.amount.value = t.amount;
  form.note.value = t.note || '';
  document.getElementById('txFormTitle').textContent = 'Edit transaction — ' + t.payee;
  form.querySelector('[data-action="cancel-edit"]').hidden = false;
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  form.payee.focus();
}

// --- events ------------------------------------------------------------------

app.addEventListener('submit', (e) => {
  const form = e.target;
  e.preventDefault();
  if (form.id === 'txForm') {
    const d = readForm(form);
    const amount = Number(d.amount);
    if (!d.payee || !(amount > 0) || !d.date) return;
    const tx = { date: d.date, payee: d.payee, category: d.category, type: d.type, amount, note: d.note };
    if (form.dataset.editing) {
      updateTransaction(form.dataset.editing, tx);
      editingTxId = null;
    } else {
      addTransaction(tx);
    }
    render();
  } else if (form.id === 'goalForm') {
    const d = readForm(form);
    const target = Number(d.target);
    if (!d.name || !(target > 0)) return;
    addGoal({ name: d.name, target, saved: 0, note: d.note || 'A new goal for the household.' });
    render();
  } else if (form.classList.contains('budget-edit')) {
    const d = readForm(form);
    const limit = Number(d.limit);
    if (!(limit >= 0)) return;
    setBudgetLimit(form.dataset.category, limit);
    render();
  } else if (form.classList.contains('goal-funds')) {
    const d = readForm(form);
    const amount = Number(d.amount);
    if (!(amount > 0)) return;
    addGoalFunds(form.dataset.goal, amount);
    render();
  }
});

app.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const s = loadState();
  if (btn.dataset.action === 'delete-tx') {
    const t = s.transactions.find((x) => x.id === btn.dataset.id);
    if (t && window.confirm(`Delete "${t.payee}" (${money(t.amount)})?`)) {
      deleteTransaction(btn.dataset.id);
      render();
    }
  } else if (btn.dataset.action === 'edit-tx') {
    const t = s.transactions.find((x) => x.id === btn.dataset.id);
    if (t) {
      editingTxId = t.id;
      fillTxForm(t);
    }
  } else if (btn.dataset.action === 'cancel-edit') {
    editingTxId = null;
    render();
  } else if (btn.dataset.action === 'toggle-bill') {
    const b = s.bills.find((x) => x.id === btn.dataset.id);
    if (b) {
      markBillPaid(b.id, !b.paid);
      render();
    }
  }
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'filterSearch') {
    filter.q = e.target.value;
    renderKeepFocus('filterSearch');
  }
});

app.addEventListener('change', (e) => {
  if (e.target.id === 'filterCategory') {
    filter.category = e.target.value;
    render();
  }
});

function renderKeepFocus(id) {
  const pos = document.getElementById(id)?.selectionStart ?? 0;
  render();
  const el = document.getElementById(id);
  if (el) {
    el.focus();
    el.setSelectionRange(pos, pos);
  }
}

document.getElementById('resetData')?.addEventListener('click', () => {
  if (window.confirm('Reset Hearth Ledger to the demo data? Your changes will be lost.')) {
    resetState();
    render();
  }
});

document.getElementById('navToggle')?.addEventListener('click', (e) => {
  const nav = document.querySelector('.topnav');
  const open = nav.classList.toggle('open');
  e.currentTarget.setAttribute('aria-expanded', String(open));
});

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => {
  if (currentRoute() === 'reports') drawReports();
});

loadState();
render();
