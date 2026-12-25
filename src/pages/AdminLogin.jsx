import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import SEO from '../components/SEO/SEO';
import { useAuth } from '../context/AuthContext';
import { useContent } from '../context/ContentContext';
import { useToast } from '../context/toastStore';

export default function AdminLogin() {
  const { isAuthenticated, checking, login } = useAuth();
  const { content } = useContent();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!checking && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await login(username, password);
      addToast('Welcome back!', 'success');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign-in failed. Please verify the PHP API is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Admin Login" noIndex />
      <section className="max-w-md mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 shadow-lg">
          <div className="text-center mb-6">
            <div className="mx-auto h-11 w-11 rounded-xl bg-primary text-white font-extrabold flex items-center justify-center text-lg shadow-sm">
              {content.brand.name.charAt(0).toUpperCase()}
            </div>
            <h1 className="mt-4 text-2xl font-bold text-text-main">Admin Sign In</h1>
            <p className="mt-1 text-sm text-text-muted">{content.brand.name}</p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-600 dark:text-rose-400"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-username" className="block text-sm font-medium text-text-main mb-1.5">
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-text-main mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 pr-16 text-sm text-text-main focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-text-muted hover:text-text-main cursor-pointer px-1.5 py-1"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-text-muted">
            Demo default: <code className="font-mono text-text-main">admin</code> /{' '}
            <code className="font-mono text-text-main">changeme123</code>
          </p>

          <div className="mt-4 pt-4 border-t border-border text-center">
            <Link to="/" className="text-xs font-medium text-primary hover:underline">
              ← Back to live site
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
