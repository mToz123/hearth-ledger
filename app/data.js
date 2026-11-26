// Seed data for Hearth Ledger — one believable household month (November 2026).
// The Alvarez household: two incomes, one apartment, one car, one dog.
// All figures are dollars. Nothing here is fetched from anywhere.

export const HOUSEHOLD = {
  name: 'The Alvarez household',
  month: 'November 2026',
  monthKey: '2026-11',
  members: ['Mara (teacher)', 'Jonas (electrician)', 'Pip (dog)'],
  checkingBalance: 2841.37,
  savingsBalance: 6320.00,
};

export const CATEGORIES = [
  { id: 'housing',     label: 'Housing',     icon: '⌂', color: '#7c5c3e' },
  { id: 'groceries',   label: 'Groceries',   icon: '◍', color: '#2e7d4f' },
  { id: 'dining',      label: 'Dining out',  icon: '✦', color: '#c2703d' },
  { id: 'transport',   label: 'Transport',   icon: '➤', color: '#2f6fb2' },
  { id: 'utilities',   label: 'Utilities',   icon: '⚡', color: '#b8860b' },
  { id: 'health',      label: 'Health',      icon: '✚', color: '#b23a48' },
  { id: 'kids',        label: 'Kids & school', icon: '✎', color: '#6a5acd' },
  { id: 'fun',         label: 'Fun & media', icon: '♪', color: '#a03d8a' },
  { id: 'pets',        label: 'Pets',        icon: '●', color: '#8a6d3b' },
  { id: 'income',      label: 'Income',      icon: '＄', color: '#2e7d4f' },
  { id: 'other',       label: 'Other',       icon: '○', color: '#6b7280' },
];

export const BUDGETS = [
  { category: 'groceries', limit: 620 },
  { category: 'dining',    limit: 180 },
  { category: 'transport', limit: 240 },
  { category: 'utilities', limit: 260 },
  { category: 'health',    limit: 150 },
  { category: 'kids',      limit: 200 },
  { category: 'fun',       limit: 120 },
  { category: 'pets',      limit: 90 },
  { category: 'other',     limit: 100 },
];

export const GOALS = [
  { id: 'g-emergency', name: 'Emergency fund', target: 6000, saved: 4200, note: 'Six weeks of essentials, kept in savings.' },
  { id: 'g-vacation',  name: 'Summer road trip', target: 1800, saved: 940, note: 'Two weeks down the coast, July 2027.' },
  { id: 'g-car',       name: 'Next car down payment', target: 4000, saved: 1150, note: 'The Civic is on its last legs.' },
];

export const BILLS = [
  { id: 'b-rent',    name: 'Rent — Maple St apartment', amount: 1450, dueDay: 1,  paid: true,  autopay: true,  note: 'Due the 1st' },
  { id: 'b-electric', name: 'City power & light',      amount: 118.40, dueDay: 12, paid: false, autopay: true,  note: 'Varies with the season' },
  { id: 'b-internet', name: 'Internet 300 Mbps',        amount: 65,     dueDay: 15, paid: false, autopay: true,  note: 'Fixed plan' },
  { id: 'b-phone',    name: 'Two phone lines',          amount: 86,     dueDay: 18, paid: false, autopay: false, note: 'Pay in the app' },
  { id: 'b-water',    name: 'Water & sewer',            amount: 54.20,  dueDay: 21, paid: false, autopay: true,  note: 'Quarterly meter read' },
  { id: 'b-insurance', name: 'Car insurance',           amount: 132,    dueDay: 25, paid: false, autopay: true,  note: 'Full coverage, Civic' },
  { id: 'b-gym',      name: 'Community gym',            amount: 38,     dueDay: 28, paid: false, autopay: false, note: 'Cancel anytime' },
];

// November 2026 transactions, newest first. type: 'expense' | 'income'.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-25', payee: 'Green Mart',            category: 'groceries', type: 'expense', amount: 84.62,  note: 'Weekly shop' },
  { id: 't02', date: '2026-11-24', payee: 'Shell — fuel',          category: 'transport', type: 'expense', amount: 41.30,  note: 'Civic fill-up' },
  { id: 't03', date: '2026-11-23', payee: 'Riverside Vet',         category: 'pets',      type: 'expense', amount: 62.00,  note: 'Pip check-up' },
  { id: 't04', date: '2026-11-22', payee: 'Noodle House',          category: 'dining',    type: 'expense', amount: 36.40,  note: 'Saturday dinner' },
  { id: 't05', date: '2026-11-21', payee: 'Green Mart',            category: 'groceries', type: 'expense', amount: 112.18, note: 'Weekly shop + pantry' },
  { id: 't06', date: '2026-11-20', payee: 'Paycheck — Mara',       category: 'income',    type: 'income',  amount: 2100.00, note: 'School district, biweekly' },
  { id: 't07', date: '2026-11-20', payee: 'Streamline TV',         category: 'fun',       type: 'expense', amount: 15.99,  note: 'Monthly' },
  { id: 't08', date: '2026-11-19', payee: 'City power & light',    category: 'utilities', type: 'expense', amount: 118.40, note: 'October usage (early pay)' },
  { id: 't09', date: '2026-11-18', payee: 'Book Nook',             category: 'kids',      type: 'expense', amount: 24.95,  note: 'School reading list' },
  { id: 't10', date: '2026-11-17', payee: 'Green Mart',            category: 'groceries', type: 'expense', amount: 76.44,  note: 'Midweek top-up' },
  { id: 't11', date: '2026-11-16', payee: 'Corner Bakery',         category: 'dining',    type: 'expense', amount: 18.75,  note: 'Sunday pastries' },
  { id: 't12', date: '2026-11-15', payee: 'Metro bus pass',        category: 'transport', type: 'expense', amount: 72.00,  note: 'Mara monthly pass' },
  { id: 't13', date: '2026-11-14', payee: 'Pharmacy',              category: 'health',    type: 'expense', amount: 42.60,  note: 'Prescription refill' },
  { id: 't14', date: '2026-11-13', payee: 'Freelance — Jonas',     category: 'income',    type: 'income',  amount: 340.00,  note: 'Weekend wiring job' },
  { id: 't15', date: '2026-11-12', payee: 'Green Mart',            category: 'groceries', type: 'expense', amount: 93.27,  note: 'Weekly shop' },
  { id: 't16', date: '2026-11-11', payee: 'Pet Supply Co.',        category: 'pets',      type: 'expense', amount: 28.50,  note: 'Kibble + treats' },
  { id: 't17', date: '2026-11-10', payee: 'Cinema — family night', category: 'fun',       type: 'expense', amount: 44.00,  note: 'Two adults, one kid' },
  { id: 't18', date: '2026-11-09', payee: 'Shell — fuel',          category: 'transport', type: 'expense', amount: 38.90,  note: 'Civic fill-up' },
  { id: 't19', date: '2026-11-08', payee: 'Green Mart',            category: 'groceries', type: 'expense', amount: 101.55, note: 'Weekly shop' },
  { id: 't20', date: '2026-11-07', payee: 'Paycheck — Jonas',      category: 'income',    type: 'income',  amount: 1950.00, note: 'Biweekly' },
  { id: 't21', date: '2026-11-06', payee: 'Paycheck — Mara',       category: 'income',    type: 'income',  amount: 2100.00, note: 'School district, biweekly' },
  { id: 't22', date: '2026-11-06', payee: 'Taco Stand',            category: 'dining',    type: 'expense', amount: 22.30,  note: 'Friday lunch' },
  { id: 't23', date: '2026-11-05', payee: 'School supplies',       category: 'kids',      type: 'expense', amount: 58.20,  note: 'Art class kit' },
  { id: 't24', date: '2026-11-04', payee: 'Green Mart',            category: 'groceries', type: 'expense', amount: 88.90,  note: 'Weekly shop' },
  { id: 't25', date: '2026-11-03', payee: 'Dentist — check-up',    category: 'health',    type: 'expense', amount: 75.00,  note: 'Copay' },
  { id: 't26', date: '2026-11-02', payee: 'Shell — fuel',          category: 'transport', type: 'expense', amount: 45.10,  note: 'Civic fill-up' },
  { id: 't27', date: '2026-11-01', payee: 'Rent — Maple St',       category: 'housing',   type: 'expense', amount: 1450.00, note: 'Monthly rent' },
  { id: 't28', date: '2026-11-01', payee: 'Internet 300 Mbps',     category: 'utilities', type: 'expense', amount: 65.00,   note: 'Monthly' },
];

// Six-month history for the Reports charts (Jun–Nov 2026).
export const HISTORY = [
  { month: 'Jun', income: 4720, spending: 3410 },
  { month: 'Jul', income: 4890, spending: 3625 },
  { month: 'Aug', income: 4610, spending: 3890 },
  { month: 'Sep', income: 4850, spending: 3340 },
  { month: 'Oct', income: 4780, spending: 3575 },
  { month: 'Nov', income: 6490, spending: 2816 },
];
