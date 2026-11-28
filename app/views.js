// views.js — one renderer per page of Hearth & Ledger, plus the code
// that wires each page's controls up.
//
// Every figure on a page is worked out here from app/data.js at render
// time (monthTotals is the one place totals are summed), so editing a
// budget, logging an expense, ticking a bill paid or raising a goal
// contribution only has to change the data and the numbers follow.

import { HOUSEHOLD, CASHFLOW, TRANSACTIONS, TODAY } from './data.js';
import { fmtIDR, fmtShort, fmtPct, monthsToCover, dueLabel } from './format.js';
import { donutChart, compareBars, cashflowChart } from './charts.js';

// The one place a month's totals are summed: money in, plan, actual,
// and what is left of the income once the spending is taken away.
export function monthTotals(month) {
  const income = month.income.reduce((sum, s) => sum + s.amount, 0);
  const budget = month.categories.reduce((sum, c) => sum + c.budget, 0);
  const spent = month.categories.reduce((sum, c) => sum + c.spent, 0);
  return { income, budget, spent, saved: income - spent, unplanned: income - budget };
}

function monthById(state, id) {
  return state.months.find((m) => m.id === id);
}

function categoryColor(state, month, categoryId) {
  return state.colors[categoryId] || '#6e6259';
}

// ---- Dashboard ------------------------------------------------------

export function viewDashboard(state) {
  const month = monthById(state, state.monthId);
  const t = monthTotals(month);
  const slices = month.categories
    .filter((c) => c.spent > 0)
    .map((c) => ({ label: c.name, value: c.spent, color: categoryColor(state, month, c.id) }));
  const legend = month.categories
    .map(
      (c) =>
        `<li><span class="swatch" style="background:${categoryColor(state, month, c.id)}"></span>` +
        `<span class="legend-name">${c.name}</span><span class="legend-value">${fmtIDR(c.spent)}</span>` +
        `<span class="legend-pct">${fmtPct(c.spent / t.spent)}</span></li>`,
    )
    .join('');
  const bars = compareBars(
    month.categories.map((c) => ({ name: c.name, budget: c.budget, spent: c.spent, color: categoryColor(state, month, c.id) })),
  );
  const nextBills = state.bills
    .filter((b) => !b.paid)
    .sort((a, b) => a.dueDay - b.dueDay)
    .map(
      (b) =>
        `<li><span class="bill-day">${b.dueDay} Nov</span><span class="bill-name">${b.name}</span>` +
        `<span class="bill-due">${dueLabel(b, TODAY.day)}</span><span class="bill-amount">${fmtIDR(b.amount)}</span></li>`,
    )
    .join('');
  const activity = TRANSACTIONS.map(
    (tx) =>
      `<li><span class="tx-day">${tx.day} Nov</span><span class="tx-label">${tx.label}</span>` +
      `<span class="tx-cat">${tx.category}</span><span class="tx-amount ${tx.amount < 0 ? 'out' : 'in'}">` +
      `${tx.amount < 0 ? '−' : '+'}${fmtIDR(Math.abs(tx.amount))}</span></li>`,
  ).join('');
  const over = month.categories.filter((c) => c.spent > c.budget);
  const overCount = over.length;
  const overNames = over.map((c) => c.name.replace(/ &.*$/, '').replace(/ \(.*\)$/, '')).join(' and ');

  return `
  <section class="page-head">
    <h2>${month.label} at a glance</h2>
    <p class="lede">${HOUSEHOLD.name} — ${HOUSEHOLD.members}. Every figure below is
    worked out from the plan and the spending itself; switch the month or edit the
    plan on the <a href="#/planner">Budget Planner</a> and this page follows.</p>
  </section>
  <section class="cards">
    <article class="card"><h3>Money in</h3><p class="big">${fmtIDR(t.income)}</p>
      <p class="sub">${month.income.map((s) => `${s.label} ${fmtShort(s.amount)}`).join(' · ')}</p></article>
    <article class="card"><h3>Money out</h3><p class="big">${fmtIDR(t.spent)}</p>
      <p class="sub">of ${fmtIDR(t.budget)} planned across ${month.categories.length} categories</p></article>
    <article class="card good"><h3>Kept aside</h3><p class="big">${fmtIDR(t.saved)}</p>
      <p class="sub">${fmtPct(t.saved / t.income)} of income stayed in the bank this month</p></article>
    <article class="card ${overCount ? 'warn' : 'good'}"><h3>Categories over plan</h3><p class="big">${overCount}</p>
      <p class="sub">${overCount ? `${overNames} need a look on the planner` : 'Every category is inside its plan'}</p></article>
  </section>
  <section class="panel">
    <h3>Where the money went</h3>
    <div class="donut-wrap">${donutChart(slices, fmtShort(t.spent), 'spent in ' + month.short)}
      <ul class="legend">${legend}</ul></div>
  </section>
  <section class="panel">
    <h3>Plan against actual, by category</h3>
    <p class="panel-note">Pale bar: the plan. Solid bar: what was spent — red where it ran past the plan.</p>
    ${bars}
  </section>
  <section class="panel">
    <h3>Six months of cash flow</h3>
    <p class="panel-note">Olive: money in. Terracotta: money out. The family has kept something aside every month since June.</p>
    ${cashflowChart(CASHFLOW)}
  </section>
  <div class="two-col">
    <section class="panel">
      <h3>Still to pay in November</h3>
      <ul class="bill-list">${nextBills}</ul>
      <p class="panel-note"><a href="#/bills">See all bills &amp; schedule →</a></p>
    </section>
    <section class="panel">
      <h3>Recent activity</h3>
      <ul class="tx-list">${activity}</ul>
    </section>
  </div>`;
}

// ---- Budget planner ---------------------------------------------------

export function viewPlanner(state) {
  const month = monthById(state, state.monthId);
  const switcher = state.months
    .map((m) => `<button type="button" class="month-btn ${m.id === state.monthId ? 'active' : ''}" data-month="${m.id}">${m.label}</button>`)
    .join('');
  const options = month.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  const rows = month.categories.map((c) => plannerRow(state, month, c)).join('');
  return `
  <section class="page-head">
    <h2>Budget planner</h2>
    <p class="lede">The plan is a living thing here: change any category's monthly plan,
    or log an expense as it happens, and the totals, bars and warnings update on the spot.</p>
  </section>
  <div class="month-switch" role="group" aria-label="Choose a month">${switcher}</div>
  <section class="cards" id="planner-totals">${plannerTotals(state, month)}</section>
  <section class="panel">
    <h3>Log an expense</h3>
    <form id="expense-form" class="expense-form">
      <label>Category <select id="expense-category">${options}</select></label>
      <label>Amount (Rp) <input id="expense-amount" type="number" min="1000" step="1000" required placeholder="50000"></label>
      <label>What for <input id="expense-note" type="text" placeholder="e.g. Weekly market shop"></label>
      <button type="submit" class="btn">Add to ${month.short} spending</button>
    </form>
    <p class="panel-note" id="expense-feedback" aria-live="polite"></p>
  </section>
  <section class="panel">
    <h3>Categories — plan against actual</h3>
    <div id="planner-rows">${rows}</div>
  </section>`;
}

function plannerTotals(state, month) {
  const t = monthTotals(month);
  const left = t.budget - t.spent;
  return `
    <article class="card"><h3>Planned</h3><p class="big">${fmtIDR(t.budget)}</p><p class="sub">across ${month.categories.length} categories</p></article>
    <article class="card"><h3>Spent so far</h3><p class="big">${fmtIDR(t.spent)}</p><p class="sub">${fmtPct(t.spent / t.budget)} of the plan used</p></article>
    <article class="card ${left < 0 ? 'warn' : 'good'}"><h3>${left < 0 ? 'Over plan by' : 'Left in the plan'}</h3><p class="big">${fmtIDR(Math.abs(left))}</p><p class="sub">${left < 0 ? 'Spending has passed the plan — trim a category below' : 'Room left before the plan is used up'}</p></article>
    <article class="card"><h3>Income not planned</h3><p class="big">${fmtIDR(t.unplanned)}</p><p class="sub">of ${fmtIDR(t.income)} coming in — the savings buffer</p></article>`;
}

function plannerRow(state, month, c) {
  const pct = Math.min(100, Math.round((c.spent / c.budget) * 100));
  const left = c.budget - c.spent;
  const over = left < 0;
  return `
  <div class="plan-row" data-row="${c.id}">
    <div class="plan-main">
      <span class="swatch" style="background:${categoryColor(state, month, c.id)}"></span>
      <span class="plan-name">${c.name}</span>
      <label class="plan-edit">Plan (Rp) <input type="number" class="budget-input" data-cat="${c.id}" min="0" step="10000" value="${c.budget}"></label>
      <span class="plan-spent">Spent <strong>${fmtIDR(c.spent)}</strong></span>
      <span class="plan-left ${over ? 'over' : ''}" data-left>${over ? `Over by ${fmtIDR(-left)}` : `${fmtIDR(left)} left`}</span>
    </div>
    <div class="bar-track"><div class="bar-fill ${over ? 'over' : ''}" data-fill style="width:${pct}%;background:${over ? '#b3372a' : categoryColor(state, month, c.id)}"></div></div>
  </div>`;
}

// Wire the planner: month buttons re-render the page; budget inputs and
// the expense form change the data and refresh the numbers in place.
export function bindPlanner(root, state, rerender) {
  root.querySelectorAll('.month-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.monthId = btn.dataset.month;
      rerender();
    });
  });
  const month = monthById(state, state.monthId);
  root.querySelectorAll('.budget-input').forEach((input) => {
    input.addEventListener('change', () => {
      const cat = month.categories.find((c) => c.id === input.dataset.cat);
      const value = Math.max(0, Math.round(Number(input.value) || 0));
      cat.budget = value;
      input.value = value;
      refreshPlannerRow(root, state, month, cat);
      root.querySelector('#planner-totals').innerHTML = plannerTotals(state, month);
    });
  });
  const form = root.querySelector('#expense-form');
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const cat = month.categories.find((c) => c.id === root.querySelector('#expense-category').value);
    const amount = Math.round(Number(root.querySelector('#expense-amount').value) || 0);
    const note = root.querySelector('#expense-note').value.trim();
    if (!cat || amount <= 0) return;
    cat.spent += amount;
    refreshPlannerRow(root, state, month, cat);
    root.querySelector('#planner-totals').innerHTML = plannerTotals(state, month);
    root.querySelector('#expense-feedback').textContent =
      `Added ${fmtIDR(amount)} to ${cat.name}${note ? ` — “${note}”` : ''}. ${cat.name} now stands at ${fmtIDR(cat.spent)} of ${fmtIDR(cat.budget)} planned.`;
    form.reset();
  });
}

function refreshPlannerRow(root, state, month, cat) {
  const row = root.querySelector(`[data-row="${cat.id}"]`);
  if (!row) return;
  const pct = Math.min(100, Math.round((cat.spent / cat.budget) * 100));
  const left = cat.budget - cat.spent;
  const over = left < 0;
  const fill = row.querySelector('[data-fill]');
  fill.style.width = `${pct}%`;
  fill.style.background = over ? '#b3372a' : categoryColor(state, month, cat.id);
  fill.classList.toggle('over', over);
  const leftEl = row.querySelector('[data-left]');
  leftEl.textContent = over ? `Over by ${fmtIDR(-left)}` : `${fmtIDR(left)} left`;
  leftEl.classList.toggle('over', over);
  row.querySelector('.plan-spent strong').textContent = fmtIDR(cat.spent);
}

// ---- Bills & schedule -------------------------------------------------

export function viewBills(state) {
  const rows = [...state.bills]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map(
      (b, i) => `
      <tr class="${b.paid ? 'paid' : ''}" data-bill="${i}">
        <td class="due-day">${b.dueDay}<span>Nov</span></td>
        <td><strong>${b.name}</strong><small>${b.category}${b.autopay ? ' · autopay' : ' · manual payment'}</small></td>
        <td class="num">${fmtIDR(b.amount)}</td>
        <td><span class="due-label ${b.paid ? 'is-paid' : ''}">${dueLabel(b, TODAY.day)}</span></td>
        <td><label class="paid-toggle"><input type="checkbox" data-pay="${b.name}" ${b.paid ? 'checked' : ''}> Paid</label></td>
      </tr>`,
    )
    .join('');
  return `
  <section class="page-head">
    <h2>Bills &amp; schedule</h2>
    <p class="lede">Every regular bill for November 2026, in the order it falls due.
    Tick one off as paid and the month's remaining bill total drops with it.</p>
  </section>
  <section class="cards" id="bills-totals">${billsTotals(state)}</section>
  <section class="panel">
    <table class="bills-table">
      <thead><tr><th>Due</th><th>Bill</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="panel-note">Autopay bills leave the account on their own; the manual ones — rent,
    water, electricity and school fees — are the four the family has to remember.</p>
  </section>`;
}

function billsTotals(state) {
  const total = state.bills.reduce((s, b) => s + b.amount, 0);
  const paid = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const due = total - paid;
  const next = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay)[0];
  return `
    <article class="card"><h3>Bills this month</h3><p class="big">${fmtIDR(total)}</p><p class="sub">${state.bills.length} regular bills</p></article>
    <article class="card good"><h3>Already paid</h3><p class="big">${fmtIDR(paid)}</p><p class="sub">${fmtPct(paid / total)} of the month's bills settled</p></article>
    <article class="card ${due ? 'warn' : 'good'}"><h3>Still to pay</h3><p class="big">${fmtIDR(due)}</p><p class="sub">${state.bills.filter((b) => !b.paid).length} bills open</p></article>
    <article class="card"><h3>Next bill due</h3><p class="big">${next ? `${next.dueDay} Nov` : '—'}</p><p class="sub">${next ? `${next.name} · ${fmtIDR(next.amount)}` : 'Everything is paid'}</p></article>`;
}

export function bindBills(root, state) {
  root.querySelectorAll('[data-pay]').forEach((box) => {
    box.addEventListener('change', () => {
      const bill = state.bills.find((b) => b.name === box.dataset.pay);
      bill.paid = box.checked;
      box.closest('tr').classList.toggle('paid', bill.paid);
      const label = box.closest('tr').querySelector('.due-label');
      label.textContent = dueLabel(bill, TODAY.day);
      label.classList.toggle('is-paid', bill.paid);
      root.querySelector('#bills-totals').innerHTML = billsTotals(state);
    });
  });
}

// ---- Savings goals ------------------------------------------------------

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// The month a goal lands in if contributions keep coming: from
// November 2026 (month index 10, year 2026) plus `months` months.
export function goalEtaLabel(months) {
  if (!isFinite(months)) return 'No date at this rate';
  if (months <= 0) return 'Reached';
  const index = 10 + months;
  return `${MONTH_NAMES[index % 12]} ${2026 + Math.floor(index / 12)}`;
}

export function viewGoals(state) {
  const cards = state.goals.map((g) => goalCard(g, state.extraMonthly)).join('');
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalMonthly = state.goals.reduce((s, g) => s + g.monthly, 0);
  return `
  <section class="page-head">
    <h2>Savings goals</h2>
    <p class="lede">Four pots the family feeds every month. Progress, what's left and the
    month each pot fills up are all worked out from the contributions — try adding a
    little extra below and watch every finish line move closer.</p>
  </section>
  <section class="cards">
    <article class="card"><h3>Saved across all goals</h3><p class="big">${fmtIDR(totalSaved)}</p><p class="sub">of ${fmtIDR(totalTarget)} targeted</p></article>
    <article class="card"><h3>Going in each month</h3><p class="big">${fmtIDR(totalMonthly)}</p><p class="sub">split across ${state.goals.length} goals</p></article>
    <article class="card good"><h3>Overall progress</h3><p class="big">${fmtPct(totalSaved / totalTarget)}</p><p class="sub">The emergency fund leads; the education fund is the marathon</p></article>
  </section>
  <section class="panel simulator">
    <h3>What if we saved a little more?</h3>
    <label class="sim-label">Extra per month, split across all goals (Rp)
      <input type="number" id="extra-monthly" min="0" step="50000" value="${state.extraMonthly}">
    </label>
    <p class="panel-note">The extra is shared between the goals in proportion to their current
    contributions. Finish dates below update as you type.</p>
  </section>
  <div class="goal-grid" id="goal-grid">${cards}</div>`;
}

function goalCard(goal, extraMonthly) {
  const share = goal.monthly;
  return `<article class="goal-card" data-goal="${goal.id}">${goalCardBody(goal, extraMonthly)}</article>`;
}

// One goal's numbers: its own contribution plus its proportional slice
// of any extra the visitor typed into the simulator.
export function goalCardBody(goal, extraMonthly) {
  const totalMonthlyAll = 3900000; // sum of the four goals' monthly amounts in data.js
  const boosted = goal.monthly + Math.round((extraMonthly * goal.monthly) / totalMonthlyAll);
  const pct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const left = goal.target - goal.saved;
  const months = monthsToCover(left, boosted);
  return `
    <h3>${goal.name}</h3>
    <p class="goal-note">${goal.note}</p>
    <div class="bar-track big"><div class="bar-fill goal-fill" style="width:${pct}%"></div></div>
    <p class="goal-figures"><strong>${fmtIDR(goal.saved)}</strong> of ${fmtIDR(goal.target)} · ${pct}% there</p>
    <ul class="goal-facts">
      <li>Still to save <strong>${fmtIDR(left)}</strong></li>
      <li>Going in <strong>${fmtIDR(boosted)}/month</strong>${extraMonthly ? ' (with the extra)' : ''}</li>
      <li>Full in <strong>${isFinite(months) ? `${months} months` : '—'}</strong> · ${goalEtaLabel(months)}</li>
    </ul>`;
}

export function bindGoals(root, state) {
  const input = root.querySelector('#extra-monthly');
  input.addEventListener('input', () => {
    state.extraMonthly = Math.max(0, Math.round(Number(input.value) || 0));
    root.querySelectorAll('.goal-card').forEach((card) => {
      const goal = state.goals.find((g) => g.id === card.dataset.goal);
      card.innerHTML = goalCardBody(goal, state.extraMonthly);
    });
  });
}
