// src/components/ui/Spinner.jsx

export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div
      className={[
        'rounded-full border-2 border-[(--border)] border-t-[(--accent)] animate-spin',
        sizes[size] || sizes.md,
        className,
      ].join(' ')}
    />
  );
}

export function FullPageSpinner() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[(--bg-base)]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-2 border-[(--border)] border-t-[(--accent)] animate-spin" />
        <p className="text-[(--text-muted)] text-sm">Loading...</p>
      </div>
    </div>
  );
}