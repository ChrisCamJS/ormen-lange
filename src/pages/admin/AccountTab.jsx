import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/toastStore';
import { apiClient } from '../../services/api';

export default function AccountTab() {
  const { user, setUser } = useAuth();
  const { addToast } = useToast();

  const [username, setUsername] = useState(user?.username || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword && newPassword !== confirmPassword) {
      addToast('New passwords do not match.', 'error');
      return;
    }

    setSaving(true);
    try {
      const res = await apiClient.put('/admin/account', {
        username,
        currentPassword,
        newPassword: newPassword || null,
      });
      setUser(res.user);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      addToast('Account credentials updated!', 'success');
    } catch (err) {
      addToast(err.message || 'Could not update credentials.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="text-xl font-bold text-text-main">Account &amp; Security</h2>
      <p className="mt-1 text-sm text-text-muted">
        Update your admin username or password. Your current password is required to save changes.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-2xl border border-border bg-surface p-6 shadow-sm space-y-4"
      >
        <div>
          <label htmlFor="acct-username" className="block text-sm font-medium text-text-main mb-1.5">
            Username
          </label>
          <input
            id="acct-username"
            type="text"
            required
            minLength={3}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main"
          />
        </div>

        <div>
          <label htmlFor="acct-current" className="block text-sm font-medium text-text-main mb-1.5">
            Current Password
          </label>
          <input
            id="acct-current"
            type="password"
            required
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main"
          />
        </div>

        <div>
          <label htmlFor="acct-new" className="block text-sm font-medium text-text-main mb-1.5">
            New Password <span className="text-text-muted font-normal">(optional, min 8 chars)</span>
          </label>
          <input
            id="acct-new"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main"
          />
        </div>

        <div>
          <label htmlFor="acct-confirm" className="block text-sm font-medium text-text-main mb-1.5">
            Confirm New Password
          </label>
          <input
            id="acct-confirm"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
        >
          {saving ? 'Updating…' : 'Update Credentials'}
        </button>
      </form>
    </div>
  );
}
