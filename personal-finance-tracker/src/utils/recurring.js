// Recurring income logic.
//
// Important: a browser app can only check for due income while it is open.
// Nothing runs while the browser is closed. When the app is opened again,
// every occurrence that became due in the meantime is generated (catch-up).

import { addDays, addMonths, getToday } from './dateUtils.js';

export const FREQUENCIES = ['Weekly', 'Monthly', 'Yearly'];

// Safety limit so a bad start date can never create an endless loop.
const MAX_OCCURRENCES = 2000;

/** The date of the n-th occurrence (0 = the start date itself). */
export function getOccurrenceDate(startDate, frequency, index) {
  if (frequency === 'Weekly') return addDays(startDate, index * 7);
  if (frequency === 'Yearly') return addMonths(startDate, index * 12);
  return addMonths(startDate, index); // Monthly
}

/** All occurrence dates from the start date up to (and including) `untilISO`. */
export function getOccurrencesUntil(schedule, untilISO) {
  const limit = schedule.endDate && schedule.endDate < untilISO ? schedule.endDate : untilISO;
  const dates = [];
  for (let i = 0; i < MAX_OCCURRENCES; i += 1) {
    const date = getOccurrenceDate(schedule.startDate, schedule.frequency, i);
    if (date > limit) break;
    dates.push(date);
  }
  return dates;
}

/** Deterministic id: the same schedule + date always gives the same id. */
export function getOccurrenceId(scheduleId, occurrenceDate) {
  return `rec_${scheduleId}_${occurrenceDate}`;
}

/**
 * Create income transactions for every due occurrence of every ACTIVE schedule.
 *
 * Duplicate protection (two layers):
 *  1. Each schedule keeps `generatedDates`. A date in this list is never
 *     generated again - even if the user deleted that transaction later.
 *  2. Generated income uses a deterministic id, so an existing record with that
 *     id also blocks a duplicate.
 *
 * Paused schedules are skipped. `skipUntil` is set when a schedule is
 * reactivated so occurrences missed while it was paused are not back-filled.
 *
 * Returns { income, recurringIncome, changed }.
 */
export function generateDueIncome(recurringIncome, income, todayISO = getToday()) {
  const existingIds = new Set(income.map((item) => item.id));
  const newIncome = [];
  let changed = false;

  const updatedSchedules = recurringIncome.map((schedule) => {
    if (schedule.status !== 'Active') return schedule;

    const already = new Set(schedule.generatedDates || []);
    const added = [];

    getOccurrencesUntil(schedule, todayISO).forEach((date) => {
      if (already.has(date)) return;
      if (schedule.skipUntil && date < schedule.skipUntil) return;

      const id = getOccurrenceId(schedule.id, date);
      if (!existingIds.has(id)) {
        newIncome.push({
          id,
          description: schedule.description,
          amount: schedule.amount,
          source: schedule.source,
          date,
          notes: '',
          recurringId: schedule.id,
        });
        existingIds.add(id);
      }
      added.push(date);
    });

    if (added.length === 0) return schedule;
    changed = true;
    return { ...schedule, generatedDates: [...(schedule.generatedDates || []), ...added] };
  });

  if (!changed) return { income, recurringIncome, changed: false };
  return { income: [...income, ...newIncome], recurringIncome: updatedSchedules, changed: true };
}

/**
 * Upcoming occurrences of active schedules after today, sorted by date.
 * Looks `days` ahead and returns at most `limit` items.
 */
export function getUpcomingIncome(recurringIncome, todayISO = getToday(), days = 90, limit = 10) {
  const horizon = addDays(todayISO, days);
  const upcoming = [];

  recurringIncome
    .filter((schedule) => schedule.status === 'Active')
    .forEach((schedule) => {
      const until = schedule.endDate && schedule.endDate < horizon ? schedule.endDate : horizon;
      for (let i = 0; i < MAX_OCCURRENCES; i += 1) {
        const date = getOccurrenceDate(schedule.startDate, schedule.frequency, i);
        if (date > until) break;
        if (date > todayISO) {
          upcoming.push({
            key: `${schedule.id}_${date}`,
            scheduleId: schedule.id,
            description: schedule.description,
            source: schedule.source,
            amount: schedule.amount,
            frequency: schedule.frequency,
            date,
          });
        }
      }
    });

  return upcoming.sort((a, b) => a.date.localeCompare(b.date)).slice(0, limit);
}

/** The next occurrence after today for one schedule, or null. */
export function getNextOccurrence(schedule, todayISO = getToday()) {
  for (let i = 0; i < MAX_OCCURRENCES; i += 1) {
    const date = getOccurrenceDate(schedule.startDate, schedule.frequency, i);
    if (schedule.endDate && date > schedule.endDate) return null;
    if (date > todayISO) return date;
  }
  return null;
}
