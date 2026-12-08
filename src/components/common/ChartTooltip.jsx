import { formatCurrency } from '../../utils/formatCurrency.js';

/** Dark glass tooltip used by all Recharts charts. */
export default function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="chart-tooltip">
      {(label || payload[0].payload?.name) && (
        <p className="chart-tooltip-title">{label || payload[0].payload.name}</p>
      )}
      {payload.map((entry) => (
        <p key={entry.dataKey || entry.name} className="chart-tooltip-row">
          <span className="legend-dot" style={{ background: entry.color || entry.payload?.fill }} />
          <span>{entry.name}</span>
          <strong>{formatCurrency(entry.value)}</strong>
        </p>
      ))}
    </div>
  );
}
