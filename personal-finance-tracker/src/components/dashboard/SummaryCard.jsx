/** One headline figure. `tone` colors the icon: teal | coral | blue | violet. */
export default function SummaryCard({ label, value, icon: Icon, tone = 'teal', hint, negative = false }) {
  return (
    <div className="glass-card summary-card">
      <div className="summary-card-top">
        <span className="summary-label">{label}</span>
        <span className={`icon-badge tone-${tone}`}><Icon size={18} aria-hidden="true" /></span>
      </div>
      <p className={`summary-value ${negative ? 'value-negative' : ''}`}>{value}</p>
      {hint && <p className="summary-hint">{hint}</p>}
    </div>
  );
}
