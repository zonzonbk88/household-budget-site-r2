// data.js — the Rivera household's money for Hearth Ledger.
// Everything here is the demo household's own November 2026 figures, so
// every view has real numbers to work with. The store keeps edits in
// localStorage; "Reset demo data" in the footer restores this seed.

export const HOUSEHOLD = {
  name: 'The Rivera Household',
  members: ['Sofia', 'Daniel', 'Mia', 'Noah'],
  month: 'November 2026',
  currency: 'USD',
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#14532d', icon: '⌂' },
  { id: 'groceries', name: 'Groceries', color: '#3f7d4e', icon: '◍' },
  { id: 'utilities', name: 'Utilities', color: '#2f6f8f', icon: '⚡' },
  { id: 'transport', name: 'Transport', color: '#b45309', icon: '➤' },
  { id: 'dining', name: 'Dining out', color: '#c2410c', icon: '🍽' },
  { id: 'kids', name: 'Kids & school', color: '#6d28d9', icon: '✎' },
  { id: 'health', name: 'Health', color: '#be123c', icon: '+' },
  { id: 'fun', name: 'Fun & treats', color: '#a16207', icon: '★' },
  { id: 'subscriptions', name: 'Subscriptions', color: '#475569', icon: '▣' },
  { id: 'pets', name: 'Pets', color: '#92400e', icon: '♥' },
];

export const INCOME = [
  { id: 'i1', source: 'Sofia — salary (teacher)', amount: 4300, day: 1 },
  { id: 'i2', source: 'Daniel — salary (electrician)', amount: 3900, day: 1 },
  { id: 'i3', source: 'Daniel — weekend tutoring', amount: 180, day: 15 },
];

// Monthly budget per category, November 2026.
export const BUDGETS = {
  housing: 2100, groceries: 680, utilities: 260, transport: 340,
  dining: 320, kids: 380, health: 180, fun: 220,
  subscriptions: 94, pets: 110,
};

// [date, description, category, amount, who] — November 2026, through the 27th.
const SEED_ROWS = [
  ['2026-11-01', 'Rent — Willow Lane flat', 'housing', 2100.00, 'Sofia'],
  ['2026-11-01', 'Weekly shop — FreshCo', 'groceries', 148.20, 'Daniel'],
  ['2026-11-02', 'Electricity — City Power', 'utilities', 132.40, 'Sofia'],
  ['2026-11-03', 'Bus passes (2)', 'transport', 72.00, 'Daniel'],
  ['2026-11-03', 'School lunches — Mia & Noah', 'kids', 58.40, 'Sofia'],
  ['2026-11-04', 'Pizza night', 'dining', 41.75, 'Daniel'],
  ['2026-11-05', 'Vet check — Biscuit', 'pets', 68.00, 'Sofia'],
  ['2026-11-06', 'Pharmacy — cold medicine', 'health', 24.60, 'Sofia'],
  ['2026-11-07', 'Weekly shop — FreshCo', 'groceries', 131.55, 'Sofia'],
  ['2026-11-08', 'Petrol — family car', 'transport', 54.00, 'Daniel'],
  ['2026-11-09', 'Internet + landline', 'utilities', 89.00, 'Sofia'],
  ['2026-11-10', 'Cinema — family film', 'fun', 52.00, 'Daniel'],
  ['2026-11-11', 'New trainers — Noah', 'kids', 74.99, 'Sofia'],
  ['2026-11-12', 'Streaming bundle', 'subscriptions', 38.00, 'Daniel'],
  ['2026-11-13', 'Lunch with colleagues', 'dining', 22.50, 'Daniel'],
  ['2026-11-14', 'Weekly shop — FreshCo', 'groceries', 156.80, 'Daniel'],
  ['2026-11-15', 'Dentist — Mia', 'health', 48.00, 'Sofia'],
  ['2026-11-15', 'Gym — Daniel', 'subscriptions', 54.00, 'Daniel'],
  ['2026-11-16', 'Water bill', 'utilities', 47.90, 'Sofia'],
  ['2026-11-17', 'Train tickets — visit Gran', 'transport', 36.80, 'Daniel'],
  ['2026-11-18', 'Birthday gift — Noah', 'kids', 32.95, 'Sofia'],
  ['2026-11-19', 'Takeaway Thai', 'dining', 46.20, 'Daniel'],
  ['2026-11-20', 'Weekly shop — FreshCo', 'groceries', 142.30, 'Sofia'],
  ['2026-11-21', 'Board games — family night', 'fun', 31.45, 'Daniel'],
  ['2026-11-22', 'Haircuts (3)', 'kids', 61.00, 'Sofia'],
  ['2026-11-23', 'Petrol — family car', 'transport', 51.50, 'Daniel'],
  ['2026-11-24', 'School trip — Mia', 'kids', 38.00, 'Sofia'],
  ['2026-11-25', 'Coffee & cake — Sofia', 'dining', 14.80, 'Sofia'],
  ['2026-11-26', 'Weekly shop — FreshCo', 'groceries', 121.60, 'Daniel'],
  ['2026-11-26', 'Dog food — Biscuit', 'pets', 34.50, 'Daniel'],
  ['2026-11-27', 'Cinema snacks + tickets', 'fun', 44.90, 'Sofia'],
];

// Past months, for the trend chart (total spent per month).
export const HISTORY = [
  { month: 'Jun 2026', spent: 4210 },
  { month: 'Jul 2026', spent: 4385 },
  { month: 'Aug 2026', spent: 4120 },
  { month: 'Sep 2026', spent: 4310 },
  { month: 'Oct 2026', spent: 4520 },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6200, note: 'Six months of essentials' },
  { id: 'g2', name: 'Summer holiday — coast', target: 4000, saved: 1450, note: 'Two weeks by the sea' },
  { id: 'g3', name: 'New family car', target: 15000, saved: 3300, note: 'Replace the 2011 hatchback' },
];

// Recurring bills for November: due day, amount, paid?
export const BILLS = [
  { id: 'b1', name: 'Rent — Willow Lane', amount: 2100, day: 1, paid: true },
  { id: 'b2', name: 'Electricity — City Power', amount: 132.40, day: 5, paid: true },
  { id: 'b3', name: 'Internet + landline', amount: 89, day: 10, paid: true },
  { id: 'b4', name: 'Streaming bundle', amount: 38, day: 12, paid: true },
  { id: 'b5', name: 'Gym — Daniel', amount: 54, day: 15, paid: true },
  { id: 'b6', name: 'Water bill', amount: 47.90, day: 16, paid: true },
  { id: 'b7', name: 'Mobile — family plan', amount: 65, day: 20, paid: true },
  { id: 'b8', name: 'Car insurance', amount: 112, day: 28, paid: false },
];

const KEY = 'hearth-ledger-v1';

function seed() {
  return {
    budgets: { ...BUDGETS },
    expenses: SEED_ROWS.map(([date, description, category, amount, who], i) => ({
      id: 'e' + (i + 1), date, description, category, amount, who,
    })),
    goals: GOALS.map((g) => ({ ...g })),
    bills: BILLS.map((b) => ({ ...b })),
  };
}

export const store = {
  data: null,
  load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.expenses)) { this.data = parsed; return this.data; }
      }
    } catch { /* corrupted storage: reseed below */ }
    this.data = seed();
    this.save();
    return this.data;
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* storage full/blocked */ } },
  reset() { this.data = seed(); this.save(); },
};

export const fmt = (n) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Short form for tight columns: "$2,100" when whole, "$700.45" otherwise.
export const fmtShort = (n) =>
  Number.isInteger(n) ? '$' + n.toLocaleString('en-US') : fmt(n);

export const catById = (id) => CATEGORIES.find((c) => c.id === id) || CATEGORIES[9];

export function monthSpent(data) {
  return data.expenses.reduce((s, e) => s + e.amount, 0);
}
export function spentByCategory(data) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const e of data.expenses) out[e.category] = (out[e.category] || 0) + e.amount;
  return out;
}
export function totalIncome() {
  return INCOME.reduce((s, i) => s + i.amount, 0);
}
export function totalBudget(budgets) {
  return Object.values(budgets).reduce((s, v) => s + v, 0);
}
