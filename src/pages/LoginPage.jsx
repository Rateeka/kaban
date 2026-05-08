// src/pages/LoginPage.jsx

import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Zap } from 'lucide-react';
import { 
  loginUser, 
  getUserProfile, 
  loginWithGoogle, 
  loginWithGoogleRedirect,
  handleAuthRedirectResult 
} from '../services/authService';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import AuthLayout from '../components/AuthLayout';
import { friendlyError } from '../utils/errors';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { setUserProfile } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function checkRedirect() {
      try {
        const result = await handleAuthRedirectResult();
        if (result) {
          const { profile } = result;
          if (profile) setUserProfile(profile);
          navigate('/dashboard');
        }
      } catch (err) {
        console.error("Redirect auth error:", err);
        setError(friendlyError(err));
      }
    }
    checkRedirect();
  }, [navigate, setUserProfile]);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await loginUser(form.email, form.password);
      // Fetch and set profile manually to speed up transition
      const profile = await getUserProfile(user.uid);
      if (profile) setUserProfile(profile);
      navigate('/dashboard');
    } catch (err) {
      console.error("Login error:", err);
      setError(friendlyError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setLoading(true);
    try {
      const { profile } = await loginWithGoogle();
      if (profile) setUserProfile(profile);
      navigate('/dashboard');
    } catch (err) {
      console.error("Google login error:", err);
      if (err.code === 'auth/popup-blocked') {
        // If popup is blocked, try redirect flow
        try {
          await loginWithGoogleRedirect();
        } catch (redirErr) {
          setError(friendlyError(redirErr));
          setLoading(false);
        }
      } else {
        setError(friendlyError(err));
        setLoading(false);
      }
    }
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
          Welcome back
        </h1>
        <p className="text-[var(--text-muted)] mb-8">Sign in to your workspace</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            icon={<Mail size={16} />}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            icon={<Lock size={16} />}
            required
          />

          {error && (
            <div className="px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-[var(--danger)]">
              {error}
            </div>
          )}

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
            >
              Forgot password?
            </Link>
          </div>

          <Button type="submit" loading={loading} fullWidth size="lg">
            Sign In
          </Button>

          <div className="relative flex items-center py-4">
            <div className="flex-grow border-t border-[var(--border)]"></div>
            <span className="flex-shrink-0 mx-4 text-xs text-[var(--text-muted)] uppercase tracking-wider">Or</span>
            <div className="flex-grow border-t border-[var(--border)]"></div>
          </div>

          <Button 
            type="button" 
            variant="secondary" 
            onClick={handleGoogleLogin} 
            disabled={loading} 
            fullWidth 
            size="lg"
            className="flex items-center gap-2"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
          No account?{' '}
          <Link to="/signup" className="text-[var(--accent)] hover:underline font-medium">
            Create one
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}