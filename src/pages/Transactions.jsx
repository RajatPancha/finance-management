import { useMemo, useState } from 'react';
import { ArrowLeftRight, Search } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import IncomeForm from '../components/income/IncomeForm.jsx';
import ExpenseForm from '../components/expenses/ExpenseForm.jsx';
import TransactionTable from '../components/transactions/TransactionTable.jsx';
import { buildTransactions, sumAmounts } from '../utils/calculations.js';
import { isInDateRange, matchesSearch } from '../utils/filters.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/dateUtils.js';

const SORTERS = {
  'date-desc': (a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id),
  'date-asc': (a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id),
  'amount-desc': (a, b) => b.amount - a.amount,
  'amount-asc': (a, b) => a.amount - b.amount,
};

export default function Transactions() {
  const {
    income, expenses, categories,
    updateIncome, deleteIncome, updateExpense, deleteExpense,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [category, setCategory] = useState(''); // "cat:<id>" or "src:<name>"
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [sort, setSort] = useState('date-desc');
  const [editing, setEditing] = useState(null);   // a transaction row
  const [toDelete, setToDelete] = useState(null); // a transaction row

  const all = useMemo(() => buildTransactions(income, expenses, categories), [income, expenses, categories]);
  const sources = useMemo(() => [...new Set(income.map((item) => item.source))].sort(), [income]);

  const filtered = useMemo(() => {
    const rows = all.filter((row) => {
      if (type !== 'all' && row.type !== type) return false;
      if (category.startsWith('cat:') && !(row.type === 'expense' && row.raw.categoryId === category.slice(4))) return false;
      if (category.startsWith('src:') && !(row.type === 'income' && row.raw.source === category.slice(4))) return false;
      return matchesSearch(search, row.description, row.label, row.notes) && isInDateRange(row.date, from, to);
    });
    return rows.sort(SORTERS[sort]);
  }, [all, type, category, search, from, to, sort]);

  const incomeTotal = sumAmounts(filtered.filter((row) => row.type === 'income'));
  const expenseTotal = sumAmounts(filtered.filter((row) => row.type === 'expense'));
  const hasFilters = Boolean(search || type !== 'all' || category || from || to);

  const clearFilters = () => { setSearch(''); setType('all'); setCategory(''); setFrom(''); setTo(''); };

  const handleDelete = () => {
    if (toDelete.type === 'income') deleteIncome(toDelete.id);
    else deleteExpense(toDelete.id);
    setToDelete(null);
  };

  return (
    <div className="page-stack">
      <PageHeader description="Every income and expense record in one place." />

      <section className="glass-card">
        <div className="filters filters-wide">
          <div className="search-box">
            <Search size={16} aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search transactions" aria-label="Search transactions" />
          </div>
          <Input label="Type" as="select" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expenses</option>
          </Input>
          <Input label="Category or source" as="select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            <optgroup label="Expense categories">
              {categories.map((item) => (
                <option key={item.id} value={`cat:${item.id}`}>{item.name}{item.active ? '' : ' (inactive)'}</option>
              ))}
            </optgroup>
            <optgroup label="Income sources">
              {sources.map((source) => <option key={source} value={`src:${source}`}>{source}</option>)}
            </optgroup>
          </Input>
          <Input label="From" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          <Input label="Sort by" as="select" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="date-desc">Date: newest first</option>
            <option value="date-asc">Date: oldest first</option>
            <option value="amount-desc">Amount: high to low</option>
            <option value="amount-asc">Amount: low to high</option>
          </Input>
          {hasFilters && <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </div>

        <div className="results-summary">
          <span>{filtered.length} {filtered.length === 1 ? 'record' : 'records'}</span>
          <span className="amount-income">Income {formatCurrency(incomeTotal)}</span>
          <span className="amount-expense">Expenses {formatCurrency(expenseTotal)}</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={ArrowLeftRight}
            title={all.length === 0 ? 'No transactions yet' : 'No transactions match your filters'}
            message={all.length === 0 ? 'Add income or expenses from their pages and they will appear here.' : 'Try changing or clearing the filters.'}
            action={hasFilters ? <Button onClick={clearFilters}>Clear filters</Button> : null} />
        ) : (
          <TransactionTable rows={filtered} onEdit={(row) => setEditing(row)} onDelete={(row) => setToDelete(row)} />
        )}
      </section>

      {editing && editing.type === 'income' && (
        <Modal title="Edit income" onClose={() => setEditing(null)}>
          <IncomeForm initial={editing.raw} onCancel={() => setEditing(null)}
            onSubmit={(values) => { updateIncome(editing.id, values); setEditing(null); }} />
        </Modal>
      )}
      {editing && editing.type === 'expense' && (
        <Modal title="Edit daily total" onClose={() => setEditing(null)}>
          <ExpenseForm initial={editing.raw} onCancel={() => setEditing(null)}
            onSubmit={(values) => { updateExpense(editing.id, values); setEditing(null); }} />
        </Modal>
      )}
      {toDelete && (
        <ConfirmDialog title={`Delete this ${toDelete.type}?`} confirmLabel="Delete"
          message={`${toDelete.description} on ${formatDate(toDelete.date)} (${formatCurrency(toDelete.amount)}) will be removed permanently.`}
          onCancel={() => setToDelete(null)} onConfirm={handleDelete} />
      )}
    </div>
  );
}
