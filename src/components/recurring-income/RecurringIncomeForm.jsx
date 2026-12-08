import { useState } from 'react';
import { Info } from 'lucide-react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import { FREQUENCIES } from '../../utils/recurring.js';
import { getToday, isValidISODate } from '../../utils/dateUtils.js';

/** Add / edit form for a recurring income schedule. */
export default function RecurringIncomeForm({ initial, onSubmit, onCancel }) {
  const [values, setValues] = useState({
    description: initial?.description ?? '',
    amount: initial?.amount ?? '',
    source: initial?.source ?? '',
    frequency: initial?.frequency ?? 'Monthly',
    startDate: initial?.startDate ?? getToday(),
    endDate: initial?.endDate ?? '',
    status: initial?.status ?? 'Active',
  });
  const [errors, setErrors] = useState({});

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const found = {};
    const amount = Number(values.amount);
    if (!values.description.trim()) found.description = 'Enter a description.';
    if (values.amount === '' || !Number.isFinite(amount)) found.amount = 'Enter an amount.';
    else if (amount <= 0) found.amount = 'Amount must be greater than zero.';
    else if (amount > 1000000000) found.amount = 'Amount is too large.';
    if (!values.source.trim()) found.source = 'Enter the income source.';
    if (!isValidISODate(values.startDate)) found.startDate = 'Choose a valid start date.';
    if (values.endDate) {
      if (!isValidISODate(values.endDate)) found.endDate = 'Choose a valid end date.';
      else if (isValidISODate(values.startDate) && values.endDate < values.startDate) {
        found.endDate = 'End date cannot be before the start date.';
      }
    }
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
      frequency: values.frequency,
      startDate: values.startDate,
      endDate: values.endDate,
      status: values.status,
    });
  };

  const startsInPast = isValidISODate(values.startDate) && values.startDate < getToday();

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <Input label="Description" name="description" value={values.description} onChange={handleChange}
        placeholder="e.g. Monthly salary" error={errors.description} required />
      <div className="form-row">
        <Input label="Amount (NPR)" name="amount" type="number" inputMode="decimal" step="0.01" min="0"
          value={values.amount} onChange={handleChange} placeholder="0" error={errors.amount} required />
        <Input label="Source" name="source" value={values.source} onChange={handleChange}
          placeholder="e.g. Employer" error={errors.source} required />
      </div>
      <div className="form-row">
        <Input label="Frequency" name="frequency" as="select" value={values.frequency} onChange={handleChange}>
          {FREQUENCIES.map((frequency) => <option key={frequency} value={frequency}>{frequency}</option>)}
        </Input>
        <Input label="Status" name="status" as="select" value={values.status} onChange={handleChange}>
          <option value="Active">Active</option>
          <option value="Paused">Paused</option>
        </Input>
      </div>
      <div className="form-row">
        <Input label="Start date" name="startDate" type="date" value={values.startDate}
          onChange={handleChange} error={errors.startDate} required />
        <Input label="End date (optional)" name="endDate" type="date" value={values.endDate}
          onChange={handleChange} error={errors.endDate} />
      </div>
      <p className="form-note">
        <Info size={16} aria-hidden="true" />
        <span>
          {startsInPast && values.status === 'Active' && !initial
            ? 'The start date is in the past, so income for dates that have already passed will be created when you save. '
            : ''}
          Income is generated when the app is opened. It does not run while the browser is closed.
        </span>
      </p>
      <div className="form-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">{initial ? 'Save changes' : 'Add schedule'}</Button>
      </div>
    </form>
  );
}
