import { AlertTriangle, Loader2, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STATUS_META } from '../lib/format.js';

const BUTTON_STYLES = {
  primary: 'bg-forest-700 text-white hover:bg-forest-800 active:bg-forest-900 shadow-sm',
  secondary: 'bg-white text-forest-800 ring-1 ring-inset ring-stone-300 hover:bg-forest-50 active:bg-forest-100',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800',
  ghost: 'text-stone-700 hover:bg-stone-100 active:bg-stone-200',
};

const base =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest-600 ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

export function Button({ variant = 'primary', loading = false, className = '', children, ...props }) {
  return (
    <button className={`${base} ${BUTTON_STYLES[variant]} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant = 'primary', className = '', ...props }) {
  return <Link className={`${base} ${BUTTON_STYLES[variant]} ${className}`} {...props} />;
}

export function Card({ className = '', ...props }) {
  return <div className={`rounded-2xl bg-white shadow-soft ring-1 ring-stone-900/5 ${className}`} {...props} />;
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-stone-200/80 ${className}`} aria-hidden="true" />;
}

export function StatusBadge({ status, className = '' }) {
  const meta = STATUS_META[status] || STATUS_META.uncertain;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ring-1 ring-inset ${meta.tone} ${className}`}>
      {meta.label}
    </span>
  );
}

export function ConfidenceBar({ value, status }) {
  const meta = STATUS_META[status] || STATUS_META.uncertain;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm">
        <span className="text-stone-600">How sure the AI is</span>
        <span className="font-semibold text-stone-900">{value}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-stone-200" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label="Confidence">
        <div className={`h-full rounded-full ${meta.bar} transition-all duration-700`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && (
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-forest-50 text-forest-700">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
      )}
      <h3 className="font-display text-lg font-semibold text-stone-900">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-stone-600">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <Card className="flex flex-col items-center px-6 py-10 text-center" role="alert">
      <span className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-red-50 text-red-600">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="max-w-sm font-medium text-stone-800">{message}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" /> Try again
        </Button>
      )}
    </Card>
  );
}

export function Field({ label, id, error, hint, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium text-stone-800">{label}</label>
      <input
        id={id}
        className={`block min-h-[48px] w-full rounded-xl border bg-white px-4 text-base outline-none transition placeholder:text-stone-400 focus:ring-4 ${
          error ? 'border-red-400 focus:ring-red-100' : 'border-stone-300 focus:border-forest-600 focus:ring-forest-100'
        }`}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        {...props}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-700">{error}</p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-stone-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-2xl font-bold text-stone-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-stone-600">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
