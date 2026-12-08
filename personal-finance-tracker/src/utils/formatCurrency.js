// Currency formatting helpers. The app uses NPR (Nepalese Rupees) everywhere.

export const CURRENCY_CODE = 'NPR';
export const CURRENCY_SYMBOL = 'Rs.';

/**
 * Format a number as "Rs. 12,500" (Nepali/Indian digit grouping: 1,25,000).
 * Decimals are only shown when the value actually has them.
 */
export function formatCurrency(value) {
  const number = Number(value);
  const safe = Number.isFinite(number) ? number : 0;
  const hasDecimals = Math.abs(safe % 1) > 0.000001;
  const text = Math.abs(safe).toLocaleString('en-IN', {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${safe < 0 ? '-' : ''}${CURRENCY_SYMBOL} ${text}`;
}

/** Short form used on chart axes: 1.2k, 3.5L (lakh), 1.1Cr (crore). */
export function formatCompact(value) {
  const number = Number(value) || 0;
  const abs = Math.abs(number);
  if (abs >= 10000000) return `${(number / 10000000).toFixed(1)}Cr`;
  if (abs >= 100000) return `${(number / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `${(number / 1000).toFixed(1)}k`;
  return String(Math.round(number));
}
