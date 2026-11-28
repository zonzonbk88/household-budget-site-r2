// main.js — Hearth Ledger: routing, views, and the household's arithmetic.
// Plain ES modules, no build step, no network. State lives in data.js's
// store (localStorage); every change re-renders the current view.

import {
  HOUSEHOLD, CATEGORIES, INCOME, BUDGETS, HISTORY, GOALS, BILLS,
  store, fmt, fmtShort, catById, monthSpent, spentByCategory, totalIncome, totalBudget,
} from './data.js';
import { donut, bars, spark } from './charts.js';

// October's closed books (category totals only — the receipts are archived).
const OCT_SPENT = {
  housing: 2100, groceries: 640, utilities: 285, transport: 355,
  dining: 295, kids: 345, health: 120, fun: 165, subscriptions: 94, pets: 121,
};
const MONTHS = [
  { key: 'oct', label: 'October 2026', kind: 'closed', income: 8380, budgets: { ...BUDGETS }, spentByCat: OCT_SPENT, expenses: null },
  { key: 'nov', label: 'November 2026', kind: 'current', income: totalIncome(), budgets: null, spentByCat: null, expenses: null },
  { key: 'dec', label: 'December 2026', kind: 'planned', income: 8380, budgets: { ...BUDGETS }, spentByCat: null, expenses: [] },
];
let monthIdx = 1; // November

const data = store.load();
const view = document.getElementById('view');
const $ = (sel, el = document) => el.querySelector(sel);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function monthState() {
  const m = MONTHS[monthIdx];
  if (m.key === 'nov') {
    return { ...m, budgets: data.budgets, spentByCat: spentByCategory(data), expenses: data.expenses };
  }
  return m;
}
function spentTotal(ms) {
  return Object.values(ms.spentByCat || {}).reduce((s, v) => s + v, 0);
}
function daysLeftInNov() { return 30 - 27; } // demo "today" is 27 November

function setMonth(i) {
  monthIdx = Math.max(0, Math.min(MONTHS.length - 1, i));
  document.getElementById('month-label').textContent = MONTHS[monthIdx].label;
  render();
}

function navActive(route) {
  document.querySelectorAll('nav.tabs a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });
}

function statCard(label, bigHtml, note, deltaHtml = '') {
  return `<div class="card"><h3>${label}</h3><div class="big">${bigHtml}</div><p class="sub">${note}</p>${deltaHtml}</div>`;
}

function budgetRows(ms) {
  return CATEGORIES.map((c) => {
    const spent = ms.spentByCat[c.id] || 0;
    const budget = ms.budgets[c.id];
    const pct = budget ? Math.min(100, (spent / budget) * 100) : 0;
    const cls = spent > budget ? 'over' : pct > 85 ? 'warn' : '';
    return `<div class="bar-row"><span class="lbl"><span class="dot" style="background:${c.color}"></span>${c.name}</span>
      <span class="meter"><i class="${cls}" style="width:${pct}%"></i></span>
      <span class="amt">${fmtShort(spent)} <span class="muted">/ ${fmtShort(budget)}</span></span></div>`;
  }).join('');
}

// ---------------- Overview ----------------
function renderOverview() {
  const ms = monthState();
  const spent = spentTotal(ms);
  const left = ms.income - spent;
  const savedPct = ms.income ? Math.round((left / ms.income) * 100) : 0;
  const byCat = CATEGORIES.map((c) => ({ label: c.name, value: ms.spentByCat[c.id] || 0, color: c.color }))
    .filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
  const biggest = [...(ms.expenses || [])].sort((a, b) => b.amount - a.amount)[0];
  const upcoming = data.bills.filter((b) => !b.paid);
  const trend = [...HISTORY.map((h) => ({ label: h.month.slice(0, 3), value: h.spent })), { label: 'Nov', value: spent }];
  const note = ms.kind === 'closed' ? 'October is closed — final figures.'
    : ms.kind === 'planned' ? 'December is planned, not spent yet.'
    : `Through 27 November · ${daysLeftInNov()} days left in the month.`;

  view.innerHTML = `
  <div class="view-head"><h2>Overview</h2><p>${note}</p></div>
  <div class="grid cols-3">
    ${statCard('Money in', fmt(ms.income), 'Salaries + tutoring, ' + ms.label)}
    ${statCard('Spent so far', fmt(spent), ms.kind === 'current' ? 'Across ' + (ms.expenses || []).length + ' purchases' : 'Total for the month',
      `<span class="delta ${left >= 0 ? 'good' : 'bad'}">${left >= 0 ? '▲' : '▼'} ${fmt(Math.abs(left))} ${left >= 0 ? 'left to save' : 'over income'}</span>`)}
    ${statCard('Savings rate', savedPct + '<small>%</small>', 'Of income not yet spent')}
  </div>
  <div class="grid cols-32" style="margin-top:16px">
    <div class="card"><h3>Where November went</h3><p class="sub">Spending by category</p>
      <canvas class="chart" id="donut"></canvas>
      <div class="legend">${byCat.map((c) => `<span><span class="dot" style="background:${c.color};display:inline-block"></span> ${c.label}</span>`).join('')}</div>
    </div>
    <div class="card"><h3>Budget check</h3><p class="sub">Spent against each month's plan</p>${budgetRows(ms)}</div>
  </div>
  <div class="grid cols-2" style="margin-top:16px">
    <div class="card"><h3>Monthly trend</h3><p class="sub">Total spent, June – ${ms.label.split(' ')[0]}</p>
      <canvas class="chart" id="trend"></canvas>
      <p class="sub" style="margin-top:8px">November is tracking ${fmt(4520 - spent)} under October's $${(4520).toLocaleString()}.</p>
    </div>
    <div class="card"><h3>Coming up</h3><p class="sub">Bills still to pay this month</p>
      ${upcoming.length ? upcoming.map((b) => `<div class="bill"><span>${esc(b.name)} <span class="muted">· due ${b.day} Nov</span></span><b>${fmt(b.amount)}</b></div>`).join('') : '<p>All November bills are paid. 🎉</p>'}
      ${biggest ? `<p style="margin-top:14px">Biggest single purchase: <b>${esc(biggest.description)}</b> — ${fmt(biggest.amount)} on ${biggest.date}.</p>` : ''}
    </div>
  </div>`;

  donut($('#donut'), byCat, 'spent');
  bars($('#trend'), trend, 4520, 'October');
}

// ---------------- Spending ----------------
let filterCat = 'all', filterWho = 'all', filterQ = '';
function renderSpending() {
  const ms = monthState();
  const rows = (ms.expenses || []).filter((e) =>
    (filterCat === 'all' || e.category === filterCat) &&
    (filterWho === 'all' || e.who === filterWho) &&
    (filterQ === '' || (e.description + e.who).toLowerCase().includes(filterQ.toLowerCase())));
  const total = rows.reduce((s, e) => s + e.amount, 0);
  view.innerHTML = `
  <div class="view-head"><h2>Spending</h2><p>${ms.kind === 'current' ? 'Every purchase, newest last — add one below.' : 'Receipts for ' + ms.label + ' are archived; November is the live month.'}</p></div>
  ${ms.kind !== 'current' ? `<div class="card" style="margin-bottom:16px"><p style="margin:0">Switch back to <b>November 2026</b> above to add or edit purchases.</p></div>` : ''}
  <div class="card" style="margin-bottom:16px">
    <h3>Add a purchase</h3>
    <form class="inline" id="add-form">
      <label>Date <input type="date" name="date" value="2026-11-27" required></label>
      <label style="flex:1;min-width:180px">What was it? <input type="text" name="description" placeholder="e.g. Weekly shop — FreshCo" required></label>
      <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
      <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <label>Who <select name="who">${HOUSEHOLD.members.map((m) => `<option>${m}</option>`).join('')}</select></label>
      <button class="btn-primary" type="submit">Add</button>
    </form>
  </div>
  <div class="card">
    <h3>${rows.length} purchases · ${fmt(total)}</h3>
    <form class="inline" id="filter-form" style="margin-bottom:8px">
      <label>Category <select name="cat"><option value="all">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}" ${filterCat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></label>
      <label>Who <select name="who"><option value="all">Everyone</option>${HOUSEHOLD.members.map((m) => `<option ${filterWho === m ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
      <label style="flex:1;min-width:160px">Search <input type="search" name="q" placeholder="Search purchases…" value="${esc(filterQ)}"></label>
    </form>
    <table class="tx"><thead><tr><th>Date</th><th>Purchase</th><th>Category</th><th class="who-col">Who</th><th style="text-align:right">Amount</th><th></th></tr></thead>
    <tbody>${rows.map((e) => { const c = catById(e.category); return `<tr>
      <td class="date-col">${e.date.slice(5)}</td><td>${esc(e.description)}</td>
      <td><span class="cat-chip"><span class="dot" style="background:${c.color}"></span>${c.name}</span></td>
      <td class="who-col">${esc(e.who)}</td><td class="amt">${fmt(e.amount)}</td>
      <td>${ms.kind === 'current' ? `<button class="danger-link" data-del="${e.id}" type="button">Remove</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6">Nothing matches those filters.</td></tr>'}</tbody></table>
  </div>`;

  $('#add-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    data.expenses.push({
      id: 'e' + Date.now(),
      date: f.get('date'), description: f.get('description').trim(),
      category: f.get('category'), amount: Math.round(Number(f.get('amount')) * 100) / 100,
      who: f.get('who'),
    });
    store.save(); render();
  });
  $('#filter-form').addEventListener('input', (ev) => {
    const f = new FormData(ev.target.form || ev.target.closest('form'));
    filterCat = f.get('cat'); filterWho = f.get('who'); filterQ = f.get('q') || '';
    renderSpending();
    const q = $('#filter-form input[name="q"]'); q.focus(); q.setSelectionRange(q.value.length, q.value.length);
  });
  view.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
    data.expenses = data.expenses.filter((e) => e.id !== btn.dataset.del);
    store.save(); render();
  }));
}

// ---------------- Planner ----------------
function renderPlanner() {
  const ms = monthState();
  const totalB = totalBudget(ms.budgets);
  const spent = spentTotal(ms);
  view.innerHTML = `
  <div class="view-head"><h2>Planner</h2><p>Set each category's monthly plan — the bars show how spending tracks against it.</p></div>
  <div class="grid cols-32">
    <div class="card"><h3>November's plan</h3><p class="sub">Edit a number and it saves straight away</p>
      ${CATEGORIES.map((c) => { const s = ms.spentByCat[c.id] || 0; const b = ms.budgets[c.id]; return `<div class="plan-row">
        <span class="lbl"><span class="dot" style="background:${c.color};display:inline-block"></span> ${c.name}</span>
        <span class="meter"><i class="${s > b ? 'over' : (s / b) > 0.85 ? 'warn' : ''}" style="width:${Math.min(100, (s / b) * 100)}%"></i></span>
        <span class="num spent-col">${fmtShort(s)}</span>
        <input type="number" min="0" step="1" value="${b}" data-budget="${c.id}" aria-label="Budget for ${c.name}"></div>`; }).join('')}
      <div class="plan-row" style="border-top:2px solid var(--line);font-weight:700">
        <span>Total</span><span></span><span class="num spent-col">${fmt(spent)}</span><span class="num">${fmt(totalB)}</span>
      </div>
    </div>
    <div>
      <div class="card" style="margin-bottom:16px"><h3>What-if</h3><p class="sub">Small cuts, counted honestly</p>
        <form class="inline" id="whatif">
          <label>Cut from <select name="cat">${CATEGORIES.filter((c) => c.id !== 'housing').map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></label>
          <label>By ($/month) <input type="number" name="cut" min="0" step="5" value="50"></label>
          <button class="btn-primary" type="submit">Work it out</button>
        </form>
        <p id="whatif-out" style="margin-top:12px">Cutting <b>$50/month</b> from <b>Dining out</b> saves <b>$600 a year</b> — that's a third of the summer-holiday goal.</p>
      </div>
      <div class="card"><h3>How the month balances</h3>
        <p>Income <b>${fmt(ms.income)}</b><br>Planned spending <b>${fmt(totalB)}</b><br>
        Planned for goals &amp; savings <b class="delta good">${fmt(ms.income - totalB)}</b></p>
        <p class="sub">A plan that spends less than it earns is the whole trick. This one leaves ${(Math.round(((ms.income - totalB) / ms.income) * 100))}% of income for the future.</p>
      </div>
    </div>
  </div>`;

  view.querySelectorAll('[data-budget]').forEach((input) => input.addEventListener('change', () => {
    const v = Math.max(0, Math.round(Number(input.value) || 0));
    data.budgets[input.dataset.budget] = v; store.save(); render();
  }));
  $('#whatif').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const f = new FormData(ev.target);
    const cat = catById(f.get('cat')); const cut = Math.max(0, Number(f.get('cut')) || 0);
    const goal = data.goals[1];
    $('#whatif-out').innerHTML = `Cutting <b>${fmt(cut)}/month</b> from <b>${cat.name}</b> saves <b>${fmt(cut * 12)} a year</b> — that's ${Math.round((cut * 12 / goal.target) * 100)}% of the ${esc(goal.name)} goal (${fmt(goal.target)}).`;
  });
}

// ---------------- Goals & bills ----------------
function renderGoals() {
  view.innerHTML = `
  <div class="view-head"><h2>Goals &amp; bills</h2><p>What the saving is for — and what still has to be paid.</p></div>
  <div class="grid cols-2">
    <div class="card"><h3>Savings goals</h3><p class="sub">Every spare dollar has a job</p>
      ${data.goals.map((g) => { const pct = Math.min(100, Math.round((g.saved / g.target) * 100)); return `<div class="goal">
        <div class="goal-top"><span><b>${esc(g.name)}</b><br><span class="muted" style="font-size:13px">${esc(g.note)}</span></span>
        <span style="text-align:right;white-space:nowrap"><b>${fmt(g.saved)}</b> <span class="muted">/ ${fmt(g.target)}</span><br><span class="pill ${pct >= 100 ? 'green' : pct >= 50 ? 'amber' : 'grey'}">${pct}%</span></span></div>
        <div class="meter" style="margin-top:8px"><i style="width:${pct}%"></i></div>
        <div style="margin-top:8px;display:flex;gap:8px">
          ${[25, 50, 100].map((a) => `<button class="btn-ghost btn-small" data-goal="${g.id}" data-add="${a}" type="button">+ $${a}</button>`).join('')}
          <span class="muted" style="font-size:13px;align-self:center">${fmt(Math.max(0, g.target - g.saved))} to go</span>
        </div></div>`; }).join('')}
    </div>
    <div class="card"><h3>November's bills</h3><p class="sub">Tap a bill to mark it paid</p>
      ${data.bills.map((b) => `<div class="bill"><span>${esc(b.name)} <span class="muted">· due ${b.day} Nov</span></span>
        <span><b>${fmt(b.amount)}</b> <button class="btn-small ${b.paid ? 'btn-ghost' : 'btn-primary'}" data-bill="${b.id}" type="button">${b.paid ? 'Paid ✓' : 'Mark paid'}</button></span></div>`).join('')}
      <p class="sub" style="margin-top:12px">${data.bills.filter((b) => !b.paid).length} bill(s) still open · ${fmt(data.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0))} to go.</p>
      <div class="callout" style="margin-top:14px"><h3>Income this month</h3>
        ${INCOME.map((i) => `<p>${esc(i.source)} — <b>${fmt(i.amount)}</b> <span class="muted">(day ${i.day})</span></p>`).join('')}
        <p>Total: <b>${fmt(totalIncome())}</b></p></div>
    </div>
  </div>`;

  view.querySelectorAll('[data-goal]').forEach((btn) => btn.addEventListener('click', () => {
    const g = data.goals.find((x) => x.id === btn.dataset.goal);
    g.saved = Math.min(g.target, g.saved + Number(btn.dataset.add));
    store.save(); render();
  }));
  view.querySelectorAll('[data-bill]').forEach((btn) => btn.addEventListener('click', () => {
    const b = data.bills.find((x) => x.id === btn.dataset.bill);
    b.paid = !b.paid; store.save(); render();
  }));
}

// ---------------- shell ----------------
function render() {
  const route = (location.hash || '#/').replace(/^#\/?/, '');
  navActive(route);
  if (route === 'spending') renderSpending();
  else if (route === 'planner') renderPlanner();
  else if (route === 'goals') renderGoals();
  else renderOverview();
}

document.getElementById('prev-month').addEventListener('click', () => setMonth(monthIdx - 1));
document.getElementById('next-month').addEventListener('click', () => setMonth(monthIdx + 1));
document.getElementById('reset-data').addEventListener('click', () => {
  if (confirm('Reset Hearth Ledger to the original November demo data?')) { store.reset(); render(); }
});
document.getElementById('export-csv').addEventListener('click', () => {
  const head = 'date,description,category,amount,who\n';
  const body = data.expenses.map((e) => [e.date, `"${e.description.replace(/"/g, '""')}"`, e.category, e.amount.toFixed(2), e.who].join(',')).join('\n');
  const blob = new Blob([head + body], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'hearth-ledger-november-2026.csv'; a.click();
  URL.revokeObjectURL(a.href);
});

window.addEventListener('hashchange', render);
render();
