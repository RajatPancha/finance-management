import { useState } from 'react';
import { Info } from 'lucide-react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { useFinance } from '../../hooks/useFinance.js';
import { getToday, isValidISODate } from '../../utils/dateUtils.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

/**
 * Add / edit form for a daily category expense total.
 * Adding an amount to a category + date that already has a record adds to it.
 */
export default function ExpenseForm({ initial, onSubmit, onCancel }) {
  const { expenses, categories, activeCategories } = useFinance();
  const [values, setValues] = useState({
    amount: initial?.amount ?? '',
    categoryId: initial?.categoryId ?? '',
    date: initial?.date ?? getToday(),
    description: initial?.description ?? '',
    notes: initial?.notes ?? '',
  });
  const [errors, setErrors] = useState({});

  // Only active categories can be chosen. When editing an old record whose
  // category was deactivated, keep that category in the list so it still shows.
  const options = [...activeCategories];
  if (initial) {
    const current = categories.find((category) => category.id === initial.categoryId);
    if (current && !current.active) options.push(current);
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  // Is there already a total for this category and date (other than the one being edited)?
  const existing = expenses.find(
    (item) =>
      item.id !== initial?.id && item.categoryId === values.categoryId && item.date === values.date,
  );
  const enteredAmount = Number(values.amount);
  const hasAmount = Number.isFinite(enteredAmount) && enteredAmount > 0;

  const validate = () => {
    const found = {};
    if (values.amount === '' || !Number.isFinite(enteredAmount)) found.amount = 'Enter an amount.';
    else if (enteredAmount <= 0) found.amount = 'Amount must be greater than zero.';
    else if (enteredAmount > 1000000000) found.amount = 'Amount is too large.';
    if (!values.categoryId) found.categoryId = 'Choose a category.';
    if (!isValidISODate(values.date)) found.date = 'Choose a valid date.';
    return found;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({
      amount: Math.round(enteredAmount * 100) / 100,
      categoryId: values.categoryId,
      date: values.date,
      description: values.description.trim(),
      notes: values.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <div className="form-row">
        <Input label={initial ? 'Daily total (NPR)' : 'Amount (NPR)'} name="amount" type="number"
          inputMode="decimal" step="0.01" min="0" value={values.amount} onChange={handleChange}
          placeholder="0" error={errors.amount} required />
        <Input label="Date" name="date" type="date" value={values.date} onChange={handleChange}
          error={errors.date} required />
      </div>
      <Input label="Category" name="categoryId" as="select" value={values.categoryId}
        onChange={handleChange} error={errors.categoryId} required>
        <option value="">Choose a category</option>
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}{category.active ? '' : ' (inactive)'}
          </option>
        ))}
      </Input>

      {existing && hasAmount ? (
        <p className="form-note form-note-info">
          <Info size={16} aria-hidden="true" />
          <span>
            This category already has {formatCurrency(existing.amount)} on this date. Saving will
            make the daily total {formatCurrency(existing.amount + enteredAmount)}.
          </span>
        </p>
      ) : (
        <p className="form-note">
          <Info size={16} aria-hidden="true" />
          <span>
            {initial
              ? 'Editing replaces the daily total for this category.'
              : 'One total is kept per category per day. Adding to the same category and date increases that total.'}
          </span>
        </p>
      )}

      <Input label="Description (optional)" name="description" value={values.description}
        onChange={handleChange} placeholder="e.g. Lunch and groceries" />
      <Input label="Notes (optional)" name="notes" as="textarea" rows={2} value={values.notes}
        onChange={handleChange} />
      <div className="form-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">{initial ? 'Save changes' : 'Add expense'}</Button>
      </div>
    </form>
  );
}
