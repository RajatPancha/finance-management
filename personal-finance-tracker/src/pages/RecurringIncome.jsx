import { useMemo, useState } from 'react';
import { CalendarClock, Pause, Pencil, Play, Plus, Repeat, Trash2 } from 'lucide-react';
import { useFinance } from '../hooks/useFinance.js';
import PageHeader from '../components/common/PageHeader.jsx';
import Button from '../components/common/Button.jsx';
import Modal from '../components/common/Modal.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import RecurringIncomeForm from '../components/recurring-income/RecurringIncomeForm.jsx';
import { getNextOccurrence, getUpcomingIncome } from '../utils/recurring.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate, getToday } from '../utils/dateUtils.js';

// Rough monthly value of a schedule, used only for the summary figure.
function monthlyEquivalent(schedule) {
  if (schedule.frequency === 'Weekly') return (schedule.amount * 52) / 12;
  if (schedule.frequency === 'Yearly') return schedule.amount / 12;
  return schedule.amount;
}

export default function RecurringIncome() {
  const { recurringIncome, addRecurring, updateRecurring, pauseRecurring, resumeRecurring, deleteRecurring } = useFinance();
  const [modal, setModal] = useState(null);
  const [toDelete, setToDelete] = useState(null);

  const today = getToday();
  const upcoming = useMemo(() => getUpcomingIncome(recurringIncome, today, 90, 8), [recurringIncome, today]);
  const activeSchedules = recurringIncome.filter((item) => item.status === 'Active');
  const estimatedMonthly = activeSchedules.reduce((sum, item) => sum + monthlyEquivalent(item), 0);

  const handleSubmit = (values) => {
    if (!modal.record) {
      addRecurring(values);
    } else {
      const { status, ...changes } = values;
      updateRecurring(modal.record.id, changes);
      if (status !== modal.record.status) {
        if (status === 'Paused') pauseRecurring(modal.record.id);
        else resumeRecurring(modal.record.id);
      }
    }
    setModal(null);
  };

  return (
    <div className="page-stack">
      <PageHeader description="Schedules that create income automatically when the app is opened.">
        <Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add schedule</Button>
      </PageHeader>

      <section className="grid-3">
        <div className="glass-card stat"><span className="stat-label">Active schedules</span><span className="stat-value">{activeSchedules.length}</span><span className="stat-hint">{recurringIncome.length - activeSchedules.length} paused</span></div>
        <div className="glass-card stat"><span className="stat-label">Estimated monthly value</span><span className="stat-value amount-income">{formatCurrency(Math.round(estimatedMonthly))}</span><span className="stat-hint">Active schedules only</span></div>
        <div className="glass-card stat"><span className="stat-label">Next payment</span><span className="stat-value">{upcoming[0] ? formatDate(upcoming[0].date) : 'None'}</span>{upcoming[0] && <span className="stat-hint">{upcoming[0].description}</span>}</div>
      </section>

      <p className="form-note form-note-info">
        <CalendarClock size={16} aria-hidden="true" />
        <span>
          This is a browser-only app, so due income is created when you open it (or return to the tab).
          Nothing is generated while the browser is closed; missed payments are added the next time you open the app.
        </span>
      </p>

      <section className="glass-card">
        <h3 className="card-title">Upcoming income</h3>
        <p className="card-subtitle">Next 90 days from active schedules</p>
        {upcoming.length === 0 ? (
          <EmptyState icon={CalendarClock} title="Nothing scheduled" message="Active schedules with a future payment date will appear here." />
        ) : (
          <ul className="recent-list">
            {upcoming.map((item) => (
              <li key={item.key} className="recent-item">
                <span className="icon-badge tone-teal"><Repeat size={16} aria-hidden="true" /></span>
                <span className="recent-text">
                  <span className="recent-title">{item.description}</span>
                  <span className="recent-meta">{formatDate(item.date)} · {item.frequency} · {item.source}</span>
                </span>
                <span className="amount amount-income">+{formatCurrency(item.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="glass-card">
        <h3 className="card-title">All schedules</h3>
        {recurringIncome.length === 0 ? (
          <EmptyState icon={Repeat} title="No recurring income yet"
            message="Add a schedule for a salary, rent or any payment that repeats."
            action={<Button variant="primary" icon={Plus} onClick={() => setModal({})}>Add schedule</Button>} />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Description</th><th>Frequency</th><th>Start</th><th>End</th><th>Next payment</th>
                  <th>Status</th><th className="align-right">Amount</th><th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recurringIncome.map((item) => {
                  const next = item.status === 'Active' ? getNextOccurrence(item, today) : null;
                  return (
                    <tr key={item.id}>
                      <td data-label="Description">
                        <div className="cell-main">
                          <span className="cell-title">{item.description}</span>
                          <span className="cell-sub">{item.source}</span>
                        </div>
                      </td>
                      <td data-label="Frequency">{item.frequency}</td>
                      <td data-label="Start">{formatDate(item.startDate)}</td>
                      <td data-label="End">{item.endDate ? formatDate(item.endDate) : 'No end date'}</td>
                      <td data-label="Next payment">{next ? formatDate(next) : item.status === 'Paused' ? 'Paused' : 'Finished'}</td>
                      <td data-label="Status">
                        <span className={`chip ${item.status === 'Active' ? 'chip-income' : 'chip-muted'}`}>{item.status}</span>
                      </td>
                      <td data-label="Amount" className="align-right"><span className="amount amount-income">{formatCurrency(item.amount)}</span></td>
                      <td data-label="Actions" className="align-right">
                        <div className="row-actions">
                          {item.status === 'Active' ? (
                            <Button variant="ghost" size="sm" icon={Pause} iconOnly title="Pause schedule"
                              aria-label={`Pause ${item.description}`} onClick={() => pauseRecurring(item.id)} />
                          ) : (
                            <Button variant="ghost" size="sm" icon={Play} iconOnly title="Reactivate schedule"
                              aria-label={`Reactivate ${item.description}`} onClick={() => resumeRecurring(item.id)} />
                          )}
                          <Button variant="ghost" size="sm" icon={Pencil} iconOnly title="Edit"
                            aria-label={`Edit ${item.description}`} onClick={() => setModal({ record: item })} />
                          <Button variant="ghost" size="sm" icon={Trash2} iconOnly title="Delete"
                            aria-label={`Delete ${item.description}`} onClick={() => setToDelete(item)} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {modal && (
        <Modal title={modal.record ? 'Edit recurring income' : 'Add recurring income'} onClose={() => setModal(null)}>
          <RecurringIncomeForm initial={modal.record} onCancel={() => setModal(null)} onSubmit={handleSubmit} />
        </Modal>
      )}
      {toDelete && (
        <ConfirmDialog title="Delete this schedule?" confirmLabel="Delete schedule"
          message={`"${toDelete.description}" will stop generating income. Income that was already created stays in your Income list.`}
          onCancel={() => setToDelete(null)}
          onConfirm={() => { deleteRecurring(toDelete.id); setToDelete(null); }} />
      )}
    </div>
  );
}
