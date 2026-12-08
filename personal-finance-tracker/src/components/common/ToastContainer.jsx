import { CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { useFinance } from '../../hooks/useFinance.js';

/** Small confirmation messages shown in the bottom corner. */
export default function ToastContainer() {
  const { toasts, dismissToast } = useFinance();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.kind}`}>
          {toast.kind === 'error' ? <AlertTriangle size={17} /> : <CheckCircle2 size={17} />}
          <span>{toast.message}</span>
          <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss message">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
