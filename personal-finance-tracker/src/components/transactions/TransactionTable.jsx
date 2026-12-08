import { useState } from 'react';
import { Pencil, Repeat, Trash2 } from 'lucide-react';
import Button from '../common/Button.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { formatDate } from '../../utils/dateUtils.js';

const PAGE_SIZE = 50;

/**
 * Table of transactions (rows come from buildTransactions()).
 * On small screens each row becomes a stacked card.
 */
export default function TransactionTable({ rows, onEdit, onDelete, showType = true, labelHeader = 'Category / Source' }) {
  const [limit, setLimit] = useState(PAGE_SIZE);
  const visible = rows.slice(0, limit);

  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Description</th>
              <th>{labelHeader}</th>
              {showType && <th>Type</th>}
              <th className="align-right">Amount</th>
              <th className="align-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className={`row-${row.type}`}>
                <td data-label="Date">{formatDate(row.date)}</td>
                <td data-label="Description">
                  <div className="cell-main">
                    <span className="cell-title">
                      {row.description}
                      {row.isRecurring && <span className="chip chip-recurring" title="Generated from a recurring schedule"><Repeat size={11} aria-hidden="true" /> Recurring</span>}
                    </span>
                    {row.notes && <span className="cell-sub">{row.notes}</span>}
                  </div>
                </td>
                <td data-label={labelHeader}>{row.label}</td>
                {showType && (
                  <td data-label="Type">
                    <span className={`chip ${row.type === 'income' ? 'chip-income' : 'chip-expense'}`}>
                      {row.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                  </td>
                )}
                <td data-label="Amount" className="align-right">
                  <span className={`amount ${row.type === 'income' ? 'amount-income' : 'amount-expense'}`}>
                    {row.type === 'income' ? '+' : '-'}{formatCurrency(row.amount)}
                  </span>
                </td>
                <td data-label="Actions" className="align-right">
                  <div className="row-actions">
                    <Button variant="ghost" size="sm" icon={Pencil} iconOnly onClick={() => onEdit(row)}
                      aria-label={`Edit ${row.description}`} title="Edit" />
                    <Button variant="ghost" size="sm" icon={Trash2} iconOnly onClick={() => onDelete(row)}
                      aria-label={`Delete ${row.description}`} title="Delete" />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <div className="table-more">
          <span>Showing {visible.length} of {rows.length}</span>
          <Button size="sm" onClick={() => setLimit((current) => current + PAGE_SIZE)}>Show more</Button>
        </div>
      )}
    </>
  );
}
