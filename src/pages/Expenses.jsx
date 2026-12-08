import { useMemo, useState } from 'react';
import { Plus, Search, TrendingDown } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ExpenseForm from '../components/expenses/ExpenseForm.jsx';
import TransactionTable from '../components/transactions/TransactionTable.jsx';
import { buildTransactions, getMonthlySummary, sortByDateDesc, sumAmounts } from '../utils/calculations.js';
import { isInDateRange, matchesSearch } from '../utils/filters.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate, getCurrentMonthKey } from '../utils/dateUtils.js';

export default function Expenses() {
  const { expenses, categories, addExpense, updateExpense, deleteExpense } = useFinance();
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => sortByDateDesc(buildTransactions([], expenses, categories)), [expenses, categories]);
  const filtered = useMemo(
    () =>
      rows.filter(
        (row) =>
          (!categoryId || row.raw.categoryId === categoryId) &&
          matchesSearch(search, row.description, row.label, row.notes) &&
          isInDateRange(row.date, from, to),
      ),
    [rows, search, categoryId, from, to],
  );

  const totalExpenses = sumAmounts(expenses);
  const monthExpenses = getMonthlySummary([], expenses, getCurrentMonthKey()).expenses;
  const filteredTotal = sumAmounts(filtered);
  const hasFilters = Boolean(search || categoryId || from || to);

  const clearFilters = () => { setSearch(''); setCategoryId(''); setFrom(''); setTo(''); };

  return (
    <div className="page-stack">
      <PageHeader description="One total per category per day. Adding to the same category and date increases that day's total.">
        <Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add expense</Button>
      </PageHeader>

      <section className="grid-3">
        <div className="glass-card stat"><span className="stat-label">Total expenses</span><span className="stat-value amount-expense">{formatCurrency(totalExpenses)}</span></div>
        <div className="glass-card stat"><span className="stat-label">This month</span><span className="stat-value">{formatCurrency(monthExpenses)}</span></div>
        <div className="glass-card stat">
          <span className="stat-label">{hasFilters ? 'Matching filters' : 'Daily totals recorded'}</span>
          <span className="stat-value">{hasFilters ? formatCurrency(filteredTotal) : expenses.length}</span>
          {hasFilters && <span className="stat-hint">{filtered.length} of {expenses.length} records</span>}
        </div>
      </section>

      <section className="glass-card">
        <div className="filters">
          <div className="search-box">
            <Search size={16} aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category, description or notes" aria-label="Search expenses" />
          </div>
          <Input label="Category" as="select" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}{category.active ? '' : ' (inactive)'}</option>
            ))}
          </Input>
          <Input label="From" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          {hasFilters && <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={TrendingDown}
            title={expenses.length === 0 ? 'No expenses recorded yet' : 'No expenses match your filters'}
            message={expenses.length === 0 ? 'Add your first expense to start tracking.' : 'Try a different category, search or date range.'}
            action={expenses.length === 0
              ? <Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add expense</Button>
              : <Button onClick={clearFilters}>Clear filters</Button>} />
        ) : (
          <TransactionTable rows={filtered} showType={false} labelHeader="Category"
            onEdit={(row) => setModal({ record: row.raw })}
            onDelete={(row) => setToDelete(row)} />
        )}
      </section>

      {modal && (
        <Modal title={modal.record ? 'Edit daily total' : 'Add expense'} onClose={() => setModal(null)}>
          <ExpenseForm initial={modal.record} onCancel={() => setModal(null)}
            onSubmit={(values) => {
              if (modal.record) updateExpense(modal.record.id, values);
              else addExpense(values);
              setModal(null);
            }} />
        </Modal>
      )}
      {toDelete && (
        <ConfirmDialog title="Delete this daily total?" confirmLabel="Delete"
          message={`${toDelete.label} on ${formatDate(toDelete.date)} (${formatCurrency(toDelete.amount)}) will be removed permanently.`}
          onCancel={() => setToDelete(null)}
          onConfirm={() => { deleteExpense(toDelete.id); setToDelete(null); }} />
      )}
    </div>
  );
}
