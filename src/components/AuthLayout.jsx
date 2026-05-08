// src/components/AuthLayout.jsx

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'radial-gradient(ellipse at 60% 0%, rgba(108,99,255,0.12) 0%, var(--bg-base) 60%)' }}
    >
      {/* Decorative grid */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div
          className="rounded-2xl border border-[var(--border)] p-8"
          style={{ background: 'rgba(19,22,30,0.8)', backdropFilter: 'blur(20px)' }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
