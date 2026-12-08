// Date helpers.
// All dates in this app are stored as local "YYYY-MM-DD" strings (never UTC
// timestamps). That keeps month totals correct no matter the time zone, and
// ISO strings can be compared directly (e.g. "2026-03-01" < "2026-03-15").

const pad = (n) => String(n).padStart(2, '0');

export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Date object -> "YYYY-MM-DD" using the local calendar day. */
export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** "YYYY-MM-DD" -> Date at local midnight. */
export function parseISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !ISO_DATE_PATTERN.test(value)) return false;
  return toISODate(parseISODate(value)) === value;
}

export function getToday() {
  return toISODate(new Date());
}

/** "2026-03-15" -> "2026-03" */
export function getMonthKey(iso) {
  return iso.slice(0, 7);
}

export function getCurrentMonthKey() {
  return getMonthKey(getToday());
}

/** "2026-03" -> "Mar '26" (short, for chart axes). */
export function formatMonthShort(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const name = new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'short' });
  return `${name} '${String(year).slice(2)}`;
}

/** "2026-03" -> "March 2026" */
export function formatMonthLong(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

/** "2026-03-15" -> "15 Mar 2026" */
export function formatDate(iso) {
  if (!isValidISODate(iso)) return '';
  return parseISODate(iso).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Long date for the header, e.g. "Tuesday, 8 December 2026". */
export function formatLongDate(date = new Date()) {
  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Month keys for the last `count` months, oldest first, ending with the
 * month of `todayISO`. Example: count 3 in Dec -> ["2026-10","2026-11","2026-12"].
 */
export function getLastMonthKeys(count, todayISO = getToday()) {
  const [year, month] = todayISO.split('-').map(Number);
  const keys = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(year, month - 1 - i, 1);
    keys.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}`);
  }
  return keys;
}

export function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  const d = new Date(year, month - 2, 1);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

export function addDays(iso, days) {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + days);
  return toISODate(d);
}

/**
 * Add whole months and keep the original day where possible.
 * Jan 31 + 1 month = Feb 28 (or 29), not Mar 3.
 */
export function addMonths(iso, months) {
  const [year, month, day] = iso.split('-').map(Number);
  const target = new Date(year, month - 1 + months, 1);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(day, lastDay));
  return toISODate(target);
}
