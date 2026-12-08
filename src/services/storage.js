// localStorage service: loading, validating, saving and exporting data.
// Everything is wrapped in try/catch because localStorage can be unavailable
// (private mode), full, or contain text that is not valid JSON.

import { FREQUENCIES } from '../utils/recurring.js';
import { isValidISODate } from '../utils/dateUtils.js';
import { DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../utils/seedData.js';

export const STORAGE_KEYS = {
  income: 'pft.income',
  expenses: 'pft.expenses',
  recurringIncome: 'pft.recurringIncome',
  categories: 'pft.categories',
  settings: 'pft.settings',
  initialized: 'pft.initialized',
};

function readJSON(key) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined; // missing storage or malformed JSON
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isText = (value) => typeof value === 'string';
const toAmount = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : null;
};

// ---- Sanitizers: keep valid records, drop broken ones -------------------

function sanitizeIncome(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(isObject)
    .map((item) => ({
      id: isText(item.id) && item.id ? item.id : null,
      description: isText(item.description) ? item.description : '',
      amount: toAmount(item.amount),
      source: isText(item.source) && item.source ? item.source : 'Other',
      date: item.date,
      notes: isText(item.notes) ? item.notes : '',
      ...(isText(item.recurringId) ? { recurringId: item.recurringId } : {}),
    }))
    .filter((item) => item.id && item.amount && isValidISODate(item.date));
}

function sanitizeExpenses(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(isObject)
    .map((item) => ({
      id: isText(item.id) && item.id ? item.id : null,
      categoryId: isText(item.categoryId) ? item.categoryId : '',
      amount: toAmount(item.amount),
      date: item.date,
      description: isText(item.description) ? item.description : '',
      notes: isText(item.notes) ? item.notes : '',
    }))
    .filter((item) => item.id && item.categoryId && item.amount && isValidISODate(item.date));
}

function sanitizeRecurring(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter(isObject)
    .map((item) => ({
      id: isText(item.id) && item.id ? item.id : null,
      description: isText(item.description) ? item.description : '',
      amount: toAmount(item.amount),
      source: isText(item.source) && item.source ? item.source : 'Other',
      frequency: FREQUENCIES.includes(item.frequency) ? item.frequency : 'Monthly',
      startDate: item.startDate,
      endDate: isValidISODate(item.endDate) ? item.endDate : '',
      status: item.status === 'Paused' ? 'Paused' : 'Active',
      generatedDates: Array.isArray(item.generatedDates) ? item.generatedDates.filter(isValidISODate) : [],
      skipUntil: isValidISODate(item.skipUntil) ? item.skipUntil : '',
    }))
    .filter((item) => item.id && item.amount && isValidISODate(item.startDate));
}

function sanitizeCategories(list) {
  const cleaned = Array.isArray(list)
    ? list
        .filter(isObject)
        .map((item) => ({
          id: isText(item.id) && item.id ? item.id : null,
          name: isText(item.name) ? item.name.trim() : '',
          active: item.active !== false,
          isDefault: item.isDefault === true,
        }))
        .filter((item) => item.id && item.name)
    : [];
  // Without categories the expense form would be unusable, so restore defaults.
  return cleaned.length > 0 ? cleaned : DEFAULT_CATEGORIES.map((category) => ({ ...category }));
}

function sanitizeSettings(value) {
  const settings = isObject(value) ? value : {};
  return {
    profileName: isText(settings.profileName) && settings.profileName.trim() ? settings.profileName : DEFAULT_SETTINGS.profileName,
    profileEmail: isText(settings.profileEmail) ? settings.profileEmail : DEFAULT_SETTINGS.profileEmail,
    currency: 'NPR',
    sidebarCollapsed: settings.sidebarCollapsed === true,
  };
}

/**
 * Load saved data. Returns null on the very first launch (nothing saved yet),
 * so the caller can create demo data instead.
 */
export function loadState() {
  if (readJSON(STORAGE_KEYS.initialized) !== true) return null;

  return {
    income: sanitizeIncome(readJSON(STORAGE_KEYS.income)),
    expenses: sanitizeExpenses(readJSON(STORAGE_KEYS.expenses)),
    recurringIncome: sanitizeRecurring(readJSON(STORAGE_KEYS.recurringIncome)),
    categories: sanitizeCategories(readJSON(STORAGE_KEYS.categories)),
    settings: sanitizeSettings(readJSON(STORAGE_KEYS.settings)),
  };
}

/** Save every part of the state. Returns false if the browser refused. */
export function saveState(state) {
  const results = [
    writeJSON(STORAGE_KEYS.income, state.income),
    writeJSON(STORAGE_KEYS.expenses, state.expenses),
    writeJSON(STORAGE_KEYS.recurringIncome, state.recurringIncome),
    writeJSON(STORAGE_KEYS.categories, state.categories),
    writeJSON(STORAGE_KEYS.settings, state.settings),
    writeJSON(STORAGE_KEYS.initialized, true),
  ];
  return results.every(Boolean);
}

/** Remove everything this app saved. */
export function clearStorage() {
  try {
    Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // ignore - nothing else we can do
  }
}

/** Build the object written to the exported JSON file. */
export function buildExportData(state) {
  return {
    app: 'Personal Finance Tracker',
    exportVersion: 1,
    exportedAt: new Date().toISOString(),
    currency: state.settings.currency,
    income: state.income,
    expenses: state.expenses,
    recurringIncome: state.recurringIncome,
    categories: state.categories,
    settings: state.settings,
  };
}

/** Download the data as a .json file in the browser. */
export function downloadExport(state, filename) {
  const json = JSON.stringify(buildExportData(state), null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
