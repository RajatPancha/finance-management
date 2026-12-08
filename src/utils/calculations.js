// Pure financial calculation helpers. They take plain arrays and return plain
// values, so they are easy to read, reuse and test.

import { formatMonthShort, getMonthKey } from './dateUtils.js';

// Round to 2 decimals to avoid floating point noise such as 0.1 + 0.2.
const round = (value) => Math.round(value * 100) / 100;

export function sumAmounts(records) {
  return round(records.reduce((total, record) => total + (Number(record.amount) || 0), 0));
}

/** All-time totals. Total Balance = Total Income - Total Expenses. */
export function getTotals(income, expenses) {
  const totalIncome = sumAmounts(income);
  const totalExpenses = sumAmounts(expenses);
  return { totalIncome, totalExpenses, balance: round(totalIncome - totalExpenses) };
}

export function filterByMonth(records, monthKey) {
  return records.filter((record) => getMonthKey(record.date) === monthKey);
}

/** Income, expenses and net savings for one month ("YYYY-MM"). */
export function getMonthlySummary(income, expenses, monthKey) {
  const monthIncome = sumAmounts(filterByMonth(income, monthKey));
  const monthExpenses = sumAmounts(filterByMonth(expenses, monthKey));
  return { income: monthIncome, expenses: monthExpenses, net: round(monthIncome - monthExpenses) };
}

/** One data point per month, used by the bar / area / line charts. */
export function getMonthlySeries(income, expenses, monthKeys) {
  return monthKeys.map((monthKey) => {
    const summary = getMonthlySummary(income, expenses, monthKey);
    return {
      monthKey,
      label: formatMonthShort(monthKey),
      income: summary.income,
      expenses: summary.expenses,
      net: summary.net,
    };
  });
}

export function getCategoryName(categories, categoryId) {
  const category = categories.find((item) => item.id === categoryId);
  return category ? category.name : 'Unknown category';
}

/**
 * Total expenses per category for the given months.
 * Inactive categories are included, because old expenses still count.
 * Returns [{ id, name, value }] sorted from largest to smallest.
 */
export function getCategoryBreakdown(expenses, categories, monthKeys) {
  const allowed = monthKeys ? new Set(monthKeys) : null;
  const totals = new Map();

  expenses.forEach((expense) => {
    if (allowed && !allowed.has(getMonthKey(expense.date))) return;
    totals.set(expense.categoryId, (totals.get(expense.categoryId) || 0) + expense.amount);
  });

  return [...totals.entries()]
    .map(([id, value]) => ({ id, name: getCategoryName(categories, id), value: round(value) }))
    .filter((item) => item.value > 0)
    .sort((a, b) => b.value - a.value);
}

/**
 * Merge income and expenses into one list with a common shape.
 * `raw` keeps the original record so it can be edited or deleted.
 */
export function buildTransactions(income, expenses, categories) {
  const incomeRows = income.map((item) => ({
    id: item.id,
    type: 'income',
    date: item.date,
    description: item.description,
    label: item.source,
    amount: item.amount,
    notes: item.notes || '',
    isRecurring: Boolean(item.recurringId),
    raw: item,
  }));

  const expenseRows = expenses.map((item) => {
    const categoryName = getCategoryName(categories, item.categoryId);
    return {
      id: item.id,
      type: 'expense',
      date: item.date,
      description: item.description || categoryName,
      label: categoryName,
      amount: item.amount,
      notes: item.notes || '',
      isRecurring: false,
      raw: item,
    };
  });

  return [...incomeRows, ...expenseRows];
}

/** Newest first; ties are broken by id so the order is stable. */
export function sortByDateDesc(rows) {
  return [...rows].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}
