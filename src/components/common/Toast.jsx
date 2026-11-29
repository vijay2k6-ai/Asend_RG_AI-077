import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, ShieldAlert, X, Info } from 'lucide-react';

const ICONS = {
  safe:    <CheckCircle2 size={18} />,
  suspicious: <AlertTriangle size={18} />,
  fraud:   <ShieldAlert size={18} />,
  info:    <Info size={18} />,
  error:   <ShieldAlert size={18} />
};

/**
 * Toast notification component.
 * Props:
 *   toast  — { id, message, type: 'safe'|'suspicious'|'fraud'|'info'|'error', score? }
 *   onDismiss(id) — callback to remove from list
 */
export function Toast({ toast, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div className={`toast toast-${toast.type}`} role="alert" aria-live="assertive">
      <span className="toast-icon">{ICONS[toast.type] ?? ICONS.info}</span>
      <span className="toast-message">{toast.message}</span>
      <button
        type="button"
        className="toast-close"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <X size={14} />
      </button>
    </div>
  );
}

/**
 * ToastContainer — fixed bottom-right stack.
 * Props:
 *   toasts   — array of toast objects
 *   onDismiss(id) — dismiss handler
 */
export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container" aria-label="Notifications">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
