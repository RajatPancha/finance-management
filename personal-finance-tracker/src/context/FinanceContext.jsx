import { createContext, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { clearStorage, downloadExport, loadState, saveState } from '../services/storage.js';
import { createSeedData } from '../utils/seedData.js';
import { generateDueIncome } from '../utils/recurring.js';
import { createId } from '../utils/ids.js';
import { getToday } from '../utils/dateUtils.js';

export const FinanceContext = createContext(null);

// ---------- Helpers used by the reducer ----------

const normalizeName = (name) => name.trim().toLowerCase();

/** Run the recurring generator and return a new state only if something changed. */
function applyRecurring(state) {
  const result = generateDueIncome(state.recurringIncome, state.income, getToday());
  if (!result.changed) return state;
  return { ...state, income: result.income, recurringIncome: result.recurringIncome };
}

/** Join two optional text values without duplicating them. */
function joinText(a, b) {
  const first = (a || '').trim();
  const second = (b || '').trim();
  if (!first) return second;
  if (!second || first.toLowerCase() === second.toLowerCase()) return first;
  return `${first}; ${second}`;
}

// ---------- Reducer ----------

function reducer(state, action) {
  switch (action.type) {
    // ----- Income -----
    case 'ADD_INCOME':
      return { ...state, income: [...state.income, action.record] };
    case 'UPDATE_INCOME':
      return {
        ...state,
        income: state.income.map((item) => (item.id === action.id ? { ...item, ...action.changes } : item)),
      };
    case 'DELETE_INCOME':
      return { ...state, income: state.income.filter((item) => item.id !== action.id) };

    // ----- Expenses (one total per category per day) -----
    case 'ADD_EXPENSE': {
      const { record } = action;
      const existing = state.expenses.find(
        (item) => item.categoryId === record.categoryId && item.date === record.date,
      );
      if (!existing) return { ...state, expenses: [...state.expenses, record] };
      // Same category + same date: add to the existing daily total.
      return {
        ...state,
        expenses: state.expenses.map((item) =>
          item.id === existing.id
            ? {
                ...item,
                amount: Math.round((item.amount + record.amount) * 100) / 100,
                description: joinText(item.description, record.description),
                notes: joinText(item.notes, record.notes),
              }
            : item,
        ),
      };
    }
    case 'UPDATE_EXPENSE': {
      const { id, changes } = action;
      const current = state.expenses.find((item) => item.id === id);
      if (!current) return state;
      const updated = { ...current, ...changes };
      // If the edit moves this total onto a category/date that already has a
      // record, merge the two so there is still only one record per day.
      const clash = state.expenses.find(
        (item) => item.id !== id && item.categoryId === updated.categoryId && item.date === updated.date,
      );
      if (!clash) {
        return { ...state, expenses: state.expenses.map((item) => (item.id === id ? updated : item)) };
      }
      return {
        ...state,
        expenses: state.expenses
          .filter((item) => item.id !== id)
          .map((item) =>
            item.id === clash.id
              ? {
                  ...item,
                  amount: Math.round((item.amount + updated.amount) * 100) / 100,
                  description: joinText(item.description, updated.description),
                  notes: joinText(item.notes, updated.notes),
                }
              : item,
          ),
      };
    }
    case 'DELETE_EXPENSE':
      return { ...state, expenses: state.expenses.filter((item) => item.id !== action.id) };

    // ----- Categories (never deleted, only deactivated) -----
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.record] };
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((item) => (item.id === action.id ? { ...item, ...action.changes } : item)),
      };

    // ----- Recurring income -----
    case 'ADD_RECURRING':
      return applyRecurring({ ...state, recurringIncome: [...state.recurringIncome, action.record] });
    case 'UPDATE_RECURRING':
      return applyRecurring({
        ...state,
        recurringIncome: state.recurringIncome.map((item) =>
          item.id === action.id ? { ...item, ...action.changes } : item,
        ),
      });
    case 'SET_RECURRING_STATUS':
      return applyRecurring({
        ...state,
        recurringIncome: state.recurringIncome.map((item) => {
          if (item.id !== action.id) return item;
          if (action.status === 'Paused') return { ...item, status: 'Paused' };
          // Reactivating: do not back-fill payments that were due while paused.
          return { ...item, status: 'Active', skipUntil: getToday() };
        }),
      });
    case 'DELETE_RECURRING':
      // Income already generated stays in the income list; only the schedule is removed.
      return { ...state, recurringIncome: state.recurringIncome.filter((item) => item.id !== action.id) };
    case 'RUN_RECURRING':
      return applyRecurring(state);

    // ----- Settings & reset -----
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.changes } };
    case 'REPLACE_ALL':
      return action.state;

    default:
      return state;
  }
}

/** Initial state: saved data, or demo data on first launch. Due recurring income is generated here. */
function createInitialState() {
  const saved = loadState();
  const base = saved || createSeedData();
  return applyRecurring(base);
}

// ---------- Provider ----------

export function FinanceProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);
  const [toasts, setToasts] = useState([]);
  const [storageFailed, setStorageFailed] = useState(false);
  const toastTimers = useRef([]);

  // Save to localStorage whenever data changes.
  useEffect(() => {
    setStorageFailed(!saveState(state));
  }, [state]);

  // Recurring income can only be checked while the app is open: check on load
  // and again whenever the tab becomes visible (e.g. the next day).
  useEffect(() => {
    dispatch({ type: 'RUN_RECURRING' });
    const onVisible = () => {
      if (document.visibilityState === 'visible') dispatch({ type: 'RUN_RECURRING' });
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => () => toastTimers.current.forEach(clearTimeout), []);

  const notify = useCallback((message, kind = 'success') => {
    const id = createId('toast');
    setToasts((current) => [...current, { id, message, kind }]);
    const timer = setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 3500);
    toastTimers.current.push(timer);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo(() => {
    // Income
    const addIncome = (data) => {
      dispatch({ type: 'ADD_INCOME', record: { id: createId('inc'), ...data } });
      notify('Income added');
    };
    const updateIncome = (id, changes) => {
      dispatch({ type: 'UPDATE_INCOME', id, changes });
      notify('Income updated');
    };
    const deleteIncome = (id) => {
      dispatch({ type: 'DELETE_INCOME', id });
      notify('Income deleted');
    };

    // Expenses
    const addExpense = (data) => {
      const existing = state.expenses.find(
        (item) => item.categoryId === data.categoryId && item.date === data.date,
      );
      dispatch({ type: 'ADD_EXPENSE', record: { id: createId('exp'), ...data } });
      notify(existing ? 'Added to the existing total for that day' : 'Expense added');
      return { merged: Boolean(existing) };
    };
    const updateExpense = (id, changes) => {
      const target = { ...state.expenses.find((item) => item.id === id), ...changes };
      const clash = state.expenses.some(
        (item) => item.id !== id && item.categoryId === target.categoryId && item.date === target.date,
      );
      dispatch({ type: 'UPDATE_EXPENSE', id, changes });
      notify(clash ? 'Merged into the existing total for that day' : 'Expense updated');
      return { merged: clash };
    };
    const deleteExpense = (id) => {
      dispatch({ type: 'DELETE_EXPENSE', id });
      notify('Expense deleted');
    };

    // Categories: return { ok, error } so the form can show a message.
    const nameExists = (name, ignoreId) =>
      state.categories.some((item) => item.id !== ignoreId && normalizeName(item.name) === normalizeName(name));

    const addCategory = (name) => {
      if (nameExists(name)) return { ok: false, error: 'A category with this name already exists.' };
      dispatch({
        type: 'ADD_CATEGORY',
        record: { id: createId('cat'), name: name.trim(), active: true, isDefault: false },
      });
      notify('Category added');
      return { ok: true };
    };
    const renameCategory = (id, name) => {
      if (nameExists(name, id)) return { ok: false, error: 'A category with this name already exists.' };
      dispatch({ type: 'UPDATE_CATEGORY', id, changes: { name: name.trim() } });
      notify('Category renamed');
      return { ok: true };
    };
    const setCategoryActive = (id, active) => {
      dispatch({ type: 'UPDATE_CATEGORY', id, changes: { active } });
      notify(active ? 'Category activated' : 'Category deactivated');
    };

    // Recurring income
    const addRecurring = (data) => {
      dispatch({
        type: 'ADD_RECURRING',
        record: { id: createId('rec'), generatedDates: [], skipUntil: '', status: 'Active', ...data },
      });
      notify('Recurring income saved');
    };
    const updateRecurring = (id, changes) => {
      dispatch({ type: 'UPDATE_RECURRING', id, changes });
      notify('Recurring income updated');
    };
    const pauseRecurring = (id) => {
      dispatch({ type: 'SET_RECURRING_STATUS', id, status: 'Paused' });
      notify('Schedule paused');
    };
    const resumeRecurring = (id) => {
      dispatch({ type: 'SET_RECURRING_STATUS', id, status: 'Active' });
      notify('Schedule reactivated');
    };
    const deleteRecurring = (id) => {
      dispatch({ type: 'DELETE_RECURRING', id });
      notify('Schedule deleted');
    };

    // Settings, export, reset
    const updateSettings = (changes) => dispatch({ type: 'UPDATE_SETTINGS', changes });
    const exportData = () => {
      downloadExport(state, `personal-finance-tracker-${getToday()}.json`);
      notify('Data exported');
    };
    const resetData = () => {
      clearStorage();
      dispatch({ type: 'REPLACE_ALL', state: applyRecurring(createSeedData()) });
      notify('Demo data restored');
    };

    return {
      ...state,
      activeCategories: state.categories.filter((category) => category.active),
      addIncome, updateIncome, deleteIncome,
      addExpense, updateExpense, deleteExpense,
      addCategory, renameCategory, setCategoryActive,
      addRecurring, updateRecurring, pauseRecurring, resumeRecurring, deleteRecurring,
      updateSettings, exportData, resetData,
      toasts, dismissToast, notify, storageFailed,
    };
  }, [state, toasts, storageFailed, notify, dismissToast]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}
