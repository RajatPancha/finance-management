import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { BarChart3, Landmark, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Input from '../components/common/Input.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ChartTooltip from '../components/common/ChartTooltip.jsx';
import SummaryCard from '../components/dashboard/SummaryCard.jsx';
import IncomeExpenseChart from '../components/dashboard/IncomeExpenseChart.jsx';
import ExpenseChart from '../components/dashboard/ExpenseChart.jsx';
import { getCategoryBreakdown, getMonthlySeries } from '../utils/calculations.js';
import { formatCompact, formatCurrency } from '../utils/formatCurrency.js';
import { formatMonthLong, getLastMonthKeys } from '../utils/dateUtils.js';
import { AXIS_COLOR, EXPENSE_COLOR, GRID_COLOR } from '../utils/chartColors.js';

const PERIODS = [
  { value: 3, label: 'Last 3 months' },
  { value: 6, label: 'Last 6 months' },
  { value: 12, label: 'Last 12 months' },
];

export default function Reports() {
  const { income, expenses, categories } = useFinance();
  const [months, setMonths] = useState(6);

  const report = useMemo(() => {
    const monthKeys = getLastMonthKeys(months);
    const series = getMonthlySeries(income, expenses, monthKeys);
    const totalIncome = series.reduce((sum, point) => sum + point.income, 0);
    const totalExpenses = series.reduce((sum, point) => sum + point.expenses, 0);
    return {
      monthKeys,
      series,
      breakdown: getCategoryBreakdown(expenses, categories, monthKeys),
      totalIncome,
      totalExpenses,
      netSavings: Math.round((totalIncome - totalExpenses) * 100) / 100,
      averageExpenses: Math.round((totalExpenses / months) * 100) / 100,
    };
  }, [income, expenses, categories, months]);

  const isEmpty = report.totalIncome === 0 && report.totalExpenses === 0;
  const periodText = `${formatMonthLong(report.monthKeys[0])} to ${formatMonthLong(report.monthKeys[months - 1])}`;

  return (
    <div className="page-stack">
      <PageHeader description={periodText}>
        <div className="period-select">
          <Input label="Time period" as="select" value={months} onChange={(e) => setMonths(Number(e.target.value))}>
            {PERIODS.map((period) => <option key={period.value} value={period.value}>{period.label}</option>)}
          </Input>
        </div>
      </PageHeader>

      {isEmpty ? (
        <div className="glass-card">
          <EmptyState icon={BarChart3} title="No data in this period"
            message="There is no income or expense in the selected period. Add records, or choose a longer period." />
        </div>
      ) : (
        <>
          <section className="grid-4" aria-label="Report totals">
            <SummaryCard label="Total income" value={formatCurrency(report.totalIncome)} icon={TrendingUp} tone="teal" hint={PERIODS.find((p) => p.value === months).label} />
            <SummaryCard label="Total expenses" value={formatCurrency(report.totalExpenses)} icon={TrendingDown} tone="coral" hint={PERIODS.find((p) => p.value === months).label} />
            <SummaryCard label="Net savings" value={formatCurrency(report.netSavings)} icon={PiggyBank} tone="violet"
              negative={report.netSavings < 0} hint="Income minus expenses" />
            <SummaryCard label="Average monthly expenses" value={formatCurrency(report.averageExpenses)} icon={Wallet} tone="blue"
              hint={`Total spent divided by ${months} months`} />
          </section>

          <section className="glass-card">
            <h3 className="card-title">Monthly income vs expenses</h3>
            <p className="card-subtitle">Compare what came in with what went out</p>
            <IncomeExpenseChart data={report.series} variant="bar" />
          </section>

          <section className="grid-2-1">
            <div className="glass-card">
              <h3 className="card-title">Monthly spending trend</h3>
              <p className="card-subtitle">Total expenses per month</p>
              <div className="chart-box" role="img" aria-label="Monthly spending trend">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={report.series} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke={GRID_COLOR} vertical={false} />
                    <XAxis dataKey="label" stroke={AXIS_COLOR} tickLine={false} axisLine={false} fontSize={12} />
                    <YAxis stroke={AXIS_COLOR} tickLine={false} axisLine={false} fontSize={12} width={46} tickFormatter={formatCompact} />
                    <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(255,255,255,0.12)' }} />
                    <Line type="monotone" dataKey="expenses" name="Expenses" stroke={EXPENSE_COLOR} strokeWidth={2.5}
                      dot={{ r: 3, fill: EXPENSE_COLOR }} activeDot={{ r: 5 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="glass-card">
              <h3 className="card-title">Expense categories</h3>
              <p className="card-subtitle">Share of spending in this period</p>
              <ExpenseChart data={report.breakdown} />
            </div>
          </section>

          <section className="glass-card">
            <h3 className="card-title">Month by month</h3>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>Month</th><th className="align-right">Income</th><th className="align-right">Expenses</th><th className="align-right">Net savings</th></tr>
                </thead>
                <tbody>
                  {[...report.series].reverse().map((point) => (
                    <tr key={point.monthKey}>
                      <td data-label="Month">{formatMonthLong(point.monthKey)}</td>
                      <td data-label="Income" className="align-right amount-income">{formatCurrency(point.income)}</td>
                      <td data-label="Expenses" className="align-right amount-expense">{formatCurrency(point.expenses)}</td>
                      <td data-label="Net savings" className={`align-right ${point.net < 0 ? 'value-negative' : ''}`}>{formatCurrency(point.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
