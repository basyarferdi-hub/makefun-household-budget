// main.js — Hearth & Ledger's router and shared state.
//
// The state is one deep copy of the figures in data.js: the planner's
// edits, the bills page's paid ticks and the goals simulator all change
// this copy, so a change made on one page is the same change every
// other page reads. Hash routes keep the site working from plain files
// with no server rewrites: #/ dashboard, #/planner, #/bills, #/goals.

import { MONTHS, BILLS, GOALS, CATEGORY_COLORS, CURRENT_MONTH_ID } from './data.js';
import { viewDashboard, viewPlanner, viewBills, viewGoals, bindPlanner, bindBills, bindGoals } from './views.js';

const state = {
  monthId: CURRENT_MONTH_ID,
  months: structuredClone(MONTHS),
  bills: structuredClone(BILLS),
  goals: structuredClone(GOALS),
  colors: CATEGORY_COLORS,
  extraMonthly: 0,
};

const ROUTES = {
  '/': { view: viewDashboard, bind: null, nav: 'dashboard' },
  '/planner': { view: viewPlanner, bind: bindPlanner, nav: 'planner' },
  '/bills': { view: viewBills, bind: bindBills, nav: 'bills' },
  '/goals': { view: viewGoals, bind: bindGoals, nav: 'goals' },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const route = ROUTES[currentRoute()];
  const main = document.querySelector('#app');
  main.innerHTML = route.view(state);
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('active', link.dataset.nav === route.nav);
  });
  if (route.bind) route.bind(main, state, render);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
