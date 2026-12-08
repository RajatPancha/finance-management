// Demo data created on first launch (and after "Reset data").
// Dates are generated relative to today so the dashboard and reports always
// show recent activity. A seeded random generator keeps the data realistic
// but consistent each time it is created.

import { addDays, addMonths, getToday } from './dateUtils.js';
import { generateDueIncome } from './recurring.js';

export const DEFAULT_CATEGORIES = [
  { id: 'cat_food', name: 'Food', active: true, isDefault: true },
  { id: 'cat_fuel', name: 'Fuel', active: true, isDefault: true },
  { id: 'cat_transportation', name: 'Transportation', active: true, isDefault: true },
  { id: 'cat_bike_maintenance', name: 'Bike Maintenance', active: true, isDefault: true },
  { id: 'cat_shopping', name: 'Shopping', active: true, isDefault: true },
  { id: 'cat_bills', name: 'Bills', active: true, isDefault: true },
  { id: 'cat_entertainment', name: 'Entertainment', active: true, isDefault: true },
  { id: 'cat_health', name: 'Health', active: true, isDefault: true },
  { id: 'cat_other', name: 'Other', active: true, isDefault: true },
];

export const DEFAULT_SETTINGS = {
  profileName: 'Demo User',
  profileEmail: 'demo@example.com',
  currency: 'NPR',
  sidebarCollapsed: false,
};

// Small deterministic random number generator (mulberry32).
function createRandom(seed) {
  let state = seed;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// How often each category is used and typical amounts: [chance per day, min, max, step, notes]
const DAILY_PATTERNS = [
  ['cat_food', 0.85, 150, 450, 10, ['Lunch and snacks', 'Groceries', 'Dinner', 'Momo and tea']],
  ['cat_fuel', 0.15, 300, 800, 50, ['Petrol for the bike']],
  ['cat_transportation', 0.3, 40, 200, 10, ['Micro bus fare', 'Taxi ride']],
  ['cat_bike_maintenance', 0.02, 800, 3000, 100, ['Service and oil change', 'New brake pads']],
  ['cat_shopping', 0.06, 500, 3500, 50, ['Clothes', 'Daily essentials']],
  ['cat_entertainment', 0.08, 300, 1200, 50, ['Movie night', 'Games and cafe']],
  ['cat_health', 0.03, 200, 1500, 50, ['Pharmacy', 'Clinic visit']],
  ['cat_other', 0.05, 100, 600, 10, ['Miscellaneous']],
];

const DAYS_OF_HISTORY = 175;

export function createSeedData(todayISO = getToday()) {
  const random = createRandom(20260101);
  const pick = (list) => list[Math.floor(random() * list.length)];
  let counter = 0;
  const nextId = (prefix) => `${prefix}_seed_${String((counter += 1)).padStart(4, '0')}`;

  // --- Expenses: one total per category per day ---
  const expenses = [];
  for (let back = DAYS_OF_HISTORY; back >= 0; back -= 1) {
    const date = addDays(todayISO, -back);
    const dayOfMonth = Number(date.slice(8, 10));

    DAILY_PATTERNS.forEach(([categoryId, chance, min, max, step, notes]) => {
      if (random() > chance) return;
      const amount = Math.round((min + random() * (max - min)) / step) * step;
      expenses.push({
        id: nextId('exp'),
        categoryId,
        amount,
        date,
        description: pick(notes),
        notes: '',
      });
    });

    // Fixed monthly bills (the Bills category, one record per day).
    if (dayOfMonth === 1) {
      expenses.push({ id: nextId('exp'), categoryId: 'cat_bills', amount: 12000, date, description: 'Room rent', notes: '' });
    }
    if (dayOfMonth === 8) {
      expenses.push({ id: nextId('exp'), categoryId: 'cat_bills', amount: 1100 + Math.round(random() * 8) * 100, date, description: 'Electricity and water', notes: '' });
    }
    if (dayOfMonth === 12) {
      expenses.push({ id: nextId('exp'), categoryId: 'cat_bills', amount: 1000, date, description: 'Internet', notes: '' });
    }
  }

  // --- One-off income ---
  const manualIncome = [
    [12, 'Website project payment', 18000, 'Freelance', 'Landing page for a local shop'],
    [47, 'Festival bonus', 10000, 'Employer', ''],
    [95, 'Logo design', 7500, 'Freelance', ''],
    [138, 'Sold old laptop', 14000, 'Other', 'Second-hand sale'],
  ].map(([daysAgo, description, amount, source, notes]) => ({
    id: nextId('inc'),
    description,
    amount,
    source,
    date: addDays(todayISO, -daysAgo),
    notes,
  }));

  // --- Recurring schedules (stored separately from income records) ---
  const firstOfThisMonth = `${todayISO.slice(0, 8)}01`;
  const recurringIncome = [
    {
      id: 'rec_salary',
      description: 'Monthly Salary',
      amount: 55000,
      source: 'Employer',
      frequency: 'Monthly',
      startDate: addMonths(firstOfThisMonth, -5),
      endDate: '',
      status: 'Active',
      generatedDates: [],
      skipUntil: '',
    },
    {
      id: 'rec_tuition',
      description: 'Weekend Tuition Class',
      amount: 2000,
      source: 'Tutoring',
      frequency: 'Weekly',
      startDate: addDays(todayISO, -56),
      endDate: '',
      status: 'Active',
      generatedDates: [],
      skipUntil: '',
    },
    {
      id: 'rec_interest',
      description: 'Savings Account Interest',
      amount: 1800,
      source: 'Bank',
      frequency: 'Yearly',
      startDate: addMonths(todayISO, -10),
      endDate: '',
      status: 'Active',
      generatedDates: [],
      skipUntil: '',
    },
    {
      id: 'rec_retainer',
      description: 'Design Retainer',
      amount: 8000,
      source: 'Freelance',
      frequency: 'Monthly',
      startDate: addMonths(firstOfThisMonth, -4),
      endDate: '',
      status: 'Paused',
      generatedDates: [],
      skipUntil: '',
    },
  ];

  // Run the normal recurring generator so seed data follows the same rules.
  const generated = generateDueIncome(recurringIncome, manualIncome, todayISO);

  return {
    income: generated.income,
    expenses,
    recurringIncome: generated.recurringIncome,
    categories: DEFAULT_CATEGORIES.map((category) => ({ ...category })),
    settings: { ...DEFAULT_SETTINGS },
  };
}
