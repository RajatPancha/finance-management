import { useMemo, useState } from 'react';
import { Plus, Search, TrendingUp } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Input from '../components/common/Input.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import IncomeForm from '../components/income/IncomeForm.jsx';
import TransactionTable from '../components/transactions/TransactionTable.jsx';
import { buildTransactions, getMonthlySummary, sortByDateDesc, sumAmounts } from '../utils/calculations.js';
import { isInDateRange, matchesSearch } from '../utils/filters.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { getCurrentMonthKey } from '../utils/dateUtils.js';

export default function Income() {
  const { income, addIncome, updateIncome, deleteIncome } = useFinance();
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [modal, setModal] = useState(null); // null | { record? }
  const [toDelete, setToDelete] = useState(null);

  const rows = useMemo(() => sortByDateDesc(buildTransactions(income, [], [])), [income]);
  const filtered = useMemo(
    () =>
      rows.filter(
        (row) => matchesSearch(search, row.description, row.label, row.notes) && isInDateRange(row.date, from, to),
      ),
    [rows, search, from, to],
  );

  const totalIncome = sumAmounts(income);
  const monthIncome = getMonthlySummary(income, [], getCurrentMonthKey()).income;
  const filteredTotal = sumAmounts(filtered);
  const hasFilters = Boolean(search || from || to);

  const clearFilters = () => { setSearch(''); setFrom(''); setTo(''); };

  return (
    <div className="page-stack">
      <PageHeader description="Money you have received.">
        <Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add income</Button>
      </PageHeader>

      <section className="grid-3">
        <div className="glass-card stat"><span className="stat-label">Total income</span><span className="stat-value amount-income">{formatCurrency(totalIncome)}</span></div>
        <div className="glass-card stat"><span className="stat-label">This month</span><span className="stat-value">{formatCurrency(monthIncome)}</span></div>
        <div className="glass-card stat">
          <span className="stat-label">{hasFilters ? 'Matching filters' : 'Records'}</span>
          <span className="stat-value">{hasFilters ? formatCurrency(filteredTotal) : income.length}</span>
          {hasFilters && <span className="stat-hint">{filtered.length} of {income.length} records</span>}
        </div>
      </section>

      <section className="glass-card">
        <div className="filters">
          <div className="search-box">
            <Search size={16} aria-hidden="true" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search description, source or notes" aria-label="Search income" />
          </div>
          <Input label="From" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
          <Input label="To" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
          {hasFilters && <Button variant="ghost" onClick={clearFilters}>Clear filters</Button>}
        </div>

        {filtered.length === 0 ? (
          <EmptyState icon={TrendingUp}
            title={income.length === 0 ? 'No income recorded yet' : 'No income matches your filters'}
            message={income.length === 0 ? 'Add your first income record to start tracking.' : 'Try a different search or date range.'}
            action={income.length === 0
              ? <Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add income</Button>
              : <Button onClick={clearFilters}>Clear filters</Button>} />
        ) : (
          <TransactionTable rows={filtered} showType={false} labelHeader="Source"
            onEdit={(row) => setModal({ record: row.raw })}
            onDelete={(row) => setToDelete(row)} />
        )}
      </section>

      {modal && (
        <Modal title={modal.record ? 'Edit income' : 'Add income'} onClose={() => setModal(null)}>
          <IncomeForm initial={modal.record} onCancel={() => setModal(null)}
            onSubmit={(values) => {
              if (modal.record) updateIncome(modal.record.id, values);
              else addIncome(values);
              setModal(null);
            }} />
        </Modal>
      )}
      {toDelete && (
        <ConfirmDialog title="Delete income?" confirmLabel="Delete"
          message={`"${toDelete.description}" (${formatCurrency(toDelete.amount)}) will be removed permanently.`}
          onCancel={() => setToDelete(null)}
          onConfirm={() => { deleteIncome(toDelete.id); setToDelete(null); }} />
      )}
    </div>
  );
}
