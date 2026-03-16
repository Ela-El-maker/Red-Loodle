'use client';

import React, { useEffect, useMemo, useState } from 'react';

type NotificationType = 'Project' | 'Reflection' | 'Message' | 'Settings' | 'Media' | 'System';
type NotificationStatus = 'unread' | 'read';

interface NotificationRecord {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  status: NotificationStatus;
  archived: boolean;
}

const TYPE_COLORS: Record<string, string> = {
  Project: 'text-indigo-bright bg-indigo/10 border-indigo/30',
  Reflection: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  Message: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Settings: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Media: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  System: 'text-zinc-lighter bg-zinc/40 border-zinc-light/30',
};

const TYPE_ICONS: Record<string, string> = {
  Project: '<>',
  Reflection: '[]',
  Message: 'M',
  Settings: 'S',
  Media: 'I',
  System: '*',
};

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} minute${mins !== 1 ? 's' : ''} ago`;
  if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  async function loadNotifications() {
    setLoading(true);
    try {
      const response = await fetch('/api/notifications/admin', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Failed to load notifications.');
      const json = (await response.json()) as {
        notifications?: NotificationRecord[];
      };
      setNotifications(json.notifications ?? []);
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadNotifications();
  }, []);

  async function markRead(id: string) {
    try {
      const response = await fetch(`/api/notifications/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: 'read' }),
      });
      if (!response.ok) throw new Error('Failed to mark read.');
      setNotifications((current) =>
        current.map((n) => (n.id === id ? { ...n, status: 'read' } : n))
      );
    } catch {
      // Keep current state on failure.
    }
  }

  async function archiveNotif(id: string) {
    try {
      const response = await fetch(`/api/notifications/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ archived: true }),
      });
      if (!response.ok) throw new Error('Failed to archive.');
      setNotifications((current) =>
        current.map((n) => (n.id === id ? { ...n, archived: true } : n))
      );
    } catch {
      // Keep current state on failure.
    }
  }

  async function markAllRead() {
    try {
      const response = await fetch('/api/notifications/admin', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'markAllRead' }),
      });
      if (!response.ok) throw new Error('Failed to mark all read.');
      setNotifications((current) =>
        current.map((n) => ({ ...n, status: 'read' }))
      );
    } catch {
      // Keep current state on failure.
    }
  }

  async function clearAll() {
    try {
      const response = await fetch('/api/notifications/admin', {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to clear notifications.');
      setNotifications([]);
      setShowClearConfirm(false);
    } catch {
      setShowClearConfirm(false);
    }
  }

  const unreadCount = useMemo(
    () => notifications.filter((n) => n.status === 'unread' && !n.archived).length,
    [notifications]
  );

  const filtered = useMemo(
    () =>
      notifications
        .filter((n) => {
          if (statusFilter === 'Unread') return n.status === 'unread' && !n.archived;
          if (statusFilter === 'Read') return n.status === 'read' && !n.archived;
          if (statusFilter === 'Archived') return n.archived;
          return !n.archived;
        })
        .filter((n) => typeFilter === 'All' || n.type === typeFilter),
    [notifications, statusFilter, typeFilter]
  );

  const TYPE_FILTERS = ['All', 'Project', 'Reflection', 'Message', 'Settings', 'Media', 'System'];
  const STATUS_FILTERS = ['All', 'Unread', 'Read', 'Archived'];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">{'>'} ALERTS</div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">NOTIFICATIONS</h1>
          <p className="font-mono text-[11px] text-muted mt-1">System alerts, project events, and activity signals.</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {unreadCount > 0 && (
            <button
              onClick={() => void markAllRead()}
              className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 bg-indigo/10 border border-indigo/30 text-indigo-bright hover:bg-indigo/20 rounded-brutal transition-colors"
            >
              Mark All Read
            </button>
          )}
          <button
            onClick={() => setShowClearConfirm(true)}
            className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-red-500/20 text-red-400/70 hover:border-red-500/40 hover:text-red-400 rounded-brutal transition-colors"
          >
            Clear All
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mr-1">Type:</span>
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-brutal border transition-colors ${
                typeFilter === f
                  ? 'bg-indigo/15 border-indigo/40 text-indigo-bright'
                  : 'border-indigo/10 text-muted hover:text-raw-white hover:border-indigo/25'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mr-1">Status:</span>
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-brutal border transition-colors ${
                statusFilter === f
                  ? 'bg-indigo/15 border-indigo/40 text-indigo-bright'
                  : 'border-indigo/10 text-muted hover:text-raw-white hover:border-indigo/25'
              }`}
            >
              {f}
              {f === 'Unread' && unreadCount > 0 && (
                <span className="ml-1.5 bg-indigo text-raw-white text-[9px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="bg-zinc border border-indigo/10 rounded-brutal p-14 text-center">
          <div className="font-mono text-[13px] tracking-[0.25em] uppercase text-muted mb-2">LOADING</div>
          <p className="font-mono text-[10px] text-zinc-lighter">Fetching notifications...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-zinc border border-indigo/10 rounded-brutal p-14 text-center">
          <div className="font-mono text-[13px] tracking-[0.25em] uppercase text-muted mb-2">ALL CLEAR</div>
          <p className="font-mono text-[10px] text-zinc-lighter">No new notifications.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((notif) => (
            <div
              key={notif.id}
              className={`bg-zinc border rounded-brutal p-4 flex items-start gap-4 transition-all ${
                notif.status === 'unread'
                  ? 'border-l-2 border-l-indigo border-indigo/15'
                  : 'border-indigo/10'
              }`}
            >
              <span className={`font-mono text-[11px] px-2 py-1 border rounded-brutal shrink-0 mt-0.5 ${TYPE_COLORS[notif.type]}`}>
                {TYPE_ICONS[notif.type]}
              </span>

              <div className="flex-1 min-w-0">
                <div className={`font-mono text-[12px] mb-0.5 ${notif.status === 'unread' ? 'font-bold text-raw-white' : 'text-muted'}`}>
                  {notif.title}
                </div>
                <div className="font-mono text-[10px] text-zinc-lighter mb-1.5">{notif.description}</div>
                <div className="font-mono text-[9px] text-zinc-lighter/70">{relativeTime(notif.timestamp)}</div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {notif.status === 'unread' && (
                  <button
                    onClick={() => void markRead(notif.id)}
                    className="font-mono text-[9px] tracking-[0.1em] uppercase px-2.5 py-1.5 border border-indigo/20 text-indigo-bright/70 hover:text-indigo-bright hover:border-indigo/40 rounded-brutal transition-colors"
                  >
                    Read
                  </button>
                )}
                <button
                  onClick={() => void archiveNotif(notif.id)}
                  className="font-mono text-[9px] tracking-[0.1em] uppercase px-2.5 py-1.5 border border-indigo/10 text-zinc-lighter hover:text-muted hover:border-indigo/20 rounded-brutal transition-colors"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showClearConfirm && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-red-500/30 rounded-brutal p-6 max-w-sm w-full">
            <h3 className="font-mono text-[13px] font-bold text-raw-white mb-2">Clear All Notifications?</h3>
            <p className="font-mono text-[11px] text-muted mb-5">All notifications will be permanently removed. This cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => void clearAll()}
                className="flex-1 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase bg-red-500/10 border border-red-500/40 text-red-400 hover:bg-red-500/20 rounded-brutal transition-colors"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase border border-indigo/20 text-muted hover:text-raw-white rounded-brutal transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

