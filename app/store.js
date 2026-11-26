// Store — the household's money, in memory, saved to localStorage when it can.
// Falls back to plain memory when storage is unavailable (private mode, file://).
// Every mutation goes through save() so the UI can re-render from one source.

import { BUDGETS, BILLS, GOALS, HOUSEHOLD, TRANSACTIONS } from './data.js';

const KEY = 'hearth-ledger-v1';

let memoryOnly = false;
let state = null;

function seed() {
  return {
    household: { ...HOUSEHOLD },
    transactions: TRANSACTIONS.map((t) => ({ ...t })),
    budgets: BUDGETS.map((b) => ({ ...b })),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
  };
}

function loadFromStorage() {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return null;
    return parsed;
  } catch {
    memoryOnly = true;
    return null;
  }
}

export function loadState() {
  if (state) return state;
  state = loadFromStorage() ?? seed();
  return state;
}

export function save() {
  if (memoryOnly) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    memoryOnly = true;
  }
}

export function resetState() {
  state = seed();
  save();
  return state;
}

export function isMemoryOnly() {
  return memoryOnly;
}

// --- derived numbers -------------------------------------------------------

export function monthIncome(s) {
  return s.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpending(s) {
  return s.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(s, categoryId) {
  return s.transactions
    .filter((t) => t.type === 'expense' && t.category === categoryId)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function budgetStatus(s, budget) {
  const spent = spentByCategory(s, budget.category);
  const left = budget.limit - spent;
  const pct = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
  return { spent, left, pct, over: left < 0 };
}

export function upcomingBills(s, todayDay) {
  return s.bills
    .filter((b) => !b.paid)
    .map((b) => ({ ...b, daysLeft: b.dueDay - todayDay }))
    .sort((a, b) => a.daysLeft - b.daysLeft);
}

// --- mutations -------------------------------------------------------------

let nextId = 1000;
export function nextTxId() {
  return 't' + String(nextId++);
}

export function addTransaction(tx) {
  loadState().transactions.unshift({ ...tx, id: nextTxId() });
  save();
}

export function updateTransaction(id, patch) {
  const t = loadState().transactions.find((x) => x.id === id);
  if (!t) return false;
  Object.assign(t, patch);
  save();
  return true;
}

export function deleteTransaction(id) {
  const s = loadState();
  const i = s.transactions.findIndex((x) => x.id === id);
  if (i === -1) return false;
  s.transactions.splice(i, 1);
  save();
  return true;
}

export function setBudgetLimit(categoryId, limit) {
  const b = loadState().budgets.find((x) => x.category === categoryId);
  if (!b) return false;
  b.limit = Math.max(0, Math.round(limit));
  save();
  return true;
}

export function addGoalFunds(goalId, amount) {
  const g = loadState().goals.find((x) => x.id === goalId);
  if (!g || !(amount > 0)) return false;
  g.saved = Math.min(g.target, Math.round((g.saved + amount) * 100) / 100);
  save();
  return true;
}

export function addGoal(goal) {
  const s = loadState();
  s.goals.push({ ...goal, id: 'g' + Date.now() });
  save();
}

export function markBillPaid(billId, paid) {
  const b = loadState().bills.find((x) => x.id === billId);
  if (!b) return false;
  b.paid = paid;
  save();
  return true;
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return sign + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}
