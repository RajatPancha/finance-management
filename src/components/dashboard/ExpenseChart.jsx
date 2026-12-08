import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import ChartTooltip from '../common/ChartTooltip.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { CATEGORY_COLORS } from '../../utils/chartColors.js';

/** Donut chart of expenses by category. data: [{ id, name, value }] */
export default function ExpenseChart({ data }) {
  if (data.length === 0) {
    return <EmptyState icon={PieIcon} title="No expenses yet" message="Expenses you add will be broken down by category here." />;
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="donut-layout">
      <div className="donut-chart" role="img" aria-label="Expense breakdown by category">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="58%" outerRadius="90%"
              paddingAngle={2} stroke="none" isAnimationActive={false}>
              {data.map((item, index) => (
                <Cell key={item.id} fill={CATEGORY_COLORS[index % CATEGORY_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="donut-legend">
        {data.map((item, index) => (
          <li key={item.id}>
            <span className="legend-dot" style={{ background: CATEGORY_COLORS[index % CATEGORY_COLORS.length] }} />
            <span className="legend-name">{item.name}</span>
            <span className="legend-percent">{Math.round((item.value / total) * 100)}%</span>
            <span className="legend-amount">{formatCurrency(item.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
