import { useState } from 'react';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';

/**
 * Add / rename a category. `onSubmit(name)` must return { ok, error }
 * so duplicate names can be reported here.
 */
export default function CategoryForm({ initial, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return setError('Enter a category name.');
    if (trimmed.length > 40) return setError('Use 40 characters or fewer.');
    const result = onSubmit(trimmed);
    if (!result.ok) setError(result.error);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="form">
      <Input label="Category name" value={name} maxLength={60} placeholder="e.g. Education"
        onChange={(event) => { setName(event.target.value); setError(''); }} error={error} required />
      <div className="form-actions">
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary">{initial ? 'Save name' : 'Add category'}</Button>
      </div>
    </form>
  );
}
