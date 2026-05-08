// src/components/ui/Input.jsx

export default function Input({
  label,
  error,
  hint,
  icon,
  type = 'text',
  className = '',
  ...props
}) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
            {icon}
          </span>
        )}
        <input
          type={type}
          className={[
            'w-full rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]',
            'text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
            'px-3 py-2.5 text-sm transition-all duration-200 outline-none',
            'focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error ? 'border-[var(--danger)]' : '',
            icon ? 'pl-10' : '',
            className,
          ].join(' ')}
          {...props}
        />
      </div>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
      {hint && !error && <p className="text-xs text-[var(--text-muted)]">{hint}</p>}
    </div>
  );
}

export function Textarea({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <textarea
        className={[
          'w-full rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]',
          'text-[var(--text-primary)] placeholder:text-[var(--text-muted)]',
          'px-3 py-2.5 text-sm transition-all duration-200 outline-none resize-none',
          'focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]',
          error ? 'border-[var(--danger)]' : '',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
    </div>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text-secondary)]">
          {label}
        </label>
      )}
      <select
        className={[
          'w-full rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)]',
          'text-[var(--text-primary)] px-3 py-2.5 text-sm transition-all duration-200',
          'outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-glow)]',
          'disabled:opacity-50 cursor-pointer',
          error ? 'border-[var(--danger)]' : '',
          className,
        ].join(' ')}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs text-[var(--danger)]">{error}</p>}
    </div>
  );
}