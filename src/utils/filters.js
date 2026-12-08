// Small helpers shared by the Income, Expenses and Transactions pages.

/** True if any of the text fields contains the search words (case-insensitive). */
export function matchesSearch(search, ...fields) {
  const query = search.trim().toLowerCase();
  if (!query) return true;
  return fields.some((field) => String(field || '').toLowerCase().includes(query));
}

/** True if the ISO date is inside the optional from/to range (both inclusive). */
export function isInDateRange(date, from, to) {
  if (from && date < from) return false;
  if (to && date > to) return false;
  return true;
}
