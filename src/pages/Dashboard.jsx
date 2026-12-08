import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, PiggyBank, Plus, TrendingDown, TrendingUp } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import SummaryCard from '../components/dashboard/SummaryCard.jsx';
import IncomeExpenseChart from '../components/dashboard/IncomeExpenseChart.jsx';
import ExpenseChart from '../components/dashboard/ExpenseChart.jsx';
import RecentTransactions from '../components/dashboard/RecentTransactions.jsx';
import IncomeForm from '../components/income/IncomeForm.jsx';
import ExpenseForm from '../components/expenses/ExpenseForm.jsx';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import {
  buildTransactions, getCategoryBreakdown, getMonthlySeries, getMonthlySummary, getTotals,
  sortByDateDesc,
} from '../utils/calculations.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import {
  formatLongDate, formatMonthLong, getCurrentMonthKey, getLastMonthKeys, getPreviousMonthKey,
} from '../utils/dateUtils.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Dashboard() {
  const { income, expenses, categories, settings, addIncome, addExpense } = useFinance();
  const [modal, setModal] = useState(null); // 'income' | 'expense' | null

  const monthKey = getCurrentMonthKey();

  // Everything below is calculated from the stored records.
  const data = useMemo(() => {
    const totals = getTotals(income, expenses);
    const month = getMonthlySummary(income, expenses, monthKey);
    const previous = getMonthlySummary(income, expenses, getPreviousMonthKey(monthKey));
    const series = getMonthlySeries(income, expenses, getLastMonthKeys(6));
    const breakdown = getCategoryBreakdown(expenses, categories, [monthKey]);
    const recent = sortByDateDesc(buildTransactions(income, expenses, categories)).slice(0, 6);
    const monthCount = [...income, ...expenses].filter((item) => item.date.startsWith(monthKey)).length;
    return { totals, month, previous, series, breakdown, recent, monthCount };
  }, [income, expenses, categories, monthKey]);

  const { totals, month, previous, series, breakdown, recent, monthCount } = data;
  const firstName = settings.profileName.trim().split(/\s+/)[0] || 'there';
  const savingsRate = month.income > 0 ? Math.round((month.net / month.income) * 100) : null;
  const topCategory = breakdown[0];

  return (
    <div className="page-stack">
      <section className="welcome">
        <div>
          <h2 className="welcome-title">{getGreeting()}, {firstName}</h2>
          <p className="welcome-text">{formatLongDate()}. Here is where your money stands this month.</p>
        </div>
        <div className="page-actions">
          <Button variant="primary" icon={Plus} onClick={() => setModal('income')}>Add income</Button>
          <Button icon={Plus} onClick={() => setModal('expense')}>Add expense</Button>
        </div>
      </section>

      <section className="grid-4" aria-label="Summary">
        <SummaryCard label="Total balance" value={formatCurrency(totals.balance)} icon={Landmark} tone="blue"
          negative={totals.balance < 0} hint="All income minus all expenses" />
        <SummaryCard label="Income this month" value={formatCurrency(month.income)} icon={TrendingUp} tone="teal"
          hint={formatMonthLong(monthKey)} />
        <SummaryCard label="Expenses this month" value={formatCurrency(month.expenses)} icon={TrendingDown} tone="coral"
          hint={`Last month: ${formatCurrency(previous.expenses)}`} />
        <SummaryCard label="Remaining this month" value={formatCurrency(month.net)} icon={PiggyBank} tone="violet"
          negative={month.net < 0} hint="Income minus expenses" />
      </section>

      <section className="grid-2-1">
        <div className="glass-card">
          <h3 className="card-title">Income vs expenses</h3>
          <p className="card-subtitle">Last 6 months</p>
          <IncomeExpenseChart data={series} variant="area" />
        </div>
        <div className="glass-card">
          <h3 className="card-title">Spending by category</h3>
          <p className="card-subtitle">{formatMonthLong(monthKey)}</p>
          <ExpenseChart data={breakdown} />
        </div>
      </section>

      <section className="grid-2-1">
        <div className="glass-card">
          <h3 className="card-title">Recent transactions</h3>
          <p className="card-subtitle">Latest income and expenses</p>
          <RecentTransactions transactions={recent} />
        </div>
        <div className="glass-card">
          <h3 className="card-title">Monthly summary</h3>
          <p className="card-subtitle">{formatMonthLong(monthKey)}</p>
          <dl className="summary-list">
            <div><dt>Income</dt><dd className="amount-income">{formatCurrency(month.income)}</dd></div>
            <div><dt>Expenses</dt><dd className="amount-expense">{formatCurrency(month.expenses)}</dd></div>
            <div><dt>Net savings</dt><dd className={month.net < 0 ? 'value-negative' : ''}>{formatCurrency(month.net)}</dd></div>
            <div><dt>Savings rate</dt><dd>{savingsRate === null ? 'No income yet' : `${savingsRate}%`}</dd></div>
            <div><dt>Biggest expense category</dt><dd>{topCategory ? `${topCategory.name} (${formatCurrency(topCategory.value)})` : 'None yet'}</dd></div>
            <div><dt>Records this month</dt><dd>{monthCount}</dd></div>
          </dl>
          <Link to="/reports" className="text-link">Open full reports</Link>
        </div>
      </section>

      {modal === 'income' && (
        <Modal title="Add income" onClose={() => setModal(null)}>
          <IncomeForm onCancel={() => setModal(null)}
            onSubmit={(values) => { addIncome(values); setModal(null); }} />
        </Modal>
      )}
      {modal === 'expense' && (
        <Modal title="Add expense" onClose={() => setModal(null)}>
          <ExpenseForm onCancel={() => setModal(null)}
            onSubmit={(values) => { addExpense(values); setModal(null); }} />
        </Modal>
      )}
    </div>
  );
}
