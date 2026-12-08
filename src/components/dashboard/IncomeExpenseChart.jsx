import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import ChartTooltip from '../common/ChartTooltip.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { BarChart3 } from 'lucide-react';
import { formatCompact } from '../../utils/formatCurrency.js';
import { AXIS_COLOR, EXPENSE_COLOR, GRID_COLOR, INCOME_COLOR } from '../../utils/chartColors.js';

/**
 * Income vs expenses per month.
 * data: [{ label, income, expenses }]   variant: "area" (dashboard) or "bar" (reports)
 */
export default function IncomeExpenseChart({ data, variant = 'area' }) {
  const hasData = data.some((point) => point.income > 0 || point.expenses > 0);
  if (!hasData) {
    return <EmptyState icon={BarChart3} title="No data for this period" message="Add income or expenses to see this chart." />;
  }

  const axes = (
    <>
      <CartesianGrid stroke={GRID_COLOR} vertical={false} />
      <XAxis dataKey="label" stroke={AXIS_COLOR} tickLine={false} axisLine={false} fontSize={12} />
      <YAxis stroke={AXIS_COLOR} tickLine={false} axisLine={false} fontSize={12} width={46}
        tickFormatter={formatCompact} />
      <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.12)', fill: 'rgba(255,255,255,0.04)' }} />
      <Legend iconType="circle" wrapperStyle={{ fontSize: 12, color: AXIS_COLOR }} />
    </>
  );

  return (
    <div className="chart-box" role="img" aria-label="Income versus expenses by month">
      <ResponsiveContainer width="100%" height="100%">
        {variant === 'bar' ? (
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            {axes}
            <Bar dataKey="income" name="Income" fill={INCOME_COLOR} radius={[5, 5, 0, 0]} maxBarSize={26} isAnimationActive={false} />
            <Bar dataKey="expenses" name="Expenses" fill={EXPENSE_COLOR} radius={[5, 5, 0, 0]} maxBarSize={26} isAnimationActive={false} />
          </BarChart>
        ) : (
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="fillIncome" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={INCOME_COLOR} stopOpacity={0.35} />
                <stop offset="100%" stopColor={INCOME_COLOR} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="fillExpenses" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={EXPENSE_COLOR} stopOpacity={0.3} />
                <stop offset="100%" stopColor={EXPENSE_COLOR} stopOpacity={0} />
              </linearGradient>
            </defs>
            {axes}
            <Area type="monotone" dataKey="income" name="Income" stroke={INCOME_COLOR} strokeWidth={2} fill="url(#fillIncome)" isAnimationActive={false} />
            <Area type="monotone" dataKey="expenses" name="Expenses" stroke={EXPENSE_COLOR} strokeWidth={2} fill="url(#fillExpenses)" isAnimationActive={false} />
          </AreaChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
