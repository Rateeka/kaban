// src/pages/ForgotPasswordPage.jsx

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Zap, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { resetPassword } from '../services/authService';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import AuthLayout from '../components/AuthLayout';
import { friendlyError } from '../utils/errors';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await resetPassword(email);
      setSuccess(true);
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthLayout>
        <div className="text-center animate-fade-in">
          <div className="flex justify-center mb-6">
            <div className="p-3 rounded-full bg-[var(--success)]/10 text-[var(--success)]">
              <CheckCircle2 size={40} />
            </div>
          </div>
          <h1 className="text-2xl font-bold font-display text-[var(--text-primary)] mb-2">
            Check your email
          </h1>
          <p className="text-[var(--text-secondary)] mb-8">
            We've sent a password reset link to <span className="text-[var(--text-primary)] font-medium">{email}</span>.
          </p>
          <Link to="/login">
            <Button fullWidth>Back to Login</Button>
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="animate-fade-in">
        <div className="flex items-center gap-2 mb-8">
          <div className="p-2 rounded-xl bg-[var(--accent-glow)] border border-[var(--accent)]/30">
            <Zap size={20} className="text-[var(--accent)]" />
          </div>
          <span className="text-xl font-bold font-display text-[var(--text-primary)]">Kanban</span>
        </div>

        <h1 className="text-3xl font-bold font-display text-[var(--text-primary)] mb-1">
          Forgot password?
        </h1>
        <p className="text-[var(--text-muted)] mb-8">Enter your email to reset your password</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            icon={<Mail size={16} />}
            required
          />

          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}

          <Button type="submit" loading={loading} fullWidth size="lg" className="mt-2">
            Send Reset Link
          </Button>

          <Link
            to="/login"
            className="flex items-center justify-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors mt-4"
          >
            <ArrowLeft size={16} />
            Back to Login
          </Link>
        </form>
      </div>
    </AuthLayout>
  );
}
