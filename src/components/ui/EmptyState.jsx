// src/components/ui/EmptyState.jsx

export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      {icon && (
        <div className="mb-4 p-4 rounded-2xl bg-[var(--bg-elevated)] text-[var(--text-muted)]">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-semibold text-[var(--text-primary)] font-display mb-1">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-[var(--text-muted)] mb-6 max-w-sm">{description}</p>
      )}
      {action}
    </div>
  );
}