import { useEffect, useRef } from 'react';
import { Button } from './ui.jsx';

/** Accessible confirmation dialog built on the native <dialog> element. */
export default function ConfirmModal({ open, title, text, confirmLabel = 'Delete', loading, onConfirm, onCancel }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!loading) onCancel();
      }}
      className="w-[min(92vw,26rem)] rounded-2xl p-0 shadow-lift backdrop:bg-stone-900/50 backdrop:backdrop-blur-sm"
      aria-labelledby="confirm-title"
    >
      <div className="p-6">
        <h2 id="confirm-title" className="font-display text-lg font-semibold text-stone-900">{title}</h2>
        <p className="mt-2 text-stone-600">{text}</p>
        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>Cancel</Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
        </div>
      </div>
    </dialog>
  );
}
