import { useState } from 'react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { useFinance } from '../../hooks/useFinance.js';
import { getToday, isValidISODate } from '../../utils/dateUtils.js';

const SUGGESTED_SOURCES = ['Salary', 'Freelance', 'Business', 'Tutoring', 'Gift', 'Interest', 'Other'];

/** Add / edit form for one income record. */
export default function IncomeForm({ initial, onSubmit, onCancel }) {
  const { income } = useFinance();
  const [values, setValues] = useState({
    description: initial?.description ?? '',
    amount: initial?.amount ?? '',
    source: initial?.source ?? '',
    date: initial?.date ?? getToday(),
    notes: initial?.notes ?? '',
  });
  const [errors, setErrors] = useState({});

  // Suggest sources the user has already used, plus a few common ones.
  const sourceOptions = [...new Set([...income.map((item) => item.source), ...SUGGESTED_SOURCES])];

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const found = {};
    if (!values.description.trim()) found.description = 'Enter a description.';
    const amount = Number(values.amount);
    if (values.amount === '' || !Number.isFinite(amount)) found.amount = 'Enter an amount.';
    else if (amount <= 0) found.amount = 'Amount must be greater than zero.';
    else if (amount > 1000000000) found.amount = 'Amount is too large.';
    if (!values.source.trim()) found.source = 'Enter the income source.';
    if (!isValidISODate(values.date)) found.date = 'Choose a valid date.';
    return found;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    onSubmit({
      description: values.description.trim(),
      amount: Math.round(Number(values.amount) * 100) / 100,
      source: values.source.trim(),
      date: values.date,
      notes: values.notes.trim(),
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <Input label="Description" name="description" value={values.description} onChange={handleChange}
        placeholder="e.g. Website project payment" error={errors.description} required />
      <div className="form-row">
        <Input label="Amount (NPR)" name="amount" type="number" inputMode="decimal" step="0.01" min="0"
          value={values.amount} onChange={handleChange} placeholder="0" error={errors.amount} required />
        <Input label="Date" name="date" type="date" value={values.date} onChange={handleChange}
          error={errors.date} required />
      </div>
      <Input label="Source" name="source" list="income-source-options" value={values.source}
        onChange={handleChange} placeholder="e.g. Salary, Freelance" error={errors.source} required />
      <datalist id="income-source-options">
        {sourceOptions.map((source) => <option key={source} value={source} />)}
      </datalist>
      <Input label="Notes (optional)" name="notes" as="textarea" rows={3} value={values.notes}
        onChange={handleChange} />
      <div className="form-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">{initial ? 'Save changes' : 'Add income'}</Button>
      </div>
    </form>
  );
}
