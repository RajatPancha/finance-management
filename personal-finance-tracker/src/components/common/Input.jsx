import { useId } from 'react';

/**
 * Labelled form field with an error message.
 * Use `as="select"` or `as="textarea"` for other control types.
 */
export default function Input({ label, error, hint, as = 'input', className = '', children, ...rest }) {
  const id = useId();
  const Control = as;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className={`field ${error ? 'field-invalid' : ''} ${className}`}>
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
          {rest.required && <span className="field-required" aria-hidden="true"> *</span>}
        </label>
      )}
      <Control
        id={id}
        className="field-control"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={describedBy}
        {...rest}
      >
        {children}
      </Control>
      {error ? (
        <p id={`${id}-error`} className="field-error" role="alert">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="field-hint">{hint}</p>
      ) : null}
    </div>
  );
}
