'use client';

import React, { useState, useEffect, useRef } from 'react';

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  inquiryType: string;
  timestamp: string;
  status: 'unread' | 'read';
  archived: boolean;
}

interface ReplyTemplate {
  id: string;
  name: string;
  body: string;
}

const DEFAULT_TEMPLATES: ReplyTemplate[] = [
  {
    id: 'tpl-1',
    name: 'Thank You & Follow-up',
    body: `Hi {{name}},\n\nThank you for reaching out! I appreciate you taking the time to get in touch.\n\nI'll review your message and get back to you within 1-2 business days.\n\nBest,\nJV`,
  },
  {
    id: 'tpl-2',
    name: 'Collaboration Interest',
    body: `Hi {{name}},\n\nThanks for your message - this sounds like an interesting opportunity. I'd love to learn more about the project scope and timeline.\n\nWould you be available for a 20-minute call this week or next? Feel free to suggest a time that works for you.\n\nLooking forward to connecting,\nJV`,
  },
  {
    id: 'tpl-3',
    name: 'Not Available Right Now',
    body: `Hi {{name}},\n\nThank you for thinking of me! Unfortunately I'm fully booked through the next few months and won't be able to take on new projects at this time.\n\nI'll keep your details on file and may reach out when my schedule opens up.\n\nBest wishes,\nJV`,
  },
  {
    id: 'tpl-4',
    name: 'Feedback Acknowledgement',
    body: `Hi {{name}},\n\nThank you so much for the thoughtful feedback - it genuinely means a lot. I'll take note of your observations and look into it.\n\nFeel free to reach out anytime.\n\nCheers,\nJV`,
  },
];

const INQUIRY_BADGE: Record<string, string> = {
  General: 'text-zinc-lighter bg-zinc/60 border-zinc-light/30',
  Collaboration: 'text-indigo-bright bg-indigo/10 border-indigo/30',
  Feedback: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/30',
  Other: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
};

function formatTimestamp(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
    ' - ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function applyTemplate(body: string, name: string): string {
  return body.replace(/{{name}}/g, name.split(' ')[0]);
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(true);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Unread' | 'Read' | 'Archived'>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Compose panel
  const [composeOpen, setComposeOpen] = useState(false);
  const [draftBody, setDraftBody] = useState('');
  const [draftSaved, setDraftSaved] = useState(false);
  const [sent, setSent] = useState(false);

  // Templates
  const [templates, setTemplates] = useState<ReplyTemplate[]>([]);
  const [templatePanelOpen, setTemplatePanelOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ReplyTemplate | null>(null);
  const [newTplName, setNewTplName] = useState('');
  const [newTplBody, setNewTplBody] = useState('');
  const [manageTemplates, setManageTemplates] = useState(false);

  // Validation errors
  const [composeError, setComposeError] = useState('');
  const [newTplErrors, setNewTplErrors] = useState<{ name?: string; body?: string }>({});
  const [editTplErrors, setEditTplErrors] = useState<{ name?: string; body?: string }>({});

  const draftSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load messages from backend
  useEffect(() => {
    let active = true;

    (async () => {
      setLoadingMessages(true);
      try {
        const response = await fetch('/api/messages/admin', {
          method: 'GET',
          credentials: 'include',
          cache: 'no-store',
        });
        if (!response.ok) throw new Error('Failed to load messages.');
        const json = (await response.json()) as { messages?: Message[] };
        if (active) {
          setMessages(json.messages ?? []);
        }
      } catch {
        if (active) {
          setMessages([]);
        }
      } finally {
        if (active) {
          setLoadingMessages(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Load templates
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('redloodle_reply_templates') || '[]') as ReplyTemplate[];
      setTemplates(stored.length > 0 ? stored : DEFAULT_TEMPLATES);
    } catch {
      setTemplates(DEFAULT_TEMPLATES);
    }
  }, []);

  // Load draft when selected message changes
  useEffect(() => {
    if (!selectedId) return;
    try {
      const drafts = JSON.parse(localStorage.getItem('redloodle_drafts') || '{}') as Record<string, string>;
      setDraftBody(drafts[selectedId] ?? '');
    } catch {
      setDraftBody('');
    }
    setDraftSaved(false);
    setSent(false);
    setComposeOpen(false);
    setTemplatePanelOpen(false);
  }, [selectedId]);

  function persistMessages(updated: Message[]) {
    setMessages(updated);
  }

  function persistTemplates(updated: ReplyTemplate[]) {
    setTemplates(updated);
    try { localStorage.setItem('redloodle_reply_templates', JSON.stringify(updated)); } catch {}
  }

  function saveDraft(id: string, body: string) {
    try {
      const drafts = JSON.parse(localStorage.getItem('redloodle_drafts') || '{}') as Record<string, string>;
      drafts[id] = body;
      localStorage.setItem('redloodle_drafts', JSON.stringify(drafts));
    } catch {}
  }

  function clearDraft(id: string) {
    try {
      const drafts = JSON.parse(localStorage.getItem('redloodle_drafts') || '{}') as Record<string, string>;
      delete drafts[id];
      localStorage.setItem('redloodle_drafts', JSON.stringify(drafts));
    } catch {}
  }

  function handleDraftChange(val: string) {
    setDraftBody(val);
    setDraftSaved(false);
    if (val.trim()) setComposeError('');
    if (draftSaveTimer.current) clearTimeout(draftSaveTimer.current);
    if (selectedId) {
      draftSaveTimer.current = setTimeout(() => {
        saveDraft(selectedId, val);
        setDraftSaved(true);
      }, 800);
    }
  }

  function handleSaveDraftNow() {
    if (!selectedId) return;
    if (!draftBody.trim()) {
      setComposeError('Message body cannot be empty.');
      return;
    }
    saveDraft(selectedId, draftBody);
    setDraftSaved(true);
  }

  function handleSend() {
    if (!selected) return;
    if (!draftBody.trim()) {
      setComposeError('Please write a message before sending.');
      return;
    }
    setComposeError('');
    // Open mailto with the composed body
    const mailto = `mailto:${selected.email}?subject=${encodeURIComponent('Re: ' + selected.subject)}&body=${encodeURIComponent(draftBody)}`;
    window.open(mailto, '_blank');
    clearDraft(selected.id);
    setDraftBody('');
    setComposeOpen(false);
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  }

  function handleDiscardDraft() {
    if (!selectedId) return;
    clearDraft(selectedId);
    setDraftBody('');
    setDraftSaved(false);
    setComposeError('');
    setComposeOpen(false);
  }

  function applyTemplateToCompose(tpl: ReplyTemplate) {
    const name = selected?.name ?? '';
    setDraftBody(applyTemplate(tpl.body, name));
    setTemplatePanelOpen(false);
    setComposeOpen(true);
    setDraftSaved(false);
    setComposeError('');
  }

  function saveNewTemplate() {
    const errs: { name?: string; body?: string } = {};
    if (!newTplName.trim()) errs.name = 'Template name is required.';
    if (!newTplBody.trim()) errs.body = 'Template body is required.';
    if (Object.keys(errs).length > 0) { setNewTplErrors(errs); return; }
    setNewTplErrors({});
    const tpl: ReplyTemplate = { id: `tpl-${Date.now()}`, name: newTplName.trim(), body: newTplBody.trim() };
    persistTemplates([...templates, tpl]);
    setNewTplName('');
    setNewTplBody('');
  }

  function saveEditTemplate() {
    if (!editingTemplate) return;
    const errs: { name?: string; body?: string } = {};
    if (!editingTemplate.name.trim()) errs.name = 'Template name is required.';
    if (!editingTemplate.body.trim()) errs.body = 'Template body is required.';
    if (Object.keys(errs).length > 0) { setEditTplErrors(errs); return; }
    setEditTplErrors({});
    persistTemplates(templates.map((t) => t.id === editingTemplate.id ? editingTemplate : t));
    setEditingTemplate(null);
  }

  function deleteTemplate(id: string) {
    persistTemplates(templates.filter((t) => t.id !== id));
  }

  async function markRead(id: string) {
    try {
      const response = await fetch(`/api/messages/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ status: 'read' }),
      });
      if (!response.ok) throw new Error('Failed to mark as read.');
      persistMessages(messages.map((m) => m.id === id ? { ...m, status: 'read' } : m));
    } catch {
      // Keep current state on request failure.
    }
  }

  async function archive(id: string) {
    try {
      const response = await fetch(`/api/messages/admin/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ archived: true }),
      });
      if (!response.ok) throw new Error('Failed to archive message.');
      persistMessages(messages.map((m) => m.id === id ? { ...m, archived: true } : m));
      if (selectedId === id) setSelectedId(null);
    } catch {
      // Keep current state on request failure.
    }
  }

  async function deleteMsg(id: string) {
    try {
      const response = await fetch(`/api/messages/admin/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to delete message.');
      persistMessages(messages.filter((m) => m.id !== id));
      if (selectedId === id) setSelectedId(null);
      setDeleteConfirmId(null);
    } catch {
      // Keep current state on request failure.
    }
  }

  function selectMessage(msg: Message) {
    setSelectedId(msg.id);
    if (msg.status === 'unread') {
      void markRead(msg.id);
    }
  }

  const filtered = messages.filter((m) => {
    if (statusFilter === 'Unread') return m.status === 'unread' && !m.archived;
    if (statusFilter === 'Read') return m.status === 'read' && !m.archived;
    if (statusFilter === 'Archived') return m.archived;
    return !m.archived;
  }).filter((m) => typeFilter === 'All' || m.inquiryType === typeFilter);

  const selected = messages.find((m) => m.id === selectedId) ?? null;
  const unreadCount = messages.filter((m) => m.status === 'unread' && !m.archived).length;

  const STATUS_FILTERS = ['All', 'Unread', 'Read', 'Archived'] as const;
  const TYPE_FILTERS = ['All', 'General', 'Collaboration', 'Feedback', 'Other'];

  const hasDraft = draftBody.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">{'>'} INBOX</div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">MESSAGES</h1>
          <p className="font-mono text-[11px] text-muted mt-1">Visitor inquiries and contact form submissions.</p>
        </div>
        <button
          onClick={() => setManageTemplates(true)}
          className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-2 border border-indigo/20 text-indigo-bright/70 hover:border-indigo/40 hover:text-indigo-bright rounded-brutal transition-colors shrink-0"
        >
          * Templates
        </button>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap gap-4">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mr-1">Status:</span>
          {STATUS_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setStatusFilter(f)}
              className={`font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-brutal border transition-colors ${
                statusFilter === f
                  ? 'bg-indigo/15 border-indigo/40 text-indigo-bright' :'border-indigo/10 text-muted hover:text-raw-white hover:border-indigo/25'
              }`}
            >
              {f}
              {f === 'Unread' && unreadCount > 0 && (
                <span className="ml-1.5 bg-indigo text-raw-white text-[9px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>
              )}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mr-1">Type:</span>
          {TYPE_FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-brutal border transition-colors ${
                typeFilter === f
                  ? 'bg-indigo/15 border-indigo/40 text-indigo-bright' :'border-indigo/10 text-muted hover:text-raw-white hover:border-indigo/25'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Content area */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Message list */}
        <div className="lg:col-span-2 space-y-2">
          {loadingMessages ? (
            <div className="bg-zinc border border-indigo/10 rounded-brutal p-10 text-center">
              <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted mb-2">LOADING</div>
              <p className="font-mono text-[10px] text-zinc-lighter">Fetching inbox messages...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-zinc border border-indigo/10 rounded-brutal p-10 text-center">
              <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-muted mb-2">NO MESSAGES YET</div>
              <p className="font-mono text-[10px] text-zinc-lighter">Submissions from your contact form will appear here.</p>
            </div>
          ) : (
            filtered.map((msg) => (
              <div
                key={msg.id}
                onClick={() => selectMessage(msg)}
                className={`bg-zinc border rounded-brutal p-4 cursor-pointer transition-all ${
                  selectedId === msg.id
                    ? 'border-indigo/50 bg-indigo/5' :'border-indigo/10 hover:border-indigo/25'
                } ${
                  msg.status === 'unread' ? 'border-l-2 border-l-indigo' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div className="min-w-0">
                    <span className={`font-mono text-[12px] block truncate ${
                      msg.status === 'unread' ? 'font-bold text-raw-white' : 'text-muted'
                    }`}>
                      {msg.name}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-lighter truncate block">{msg.email}</span>
                  </div>
                  <span className={`font-mono text-[9px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-brutal shrink-0 ${
                    INQUIRY_BADGE[msg.inquiryType] ?? INQUIRY_BADGE.Other
                  }`}>
                    {msg.inquiryType}
                  </span>
                </div>
                <div className={`font-mono text-[11px] truncate mb-1.5 ${
                  msg.status === 'unread' ? 'font-bold text-raw-white' : 'text-muted'
                }`}>
                  {msg.subject}
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[9px] text-zinc-lighter">{formatTimestamp(msg.timestamp)}</span>
                  <div className="flex items-center gap-2">
                    {/* Draft indicator */}
                    {selectedId !== msg.id && (() => {
                      try {
                        const drafts = JSON.parse(localStorage.getItem('redloodle_drafts') || '{}') as Record<string, string>;
                        return drafts[msg.id]?.trim() ? (
                          <span className="font-mono text-[8px] tracking-[0.1em] uppercase px-1.5 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-brutal">DRAFT</span>
                        ) : null;
                      } catch { return null; }
                    })()}
                    {msg.status === 'unread' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-bright shrink-0" />
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="bg-zinc border border-indigo/15 rounded-brutal p-6 space-y-5 sticky top-24">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-mono text-[14px] font-bold text-raw-white mb-1">{selected.subject}</h2>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-[11px] text-muted">{selected.name}</span>
                    <span className="font-mono text-[10px] text-zinc-lighter">{selected.email}</span>
                    <span className={`font-mono text-[9px] tracking-[0.1em] uppercase px-2 py-0.5 border rounded-brutal ${
                      INQUIRY_BADGE[selected.inquiryType] ?? INQUIRY_BADGE.Other
                    }`}>
                      {selected.inquiryType}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-zinc-lighter mt-1">{formatTimestamp(selected.timestamp)}</div>
                </div>
                <button
                  onClick={() => setSelectedId(null)}
                  className="font-mono text-[11px] text-zinc-lighter hover:text-raw-white transition-colors shrink-0"
                >
                  x
                </button>
              </div>

              {/* Divider */}
              <div className="border-t border-indigo/10" />

              {/* Message body */}
              <div className="font-mono text-[12px] text-muted leading-relaxed whitespace-pre-wrap">
                {selected.message}
              </div>

              {/* Divider */}
              <div className="border-t border-indigo/10" />

              {/* Reply / Compose area */}
              <div className="space-y-3">
                {/* Compose toggle row */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => { setComposeOpen(!composeOpen); setTemplatePanelOpen(false); }}
                      className={`font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 rounded-brutal border transition-colors ${
                        composeOpen
                          ? 'bg-indigo/20 border-indigo/40 text-indigo-bright' :'bg-indigo/10 border-indigo/30 text-indigo-bright hover:bg-indigo/20'
                      }`}
                    >
                      {composeOpen ? 'Composing Reply' : 'Compose Reply'}
                    </button>
                    <button
                      onClick={() => { setTemplatePanelOpen(!templatePanelOpen); setComposeOpen(false); }}
                      className={`font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-2 rounded-brutal border transition-colors ${
                        templatePanelOpen
                          ? 'bg-indigo/15 border-indigo/40 text-indigo-bright' :'border-indigo/15 text-muted hover:text-raw-white hover:border-indigo/30'
                      }`}
                    >
                      * Templates
                    </button>
                  </div>
                  {sent && (
                    <span className="font-mono text-[10px] text-emerald-400/70 tracking-[0.1em]">Opened in mail client</span>
                  )}
                </div>

                {/* Template picker panel */}
                {templatePanelOpen && (
                  <div className="bg-[#0A0A0A] border border-indigo/15 rounded-brutal p-4 space-y-2">
                    <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-zinc-lighter mb-3">SAVED REPLY TEMPLATES - click to apply</div>
                    {templates.length === 0 ? (
                      <p className="font-mono text-[10px] text-zinc-lighter">No templates yet. Create one via the Templates manager.</p>
                    ) : (
                      templates.map((tpl) => (
                        <div
                          key={tpl.id}
                          className="group flex items-start justify-between gap-3 p-3 border border-indigo/10 rounded-brutal hover:border-indigo/30 hover:bg-indigo/5 cursor-pointer transition-all"
                          onClick={() => applyTemplateToCompose(tpl)}
                        >
                          <div className="min-w-0">
                            <div className="font-mono text-[11px] font-bold text-raw-white group-hover:text-indigo-bright transition-colors">{tpl.name}</div>
                            <div className="font-mono text-[10px] text-zinc-lighter mt-0.5 line-clamp-2">{tpl.body.replace(/\n/g, ' ')}</div>
                          </div>
                          <span className="font-mono text-[9px] tracking-[0.1em] uppercase text-indigo-bright/60 group-hover:text-indigo-bright shrink-0 mt-0.5 transition-colors">Apply {'->'}</span>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* Compose panel */}
                {composeOpen && (
                  <div className="bg-[#0A0A0A] border border-indigo/15 rounded-brutal p-4 space-y-3">
                    {/* To / Subject row */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mb-1">TO</div>
                        <div className="font-mono text-[11px] text-muted bg-zinc border border-indigo/10 rounded-brutal px-3 py-2 truncate">{selected.email}</div>
                      </div>
                      <div>
                        <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter mb-1">SUBJECT</div>
                        <div className="font-mono text-[11px] text-muted bg-zinc border border-indigo/10 rounded-brutal px-3 py-2 truncate">Re: {selected.subject}</div>
                      </div>
                    </div>

                    {/* Body textarea */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-zinc-lighter">MESSAGE <span className="text-red-500">*</span></div>
                        <div className="flex items-center gap-2">
                          {draftSaved && hasDraft && (
                            <span className="font-mono text-[9px] text-emerald-400/70 tracking-[0.1em]">Draft saved</span>
                          )}
                          {hasDraft && !draftSaved && (
                            <span className="font-mono text-[9px] text-amber-400/70 tracking-[0.1em]">Unsaved...</span>
                          )}
                        </div>
                      </div>
                      <textarea
                        value={draftBody}
                        onChange={(e) => handleDraftChange(e.target.value)}
                        rows={8}
                        placeholder={`Hi ${selected.name.split(' ')[0]},\n\nType your reply here...`}
                        className={`w-full bg-zinc border rounded-brutal px-3 py-2.5 font-mono text-[12px] text-raw-white placeholder-zinc-lighter/40 focus:outline-none resize-y leading-relaxed ${
                          composeError ? 'border-red-500 focus:border-red-500' : 'border-indigo/15 focus:border-indigo/40'
                        }`}
                      />
                      {composeError && (
                        <p className="font-mono text-[10px] text-red-500 mt-1.5">{composeError}</p>
                      )}
                    </div>

                    {/* Compose actions */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleSend}
                          className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 bg-indigo/20 border border-indigo/40 text-indigo-bright hover:bg-indigo/30 rounded-brutal transition-colors"
                        >
                          Send via Mail Client {'->'}
                        </button>
                        <button
                          onClick={handleSaveDraftNow}
                          className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-2 border border-indigo/15 text-muted hover:text-raw-white hover:border-indigo/30 rounded-brutal transition-colors"
                        >
                          Save Draft
                        </button>
                      </div>
                      <button
                        onClick={handleDiscardDraft}
                        className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-2 border border-red-500/15 text-red-400/60 hover:border-red-500/30 hover:text-red-400 rounded-brutal transition-colors"
                      >
                        Discard
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Divider */}
              <div className="border-t border-indigo/10" />

              {/* Actions */}
              <div className="flex flex-wrap gap-2">
                {selected.status === 'unread' && (
                  <button
                    onClick={() => markRead(selected.id)}
                    className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-indigo/10 text-muted hover:text-raw-white hover:border-indigo/25 rounded-brutal transition-colors"
                  >
                    Mark as Read
                  </button>
                )}
                {!selected.archived && (
                  <button
                    onClick={() => archive(selected.id)}
                    className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-indigo/10 text-muted hover:text-raw-white hover:border-indigo/25 rounded-brutal transition-colors"
                  >
                    Archive
                  </button>
                )}
                {deleteConfirmId === selected.id ? (
                  <>
                    <button
                      onClick={() => void deleteMsg(selected.id)}
                      className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-red-500/40 text-red-400 hover:bg-red-500/10 rounded-brutal transition-colors"
                    >
                      Confirm Delete
                    </button>
                    <button
                      onClick={() => setDeleteConfirmId(null)}
                      className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-indigo/10 text-muted hover:text-raw-white rounded-brutal transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setDeleteConfirmId(selected.id)}
                    className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 border border-red-500/20 text-red-400/70 hover:border-red-500/40 hover:text-red-400 rounded-brutal transition-colors"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-zinc border border-indigo/10 rounded-brutal p-10 text-center">
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-zinc-lighter mb-2">SELECT A MESSAGE</div>
              <p className="font-mono text-[10px] text-zinc-lighter/60">Click a message from the list to view its contents.</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete confirm modal (list-level) */}
      {deleteConfirmId && deleteConfirmId !== selectedId && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0A0A0A] border border-red-500/30 rounded-brutal p-6 max-w-sm w-full">
            <h3 className="font-mono text-[13px] font-bold text-raw-white mb-2">Delete Message?</h3>
            <p className="font-mono text-[11px] text-muted mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button
                onClick={() => void deleteMsg(deleteConfirmId)}
                className="flex-1 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase bg-red-500/10 border border-red-500/40 text-red-400 hover:bg-red-500/20 rounded-brutal transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="flex-1 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase border border-indigo/20 text-muted hover:text-raw-white rounded-brutal transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manage Templates Modal */}
      {manageTemplates && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-start justify-center p-4 overflow-y-auto">
          <div className="bg-[#0A0A0A] border border-indigo/20 rounded-brutal p-6 w-full max-w-2xl my-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-mono text-[9px] tracking-[0.3em] uppercase text-indigo-bright mb-1">* QUICK REPLIES</div>
                <h2 className="font-mono text-[16px] font-bold text-raw-white">REPLY TEMPLATES</h2>
              </div>
              <button
                onClick={() => { setManageTemplates(false); setEditingTemplate(null); }}
                className="font-mono text-[11px] text-zinc-lighter hover:text-raw-white transition-colors"
              >
                x
              </button>
            </div>

            {/* Existing templates */}
            <div className="space-y-3">
              {templates.map((tpl) => (
                <div key={tpl.id} className="border border-indigo/10 rounded-brutal p-4 space-y-2">
                  {editingTemplate?.id === tpl.id ? (
                    <>
                      <input
                        value={editingTemplate.name}
                        onChange={(e) => { setEditingTemplate({ ...editingTemplate, name: e.target.value }); if (e.target.value.trim()) setEditTplErrors((p) => ({ ...p, name: undefined })); }}
                        className={`w-full bg-zinc border rounded-brutal px-3 py-2 font-mono text-[12px] text-raw-white focus:outline-none ${
                          editTplErrors.name ? 'border-red-500 focus:border-red-500' : 'border-indigo/20 focus:border-indigo/35'
                        }`}
                        placeholder="Template name"
                      />
                      {editTplErrors.name && (
                        <p className="font-mono text-[10px] text-red-500 -mt-1">{editTplErrors.name}</p>
                      )}
                      <textarea
                        value={editingTemplate.body}
                        onChange={(e) => { setEditingTemplate({ ...editingTemplate, body: e.target.value }); if (e.target.value.trim()) setEditTplErrors((p) => ({ ...p, body: undefined })); }}
                        rows={5}
                        className={`w-full bg-zinc border rounded-brutal px-3 py-2.5 font-mono text-[11px] text-raw-white focus:outline-none resize-y ${
                          editTplErrors.body ? 'border-red-500 focus:border-red-500' : 'border-indigo/20 focus:border-indigo/35'
                        }`}
                        placeholder="Template body. Use {{name}} for recipient's first name."
                      />
                      {editTplErrors.body && (
                        <p className="font-mono text-[10px] text-red-500 -mt-1">{editTplErrors.body}</p>
                      )}
                      <div className="flex gap-2">
                        <button onClick={saveEditTemplate} className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 bg-indigo/15 border border-indigo/30 text-indigo-bright hover:bg-indigo/25 rounded-brutal transition-colors">Save</button>
                        <button onClick={() => { setEditingTemplate(null); setEditTplErrors({}); }} className="font-mono text-[10px] tracking-[0.15em] uppercase px-3 py-1.5 border border-indigo/10 text-muted hover:text-raw-white rounded-brutal transition-colors">Cancel</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[12px] font-bold text-raw-white">{tpl.name}</span>
                        <div className="flex gap-2">
                          <button onClick={() => setEditingTemplate(tpl)} className="font-mono text-[9px] tracking-[0.1em] uppercase text-indigo-bright/60 hover:text-indigo-bright transition-colors">Edit</button>
                          <button onClick={() => deleteTemplate(tpl.id)} className="font-mono text-[9px] tracking-[0.1em] uppercase text-red-400/50 hover:text-red-400 transition-colors">Delete</button>
                        </div>
                      </div>
                      <p className="font-mono text-[10px] text-zinc-lighter whitespace-pre-wrap line-clamp-3">{tpl.body}</p>
                      <p className="font-mono text-[9px] text-zinc-lighter/50">Use {'{{name}}'} for recipient&apos;s first name</p>
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* New template form */}
            <div className="border border-indigo/15 rounded-brutal p-4 space-y-3">
              <div className="font-mono text-[9px] tracking-[0.25em] uppercase text-indigo-bright/70">+ NEW TEMPLATE</div>
              <div>
                <input
                  value={newTplName}
                  onChange={(e) => { setNewTplName(e.target.value); if (e.target.value.trim()) setNewTplErrors((p) => ({ ...p, name: undefined })); }}
                  placeholder="Template name (e.g. Quick Acknowledgement)"
                  className={`w-full bg-zinc border rounded-brutal px-3 py-2 font-mono text-[12px] text-raw-white placeholder-zinc-lighter/40 focus:outline-none ${
                    newTplErrors.name ? 'border-red-500 focus:border-red-500' : 'border-indigo/15 focus:border-indigo/35'
                  }`}
                />
                {newTplErrors.name && (
                  <p className="font-mono text-[10px] text-red-500 mt-1">{newTplErrors.name}</p>
                )}
              </div>
              <div>
                <textarea
                  value={newTplBody}
                  onChange={(e) => { setNewTplBody(e.target.value); if (e.target.value.trim()) setNewTplErrors((p) => ({ ...p, body: undefined })); }}
                  rows={5}
                  placeholder={`Hi {{name}},\n\nYour template body here...`}
                  className={`w-full bg-zinc border rounded-brutal px-3 py-2.5 font-mono text-[11px] text-raw-white placeholder-zinc-lighter/40 focus:outline-none resize-y ${
                    newTplErrors.body ? 'border-red-500 focus:border-red-500' : 'border-indigo/15 focus:border-indigo/35'
                  }`}
                />
                {newTplErrors.body && (
                  <p className="font-mono text-[10px] text-red-500 mt-1">{newTplErrors.body}</p>
                )}
              </div>
              <button
                onClick={saveNewTemplate}
                className="font-mono text-[10px] tracking-[0.15em] uppercase px-4 py-2 bg-indigo/15 border border-indigo/30 text-indigo-bright hover:bg-indigo/25 rounded-brutal transition-colors"
              >
                Save Template
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

