// data.js — Hearth & Ledger: every figure the site shows lives here.
//
// One household, the Hartonos of Yogyakarta, and three months of their
// money (September–November 2026) so the planner's month switcher has
// somewhere real to go. Amounts are Indonesian rupiah, whole numbers.
// "budget" is what the family planned for a category, "spent" what has
// actually gone out so far; the site works out everything else — totals,
// shares, what is left, who is over — from these two columns, so the
// pages can never disagree with each other.

export const HOUSEHOLD = {
  name: 'The Hartono Family',
  home: 'Yogyakarta, Indonesia',
  members: 'Bima, Sari, and their children Nara (9) and Bima Jr. (6)',
  currency: 'IDR',
};

export const MONTHS = [
  {
    id: '2026-09',
    label: 'September 2026',
    short: 'Sep',
    income: [
      { label: "Bima's salary", amount: 14500000 },
      { label: "Sari's part-time work", amount: 4100000 },
      { label: 'Freelance design', amount: 1250000 },
    ],
    categories: [
      { id: 'housing', name: 'Housing (rent)', budget: 4500000, spent: 4500000 },
      { id: 'groceries', name: 'Groceries & market', budget: 3700000, spent: 3588000 },
      { id: 'transport', name: 'Transport & fuel', budget: 1600000, spent: 1512000 },
      { id: 'utilities', name: 'Utilities', budget: 1450000, spent: 1401000 },
      { id: 'education', name: 'Education', budget: 2200000, spent: 2200000 },
      { id: 'health', name: 'Health', budget: 900000, spent: 512000 },
      { id: 'dining', name: 'Dining out', budget: 1200000, spent: 1098000 },
      { id: 'fun', name: 'Entertainment', budget: 800000, spent: 734000 },
      { id: 'shopping', name: 'Shopping', budget: 1500000, spent: 1286000 },
      { id: 'household', name: 'Household & kids', budget: 1100000, spent: 1031000 },
    ],
  },
  {
    id: '2026-10',
    label: 'October 2026',
    short: 'Oct',
    income: [
      { label: "Bima's salary", amount: 14500000 },
      { label: "Sari's part-time work", amount: 4250000 },
      { label: 'Freelance design', amount: 2100000 },
    ],
    categories: [
      { id: 'housing', name: 'Housing (rent)', budget: 4500000, spent: 4500000 },
      { id: 'groceries', name: 'Groceries & market', budget: 3800000, spent: 3917000 },
      { id: 'transport', name: 'Transport & fuel', budget: 1600000, spent: 1669000 },
      { id: 'utilities', name: 'Utilities', budget: 1450000, spent: 1376000 },
      { id: 'education', name: 'Education', budget: 2200000, spent: 2200000 },
      { id: 'health', name: 'Health', budget: 900000, spent: 885000 },
      { id: 'dining', name: 'Dining out', budget: 1200000, spent: 1274000 },
      { id: 'fun', name: 'Entertainment', budget: 800000, spent: 692000 },
      { id: 'shopping', name: 'Shopping', budget: 1500000, spent: 1731000 },
      { id: 'household', name: 'Household & kids', budget: 1100000, spent: 968000 },
    ],
  },
  {
    id: '2026-11',
    label: 'November 2026',
    short: 'Nov',
    income: [
      { label: "Bima's salary", amount: 14500000 },
      { label: "Sari's part-time work", amount: 4250000 },
      { label: 'Freelance design', amount: 1800000 },
    ],
    categories: [
      { id: 'housing', name: 'Housing (rent)', budget: 4500000, spent: 4500000 },
      { id: 'groceries', name: 'Groceries & market', budget: 3800000, spent: 3462000 },
      { id: 'transport', name: 'Transport & fuel', budget: 1600000, spent: 1845000 },
      { id: 'utilities', name: 'Utilities', budget: 1450000, spent: 1389000 },
      { id: 'education', name: 'Education', budget: 2200000, spent: 2200000 },
      { id: 'health', name: 'Health', budget: 900000, spent: 640000 },
      { id: 'dining', name: 'Dining out', budget: 1200000, spent: 1150000 },
      { id: 'fun', name: 'Entertainment', budget: 800000, spent: 565000 },
      { id: 'shopping', name: 'Shopping', budget: 1500000, spent: 1640000 },
      { id: 'household', name: 'Household & kids', budget: 1100000, spent: 984000 },
    ],
  },
];

// The month the site opens on, and the one the bills and goals belong to.
export const CURRENT_MONTH_ID = '2026-11';

// Recurring bills for November 2026: what is due, on which day of the
// month, and whether it has been paid yet. The bills page totals the
// paid and unpaid columns itself.
export const BILLS = [
  { name: 'House rent', dueDay: 1, amount: 4500000, category: 'Housing (rent)', autopay: false, paid: true },
  { name: 'School fees — Nara & Bima Jr.', dueDay: 5, amount: 2200000, category: 'Education', autopay: false, paid: true },
  { name: 'Home internet (fibre)', dueDay: 10, amount: 349000, category: 'Utilities', autopay: true, paid: true },
  { name: 'Mobile plans (2 lines)', dueDay: 12, amount: 178000, category: 'Utilities', autopay: true, paid: true },
  { name: 'Water (PDAM)', dueDay: 15, amount: 132000, category: 'Utilities', autopay: false, paid: true },
  { name: 'Family insurance premium', dueDay: 28, amount: 575000, category: 'Health', autopay: true, paid: false },
  { name: 'Electricity (PLN)', dueDay: 29, amount: 486000, category: 'Utilities', autopay: false, paid: false },
  { name: 'Streaming & apps', dueDay: 28, amount: 186000, category: 'Entertainment', autopay: true, paid: false },
  { name: 'Motorcycle loan', dueDay: 30, amount: 1150000, category: 'Transport & fuel', autopay: true, paid: false },
];

// Savings goals: "saved" is what is already in the pot, "monthly" what
// the family puts in each month. Progress and months-to-goal are worked
// out by the goals page, never written down here.
export const GOALS = [
  { id: 'emergency', name: 'Emergency fund', note: 'Six months of essentials, kept in a separate account.', target: 60000000, saved: 38400000, monthly: 1500000 },
  { id: 'trip', name: 'Family trip to Banyuwangi', note: 'Train tickets, a small homestay, and the Ijen crater tour.', target: 12000000, saved: 7800000, monthly: 800000 },
  { id: 'laptop', name: "A new laptop for Sari", note: 'Her current one is seven years old and loses charge by lunch.', target: 15000000, saved: 4500000, monthly: 600000 },
  { id: 'education', name: "Children's education fund", note: 'For secondary school and beyond; the longest game the family plays.', target: 120000000, saved: 26750000, monthly: 1000000 },
];

// Recent activity for November, newest first. Expenses are negative in
// the family's own notebook style; the dashboard prints them as money
// out without a sign.
export const TRANSACTIONS = [
  { day: 26, label: 'Weekly shop — Superindo', category: 'Groceries & market', amount: -612000 },
  { day: 25, label: 'Fuel — Pertamina, Ring Road', category: 'Transport & fuel', amount: -250000 },
  { day: 24, label: 'Freelance design payment received', category: 'Income', amount: 1800000 },
  { day: 23, label: 'Dinner with grandparents — sate & gudeg', category: 'Dining out', amount: -385000 },
  { day: 22, label: "New school shoes for Nara", category: 'Shopping', amount: -429000 },
  { day: 20, label: 'Pharmacy — vitamins & first aid', category: 'Health', amount: -164000 },
  { day: 18, label: 'Cinema tickets ×4', category: 'Entertainment', amount: -220000 },
  { day: 15, label: 'Water bill (PDAM) paid', category: 'Utilities', amount: -132000 },
];

// Six months of cash flow for the dashboard trend chart: money in and
// money out, June–November 2026.
export const CASHFLOW = [
  { month: 'Jun', income: 19350000, spent: 17980000 },
  { month: 'Jul', income: 19800000, spent: 18640000 },
  { month: 'Aug', income: 20100000, spent: 19220000 },
  { month: 'Sep', income: 19850000, spent: 17862000 },
  { month: 'Oct', income: 20850000, spent: 19212000 },
  { month: 'Nov', income: 20550000, spent: 18375000 },
];

// One colour per spending category, shared by the donut, the bars and
// the planner rows so a category looks the same everywhere it appears.
export const CATEGORY_COLORS = {
  housing: '#b4552d',
  groceries: '#7a7c2e',
  transport: '#c98f1b',
  utilities: '#4e7a6a',
  education: '#71563f',
  health: '#a03d55',
  dining: '#cf7433',
  fun: '#5d7a9e',
  shopping: '#8a5a83',
  household: '#6e6259',
};

// The day the site speaks from: late in the current month, with the
// bills due on the 28th–30th still ahead and everything earlier in
// November already settled. Due labels are counted from here.
export const TODAY = { monthId: '2026-11', day: 27, label: '27 November 2026' };
