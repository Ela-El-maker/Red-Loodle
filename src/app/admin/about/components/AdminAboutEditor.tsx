'use client';

import { useMemo, useRef, useState, useTransition } from 'react';
import type { ReactNode } from 'react';

import {
  saveAboutIdentityAction,
  saveAboutPageContentAction,
} from '@/app/admin/about/actions';
import type {
  AboutDocStep,
  AboutPageContentDocument,
  AboutPrinciple,
} from '@/lib/content/types';
import type { SiteIdentity } from '@/lib/settings/types';

type Feedback = {
  type: 'success' | 'error';
  message: string;
};

function initialsFromName(fullName: string) {
  const parts = fullName
    .split(' ')
    .map((value) => value.trim())
    .filter(Boolean);
  const initials = parts.map((value) => value[0]?.toUpperCase() ?? '').join('');
  return initials.slice(0, 2) || 'RL';
}

function normalizeLabel(value: string) {
  return value
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function nextPrincipleId(principles: AboutPrinciple[]) {
  let max = 0;
  for (const principle of principles) {
    const numeric = Number.parseInt(principle.id, 10);
    if (Number.isFinite(numeric) && numeric > max) {
      max = numeric;
    }
  }
  return String(max + 1).padStart(2, '0');
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-zinc border border-indigo/10 rounded-brutal overflow-hidden">
      <div className="px-5 py-4 border-b border-indigo/10">
        <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-indigo-bright">
          {title}
        </div>
        {subtitle ? (
          <p className="font-mono text-[10px] text-zinc-lighter mt-1">{subtitle}</p>
        ) : null}
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-zinc-lighter">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full bg-[#0A0A0A] border border-zinc-light/45 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-zinc-lighter">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        placeholder={placeholder}
        className="w-full bg-[#0A0A0A] border border-zinc-light/45 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors resize-y placeholder:text-zinc-lighter"
      />
    </label>
  );
}

function CollapsibleSection({
  title,
  description,
  badge,
  defaultOpen = true,
  children,
}: {
  title: string;
  description: string;
  badge?: number;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border border-indigo/10 rounded-brutal overflow-hidden bg-[#07090f]">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-indigo/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-raw-white">
            {open ? '▼' : '▶'} {title}
          </span>
          {typeof badge === 'number' ? (
            <span className="px-1.5 py-0.5 border border-indigo/30 rounded-brutal font-mono text-[9px] text-indigo-bright">
              {badge}
            </span>
          ) : null}
        </div>
        <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-zinc-lighter">
          {open ? 'Collapse' : 'Expand'}
        </span>
      </button>
      <div className="px-5 pb-4 font-mono text-[10px] text-zinc-lighter">{description}</div>
      {open ? <div className="px-5 pb-5">{children}</div> : null}
    </section>
  );
}

function ActionButton({
  label,
  onClick,
  disabled,
  variant = 'primary',
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
}) {
  const base =
    'px-3 py-1.5 border rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
  const styles =
    variant === 'secondary'
      ? 'border-zinc-light/35 text-zinc-lighter hover:text-raw-white hover:border-indigo/35'
      : variant === 'danger'
        ? 'border-red-500/35 text-red-400 hover:bg-red-500/10'
        : 'border-indigo/35 bg-indigo/20 text-indigo-bright hover:bg-indigo/30';

  return (
    <button type="button" onClick={onClick} disabled={disabled} className={`${base} ${styles}`}>
      {label}
    </button>
  );
}

export function AdminAboutEditor({
  initialContent,
  initialIdentity,
  derivedTools = [],
}: {
  initialContent: AboutPageContentDocument;
  initialIdentity: SiteIdentity;
  derivedTools?: string[];
}) {
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [isSavingIdentity, startIdentityTransition] = useTransition();
  const [isSavingContent, startContentTransition] = useTransition();
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(initialIdentity.fullName);
  const [titleRole, setTitleRole] = useState(initialIdentity.titleRole);
  const [shortBio, setShortBio] = useState(initialIdentity.shortBio);
  const [extendedBio, setExtendedBio] = useState(initialIdentity.extendedBio);
  const [avatarUrl, setAvatarUrl] = useState(initialIdentity.avatarUrl);

  const [introLine, setIntroLine] = useState(initialContent.introLine);
  const [originParagraphOne, setOriginParagraphOne] = useState(
    initialContent.originParagraphOne
  );
  const [originParagraphTwo, setOriginParagraphTwo] = useState(
    initialContent.originParagraphTwo
  );
  const [principles, setPrinciples] = useState<AboutPrinciple[]>(
    initialContent.principles
  );
  const [docSteps, setDocSteps] = useState<AboutDocStep[]>(initialContent.docSteps);

  const [editingPrincipleIndex, setEditingPrincipleIndex] = useState<number | null>(
    null
  );
  const [editingPrincipleDraft, setEditingPrincipleDraft] = useState<AboutPrinciple>({
    id: '',
    title: '',
    body: '',
  });
  const [isNewPrincipleOpen, setIsNewPrincipleOpen] = useState(false);
  const [newPrincipleDraft, setNewPrincipleDraft] = useState<AboutPrinciple>({
    id: '',
    title: '',
    body: '',
  });

  const [editingStepIndex, setEditingStepIndex] = useState<number | null>(null);
  const [editingStepDraft, setEditingStepDraft] = useState<AboutDocStep>({
    step: '',
    desc: '',
  });
  const [isNewStepOpen, setIsNewStepOpen] = useState(false);
  const [newStepDraft, setNewStepDraft] = useState<AboutDocStep>({
    step: '',
    desc: '',
  });

  const readOnlyTools = useMemo(() => {
    const unique = Array.from(new Set(derivedTools.map((tool) => tool.trim()).filter(Boolean)));
    return unique.sort((a, b) => a.localeCompare(b));
  }, [derivedTools]);

  async function uploadAvatar(file: File) {
    if (!file.type.startsWith('image/')) {
      setFeedback({ type: 'error', message: 'Only image files are allowed for avatars.' });
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const presignResponse = await fetch('/api/uploads/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || 'application/octet-stream',
          kind: 'settings-avatar',
        }),
      });

      const presign = (await presignResponse.json()) as {
        error?: string;
        uploadUrl?: string;
        publicUrl?: string;
        key?: string;
        headers?: Record<string, string>;
      };

      if (!presignResponse.ok || !presign.uploadUrl) {
        throw new Error(presign.error || 'Failed to create avatar upload URL.');
      }

      const uploadResponse = await fetch(presign.uploadUrl, {
        method: 'PUT',
        headers: presign.headers ?? { 'Content-Type': file.type },
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed for "${file.name}".`);
      }
      const uploaded = (await uploadResponse.json().catch(() => ({}))) as {
        publicUrl?: string;
      };
      const resolvedPublicUrl = uploaded.publicUrl ?? presign.publicUrl;
      if (!resolvedPublicUrl) {
        throw new Error('Storage upload did not return a public URL.');
      }

      setAvatarUrl(resolvedPublicUrl);
      setFeedback({
        type: 'success',
        message: 'Avatar uploaded. Save About identity to persist it.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error instanceof Error ? error.message : 'Avatar upload failed.',
      });
    } finally {
      setIsUploadingAvatar(false);
    }
  }

  function saveIdentity() {
    startIdentityTransition(async () => {
      const result = await saveAboutIdentityAction({
        fullName: fullName.trim(),
        titleRole: titleRole.trim(),
        shortBio: shortBio.trim(),
        extendedBio: extendedBio.trim(),
        avatarUrl: avatarUrl.trim(),
      });

      if (!result.ok) {
        setFeedback({
          type: 'error',
          message: result.error || 'Failed to save About identity.',
        });
        return;
      }

      setFeedback({ type: 'success', message: 'About identity saved.' });
    });
  }

  function saveContent() {
    const normalizedIntro = introLine.trim();
    const normalizedOriginOne = originParagraphOne.trim();
    const normalizedOriginTwo = originParagraphTwo.trim();

    const normalizedPrinciples = principles
      .map((item, index) => ({
        id: item.id.trim() || String(index + 1).padStart(2, '0'),
        title: item.title.trim(),
        body: item.body.trim(),
      }))
      .filter((item) => Boolean(item.title) || Boolean(item.body));

    const normalizedDocSteps = docSteps
      .map((item) => ({
        step: normalizeLabel(item.step),
        desc: item.desc.trim(),
      }))
      .filter((item) => Boolean(item.step) || Boolean(item.desc));

    if (!normalizedIntro) {
      setFeedback({ type: 'error', message: 'Intro line is required.' });
      return;
    }
    if (!normalizedOriginOne || !normalizedOriginTwo) {
      setFeedback({
        type: 'error',
        message: 'Both origin paragraphs are required.',
      });
      return;
    }
    if (normalizedPrinciples.length === 0) {
      setFeedback({ type: 'error', message: 'Add at least one principle.' });
      return;
    }
    if (normalizedPrinciples.some((item) => !item.title || !item.body)) {
      setFeedback({
        type: 'error',
        message: 'Each principle needs a title and body.',
      });
      return;
    }
    if (normalizedDocSteps.length === 0) {
      setFeedback({ type: 'error', message: 'Add at least one documentation step.' });
      return;
    }
    if (normalizedDocSteps.some((item) => !item.step || !item.desc)) {
      setFeedback({
        type: 'error',
        message: 'Each documentation step needs a step label and description.',
      });
      return;
    }

    startContentTransition(async () => {
      const result = await saveAboutPageContentAction({
        introLine: normalizedIntro,
        principles: normalizedPrinciples,
        docSteps: normalizedDocSteps,
        tools: readOnlyTools,
        originParagraphOne: normalizedOriginOne,
        originParagraphTwo: normalizedOriginTwo,
      });

      if (!result.ok) {
        setFeedback({
          type: 'error',
          message: result.error || 'Failed to save About content.',
        });
        return;
      }

      setPrinciples(result.data.principles);
      setDocSteps(result.data.docSteps);
      setIntroLine(result.data.introLine);
      setOriginParagraphOne(result.data.originParagraphOne);
      setOriginParagraphTwo(result.data.originParagraphTwo);
      setFeedback({ type: 'success', message: 'About page content saved.' });
    });
  }

  function openNewPrincipleForm() {
    setIsNewPrincipleOpen(true);
    setNewPrincipleDraft({
      id: nextPrincipleId(principles),
      title: '',
      body: '',
    });
  }

  function saveNewPrinciple() {
    const next: AboutPrinciple = {
      id: newPrincipleDraft.id.trim() || nextPrincipleId(principles),
      title: newPrincipleDraft.title.trim(),
      body: newPrincipleDraft.body.trim(),
    };
    if (!next.title && !next.body) {
      setIsNewPrincipleOpen(false);
      return;
    }
    setPrinciples((current) => [...current, next]);
    setIsNewPrincipleOpen(false);
    setNewPrincipleDraft({ id: '', title: '', body: '' });
  }

  function startEditPrinciple(index: number) {
    setEditingPrincipleIndex(index);
    setEditingPrincipleDraft({ ...principles[index] });
  }

  function saveEditedPrinciple() {
    if (editingPrincipleIndex === null) return;
    const next: AboutPrinciple = {
      id: editingPrincipleDraft.id.trim() || String(editingPrincipleIndex + 1).padStart(2, '0'),
      title: editingPrincipleDraft.title.trim(),
      body: editingPrincipleDraft.body.trim(),
    };
    setPrinciples((current) =>
      current.map((item, index) => (index === editingPrincipleIndex ? next : item))
    );
    setEditingPrincipleIndex(null);
    setEditingPrincipleDraft({ id: '', title: '', body: '' });
  }

  function openNewStepForm() {
    setIsNewStepOpen(true);
    setNewStepDraft({ step: '', desc: '' });
  }

  function saveNewStep() {
    const next: AboutDocStep = {
      step: normalizeLabel(newStepDraft.step),
      desc: newStepDraft.desc.trim(),
    };
    if (!next.step && !next.desc) {
      setIsNewStepOpen(false);
      return;
    }
    setDocSteps((current) => [...current, next]);
    setIsNewStepOpen(false);
    setNewStepDraft({ step: '', desc: '' });
  }

  function startEditStep(index: number) {
    setEditingStepIndex(index);
    setEditingStepDraft({ ...docSteps[index] });
  }

  function saveEditedStep() {
    if (editingStepIndex === null) return;
    const next: AboutDocStep = {
      step: normalizeLabel(editingStepDraft.step),
      desc: editingStepDraft.desc.trim(),
    };
    setDocSteps((current) =>
      current.map((item, index) => (index === editingStepIndex ? next : item))
    );
    setEditingStepIndex(null);
    setEditingStepDraft({ step: '', desc: '' });
  }

  const avatarInitials = initialsFromName(fullName);

  return (
    <div className="space-y-5 pb-24">
      <div>
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
          CONTENT
        </div>
        <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
          About Page
        </h1>
      </div>

      {feedback ? (
        <div
          className={`rounded-brutal border px-4 py-3 font-mono text-[11px] ${
            feedback.type === 'error'
              ? 'border-red-500/40 text-red-400 bg-red-500/10'
              : 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10'
          }`}
        >
          {feedback.message}
        </div>
      ) : null}

      <Panel
        title="Portfolio Identity"
        subtitle="Controls avatar and profile content rendered on public About."
      >
        <div className="grid grid-cols-1 lg:grid-cols-[auto_1fr] gap-5">
          <div className="space-y-3">
            <div className="w-24 h-24 border-2 border-indigo/40 flex items-center justify-center bg-[#0A0A0A] overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt={fullName || 'Avatar'} className="w-full h-full object-cover" />
              ) : (
                <span className="font-mono text-lg font-bold tracking-[0.2em] text-indigo-bright">
                  {avatarInitials}
                </span>
              )}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  void uploadAvatar(file);
                }
                event.target.value = '';
              }}
              className="hidden"
            />
            <ActionButton
              label={isUploadingAvatar ? 'Uploading...' : 'Upload Avatar'}
              onClick={() => avatarInputRef.current?.click()}
              disabled={isUploadingAvatar}
            />
          </div>

          <div className="space-y-3">
            <Field label="Full Name" value={fullName} onChange={setFullName} placeholder="Your name" />
            <Field
              label="Title / Role"
              value={titleRole}
              onChange={setTitleRole}
              placeholder="Designer & Developer"
            />
            <TextArea
              label="Short Bio"
              value={shortBio}
              onChange={setShortBio}
              rows={3}
              placeholder="Short introduction shown in About identity block."
            />
            <TextArea
              label="Extended Bio"
              value={extendedBio}
              onChange={setExtendedBio}
              rows={4}
              placeholder="Optional expanded background paragraph."
            />
            <Field
              label="Avatar URL"
              value={avatarUrl}
              onChange={setAvatarUrl}
              placeholder="/uploads/settings/settings-avatar/..."
            />
          </div>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={saveIdentity}
            disabled={isSavingIdentity}
            className="px-5 py-2.5 font-mono text-[11px] tracking-[0.16em] uppercase rounded-brutal bg-indigo hover:bg-indigo-bright text-white border border-transparent disabled:opacity-50"
          >
            {isSavingIdentity ? 'Saving...' : 'Save About Identity'}
          </button>
        </div>
      </Panel>

      <Panel
        title="Core About Content"
        subtitle="Headlines and origin narrative for the About page."
      >
        <TextArea
          label="Intro Line"
          value={introLine}
          onChange={setIntroLine}
          rows={2}
          placeholder="How I work. How I think. How I document."
        />
        <TextArea
          label="Origin Paragraph One"
          value={originParagraphOne}
          onChange={setOriginParagraphOne}
          rows={4}
          placeholder="Why this system exists..."
        />
        <TextArea
          label="Origin Paragraph Two"
          value={originParagraphTwo}
          onChange={setOriginParagraphTwo}
          rows={4}
          placeholder="How this differs from a static portfolio..."
        />
      </Panel>

      <CollapsibleSection
        title="Principles"
        description="How you work and think. Cards rendered in public About."
        badge={principles.length}
      >
        <div className="space-y-3">
          {principles.length === 0 ? (
            <div className="border border-indigo/10 rounded-brutal p-3 font-mono text-[10px] text-zinc-lighter">
              No principles yet.
            </div>
          ) : (
            principles.map((principle, index) => (
              <div
                key={`principle-${index}`}
                className="border border-indigo/10 rounded-brutal p-3 bg-[#0A0A0A] space-y-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-[10px] text-raw-white">
                    <span className="text-indigo-bright">{principle.id}</span> {principle.title}
                  </div>
                  <div className="flex items-center gap-2">
                    <ActionButton label="Edit" onClick={() => startEditPrinciple(index)} />
                    <ActionButton
                      label="Remove"
                      variant="danger"
                      onClick={() =>
                        setPrinciples((current) => current.filter((_, itemIndex) => itemIndex !== index))
                      }
                    />
                  </div>
                </div>
                {principle.body ? (
                  <p className="font-mono text-[10px] text-zinc-lighter">{principle.body}</p>
                ) : null}
              </div>
            ))
          )}

          {editingPrincipleIndex !== null ? (
            <div className="border border-indigo/15 rounded-brutal p-3 bg-[#090B16] space-y-3">
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                Edit Principle
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3">
                <Field
                  label="ID"
                  value={editingPrincipleDraft.id}
                  onChange={(value) =>
                    setEditingPrincipleDraft((current) => ({ ...current, id: value }))
                  }
                  placeholder="01"
                />
                <Field
                  label="Title"
                  value={editingPrincipleDraft.title}
                  onChange={(value) =>
                    setEditingPrincipleDraft((current) => ({ ...current, title: value }))
                  }
                  placeholder="Documentation-First"
                />
              </div>
              <TextArea
                label="Body"
                value={editingPrincipleDraft.body}
                onChange={(value) =>
                  setEditingPrincipleDraft((current) => ({ ...current, body: value }))
                }
                rows={3}
                placeholder="Principle details..."
              />
              <div className="flex items-center gap-2">
                <ActionButton label="Save Principle" onClick={saveEditedPrinciple} />
                <ActionButton
                  label="Cancel"
                  variant="secondary"
                  onClick={() => {
                    setEditingPrincipleIndex(null);
                    setEditingPrincipleDraft({ id: '', title: '', body: '' });
                  }}
                />
              </div>
            </div>
          ) : null}

          {isNewPrincipleOpen ? (
            <div className="border border-indigo/15 rounded-brutal p-3 bg-[#090B16] space-y-3">
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                New Principle
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3">
                <Field
                  label="ID"
                  value={newPrincipleDraft.id}
                  onChange={(value) => setNewPrincipleDraft((current) => ({ ...current, id: value }))}
                  placeholder="04"
                />
                <Field
                  label="Title"
                  value={newPrincipleDraft.title}
                  onChange={(value) =>
                    setNewPrincipleDraft((current) => ({ ...current, title: value }))
                  }
                  placeholder="Iteration Is Evidence"
                />
              </div>
              <TextArea
                label="Body"
                value={newPrincipleDraft.body}
                onChange={(value) => setNewPrincipleDraft((current) => ({ ...current, body: value }))}
                rows={3}
                placeholder="Principle details..."
              />
              <div className="flex items-center gap-2">
                <ActionButton label="Save Principle" onClick={saveNewPrinciple} />
                <ActionButton
                  label="Cancel"
                  variant="secondary"
                  onClick={() => {
                    setIsNewPrincipleOpen(false);
                    setNewPrincipleDraft({ id: '', title: '', body: '' });
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={openNewPrincipleForm}
              className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
            >
              + New Principle
            </button>
          )}
        </div>
      </CollapsibleSection>

      <CollapsibleSection
        title="Documentation Steps"
        description="Step-by-step method shown in public About."
        badge={docSteps.length}
      >
        <div className="space-y-3">
          {docSteps.length === 0 ? (
            <div className="border border-indigo/10 rounded-brutal p-3 font-mono text-[10px] text-zinc-lighter">
              No documentation steps yet.
            </div>
          ) : (
            docSteps.map((step, index) => (
              <div
                key={`doc-step-${index}`}
                className="border border-indigo/10 rounded-brutal p-3 bg-[#0A0A0A] space-y-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-[10px] text-raw-white">
                    <span className="text-indigo-bright">{step.step}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ActionButton label="Edit" onClick={() => startEditStep(index)} />
                    <ActionButton
                      label="Remove"
                      variant="danger"
                      onClick={() =>
                        setDocSteps((current) => current.filter((_, itemIndex) => itemIndex !== index))
                      }
                    />
                  </div>
                </div>
                {step.desc ? (
                  <p className="font-mono text-[10px] text-zinc-lighter">{step.desc}</p>
                ) : null}
              </div>
            ))
          )}

          {editingStepIndex !== null ? (
            <div className="border border-indigo/15 rounded-brutal p-3 bg-[#090B16] space-y-3">
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                Edit Documentation Step
              </div>
              <Field
                label="Step Label"
                value={editingStepDraft.step}
                onChange={(value) => setEditingStepDraft((current) => ({ ...current, step: value }))}
                placeholder="DEFINE"
              />
              <TextArea
                label="Description"
                value={editingStepDraft.desc}
                onChange={(value) => setEditingStepDraft((current) => ({ ...current, desc: value }))}
                rows={3}
                placeholder="Describe what happens in this step..."
              />
              <div className="flex items-center gap-2">
                <ActionButton label="Save Step" onClick={saveEditedStep} />
                <ActionButton
                  label="Cancel"
                  variant="secondary"
                  onClick={() => {
                    setEditingStepIndex(null);
                    setEditingStepDraft({ step: '', desc: '' });
                  }}
                />
              </div>
            </div>
          ) : null}

          {isNewStepOpen ? (
            <div className="border border-indigo/15 rounded-brutal p-3 bg-[#090B16] space-y-3">
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                New Documentation Step
              </div>
              <Field
                label="Step Label"
                value={newStepDraft.step}
                onChange={(value) => setNewStepDraft((current) => ({ ...current, step: value }))}
                placeholder="REFLECT"
              />
              <TextArea
                label="Description"
                value={newStepDraft.desc}
                onChange={(value) => setNewStepDraft((current) => ({ ...current, desc: value }))}
                rows={3}
                placeholder="Describe what happens in this step..."
              />
              <div className="flex items-center gap-2">
                <ActionButton label="Save Step" onClick={saveNewStep} />
                <ActionButton
                  label="Cancel"
                  variant="secondary"
                  onClick={() => {
                    setIsNewStepOpen(false);
                    setNewStepDraft({ step: '', desc: '' });
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={openNewStepForm}
              className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
            >
              + New Documentation Step
            </button>
          )}
        </div>
      </CollapsibleSection>

      <Panel
        title="Tool Index (Read Only)"
        subtitle="Tools are automatically derived from project tools and tags. Edit them in Project forms."
      >
        {readOnlyTools.length === 0 ? (
          <p className="font-mono text-[11px] text-zinc-lighter">
            No tools derived yet. Add tools on projects to populate this index.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {readOnlyTools.map((tool) => (
              <span
                key={tool}
                className="font-mono text-[10px] tracking-[0.16em] uppercase px-2.5 py-1 border border-indigo/30 text-indigo-bright"
              >
                {tool}
              </span>
            ))}
          </div>
        )}
      </Panel>

      <div className="pt-1">
        <button
          type="button"
          onClick={saveContent}
          disabled={isSavingContent}
          className="px-5 py-2.5 font-mono text-[11px] tracking-[0.16em] uppercase rounded-brutal bg-indigo hover:bg-indigo-bright text-white border border-transparent disabled:opacity-50"
        >
          {isSavingContent ? 'Saving...' : 'Save About Content'}
        </button>
      </div>
    </div>
  );
}
