import { useMemo, useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Tags } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Modal from '../components/common/Modal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import CategoryForm from '../components/categories/CategoryForm.jsx';
import { formatCurrency } from '../utils/formatCurrency.js';

export default function Categories() {
  const { categories, expenses, addCategory, renameCategory, setCategoryActive } = useFinance();
  const [modal, setModal] = useState(null); // null | { category? }

  // How many daily totals and how much money each category has.
  const usage = useMemo(() => {
    const map = new Map();
    expenses.forEach((expense) => {
      const entry = map.get(expense.categoryId) || { count: 0, total: 0 };
      entry.count += 1;
      entry.total += expense.amount;
      map.set(expense.categoryId, entry);
    });
    return map;
  }, [expenses]);

  const active = categories.filter((category) => category.active);
  const inactive = categories.filter((category) => !category.active);

  const renderRow = (category) => {
    const info = usage.get(category.id) || { count: 0, total: 0 };
    return (
      <li key={category.id} className="category-item">
        <span className={`icon-badge ${category.active ? 'tone-blue' : 'tone-muted'}`}><Tags size={16} aria-hidden="true" /></span>
        <span className="recent-text">
          <span className="recent-title">
            {category.name}
            {category.isDefault && <span className="chip chip-muted">Default</span>}
          </span>
          <span className="recent-meta">
            {info.count === 0 ? 'No expenses yet' : `${info.count} daily ${info.count === 1 ? 'total' : 'totals'} · ${formatCurrency(info.total)} spent`}
          </span>
        </span>
        <div className="row-actions">
          <Button variant="ghost" size="sm" icon={Pencil} onClick={() => setModal({ category })}
            aria-label={`Rename ${category.name}`}>Rename</Button>
          {category.active ? (
            <Button variant="ghost" size="sm" icon={EyeOff} onClick={() => setCategoryActive(category.id, false)}
              aria-label={`Deactivate ${category.name}`}>Deactivate</Button>
          ) : (
            <Button variant="ghost" size="sm" icon={Eye} onClick={() => setCategoryActive(category.id, true)}
              aria-label={`Activate ${category.name}`}>Activate</Button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="page-stack">
      <PageHeader description="Organize your expenses. Deactivating a category keeps all of its past expenses.">
        <Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add category</Button>
      </PageHeader>

      <section className="glass-card">
        <h3 className="card-title">Active categories</h3>
        <p className="card-subtitle">Available when adding new expenses</p>
        {active.length === 0 ? (
          <EmptyState icon={Tags} title="No active categories" message="Activate a category or add a new one to record expenses." />
        ) : (
          <ul className="category-list">{active.map(renderRow)}</ul>
        )}
      </section>

      <section className="glass-card">
        <h3 className="card-title">Inactive categories</h3>
        <p className="card-subtitle">Hidden from the expense form. Their history stays in your transactions and reports.</p>
        {inactive.length === 0 ? (
          <p className="muted-text">No inactive categories.</p>
        ) : (
          <ul className="category-list">{inactive.map(renderRow)}</ul>
        )}
      </section>

      {modal && (
        <Modal title={modal.category ? 'Rename category' : 'Add category'} onClose={() => setModal(null)} size="sm">
          <CategoryForm initial={modal.category} onCancel={() => setModal(null)}
            onSubmit={(name) => {
              const result = modal.category ? renameCategory(modal.category.id, name) : addCategory(name);
              if (result.ok) setModal(null);
              return result;
            }} />
        </Modal>
      )}
    </div>
  );
}
