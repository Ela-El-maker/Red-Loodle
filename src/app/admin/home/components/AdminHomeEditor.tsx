'use client';

import { useState, useTransition } from 'react';
import type { ReactNode } from 'react';

import { saveHomePageContentAction } from '@/app/admin/home/actions';
import type { HomePageContentDocument, HomePillar } from '@/lib/content/types';

type Feedback = {
  type: 'success' | 'error';
  message: string;
};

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
  multiline,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-zinc-lighter">
        {label}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={rows}
          placeholder={placeholder}
          className="w-full bg-[#0A0A0A] border border-zinc-light/45 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors resize-y placeholder:text-zinc-lighter"
        />
      ) : (
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          className="w-full bg-[#0A0A0A] border border-zinc-light/45 text-raw-white font-mono text-sm px-3 py-2.5 rounded-brutal outline-none focus:border-indigo transition-colors placeholder:text-zinc-lighter"
        />
      )}
    </label>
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

function nextPillarId(pillars: HomePillar[]) {
  let max = 0;
  for (const pillar of pillars) {
    const parsed = Number.parseInt(pillar.id, 10);
    if (Number.isFinite(parsed) && parsed > max) {
      max = parsed;
    }
  }
  return String(max + 1).padStart(2, '0');
}

function splitItemsToArray(value: string) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function AdminHomeEditor({
  initialContent,
}: {
  initialContent: HomePageContentDocument;
}) {
  const [isPending, startTransition] = useTransition();
  const [heroLabel, setHeroLabel] = useState(initialContent.heroLabel);
  const [heroDescription, setHeroDescription] = useState(
    initialContent.heroDescription
  );
  const [whatSectionTitle, setWhatSectionTitle] = useState(
    initialContent.whatSectionTitle
  );
  const [whatSectionDescription, setWhatSectionDescription] = useState(
    initialContent.whatSectionDescription
  );
  const [pillars, setPillars] = useState<HomePillar[]>(initialContent.pillars);
  const [quoteText, setQuoteText] = useState(initialContent.quoteText);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const [editingPillarIndex, setEditingPillarIndex] = useState<number | null>(null);
  const [editingPillarDraft, setEditingPillarDraft] = useState<HomePillar>({
    id: '',
    title: '',
    description: '',
    items: [],
  });
  const [editingItemsText, setEditingItemsText] = useState('');

  const [isNewPillarOpen, setIsNewPillarOpen] = useState(false);
  const [newPillarDraft, setNewPillarDraft] = useState<HomePillar>({
    id: '',
    title: '',
    description: '',
    items: [],
  });
  const [newItemsText, setNewItemsText] = useState('');

  function onSave() {
    const normalizedPillars = pillars
      .map((pillar, index) => ({
        id: pillar.id.trim() || String(index + 1).padStart(2, '0'),
        title: pillar.title.trim(),
        description: pillar.description.trim(),
        items: pillar.items.map((item) => item.trim()).filter(Boolean),
      }))
      .filter(
        (pillar) =>
          Boolean(pillar.title) ||
          Boolean(pillar.description) ||
          pillar.items.length > 0
      );

    if (!heroLabel.trim() || !heroDescription.trim()) {
      setFeedback({
        type: 'error',
        message: 'Hero label and hero description are required.',
      });
      return;
    }

    if (!whatSectionTitle.trim() || !whatSectionDescription.trim()) {
      setFeedback({
        type: 'error',
        message: 'What section title and description are required.',
      });
      return;
    }

    if (normalizedPillars.length === 0) {
      setFeedback({ type: 'error', message: 'Add at least one pillar.' });
      return;
    }

    if (
      normalizedPillars.some(
        (pillar) =>
          !pillar.id || !pillar.title || !pillar.description || pillar.items.length === 0
      )
    ) {
      setFeedback({
        type: 'error',
        message: 'Each pillar needs an id, title, description, and at least one item.',
      });
      return;
    }

    if (!quoteText.trim()) {
      setFeedback({ type: 'error', message: 'Quote text is required.' });
      return;
    }

    startTransition(async () => {
      const result = await saveHomePageContentAction({
        heroLabel: heroLabel.trim(),
        heroDescription: heroDescription.trim(),
        whatSectionTitle: whatSectionTitle.trim(),
        whatSectionDescription: whatSectionDescription.trim(),
        pillars: normalizedPillars,
        quoteText: quoteText.trim(),
      });

      if (!result.ok) {
        setFeedback({
          type: 'error',
          message: result.error || 'Failed to save home content.',
        });
        return;
      }

      setPillars(result.data.pillars);
      setFeedback({ type: 'success', message: 'Home content saved.' });
    });
  }

  function startEditPillar(index: number) {
    const pillar = pillars[index];
    setEditingPillarIndex(index);
    setEditingPillarDraft({ ...pillar });
    setEditingItemsText(pillar.items.join('\n'));
  }

  function saveEditedPillar() {
    if (editingPillarIndex === null) return;
    const next: HomePillar = {
      id: editingPillarDraft.id.trim() || String(editingPillarIndex + 1).padStart(2, '0'),
      title: editingPillarDraft.title.trim(),
      description: editingPillarDraft.description.trim(),
      items: splitItemsToArray(editingItemsText),
    };

    setPillars((current) =>
      current.map((pillar, index) => (index === editingPillarIndex ? next : pillar))
    );
    setEditingPillarIndex(null);
    setEditingPillarDraft({ id: '', title: '', description: '', items: [] });
    setEditingItemsText('');
  }

  function openNewPillarForm() {
    setIsNewPillarOpen(true);
    setNewPillarDraft({
      id: nextPillarId(pillars),
      title: '',
      description: '',
      items: [],
    });
    setNewItemsText('');
  }

  function saveNewPillar() {
    const next: HomePillar = {
      id: newPillarDraft.id.trim() || nextPillarId(pillars),
      title: newPillarDraft.title.trim(),
      description: newPillarDraft.description.trim(),
      items: splitItemsToArray(newItemsText),
    };

    if (!next.title && !next.description && next.items.length === 0) {
      setIsNewPillarOpen(false);
      return;
    }

    setPillars((current) => [...current, next]);
    setIsNewPillarOpen(false);
    setNewPillarDraft({ id: '', title: '', description: '', items: [] });
    setNewItemsText('');
  }

  return (
    <div className="space-y-5 pb-24">
      <div>
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
          CONTENT
        </div>
        <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
          Home Page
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
        title="Hero Section"
        subtitle="Top block on public Home page."
      >
        <Field label="Hero Label" value={heroLabel} onChange={setHeroLabel} />
        <Field
          label="Hero Description"
          value={heroDescription}
          onChange={setHeroDescription}
          multiline
          rows={6}
        />
      </Panel>

      <Panel
        title="What This Documents"
        subtitle="Title/description and structured pillars."
      >
        <Field
          label="What Section Title"
          value={whatSectionTitle}
          onChange={setWhatSectionTitle}
        />
        <Field
          label="What Section Description"
          value={whatSectionDescription}
          onChange={setWhatSectionDescription}
          multiline
          rows={4}
        />
      </Panel>

      <section className="border border-indigo/10 rounded-brutal overflow-hidden bg-[#07090f]">
        <div className="px-5 py-4 border-b border-indigo/10">
          <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-indigo-bright">
            Pillars
          </div>
          <p className="font-mono text-[10px] text-zinc-lighter mt-1">
            Structured pillar cards. No raw JSON.
          </p>
        </div>
        <div className="p-5 space-y-3">
          {pillars.length === 0 ? (
            <div className="border border-indigo/10 rounded-brutal p-3 font-mono text-[10px] text-zinc-lighter">
              No pillars yet.
            </div>
          ) : (
            pillars.map((pillar, index) => (
              <div
                key={`pillar-${index}`}
                className="border border-indigo/10 rounded-brutal p-3 bg-[#0A0A0A] space-y-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="font-mono text-[10px] text-raw-white">
                    <span className="text-indigo-bright">{pillar.id}</span> {pillar.title}
                  </div>
                  <div className="flex items-center gap-2">
                    <ActionButton label="Edit" onClick={() => startEditPillar(index)} />
                    <ActionButton
                      label="Remove"
                      variant="danger"
                      onClick={() =>
                        setPillars((current) =>
                          current.filter((_, itemIndex) => itemIndex !== index)
                        )
                      }
                    />
                  </div>
                </div>
                {pillar.description ? (
                  <p className="font-mono text-[10px] text-zinc-lighter">{pillar.description}</p>
                ) : null}
                {pillar.items.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {pillar.items.map((item, itemIndex) => (
                      <span
                        key={`pillar-item-${index}-${itemIndex}`}
                        className="px-2 py-1 border border-indigo/20 font-mono text-[9px] text-zinc-lighter rounded-brutal"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ))
          )}

          {editingPillarIndex !== null ? (
            <div className="border border-indigo/15 rounded-brutal p-3 bg-[#090B16] space-y-3">
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                Edit Pillar
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3">
                <Field
                  label="ID"
                  value={editingPillarDraft.id}
                  onChange={(value) =>
                    setEditingPillarDraft((current) => ({ ...current, id: value }))
                  }
                  placeholder="01"
                />
                <Field
                  label="Title"
                  value={editingPillarDraft.title}
                  onChange={(value) =>
                    setEditingPillarDraft((current) => ({ ...current, title: value }))
                  }
                  placeholder="Process"
                />
              </div>
              <Field
                label="Description"
                value={editingPillarDraft.description}
                onChange={(value) =>
                  setEditingPillarDraft((current) => ({ ...current, description: value }))
                }
                multiline
                rows={3}
                placeholder="How the work happened..."
              />
              <Field
                label="Items (one per line)"
                value={editingItemsText}
                onChange={setEditingItemsText}
                multiline
                rows={5}
                placeholder="Research and initial brief"
              />
              <div className="flex items-center gap-2">
                <ActionButton label="Save Pillar" onClick={saveEditedPillar} />
                <ActionButton
                  label="Cancel"
                  variant="secondary"
                  onClick={() => {
                    setEditingPillarIndex(null);
                    setEditingPillarDraft({
                      id: '',
                      title: '',
                      description: '',
                      items: [],
                    });
                    setEditingItemsText('');
                  }}
                />
              </div>
            </div>
          ) : null}

          {isNewPillarOpen ? (
            <div className="border border-indigo/15 rounded-brutal p-3 bg-[#090B16] space-y-3">
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                New Pillar
              </div>
              <div className="grid grid-cols-1 md:grid-cols-[120px_1fr] gap-3">
                <Field
                  label="ID"
                  value={newPillarDraft.id}
                  onChange={(value) =>
                    setNewPillarDraft((current) => ({ ...current, id: value }))
                  }
                  placeholder="04"
                />
                <Field
                  label="Title"
                  value={newPillarDraft.title}
                  onChange={(value) =>
                    setNewPillarDraft((current) => ({ ...current, title: value }))
                  }
                  placeholder="Quality"
                />
              </div>
              <Field
                label="Description"
                value={newPillarDraft.description}
                onChange={(value) =>
                  setNewPillarDraft((current) => ({ ...current, description: value }))
                }
                multiline
                rows={3}
                placeholder="How quality is sustained..."
              />
              <Field
                label="Items (one per line)"
                value={newItemsText}
                onChange={setNewItemsText}
                multiline
                rows={5}
                placeholder="Code reviews"
              />
              <div className="flex items-center gap-2">
                <ActionButton label="Save Pillar" onClick={saveNewPillar} />
                <ActionButton
                  label="Cancel"
                  variant="secondary"
                  onClick={() => {
                    setIsNewPillarOpen(false);
                    setNewPillarDraft({ id: '', title: '', description: '', items: [] });
                    setNewItemsText('');
                  }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={openNewPillarForm}
              className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
            >
              + New Pillar
            </button>
          )}
        </div>
      </section>

      <Panel title="Quote" subtitle="Closing statement below Home content sections.">
        <Field
          label="Quote Text"
          value={quoteText}
          onChange={setQuoteText}
          multiline
          rows={3}
        />
      </Panel>

      <button
        type="button"
        onClick={onSave}
        disabled={isPending}
        className="px-5 py-2.5 font-mono text-[11px] tracking-[0.15em] uppercase rounded-brutal bg-indigo hover:bg-indigo-bright text-white border border-transparent disabled:opacity-50"
      >
        {isPending ? 'Saving...' : 'Save Home Content'}
      </button>
    </div>
  );
}
