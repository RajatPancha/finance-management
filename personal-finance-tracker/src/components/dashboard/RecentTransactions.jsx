import { Link } from 'react-router-dom';
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';
import EmptyState from '../common/EmptyState.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/dateUtils.js';

/** Compact list of the latest transactions. `transactions` come from buildTransactions(). */
export default function RecentTransactions({ transactions }) {
  if (transactions.length === 0) {
    return <EmptyState icon={ArrowLeftRight} title="No transactions yet" message="Add income or an expense to get started." />;
  }

  return (
    <>
      <ul className="recent-list">
        {transactions.map((item) => (
          <li key={item.id} className="recent-item">
            <span className={`icon-badge ${item.type === 'income' ? 'tone-teal' : 'tone-coral'}`}>
              {item.type === 'income' ? <ArrowDownLeft size={16} aria-hidden="true" /> : <ArrowUpRight size={16} aria-hidden="true" />}
            </span>
            <span className="recent-text">
              <span className="recent-title">{item.description}</span>
              <span className="recent-meta">{item.label} · {formatDate(item.date)}</span>
            </span>
            <span className={`amount ${item.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
              {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
            </span>
          </li>
        ))}
      </ul>
      <Link to="/transactions" className="text-link">View all transactions</Link>
    </>
  );
}
