'use client';

import { useRef, useState, useTransition } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import {
  createReflectionAction,
  deleteReflectionAction,
  setReflectionVisibilityAction,
  updateReflectionAction,
} from '@/app/admin/reflections/actions';
import type {
  ReflectionEntry,
  ReflectionTagType,
  ReflectionVisibility,
} from '@/lib/reflections/types';

type Mode = 'create' | 'edit';

interface Props {
  mode: Mode;
  initial?: ReflectionEntry;
}

const TAG_TYPE_OPTIONS: ReflectionTagType[] = ['project', 'category', 'topic'];
const VISIBILITY_OPTIONS: ReflectionVisibility[] = ['Public', 'Private'];

function normalizeDateValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const fullDate = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (fullDate) return fullDate[1];
  const yearMonth = trimmed.match(/^(\d{4}-\d{2})$/);
  if (yearMonth) return `${yearMonth[1]}-01`;
  return trimmed;
}

export function ReflectionEditorForm({ mode, initial }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [date, setDate] = useState(
    normalizeDateValue(initial?.date ?? new Date().toISOString().slice(0, 10))
  );
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [tag, setTag] = useState(initial?.tag ?? '');
  const [tagType, setTagType] = useState<ReflectionTagType>(
    initial?.tagType ?? 'topic'
  );
  const [visibility, setVisibility] = useState<ReflectionVisibility>(
    initial?.visibility ?? 'Public'
  );

  const [feedback, setFeedback] = useState<{
    type: 'error' | 'success';
    message: string;
  } | null>(null);

  function validate() {
    if (!date.trim()) return 'Date is required.';
    if (!title.trim()) return 'Title is required.';
    if (!body.trim()) return 'Body is required.';
    if (!tag.trim()) return 'Tag is required.';
    return null;
  }

  function buildPayload(visibilityOverride?: ReflectionVisibility) {
    return {
      date,
      title,
      body,
      tag,
      tagType,
      visibility: visibilityOverride ?? visibility,
    };
  }

  function runAction(
    task: () => Promise<{
      ok: boolean;
      error?: string;
      data?: { id: string };
    }>
  ) {
    startTransition(async () => {
      const result = await task();
      if (!result.ok) {
        setFeedback({
          type: 'error',
          message: result.error || 'Operation failed.',
        });
        return;
      }

      setFeedback({ type: 'success', message: 'Saved successfully.' });
      if (result.data?.id) {
        router.push(`/admin/reflections/${result.data.id}/edit`);
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-5 pb-24">
      <div>
        <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
          REFLECTION
        </div>
        <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
          {mode === 'create' ? 'Create Reflection' : 'Edit Reflection'}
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

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-5 space-y-4">
        <h2 className="font-mono text-[10px] tracking-[0.28em] uppercase text-indigo-bright">
          Core Info
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field
            label="Date *"
            value={date}
            onChange={setDate}
            type="date"
          />
          <SelectField
            label="Visibility"
            value={visibility}
            onChange={(value) => setVisibility(value as ReflectionVisibility)}
            options={VISIBILITY_OPTIONS}
          />
        </div>

        <Field
          label="Reflection Title *"
          value={title}
          onChange={setTitle}
          placeholder="e.g. Shipping under ambiguity"
        />
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-0 overflow-hidden">
        <div className="p-5 border-b border-indigo/10">
          <h2 className="font-mono text-[10px] tracking-[0.25em] uppercase text-indigo-bright">
            Content Sections
          </h2>
        </div>

        <div className="space-y-1.5 p-1.5">
          <CollapsibleEditorSection
            title="Reflection Body"
            description="Main reflection content"
            defaultOpen={Boolean(!body)}
          >
            <Field
              label="Body *"
              value={body}
              onChange={setBody}
              multiline
              rows={10}
              placeholder="Write the reflection..."
            />
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Tagging"
            description="Tag label and type"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field
                label="Tag *"
                value={tag}
                onChange={setTag}
                placeholder="REDLOODLE"
              />
              <SelectField
                label="Tag Type"
                value={tagType}
                onChange={(value) => setTagType(value as ReflectionTagType)}
                options={TAG_TYPE_OPTIONS}
              />
            </div>
          </CollapsibleEditorSection>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {mode === 'create' ? (
          <button
            type="button"
            disabled={isPending}
            onClick={() => {
              const baseError = validate();
              if (baseError) {
                setFeedback({ type: 'error', message: baseError });
                return;
              }
              runAction(() => createReflectionAction(buildPayload()));
            }}
            className="px-4 py-2 border border-emerald-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-emerald-400 hover:bg-emerald-500/10"
          >
            Create Reflection
          </button>
        ) : (
          <>
            <button
              type="button"
              disabled={isPending || !initial}
              onClick={() => {
                const baseError = validate();
                if (baseError) {
                  setFeedback({ type: 'error', message: baseError });
                  return;
                }
                runAction(() =>
                  updateReflectionAction({
                    reflectionId: initial!.id,
                    ...buildPayload(),
                  })
                );
              }}
              className="px-4 py-2 border border-indigo/30 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-indigo-bright hover:bg-indigo/10"
            >
              Save Changes
            </button>
            {initial ? (
              <>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(() =>
                      setReflectionVisibilityAction(initial.id, 'Public')
                    )
                  }
                  className="px-4 py-2 border border-emerald-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-emerald-400 hover:bg-emerald-500/10"
                >
                  Publish
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(() =>
                      setReflectionVisibilityAction(initial.id, 'Private')
                    )
                  }
                  className="px-4 py-2 border border-amber-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-amber-400 hover:bg-amber-500/10"
                >
                  Hide (Private)
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Delete "${initial.title}" permanently? This cannot be undone.`
                    );
                    if (!confirmed) return;

                    startTransition(async () => {
                      const result = await deleteReflectionAction(initial.id);
                      if (!result.ok) {
                        setFeedback({
                          type: 'error',
                          message: result.error || 'Failed to delete reflection.',
                        });
                        return;
                      }
                      router.push('/admin/reflections');
                      router.refresh();
                    });
                  }}
                  className="px-4 py-2 border border-red-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-red-400 hover:bg-red-500/10"
                >
                  Delete Reflection
                </button>
              </>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  idSuffix?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  disabled?: boolean;
  type?: 'text' | 'date' | 'month';
}) {
  const baseId = props.idSuffix ?? props.label;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fieldId = `reflection-field-${baseId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}`;
  const inputType = props.type ?? 'text';
  const usesCalendar = inputType === 'date' || inputType === 'month';

  function openCalendar() {
    if (!inputRef.current || props.disabled) return;
    const pickerInput = inputRef.current as HTMLInputElement & {
      showPicker?: () => void;
    };
    if (typeof pickerInput.showPicker === 'function') {
      pickerInput.showPicker();
      return;
    }
    pickerInput.focus();
    pickerInput.click();
  }

  return (
    <div className="space-y-1">
      <label
        htmlFor={fieldId}
        className="font-mono text-[9px] tracking-[0.24em] uppercase text-zinc-lighter"
      >
        {props.label}
      </label>
      {props.multiline ? (
        <textarea
          id={fieldId}
          name={fieldId}
          value={props.value}
          onChange={(event) => props.onChange(event.target.value)}
          placeholder={props.placeholder}
          rows={props.rows ?? 4}
          disabled={props.disabled}
          className="w-full bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-[13px] px-3 py-2 rounded-brutal outline-none focus:border-indigo transition-colors disabled:opacity-60"
        />
      ) : (
        <div className="relative">
          <input
            ref={inputRef}
            id={fieldId}
            name={fieldId}
            type={inputType}
            value={props.value}
            onChange={(event) => props.onChange(event.target.value)}
            placeholder={props.placeholder}
            disabled={props.disabled}
            className={`w-full h-10 bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-[13px] px-3 py-2 rounded-brutal outline-none focus:border-indigo transition-colors disabled:opacity-60 ${
              usesCalendar
                ? 'pr-16 cursor-pointer [color-scheme:dark] [&::-webkit-calendar-picker-indicator]:opacity-0'
                : ''
            }`}
          />
          {usesCalendar ? (
            <button
              type="button"
              onClick={openCalendar}
              disabled={props.disabled}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 px-2 border border-indigo/30 rounded-brutal font-mono text-[9px] tracking-[0.14em] uppercase text-indigo-bright hover:bg-indigo/10 disabled:opacity-50"
              aria-label={`Pick ${props.label}`}
            >
              Cal
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

function SelectField(props: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  idSuffix?: string;
  options: string[];
}) {
  const baseId = props.idSuffix ?? props.label;
  const fieldId = `reflection-field-${baseId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')}`;

  return (
    <div className="space-y-1">
      <label
        htmlFor={fieldId}
        className="font-mono text-[9px] tracking-[0.24em] uppercase text-zinc-lighter"
      >
        {props.label}
      </label>
      <select
        id={fieldId}
        name={fieldId}
        value={props.value}
        onChange={(event) => props.onChange(event.target.value)}
        className="w-full h-10 bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-[13px] px-3 py-2 rounded-brutal outline-none focus:border-indigo transition-colors"
      >
        {props.options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

function CollapsibleEditorSection(props: {
  title: string;
  description: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(Boolean(props.defaultOpen));

  return (
    <section className="border border-indigo/10 rounded-brutal overflow-hidden bg-[#06070D]">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        className="w-full px-4 py-3.5 flex items-center justify-between text-left bg-[#262832] hover:bg-[#2e3040] transition-colors"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 text-raw-white font-mono text-sm">{isOpen ? 'v' : '>'}</span>
          <div>
            <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-raw-white">
              {props.title}
            </div>
            <div className="font-mono text-[10px] text-zinc-lighter mt-0.5">{props.description}</div>
          </div>
        </div>
        <span className="font-mono text-[9px] tracking-[0.22em] uppercase text-zinc-lighter">
          {isOpen ? 'Collapse' : 'Expand'}
        </span>
      </button>

      {isOpen ? <div className="border-t border-indigo/10 p-4 bg-[#05060B]">{props.children}</div> : null}
    </section>
  );
}
