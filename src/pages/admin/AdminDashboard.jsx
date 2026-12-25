import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import SEO from '../../components/SEO/SEO';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useContent } from '../../context/ContentContext';
import { useToast } from '../../context/toastStore';
import ThemeTab from './ThemeTab';
import ContentTab from './ContentTab';
import AccountTab from './AccountTab';
import MessagesTab from './MessagesTab';

const TABS = [
  { id: 'messages', label: 'Inbox' },
  { id: 'content', label: 'Content & Images' },
  { id: 'theme', label: 'Color Scheme' },
  { id: 'account', label: 'Account' },
];

export default function AdminDashboard() {
  const { user, isAuthenticated, checking, logout } = useAuth();
  const { isDark, toggleMode } = useTheme();
  const { content } = useContent();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('messages');

  if (checking) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    addToast('Signed out.', 'info');
  };

  return (
    <>
      <SEO title="Admin Dashboard" noIndex />
      <div className="min-h-screen bg-body text-text-main flex flex-col">
        {/* Top Admin Bar */}
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="h-8 w-8 shrink-0 rounded-lg bg-primary text-white text-sm font-extrabold flex items-center justify-center">
              {content.brand.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-text-main truncate">Admin Dashboard</p>
              <p className="text-xs text-text-muted truncate">Signed in as {user?.username}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleMode}
              className="px-3 py-1.5 rounded-lg border border-border bg-surface-alt text-xs font-medium hover:border-primary transition-colors cursor-pointer"
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
            <Link
              to="/"
              className="px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-main hover:border-primary transition-colors"
            >
              View Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 transition-colors cursor-pointer"
            >
              Log Out
            </button>
          </div>
        </header>

        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1">
          {/* Default password security reminder */}
          {user?.must_change_password && (
            <div
              role="alert"
              className="mb-6 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
            >
              <p className="text-text-main">
                <strong>Security reminder:</strong> You are still using the default demo password. Please update it before going live.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab('account')}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-semibold hover:bg-amber-400 cursor-pointer"
              >
                Change Password
              </button>
            </div>
          )}

          {/* Tab Bar */}
          <nav aria-label="Dashboard sections" className="flex flex-wrap gap-2 border-b border-border pb-3 mb-6">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface border border-border text-text-muted hover:text-text-main hover:border-primary/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Active panel */}
          {activeTab === 'messages' && <MessagesTab />}
          {activeTab === 'content' && <ContentTab />}
          {activeTab === 'theme' && <ThemeTab />}
          {activeTab === 'account' && <AccountTab />}
        </div>
      </div>
    </>
  );
}
