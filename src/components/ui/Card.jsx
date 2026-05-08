// src/components/ui/Card.jsx

export default function Card({ children, className = '', onClick, hover = false }) {
  return (
    <div
      onClick={onClick}
      className={[
        'rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4',
        hover ? 'hover:border-[var(--accent)] hover:bg-[var(--bg-elevated)] cursor-pointer transition-all duration-200' : '',
        className,
      ].join(' ')}
    >
      {children}
    </div>
  );
}