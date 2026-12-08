import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** Dialog window. Closes with the X button, the Escape key, or a click on the backdrop. */
export default function Modal({ title, onClose, children, size = 'md' }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const handleKey = (event) => {
      if (event.key === 'Escape') onCloseRef.current();
    };
    document.addEventListener('keydown', handleKey);
    document.body.classList.add('modal-open');

    // Move focus into the dialog so keyboard users start inside it.
    const firstField = panelRef.current?.querySelector('input, select, textarea, button:not(.modal-close)');
    (firstField || panelRef.current)?.focus();

    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.classList.remove('modal-open');
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className={`modal modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        ref={panelRef}
      >
        <div className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close dialog">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}
