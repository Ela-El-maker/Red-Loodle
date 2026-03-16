'use client';

import React, { useEffect, useMemo, useState } from 'react';

type ActionType = 'Project' | 'Reflection' | 'Message' | 'Settings' | 'Media' | 'Auth' | 'System';

interface ActivityEntry {
  id: string;
  timestamp: string;
  actionType: ActionType;
  actionLabel: string;
  targetTitle: string;
  user: string;
  detail: string;
  before?: string;
  after?: string;
}

const ACTION_BADGE: Record<ActionType, string> = {
  Project: 'text-indigo-bright bg-indigo/15 border-indigo/40',
  Reflection: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  Message: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  Settings: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
  Media: 'text-purple-400 bg-purple-500/10 border-purple-500/30',
  Auth: 'text-red-400 bg-red-500/10 border-red-500/30',
  System: 'text-zinc-lighter bg-zinc/40 border-zinc-light/30',
};

const FILTER_TYPES: ('All' | ActionType)[] = ['All', 'Project', 'Reflection', 'Message', 'Settings', 'Media', 'Auth', 'System'];

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return `${date.toISOString().slice(0, 10)} · ${date.toTimeString().slice(0, 5)}`;
}

export default function ActivityLogPage() {
  const [typeFilter, setTypeFilter] = useState<'All' | ActionType>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showClearModal, setShowClearModal] = useState(false);
  const [entries, setEntries] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadActivity() {
    setLoading(true);
    try {
      const response = await fetch('/api/activity/admin?limit=400', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store',
      });
      if (!response.ok) throw new Error('Failed to load activity.');
      const json = (await response.json()) as {
        events?: Array<{
          id: string;
          type: ActionType;
          actionLabel: string;
          targetTitle: string;
          detail: string;
          before?: string;
          after?: string;
          actorLabel: string;
          timestamp: string;
        }>;
      };
      const mapped = (json.events ?? []).map((event) => ({
        id: event.id,
        timestamp: formatTimestamp(event.timestamp),
        actionType: event.type,
        actionLabel: event.actionLabel,
        targetTitle: event.targetTitle,
        user: event.actorLabel || 'System',
        detail: event.detail,
        before: event.before,
        after: event.after,
      }));
      setEntries(mapped);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadActivity();
  }, []);

  async function handleClearConfirm() {
    try {
      await fetch('/api/activity/admin', {
        method: 'DELETE',
        credentials: 'include',
      });
    } catch {
      // Keep UI consistent regardless of request failure.
    } finally {
      setEntries([]);
      setShowClearModal(false);
    }
  }

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (typeFilter !== 'All' && entry.actionType !== typeFilter) return false;
      if (
        q &&
        !entry.targetTitle.toLowerCase().includes(q) &&
        !entry.detail.toLowerCase().includes(q) &&
        !entry.actionLabel.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [entries, searchQuery, typeFilter]);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">{'>'} SYSTEM</div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">ACTIVITY LOG</h1>
          <p className="font-mono text-[11px] text-muted mt-1 tracking-wide">Every change. Every action. Every timestamp.</p>
        </div>
        <button
          onClick={() => setShowClearModal(true)}
          className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2.5 border border-red-500/30 text-red-400 rounded-brutal hover:bg-red-500/10 transition-colors shrink-0"
        >
          [x] Clear Log
        </button>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter mr-1">TYPE</span>
          {FILTER_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 border rounded-brutal transition-all duration-150 ${
                typeFilter === type
                  ? type === 'All'
                    ? 'border-indigo bg-indigo/15 text-indigo-bright'
                    : `border-current ${ACTION_BADGE[type as ActionType]}`
                  : 'border-zinc-light/30 text-muted hover:border-indigo/40 hover:text-raw-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>

        <div className="relative min-w-[200px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search by title or detail..."
            className="w-full bg-[#0A0A0A] border border-zinc-light/40 text-raw-white font-mono text-[11px] px-3 py-1.5 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter/50"
          />
        </div>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal overflow-hidden">
        <div className="px-5 py-4 border-b border-indigo/10 flex items-center justify-between">
          <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-indigo-bright">Feed</span>
          <span className="font-mono text-[10px] text-zinc-lighter">{filtered.length} entr{filtered.length !== 1 ? 'ies' : 'y'}</span>
        </div>

        {loading ? (
          <div className="px-5 py-8 font-mono text-[11px] text-muted">Loading activity...</div>
        ) : filtered.length === 0 ? (
          <div className="px-5 py-20 flex flex-col items-center justify-center gap-3">
            <div className="font-mono text-[13px] tracking-[0.3em] uppercase text-zinc-lighter">NO ACTIVITY RECORDED</div>
            <div className="font-mono text-[10px] text-muted tracking-wide">The log is empty. Actions will appear here as they occur.</div>
          </div>
        ) : (
          <div className="divide-y divide-indigo/5">
            {filtered.map((entry) => {
              const isExpanded = expandedId === entry.id;
              return (
                <div key={entry.id} className="group">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className="w-full px-5 py-4 flex items-start gap-4 hover:bg-indigo/5 transition-colors duration-150 text-left"
                  >
                    <span className="font-mono text-[10px] text-zinc-lighter shrink-0 mt-0.5 w-36 hidden sm:block">
                      {entry.timestamp}
                    </span>
                    <span
                      className={`font-mono text-[9px] tracking-[0.15em] uppercase px-2 py-1 border rounded-brutal shrink-0 ${ACTION_BADGE[entry.actionType]}`}
                    >
                      {entry.actionType}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-[11px] text-raw-white truncate">{entry.actionLabel}</div>
                      <div className="font-mono text-[10px] text-zinc-lighter mt-0.5 truncate">{entry.targetTitle}</div>
                      <div className="font-mono text-[10px] text-muted mt-1 truncate">{entry.detail}</div>
                      <div className="font-mono text-[9px] text-zinc-lighter/70 mt-1">By {entry.user}</div>
                    </div>
                    <span className={`font-mono text-[10px] transition-transform duration-200 text-indigo/60 ${isExpanded ? 'rotate-180' : ''}`}>v</span>
                  </button>

                  {isExpanded && (entry.before || entry.after) ? (
                    <div className="px-5 pb-4 pt-1 bg-[#0A0A0A] border-t border-indigo/10">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="border border-zinc-light/30 rounded-brutal p-3">
                          <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mb-2">Before</div>
                          <pre className="font-mono text-[10px] text-muted whitespace-pre-wrap break-words">{entry.before ?? '-'}</pre>
                        </div>
                        <div className="border border-indigo/20 rounded-brutal p-3">
                          <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright mb-2">After</div>
                          <pre className="font-mono text-[10px] text-raw-white whitespace-pre-wrap break-words">{entry.after ?? '-'}</pre>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showClearModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-red-500/30 rounded-brutal p-6 max-w-sm w-full">
            <h3 className="font-mono text-[13px] font-bold text-raw-white mb-2">Clear Activity Log?</h3>
            <p className="font-mono text-[11px] text-muted mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => void handleClearConfirm()}
                className="flex-1 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase bg-red-500/10 border border-red-500/40 text-red-400 hover:bg-red-500/20 rounded-brutal transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => setShowClearModal(false)}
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

