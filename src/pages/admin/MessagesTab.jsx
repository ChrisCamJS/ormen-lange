import { useState, useEffect } from 'react';
import { apiClient } from '../../services/api';
import { useToast } from '../../context/toastStore';

const STATUS_BADGES = {
  new: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  read: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
  replied: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  archived: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
};

export default function MessagesTab() {
  const { addToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [replyBody, setReplyBody] = useState('');
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    const qs = params.toString();

    apiClient
      .get(`/admin/messages${qs ? `?${qs}` : ''}`)
      .then((res) => {
        if (active) setMessages(res.messages || []);
      })
      .catch((err) => {
        if (active) addToast(err.message || 'Could not load messages.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filterStatus, searchQuery, addToast]);

  const selected = messages.find((m) => m.id === selectedId) || null;

  const handleSelect = async (msg) => {
    setSelectedId(msg.id);
    setReplyBody('');
    if (msg.status === 'new') {
      try {
        await apiClient.patch(`/admin/messages/${msg.id}`, { status: 'read' });
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, status: 'read' } : m))
        );
      } catch {
        // Non-fatal
      }
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await apiClient.patch(`/admin/messages/${id}`, { status });
      setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
      addToast(`Marked as ${status}.`, 'info');
    } catch (err) {
      addToast(err.message || 'Could not update status.', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this submission permanently?')) return;
    try {
      await apiClient.delete(`/admin/messages/${id}`);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedId === id) setSelectedId(null);
      addToast('Message deleted.', 'success');
    } catch (err) {
      addToast(err.message || 'Could not delete message.', 'error');
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!selected || !replyBody.trim()) return;
    setSendingReply(true);
    try {
      const res = await apiClient.post(`/admin/messages/${selected.id}/reply`, {
        subject: `Re: ${selected.subject}`,
        body: replyBody.trim(),
      });
      setMessages((prev) =>
        prev.map((m) =>
          m.id === selected.id
            ? { ...m, status: 'replied', replies: [...(m.replies || []), res.reply] }
            : m
        )
      );
      setReplyBody('');
      if (res.warning) {
        addToast(res.warning, 'warning');
      } else {
        addToast(
          res.sentVia === 'smtp'
            ? 'Reply sent via SMTP!'
            : 'Reply logged to api/data/mail.log (demo mode — configure SMTP to email live).',
          'success'
        );
      }
    } catch (err) {
      addToast(err.message || 'Could not send reply.', 'error');
    } finally {
      setSendingReply(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-text-main">Contact Submissions</h2>
          <p className="text-sm text-text-muted">View, filter, reply to, and manage incoming leads.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search inbox…"
            className="rounded-xl border border-border bg-surface px-3 py-1.5 text-sm text-text-main"
          />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            aria-label="Filter by status"
            className="rounded-xl border border-border bg-surface px-3 py-1.5 text-sm text-text-main"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* List */}
        <div className="lg:col-span-5 rounded-2xl border border-border bg-surface overflow-hidden shadow-sm">
          {loading ? (
            <p className="p-6 text-sm text-text-muted text-center">Loading messages…</p>
          ) : messages.length === 0 ? (
            <p className="p-6 text-sm text-text-muted text-center">No matching contact submissions.</p>
          ) : (
            <ul className="divide-y divide-border max-h-[600px] overflow-y-auto">
              {messages.map((msg) => (
                <li key={msg.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(msg)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      selectedId === msg.id ? 'bg-primary/10' : 'hover:bg-surface-alt/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-text-main truncate">{msg.name}</span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${STATUS_BADGES[msg.status] || STATUS_BADGES.read}`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-text-main truncate mt-1">{msg.subject}</p>
                    <p className="text-xs text-text-muted truncate mt-0.5">{msg.message}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Detail + Reply Pane */}
        <div className="lg:col-span-7 rounded-2xl border border-border bg-surface p-6 shadow-sm">
          {!selected ? (
            <p className="py-16 text-center text-sm text-text-muted">
              Select a submission from the inbox to read and reply.
            </p>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h3 className="text-lg font-bold text-text-main">{selected.subject}</h3>
                  <p className="text-xs text-text-muted mt-1">
                    From <strong className="text-text-main">{selected.name}</strong> ({selected.email}) ·{' '}
                    {selected.created_at}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={selected.status}
                    onChange={(e) => handleStatusChange(selected.id, e.target.value)}
                    aria-label="Message status"
                    className="rounded-lg border border-border bg-body px-2.5 py-1.5 text-xs text-text-main"
                  >
                    <option value="new">New</option>
                    <option value="read">Read</option>
                    <option value="replied">Replied</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleDelete(selected.id)}
                    className="px-3 py-1.5 rounded-lg border border-rose-500/40 text-rose-500 text-xs font-semibold hover:bg-rose-500/10 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-body border border-border p-4 text-sm text-text-main whitespace-pre-wrap leading-relaxed">
                {selected.message}
              </div>

              {/* Reply History */}
              {(selected.replies || []).length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-text-muted">
                    Reply History
                  </h4>
                  {selected.replies.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-sm"
                    >
                      <div className="flex items-center justify-between text-xs text-text-muted mb-1">
                        <span>Sent via {r.sent_via}</span>
                        <span>{r.created_at}</span>
                      </div>
                      <p className="text-text-main whitespace-pre-wrap">{r.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Composer */}
              <form onSubmit={handleReply} className="space-y-3 pt-2 border-t border-border">
                <label htmlFor="reply-body" className="block text-sm font-semibold text-text-main">
                  Reply to {selected.name}
                </label>
                <textarea
                  id="reply-body"
                  rows={4}
                  required
                  value={replyBody}
                  onChange={(e) => setReplyBody(e.target.value)}
                  placeholder={`Write your reply to ${selected.email}...`}
                  className="w-full rounded-xl border border-border bg-body px-3.5 py-2.5 text-sm text-text-main focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={sendingReply}
                  className="px-5 py-2 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
                >
                  {sendingReply ? 'Sending…' : 'Send Reply'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
