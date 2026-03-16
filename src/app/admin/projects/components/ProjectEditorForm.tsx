'use client';

import { useEffect, useMemo, useRef, useState, useTransition } from 'react';
import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';

import {
  createProjectAction,
  deleteProjectAction,
  saveProjectDraftAction,
  setProjectVisibilityAction,
  updateProjectAction,
} from '@/app/admin/projects/actions';
import type {
  AdminProjectAsset,
  DecisionCard,
  GalleryImage,
  Metric,
  ProjectCategory,
  ProjectDetail,
  ProjectLookup,
  ProjectStatus,
  ProcessStep,
  TimelineEntry,
  VersionEntry,
  VisibilityRule,
} from '@/lib/projects/types';

type Mode = 'create' | 'edit';

interface Props {
  mode: Mode;
  initial?: ProjectDetail;
  assets?: AdminProjectAsset[];
  projectLookup?: ProjectLookup[];
  createDefaults?: {
    visibility: VisibilityRule;
  };
}

const STATUS_OPTIONS: ProjectStatus[] = [
  'Idea',
  'Planning',
  'Active',
  'Completed',
  'Paused',
  'Archived',
];
const CATEGORY_OPTIONS: ProjectCategory[] = ['Design', 'Code', 'Writing', 'Research', 'Experiment'];
const VISIBILITY_OPTIONS: VisibilityRule[] = ['Public', 'Draft', 'Private'];

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function getFilenameFromKey(key: string) {
  const parts = key.split('/');
  return parts[parts.length - 1] || key;
}

function toAltFromFilename(filename: string) {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  return withoutExt.replace(/[-_]+/g, ' ').trim() || 'Project media';
}

function normalizeMonthValue(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/^(\d{4})-(\d{2})/);
  if (!match) return trimmed;
  return `${match[1]}-${match[2]}`;
}

export function ProjectEditorForm({
  mode,
  initial,
  assets = [],
  projectLookup = [],
  createDefaults,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isClientReady, setIsClientReady] = useState(false);

  const [title, setTitle] = useState(initial?.title ?? '');
  const [slug, setSlug] = useState(initial?.slug ?? '');
  const [summary, setSummary] = useState(initial?.summary ?? '');
  const [status, setStatus] = useState<ProjectStatus>(initial?.status ?? 'Idea');
  const [category, setCategory] = useState<ProjectCategory>(initial?.category ?? 'Design');
  const [visibility, setVisibility] = useState<VisibilityRule>(
    initial?.visibility ?? createDefaults?.visibility ?? 'Draft'
  );
  const [dateStarted, setDateStarted] = useState(normalizeMonthValue(initial?.dateStarted ?? ''));
  const [year] = useState(String(initial?.year ?? ''));
  const [duration, setDuration] = useState(initial?.duration ?? '');
  const [role, setRole] = useState(initial?.role ?? '');
  const [toolTags, setToolTags] = useState<string[]>(initial?.tools ?? []);
  const [toolDraft, setToolDraft] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.coverImageUrl ?? '');
  const [liveUrl, setLiveUrl] = useState(initial?.liveUrl ?? '');
  const [repoUrl, setRepoUrl] = useState(initial?.repoUrl ?? '');
  const [caseStudyUrl, setCaseStudyUrl] = useState(initial?.caseStudyUrl ?? '');

  const [overview, setOverview] = useState(initial?.content.overview ?? '');
  const [objective, setObjective] = useState(initial?.content.objective ?? '');
  const [problem, setProblem] = useState(initial?.content.problem ?? '');
  const [process, setProcess] = useState(initial?.content.process ?? '');
  const [decisions, setDecisions] = useState(initial?.content.decisions ?? '');
  const [outcome, setOutcome] = useState(initial?.content.outcome ?? '');
  const [lessons, setLessons] = useState(initial?.content.lessons ?? '');

  const [processSteps, setProcessSteps] = useState<ProcessStep[]>(
    initial?.content.processSteps ?? []
  );
  const [decisionCards, setDecisionCards] = useState<DecisionCard[]>(
    initial?.content.decisionCards ?? []
  );
  const [metrics, setMetrics] = useState<Metric[]>(initial?.content.metrics ?? []);
  const [timeline, setTimeline] = useState<TimelineEntry[]>(
    (initial?.content.timeline ?? []).map((entry) => ({
      ...entry,
      date: normalizeMonthValue(entry.date),
    }))
  );
  const [versions, setVersions] = useState<VersionEntry[]>(
    (initial?.content.versions ?? []).map((entry) => ({
      ...entry,
      date: normalizeMonthValue(entry.date),
    }))
  );
  const [galleryItems, setGalleryItems] = useState<GalleryImage[]>(initial?.content.gallery ?? []);

  const [plannedImprovementsText, setPlannedImprovementsText] = useState(
    (initial?.content.whatNext.plannedImprovements ?? []).join('\n')
  );
  const [unresolvedIssuesText, setUnresolvedIssuesText] = useState(
    (initial?.content.whatNext.unresolvedIssues ?? []).join('\n')
  );
  const [v2IdeasText, setV2IdeasText] = useState(
    (initial?.content.whatNext.v2Ideas ?? []).join('\n')
  );
  const [relatedSlugs, setRelatedSlugs] = useState<string[]>(
    initial?.content.relatedSlugs ?? []
  );
  const [isNewVersionFormOpen, setIsNewVersionFormOpen] = useState(false);
  const [newVersionDraft, setNewVersionDraft] = useState<VersionEntry>({
    tag: '',
    date: '',
    note: '',
  });
  const [editingVersionIndex, setEditingVersionIndex] = useState<number | null>(null);
  const [editingVersionDraft, setEditingVersionDraft] = useState<VersionEntry>({
    tag: '',
    date: '',
    note: '',
  });
  const [isNewDecisionFormOpen, setIsNewDecisionFormOpen] = useState(false);
  const [newDecisionDraft, setNewDecisionDraft] = useState<DecisionCard>({
    decision: '',
    why: '',
    alternative: '',
  });
  const [editingDecisionIndex, setEditingDecisionIndex] = useState<number | null>(null);
  const [editingDecisionDraft, setEditingDecisionDraft] = useState<DecisionCard>({
    decision: '',
    why: '',
    alternative: '',
  });
  const [isNewProcessStepFormOpen, setIsNewProcessStepFormOpen] = useState(false);
  const [newProcessStepDraft, setNewProcessStepDraft] = useState<ProcessStep>({
    number: '',
    title: '',
    description: '',
    image: '',
    imageAlt: '',
  });
  const [editingProcessStepIndex, setEditingProcessStepIndex] = useState<number | null>(null);
  const [editingProcessStepDraft, setEditingProcessStepDraft] = useState<ProcessStep>({
    number: '',
    title: '',
    description: '',
    image: '',
    imageAlt: '',
  });
  const [isNewTimelineFormOpen, setIsNewTimelineFormOpen] = useState(false);
  const [newTimelineDraft, setNewTimelineDraft] = useState<TimelineEntry>({
    date: '',
    type: 'Started',
    title: '',
    description: '',
  });
  const [editingTimelineIndex, setEditingTimelineIndex] = useState<number | null>(null);
  const [editingTimelineDraft, setEditingTimelineDraft] = useState<TimelineEntry>({
    date: '',
    type: 'Started',
    title: '',
    description: '',
  });
  const [isNewGalleryMetaFormOpen, setIsNewGalleryMetaFormOpen] = useState(false);
  const [newGalleryMetaDraft, setNewGalleryMetaDraft] = useState<GalleryImage>({
    src: '',
    alt: '',
    caption: '',
  });
  const [editingGalleryMetaIndex, setEditingGalleryMetaIndex] = useState<number | null>(null);
  const [editingGalleryMetaDraft, setEditingGalleryMetaDraft] = useState<GalleryImage>({
    src: '',
    alt: '',
    caption: '',
  });

  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; message: string } | null>(
    null
  );

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  const parsedTools = useMemo(
    () =>
      toolTags
        .map((tool) => tool.trim())
        .filter(Boolean),
    [toolTags]
  );

  const imageAssets = useMemo(
    () => assets.filter((asset) => asset.mimeType.startsWith('image/')),
    [assets]
  );
  const availableRelatedProjects = useMemo(
    () => projectLookup.filter((project) => project.slug !== slug),
    [projectLookup, slug]
  );

  function toggleGalleryAsset(asset: AdminProjectAsset) {
    const filename = getFilenameFromKey(asset.key);
    setGalleryItems((current) => {
      const exists = current.some((item) => item.src === asset.publicUrl);
      if (exists) {
        return current.filter((item) => item.src !== asset.publicUrl);
      }

      return [
        ...current,
        {
          src: asset.publicUrl,
          alt: toAltFromFilename(filename),
          caption: '',
        },
      ];
    });
  }

  function removeGalleryUrl(url: string) {
    setGalleryItems((current) => current.filter((item) => item.src !== url));
  }

  function normalizeProcessSteps(values: ProcessStep[]) {
    return values
      .map((item) => ({
        number: item.number.trim(),
        title: item.title.trim(),
        description: item.description.trim(),
        image: item.image?.trim() || undefined,
        imageAlt: item.imageAlt?.trim() || undefined,
      }))
      .filter(
        (item) =>
          Boolean(item.number) ||
          Boolean(item.title) ||
          Boolean(item.description) ||
          Boolean(item.image)
      );
  }

  function normalizeDecisionCards(values: DecisionCard[]) {
    return values
      .map((item) => ({
        decision: item.decision.trim(),
        why: item.why.trim(),
        alternative: item.alternative.trim(),
      }))
      .filter((item) => Boolean(item.decision) || Boolean(item.why) || Boolean(item.alternative));
  }

  function normalizeMetrics(values: Metric[]) {
    return values
      .map((item) => ({
        value: item.value.trim(),
        label: item.label.trim(),
      }))
      .filter((item) => Boolean(item.value) || Boolean(item.label));
  }

  function normalizeTimeline(values: TimelineEntry[]) {
    return values
      .map((item) => ({
        date: item.date.trim(),
        type: item.type,
        title: item.title.trim(),
        description: item.description.trim(),
      }))
      .filter(
        (item) =>
          Boolean(item.date) || Boolean(item.title) || Boolean(item.description)
      );
  }

  function normalizeVersions(values: VersionEntry[]) {
    return values
      .map((item) => ({
        tag: item.tag.trim(),
        date: item.date.trim(),
        note: item.note.trim(),
      }))
      .filter((item) => Boolean(item.tag) || Boolean(item.date) || Boolean(item.note));
  }

  function normalizeGallery(values: GalleryImage[]) {
    return values
      .map((item) => ({
        src: item.src.trim(),
        alt: item.alt.trim(),
        caption: item.caption?.trim() || undefined,
      }))
      .filter((item) => Boolean(item.src));
  }

  function buildPayload(visibilityOverride?: VisibilityRule) {
    const nextVisibility = visibilityOverride ?? visibility;
    return {
      slug,
      title,
      summary,
      status,
      category,
      visibility: nextVisibility,
      dateStarted,
      year: year ? Number(year) : undefined,
      duration,
      role,
      tools: parsedTools,
      coverImageUrl,
      liveUrl,
      repoUrl,
      caseStudyUrl,
      content: {
        overview,
        objective,
        problem,
        process,
        decisions,
        outcome,
        lessons,
        processSteps: normalizeProcessSteps(processSteps),
        decisionCards: normalizeDecisionCards(decisionCards),
        metrics: normalizeMetrics(metrics),
        timeline: normalizeTimeline(timeline),
        versions: normalizeVersions(versions),
        gallery: normalizeGallery(galleryItems),
        whatNext: {
          plannedImprovements: plannedImprovementsText
            .split('\n')
            .map((item) => item.trim())
            .filter(Boolean),
          unresolvedIssues: unresolvedIssuesText
            .split('\n')
            .map((item) => item.trim())
            .filter(Boolean),
          v2Ideas: v2IdeasText
            .split('\n')
            .map((item) => item.trim())
            .filter(Boolean),
        },
        relatedSlugs,
      },
    };
  }

  function validateBase() {
    if (!title.trim()) return 'Title is required.';
    if (!slug.trim()) return 'Slug is required.';
    if (!summary.trim()) return 'Summary is required.';
    if (parsedTools.length === 0) return 'At least one tool is required.';
    return null;
  }

  function runAction(
    task: () => Promise<{ ok: boolean; error?: string; data?: { slug: string } }>
  ) {
    startTransition(async () => {
      const result = await task();
      if (!result.ok) {
        setFeedback({ type: 'error', message: result.error || 'Operation failed.' });
        return;
      }

      setFeedback({ type: 'success', message: 'Saved successfully.' });
      if (result.data?.slug) {
        router.push(`/admin/projects/${result.data.slug}/edit`);
      }
      router.refresh();
    });
  }

  function updateMetric(index: number, patch: Partial<Metric>) {
    setMetrics((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item))
    );
  }

  function toggleRelatedSlug(slugValue: string) {
    setRelatedSlugs((current) =>
      current.includes(slugValue)
        ? current.filter((item) => item !== slugValue)
        : [...current, slugValue]
    );
  }

  function addToolTag(value: string) {
    const nextValue = value.trim();
    if (!nextValue) return;
    setToolTags((current) => {
      if (current.some((tool) => tool.toLowerCase() === nextValue.toLowerCase())) {
        return current;
      }
      return [...current, nextValue];
    });
  }

  function removeToolTag(value: string) {
    setToolTags((current) => current.filter((tool) => tool !== value));
  }

  function openNewProcessStepForm() {
    setIsNewProcessStepFormOpen(true);
    setNewProcessStepDraft({
      number: String(processSteps.length + 1).padStart(2, '0'),
      title: '',
      description: '',
      image: '',
      imageAlt: '',
    });
  }

  function saveNewProcessStep() {
    if (
      !newProcessStepDraft.number.trim() &&
      !newProcessStepDraft.title.trim() &&
      !newProcessStepDraft.description.trim() &&
      !(newProcessStepDraft.image ?? '').trim()
    ) {
      setIsNewProcessStepFormOpen(false);
      return;
    }
    setProcessSteps((current) => [...current, { ...newProcessStepDraft }]);
    setIsNewProcessStepFormOpen(false);
  }

  function startEditProcessStep(index: number) {
    setEditingProcessStepIndex(index);
    setEditingProcessStepDraft({ ...processSteps[index] });
  }

  function cancelEditProcessStep() {
    setEditingProcessStepIndex(null);
    setEditingProcessStepDraft({
      number: '',
      title: '',
      description: '',
      image: '',
      imageAlt: '',
    });
  }

  function saveEditedProcessStep() {
    if (editingProcessStepIndex === null) return;
    setProcessSteps((current) =>
      current.map((item, itemIndex) =>
        itemIndex === editingProcessStepIndex ? { ...editingProcessStepDraft } : item
      )
    );
    cancelEditProcessStep();
  }

  function openNewTimelineForm() {
    setIsNewTimelineFormOpen(true);
    setNewTimelineDraft({
      date: '',
      type: 'Started',
      title: '',
      description: '',
    });
  }

  function saveNewTimeline() {
    if (
      !newTimelineDraft.date.trim() &&
      !newTimelineDraft.title.trim() &&
      !newTimelineDraft.description.trim()
    ) {
      setIsNewTimelineFormOpen(false);
      return;
    }
    setTimeline((current) => [...current, { ...newTimelineDraft }]);
    setIsNewTimelineFormOpen(false);
  }

  function startEditTimeline(index: number) {
    setEditingTimelineIndex(index);
    setEditingTimelineDraft({
      ...timeline[index],
      date: normalizeMonthValue(timeline[index]?.date ?? ''),
    });
  }

  function cancelEditTimeline() {
    setEditingTimelineIndex(null);
    setEditingTimelineDraft({
      date: '',
      type: 'Started',
      title: '',
      description: '',
    });
  }

  function saveEditedTimeline() {
    if (editingTimelineIndex === null) return;
    setTimeline((current) =>
      current.map((item, itemIndex) =>
        itemIndex === editingTimelineIndex ? { ...editingTimelineDraft } : item
      )
    );
    cancelEditTimeline();
  }

  function openNewGalleryMetaForm() {
    setIsNewGalleryMetaFormOpen(true);
    setNewGalleryMetaDraft({ src: '', alt: '', caption: '' });
  }

  function saveNewGalleryMeta() {
    if (!newGalleryMetaDraft.src.trim()) {
      setIsNewGalleryMetaFormOpen(false);
      return;
    }
    setGalleryItems((current) => [...current, { ...newGalleryMetaDraft }]);
    setIsNewGalleryMetaFormOpen(false);
  }

  function startEditGalleryMeta(index: number) {
    setEditingGalleryMetaIndex(index);
    setEditingGalleryMetaDraft({ ...galleryItems[index] });
  }

  function cancelEditGalleryMeta() {
    setEditingGalleryMetaIndex(null);
    setEditingGalleryMetaDraft({ src: '', alt: '', caption: '' });
  }

  function saveEditedGalleryMeta() {
    if (editingGalleryMetaIndex === null) return;
    setGalleryItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === editingGalleryMetaIndex ? { ...editingGalleryMetaDraft } : item
      )
    );
    cancelEditGalleryMeta();
  }

  function openNewVersionForm() {
    setIsNewVersionFormOpen(true);
    setNewVersionDraft({ tag: '', date: '', note: '' });
  }

  function saveNewVersion() {
    if (
      !newVersionDraft.tag.trim() &&
      !newVersionDraft.date.trim() &&
      !newVersionDraft.note.trim()
    ) {
      setIsNewVersionFormOpen(false);
      setNewVersionDraft({ tag: '', date: '', note: '' });
      return;
    }

    setVersions((current) => [
      ...current,
      {
        tag: newVersionDraft.tag,
        date: newVersionDraft.date,
        note: newVersionDraft.note,
      },
    ]);
    setIsNewVersionFormOpen(false);
    setNewVersionDraft({ tag: '', date: '', note: '' });
  }

  function startEditVersion(index: number) {
    setEditingVersionIndex(index);
    setEditingVersionDraft({
      ...versions[index],
      date: normalizeMonthValue(versions[index]?.date ?? ''),
    });
  }

  function cancelEditVersion() {
    setEditingVersionIndex(null);
    setEditingVersionDraft({ tag: '', date: '', note: '' });
  }

  function saveEditedVersion() {
    if (editingVersionIndex === null) return;
    setVersions((current) =>
      current.map((item, itemIndex) =>
        itemIndex === editingVersionIndex ? { ...editingVersionDraft } : item
      )
    );
    cancelEditVersion();
  }

  function openNewDecisionForm() {
    setIsNewDecisionFormOpen(true);
    setNewDecisionDraft({ decision: '', why: '', alternative: '' });
  }

  function saveNewDecision() {
    if (
      !newDecisionDraft.decision.trim() &&
      !newDecisionDraft.why.trim() &&
      !newDecisionDraft.alternative.trim()
    ) {
      setIsNewDecisionFormOpen(false);
      setNewDecisionDraft({ decision: '', why: '', alternative: '' });
      return;
    }

    setDecisionCards((current) => [...current, { ...newDecisionDraft }]);
    setIsNewDecisionFormOpen(false);
    setNewDecisionDraft({ decision: '', why: '', alternative: '' });
  }

  function startEditDecision(index: number) {
    setEditingDecisionIndex(index);
    setEditingDecisionDraft({ ...decisionCards[index] });
  }

  function cancelEditDecision() {
    setEditingDecisionIndex(null);
    setEditingDecisionDraft({ decision: '', why: '', alternative: '' });
  }

  function saveEditedDecision() {
    if (editingDecisionIndex === null) return;
    setDecisionCards((current) =>
      current.map((item, itemIndex) =>
        itemIndex === editingDecisionIndex ? { ...editingDecisionDraft } : item
      )
    );
    cancelEditDecision();
  }

  const titleLine = mode === 'create' ? 'Create Project' : `Edit Project: ${initial?.title ?? ''}`;

  return (
    <div className="space-y-5 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-indigo-bright mb-1">
            PROJECT
          </div>
          <h1 className="font-mono text-2xl font-bold tracking-[-0.02em] text-raw-white">
            {titleLine}
          </h1>
        </div>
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
            label="Project Title *"
            value={title}
            onChange={(value) => {
              setTitle(value);
              if (mode === 'create') setSlug(slugify(value));
            }}
            placeholder="e.g. REDLOODLE"
          />
          <Field
            label="Slug (auto-generated)"
            value={slug}
            onChange={setSlug}
            disabled={mode === 'edit'}
            placeholder="e.g. redloodle-portfolio"
          />
        </div>

        <Field
          label="Short Summary *"
          value={summary}
          onChange={setSummary}
          multiline
          rows={2}
          placeholder="One or two sentences describing the project..."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectField
            label="Status"
            value={status}
            onChange={(value) => setStatus(value as ProjectStatus)}
            options={STATUS_OPTIONS}
          />
          <SelectField
            label="Category"
            value={category}
            onChange={(value) => setCategory(value as ProjectCategory)}
            options={CATEGORY_OPTIONS}
          />
          <SelectField
            label="Visibility"
            value={visibility}
            onChange={(value) => setVisibility(value as VisibilityRule)}
            options={VISIBILITY_OPTIONS}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Field
            label="Date Started"
            value={dateStarted}
            onChange={setDateStarted}
            type="month"
          />
          <Field label="Duration" value={duration} onChange={setDuration} placeholder="3 months" />
          <Field label="Role" value={role} onChange={setRole} placeholder="Designer & Developer" />
        </div>

        <div className="space-y-2">
          <label className="font-mono text-[9px] tracking-[0.24em] uppercase text-zinc-lighter">
            Tools Used
          </label>
          {parsedTools.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {parsedTools.map((tool) => (
                <span
                  key={tool}
                  className="inline-flex items-center gap-1 px-2 py-1 border border-indigo/35 bg-indigo/12 rounded-brutal font-mono text-[9px] uppercase tracking-[0.12em] text-indigo-bright"
                >
                  {tool}
                  <button
                    type="button"
                    onClick={() => removeToolTag(tool)}
                    className="text-indigo-bright/90 hover:text-raw-white transition-colors"
                    aria-label={`Remove ${tool}`}
                  >
                    x
                  </button>
                </span>
              ))}
            </div>
          ) : null}
          <input
            value={toolDraft}
            onChange={(event) => setToolDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ',') {
                event.preventDefault();
                addToolTag(toolDraft);
                setToolDraft('');
              }
              if (event.key === 'Backspace' && !toolDraft && parsedTools.length > 0) {
                removeToolTag(parsedTools[parsedTools.length - 1]);
              }
            }}
            onBlur={() => {
              if (!toolDraft.trim()) return;
              addToolTag(toolDraft);
              setToolDraft('');
            }}
            placeholder="Type a tool and press Enter..."
            className="w-full h-10 bg-[#0A0A0A] border border-zinc-light/50 text-raw-white font-mono text-[13px] px-3 py-2 rounded-brutal outline-none focus:border-indigo transition-colors"
          />
        </div>

        <Field label="Cover Image URL" value={coverImageUrl} onChange={setCoverImageUrl} />

        <div className="border border-indigo/10 rounded-brutal p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-mono text-[10px] tracking-[0.25em] uppercase text-indigo-bright">
              Media Selection
            </h2>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] text-zinc-lighter">
                Gallery: {galleryItems.length}
              </span>
              {coverImageUrl ? (
                <button
                  type="button"
                  onClick={() => setCoverImageUrl('')}
                  className="px-2.5 py-1 border border-amber-500/35 rounded-brutal font-mono text-[9px] tracking-[0.12em] uppercase text-amber-400 hover:bg-amber-500/10"
                >
                  Clear Cover
                </button>
              ) : null}
            </div>
          </div>
          {mode === 'create' ? (
            <p className="font-mono text-[10px] text-zinc-lighter">
              Create this project first, then upload/select cover and gallery images from its edit
              screen.
            </p>
          ) : imageAssets.length === 0 ? (
            <p className="font-mono text-[10px] text-zinc-lighter">
              No image assets uploaded for this project yet. Upload images in Admin Media, then come
              back here to assign cover/gallery.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {imageAssets.map((asset) => {
                const filename = getFilenameFromKey(asset.key);
                const isCover = coverImageUrl === asset.publicUrl;
                const inGallery = galleryItems.some((item) => item.src === asset.publicUrl);

                return (
                  <div
                    key={asset.id}
                    className="border border-indigo/15 rounded-brutal overflow-hidden bg-[#0A0A0A]"
                  >
                    <div className="aspect-video bg-zinc-light/20">
                      <img
                        src={asset.publicUrl}
                        alt={filename}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="font-mono text-[10px] text-raw-white truncate">
                        {filename}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCoverImageUrl(asset.publicUrl);
                            removeGalleryUrl(asset.publicUrl);
                          }}
                          className={`px-2.5 py-1 border rounded-brutal font-mono text-[9px] tracking-[0.12em] uppercase transition-colors ${
                            isCover
                              ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/10'
                              : 'border-indigo/20 text-zinc-lighter hover:text-raw-white hover:border-indigo/35'
                          }`}
                        >
                          {isCover ? 'Cover' : 'Set Cover'}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleGalleryAsset(asset)}
                          disabled={isCover && !inGallery}
                          className={`px-2.5 py-1 border rounded-brutal font-mono text-[9px] tracking-[0.12em] uppercase transition-colors ${
                            inGallery
                              ? 'border-indigo/45 text-indigo-bright bg-indigo/10'
                              : 'border-indigo/20 text-zinc-lighter hover:text-raw-white hover:border-indigo/35'
                          } disabled:opacity-40 disabled:cursor-not-allowed`}
                        >
                          {isCover && !inGallery
                            ? 'Cover Selected'
                            : inGallery
                              ? 'In Gallery'
                              : 'Add Gallery'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-0 overflow-hidden">
        <div className="p-5 border-b border-indigo/10">
          <h2 className="font-mono text-[10px] tracking-[0.25em] uppercase text-indigo-bright">
            Content Sections
          </h2>
        </div>

        <div className="space-y-1.5 p-1.5">
          <CollapsibleEditorSection
            title="Overview"
            description="High-level project description"
            defaultOpen={Boolean(!overview)}
          >
            <Field
              label="Overview Text"
              idSuffix="overview"
              value={overview}
              onChange={setOverview}
              multiline
              rows={4}
              placeholder="Summarize this project at a glance..."
            />
          </CollapsibleEditorSection>

          <CollapsibleEditorSection title="Objective" description="What you set out to achieve">
            <Field
              label="Objective Text"
              idSuffix="objective"
              value={objective}
              onChange={setObjective}
              multiline
              rows={3}
              placeholder="Describe the target outcome..."
            />
          </CollapsibleEditorSection>

          <CollapsibleEditorSection title="Problem" description="The problem this project solves">
            <Field
              label="Problem Statement"
              idSuffix="problem"
              value={problem}
              onChange={setProblem}
              multiline
              rows={3}
              placeholder="Describe the core issue..."
            />
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Process"
            description="Step-by-step process documentation"
            badge={processSteps.length}
          >
            <div className="space-y-4">
              <Field
                label="Process Description"
                idSuffix="process"
                value={process}
                onChange={setProcess}
                multiline
                rows={4}
                placeholder="Describe your process..."
              />

              <div className="space-y-3">
                {processSteps.length === 0 ? (
                  <div className="border border-indigo/10 rounded-brutal p-2.5 font-mono text-[10px] text-zinc-lighter bg-[#0A0A0A]">
                    No process steps yet.
                  </div>
                ) : (
                  processSteps.map((step, index) => (
                    <div
                      key={`process-step-${index}`}
                      className="border border-indigo/10 rounded-brutal p-2.5 space-y-2 bg-[#0A0A0A]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-mono text-[10px] text-raw-white">
                          {step.number || `Step ${index + 1}`} {step.title ? `- ${step.title}` : ''}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditProcessStep(index)}
                            className="px-2 py-1 border border-indigo/25 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setProcessSteps((current) =>
                                current.filter((_, itemIndex) => itemIndex !== index)
                              )
                            }
                            className="px-2 py-1 border border-red-500/35 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-red-400 hover:bg-red-500/10"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      {step.description ? (
                        <div className="font-mono text-[10px] text-zinc-lighter">{step.description}</div>
                      ) : null}
                    </div>
                  ))
                )}

                {editingProcessStepIndex !== null ? (
                  <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                    <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                      Edit Process Step
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Step Number"
                        idSuffix="edit-process-number"
                        value={editingProcessStepDraft.number}
                        onChange={(value) =>
                          setEditingProcessStepDraft((current) => ({ ...current, number: value }))
                        }
                        placeholder="01"
                      />
                      <Field
                        label="Step Title"
                        idSuffix="edit-process-title"
                        value={editingProcessStepDraft.title}
                        onChange={(value) =>
                          setEditingProcessStepDraft((current) => ({ ...current, title: value }))
                        }
                        placeholder="Discovery and framing"
                      />
                    </div>
                    <Field
                      label="Step Description"
                      idSuffix="edit-process-description"
                      value={editingProcessStepDraft.description}
                      onChange={(value) =>
                        setEditingProcessStepDraft((current) => ({ ...current, description: value }))
                      }
                      multiline
                      rows={3}
                      placeholder="What happened in this step..."
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Step Image URL (optional)"
                        idSuffix="edit-process-image"
                        value={editingProcessStepDraft.image ?? ''}
                        onChange={(value) =>
                          setEditingProcessStepDraft((current) => ({ ...current, image: value }))
                        }
                        placeholder="https://..."
                      />
                      <Field
                        label="Image Alt (optional)"
                        idSuffix="edit-process-image-alt"
                        value={editingProcessStepDraft.imageAlt ?? ''}
                        onChange={(value) =>
                          setEditingProcessStepDraft((current) => ({ ...current, imageAlt: value }))
                        }
                        placeholder="Screenshot of process step"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={saveEditedProcessStep}
                        className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                      >
                        Save Step
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditProcessStep}
                        className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : null}

                {isNewProcessStepFormOpen ? (
                  <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                    <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                      New Process Step
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Step Number"
                        idSuffix="new-process-number"
                        value={newProcessStepDraft.number}
                        onChange={(value) =>
                          setNewProcessStepDraft((current) => ({ ...current, number: value }))
                        }
                        placeholder="01"
                      />
                      <Field
                        label="Step Title"
                        idSuffix="new-process-title"
                        value={newProcessStepDraft.title}
                        onChange={(value) =>
                          setNewProcessStepDraft((current) => ({ ...current, title: value }))
                        }
                        placeholder="Discovery and framing"
                      />
                    </div>
                    <Field
                      label="Step Description"
                      idSuffix="new-process-description"
                      value={newProcessStepDraft.description}
                      onChange={(value) =>
                        setNewProcessStepDraft((current) => ({ ...current, description: value }))
                      }
                      multiline
                      rows={3}
                      placeholder="What happened in this step..."
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <Field
                        label="Step Image URL (optional)"
                        idSuffix="new-process-image"
                        value={newProcessStepDraft.image ?? ''}
                        onChange={(value) =>
                          setNewProcessStepDraft((current) => ({ ...current, image: value }))
                        }
                        placeholder="https://..."
                      />
                      <Field
                        label="Image Alt (optional)"
                        idSuffix="new-process-image-alt"
                        value={newProcessStepDraft.imageAlt ?? ''}
                        onChange={(value) =>
                          setNewProcessStepDraft((current) => ({ ...current, imageAlt: value }))
                        }
                        placeholder="Screenshot of process step"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={saveNewProcessStep}
                        className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                      >
                        Save Step
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewProcessStepFormOpen(false);
                          setNewProcessStepDraft({
                            number: '',
                            title: '',
                            description: '',
                            image: '',
                            imageAlt: '',
                          });
                        }}
                        className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openNewProcessStepForm}
                    className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
                  >
                    + New Process Step
                  </button>
                )}
              </div>
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Decision Log"
            description="Key decisions with rationale and alternatives"
            badge={decisionCards.length}
          >
            <div className="space-y-4">
              <Field
                label="Decision Context (optional intro)"
                idSuffix="decisions"
                value={decisions}
                onChange={setDecisions}
                multiline
                rows={3}
                placeholder="Describe the decision landscape..."
              />

              <div className="space-y-3">
                {decisionCards.length === 0 ? (
                  <div className="border border-indigo/10 rounded-brutal p-2.5 font-mono text-[10px] text-zinc-lighter bg-[#0A0A0A]">
                    No decision cards yet.
                  </div>
                ) : (
                  decisionCards.map((card, index) => (
                    <div
                      key={`decision-card-${index}`}
                      className="border border-indigo/10 rounded-brutal p-2.5 space-y-2 bg-[#0A0A0A]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="font-mono text-[10px] text-raw-white">
                          {card.decision || `Decision ${index + 1}`}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEditDecision(index)}
                            className="px-2 py-1 border border-indigo/25 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDecisionCards((current) =>
                                current.filter((_, itemIndex) => itemIndex !== index)
                              )
                            }
                            className="px-2 py-1 border border-red-500/35 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-red-400 hover:bg-red-500/10"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      {card.why ? (
                        <div className="font-mono text-[10px] text-zinc-lighter">Why: {card.why}</div>
                      ) : null}
                      {card.alternative ? (
                        <div className="font-mono text-[10px] text-zinc-lighter">
                          Alt: {card.alternative}
                        </div>
                      ) : null}
                    </div>
                  ))
                )}

                {editingDecisionIndex !== null ? (
                  <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                    <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                      Edit Decision Card
                    </div>
                    <Field
                      label="Decision Made"
                      idSuffix="edit-decision-made"
                      value={editingDecisionDraft.decision}
                      onChange={(value) =>
                        setEditingDecisionDraft((current) => ({ ...current, decision: value }))
                      }
                      placeholder="What decision was made?"
                    />
                    <Field
                      label="Why"
                      idSuffix="edit-decision-why"
                      value={editingDecisionDraft.why}
                      onChange={(value) =>
                        setEditingDecisionDraft((current) => ({ ...current, why: value }))
                      }
                      multiline
                      rows={3}
                      placeholder="Rationale for this decision..."
                    />
                    <Field
                      label="Alternative Considered"
                      idSuffix="edit-decision-alt"
                      value={editingDecisionDraft.alternative}
                      onChange={(value) =>
                        setEditingDecisionDraft((current) => ({ ...current, alternative: value }))
                      }
                      multiline
                      rows={2}
                      placeholder="What else was considered?"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={saveEditedDecision}
                        className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                      >
                        Save Card
                      </button>
                      <button
                        type="button"
                        onClick={cancelEditDecision}
                        className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : null}

                {isNewDecisionFormOpen ? (
                  <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                    <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                      New Decision Card
                    </div>
                    <Field
                      label="Decision Made"
                      idSuffix="new-decision-made"
                      value={newDecisionDraft.decision}
                      onChange={(value) =>
                        setNewDecisionDraft((current) => ({ ...current, decision: value }))
                      }
                      placeholder="What decision was made?"
                    />
                    <Field
                      label="Why"
                      idSuffix="new-decision-why"
                      value={newDecisionDraft.why}
                      onChange={(value) =>
                        setNewDecisionDraft((current) => ({ ...current, why: value }))
                      }
                      multiline
                      rows={3}
                      placeholder="Rationale for this decision..."
                    />
                    <Field
                      label="Alternative Considered"
                      idSuffix="new-decision-alt"
                      value={newDecisionDraft.alternative}
                      onChange={(value) =>
                        setNewDecisionDraft((current) => ({ ...current, alternative: value }))
                      }
                      multiline
                      rows={2}
                      placeholder="What else was considered?"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={saveNewDecision}
                        className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                      >
                        Save Card
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNewDecisionFormOpen(false);
                          setNewDecisionDraft({ decision: '', why: '', alternative: '' });
                        }}
                        className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={openNewDecisionForm}
                    className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
                  >
                    + New Decision Card
                  </button>
                )}
              </div>
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection title="Outcome" description="Results and impact">
            <Field
              label="Outcome Text"
              idSuffix="outcome"
              value={outcome}
              onChange={setOutcome}
              multiline
              rows={3}
              placeholder="Summarize outcomes and impact..."
            />
          </CollapsibleEditorSection>

          <CollapsibleEditorSection title="Lessons" description="What changed for next time">
            <Field
              label="Lessons Learned"
              idSuffix="lessons"
              value={lessons}
              onChange={setLessons}
              multiline
              rows={3}
              placeholder="What did this project teach?"
            />
          </CollapsibleEditorSection>

          <CollapsibleEditorSection title="Metrics" description="Key measures to highlight impact">
            <div className="space-y-3">
              {metrics.map((metric, index) => (
                <div key={`metric-${index}`} className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end border border-indigo/10 rounded-brutal p-3">
                  <Field
                    label="Value"
                    idSuffix={`metric-value-${index}`}
                    value={metric.value}
                    onChange={(value) => updateMetric(index, { value })}
                    placeholder="+32%"
                  />
                  <Field
                    label="Label"
                    idSuffix={`metric-label-${index}`}
                    value={metric.label}
                    onChange={(value) => updateMetric(index, { label: value })}
                    placeholder="Activation Rate"
                  />
                  <button
                    type="button"
                    onClick={() => setMetrics((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                    className="h-[42px] px-3 border border-red-500/35 rounded-brutal font-mono text-[9px] tracking-[0.12em] uppercase text-red-400 hover:bg-red-500/10"
                  >
                    Remove
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setMetrics((current) => [...current, { value: '', label: '' }])}
                className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
              >
                + Add Metric
              </button>
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Timeline"
            description="Chronological project milestones"
            badge={timeline.length}
          >
            <div className="space-y-3">
              {timeline.length === 0 ? (
                <div className="border border-indigo/10 rounded-brutal p-2.5 font-mono text-[10px] text-zinc-lighter bg-[#0A0A0A]">
                  No timeline entries yet.
                </div>
              ) : (
                timeline.map((entry, index) => (
                  <div
                    key={`timeline-${index}`}
                    className="border border-indigo/10 rounded-brutal p-2.5 space-y-2 bg-[#0A0A0A]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono text-[10px] text-raw-white">
                        <span className="text-indigo-bright">{entry.date || 'undated'}</span>{' '}
                        {entry.title || `Entry ${index + 1}`}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditTimeline(index)}
                          className="px-2 py-1 border border-indigo/25 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTimeline((current) =>
                              current.filter((_, itemIndex) => itemIndex !== index)
                            )
                          }
                          className="px-2 py-1 border border-red-500/35 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-red-400 hover:bg-red-500/10"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="font-mono text-[10px] text-zinc-lighter">
                      {entry.type} {entry.description ? `· ${entry.description}` : ''}
                    </div>
                  </div>
                ))
              )}

              {editingTimelineIndex !== null ? (
                <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                    Edit Timeline Entry
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Date"
                      idSuffix="edit-timeline-date"
                      value={editingTimelineDraft.date}
                      onChange={(value) =>
                        setEditingTimelineDraft((current) => ({ ...current, date: value }))
                      }
                      type="month"
                    />
                    <SelectField
                      label="Type"
                      idSuffix="edit-timeline-type"
                      value={editingTimelineDraft.type}
                      onChange={(value) =>
                        setEditingTimelineDraft((current) => ({
                          ...current,
                          type: value as TimelineEntry['type'],
                        }))
                      }
                      options={['Started', 'Milestone', 'Pivot', 'Update', 'Completed']}
                    />
                  </div>
                  <Field
                    label="Title"
                    idSuffix="edit-timeline-title"
                    value={editingTimelineDraft.title}
                    onChange={(value) =>
                      setEditingTimelineDraft((current) => ({ ...current, title: value }))
                    }
                    placeholder="Kickoff"
                  />
                  <Field
                    label="Description"
                    idSuffix="edit-timeline-description"
                    value={editingTimelineDraft.description}
                    onChange={(value) =>
                      setEditingTimelineDraft((current) => ({ ...current, description: value }))
                    }
                    multiline
                    rows={2}
                    placeholder="What happened at this milestone..."
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveEditedTimeline}
                      className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                    >
                      Save Entry
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditTimeline}
                      className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              {isNewTimelineFormOpen ? (
                <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                    New Timeline Entry
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Date"
                      idSuffix="new-timeline-date"
                      value={newTimelineDraft.date}
                      onChange={(value) =>
                        setNewTimelineDraft((current) => ({ ...current, date: value }))
                      }
                      type="month"
                    />
                    <SelectField
                      label="Type"
                      idSuffix="new-timeline-type"
                      value={newTimelineDraft.type}
                      onChange={(value) =>
                        setNewTimelineDraft((current) => ({
                          ...current,
                          type: value as TimelineEntry['type'],
                        }))
                      }
                      options={['Started', 'Milestone', 'Pivot', 'Update', 'Completed']}
                    />
                  </div>
                  <Field
                    label="Title"
                    idSuffix="new-timeline-title"
                    value={newTimelineDraft.title}
                    onChange={(value) =>
                      setNewTimelineDraft((current) => ({ ...current, title: value }))
                    }
                    placeholder="Kickoff"
                  />
                  <Field
                    label="Description"
                    idSuffix="new-timeline-description"
                    value={newTimelineDraft.description}
                    onChange={(value) =>
                      setNewTimelineDraft((current) => ({ ...current, description: value }))
                    }
                    multiline
                    rows={2}
                    placeholder="What happened at this milestone..."
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveNewTimeline}
                      className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                    >
                      Save Entry
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewTimelineFormOpen(false);
                        setNewTimelineDraft({
                          date: '',
                          type: 'Started',
                          title: '',
                          description: '',
                        });
                      }}
                      className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openNewTimelineForm}
                  className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
                >
                  + New Timeline Entry
                </button>
              )}
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Version History"
            description="Version tags and changelogs"
            badge={versions.length}
          >
            <div className="space-y-3">
              {versions.length === 0 ? (
                <div className="border border-indigo/10 rounded-brutal p-3 font-mono text-[10px] text-zinc-lighter">
                  No versions yet.
                </div>
              ) : (
                versions.map((entry, index) => (
                  <div key={`version-${index}`} className="border border-indigo/10 rounded-brutal p-2.5 space-y-2 bg-[#0A0A0A]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono text-[10px] text-raw-white">
                        <span className="text-indigo-bright">{entry.tag || 'untagged'}</span>
                        {entry.date ? <span className="text-zinc-lighter"> {entry.date}</span> : null}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditVersion(index)}
                          className="px-2 py-1 border border-indigo/25 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setVersions((current) =>
                              current.filter((_, itemIndex) => itemIndex !== index)
                            )
                          }
                          className="px-2 py-1 border border-red-500/35 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-red-400 hover:bg-red-500/10"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="font-mono text-[10px] text-zinc-lighter">{entry.note}</div>
                  </div>
                ))
              )}

              {editingVersionIndex !== null ? (
                <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                    Edit Version Entry
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Version Tag"
                      idSuffix="edit-version-tag"
                      value={editingVersionDraft.tag}
                      onChange={(value) => setEditingVersionDraft((current) => ({ ...current, tag: value }))}
                      placeholder="v2.0"
                    />
                    <Field
                      label="Date"
                      idSuffix="edit-version-date"
                      value={editingVersionDraft.date}
                      onChange={(value) => setEditingVersionDraft((current) => ({ ...current, date: value }))}
                      type="month"
                    />
                  </div>
                  <Field
                    label="Changelog Note"
                    idSuffix="edit-version-note"
                    value={editingVersionDraft.note}
                    onChange={(value) => setEditingVersionDraft((current) => ({ ...current, note: value }))}
                    multiline
                    rows={3}
                    placeholder="What changed in this version?"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveEditedVersion}
                      className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                    >
                      Save Version
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditVersion}
                      className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              {isNewVersionFormOpen ? (
                <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                    New Version Entry
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Field
                      label="Version Tag"
                      idSuffix="new-version-tag"
                      value={newVersionDraft.tag}
                      onChange={(value) => setNewVersionDraft((current) => ({ ...current, tag: value }))}
                      placeholder="v1.0"
                    />
                    <Field
                      label="Date"
                      idSuffix="new-version-date"
                      value={newVersionDraft.date}
                      onChange={(value) => setNewVersionDraft((current) => ({ ...current, date: value }))}
                      type="month"
                    />
                  </div>
                  <Field
                    label="Changelog Note"
                    idSuffix="new-version-note"
                    value={newVersionDraft.note}
                    onChange={(value) => setNewVersionDraft((current) => ({ ...current, note: value }))}
                    multiline
                    rows={3}
                    placeholder="What changed in this version?"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveNewVersion}
                      className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                    >
                      Save Version
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewVersionFormOpen(false);
                        setNewVersionDraft({ tag: '', date: '', note: '' });
                      }}
                      className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openNewVersionForm}
                  className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
                >
                  + New Version Entry
                </button>
              )}
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Gallery Metadata"
            description="Alt text and captions for gallery images"
            badge={galleryItems.length}
          >
            <div className="space-y-3">
              {galleryItems.length === 0 ? (
                <div className="border border-indigo/10 rounded-brutal p-2.5 font-mono text-[10px] text-zinc-lighter bg-[#0A0A0A]">
                  Add gallery images in the Media Selection block above.
                </div>
              ) : (
                galleryItems.map((item, index) => (
                  <div
                    key={`gallery-item-${item.src}-${index}`}
                    className="border border-indigo/10 rounded-brutal p-2.5 space-y-2 bg-[#0A0A0A]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-mono text-[10px] text-zinc-lighter break-all">
                        {item.src}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditGalleryMeta(index)}
                          className="px-2 py-1 border border-indigo/25 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-indigo-bright hover:bg-indigo/10"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => removeGalleryUrl(item.src)}
                          className="px-2 py-1 border border-red-500/35 rounded-brutal font-mono text-[8px] tracking-[0.12em] uppercase text-red-400 hover:bg-red-500/10"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="font-mono text-[10px] text-zinc-lighter">
                      {item.alt || 'No alt text'} {item.caption ? `· ${item.caption}` : ''}
                    </div>
                  </div>
                ))
              )}

              {editingGalleryMetaIndex !== null ? (
                <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                    Edit Gallery Metadata
                  </div>
                  <Field
                    label="Image URL"
                    idSuffix="edit-gallery-src"
                    value={editingGalleryMetaDraft.src}
                    onChange={(value) =>
                      setEditingGalleryMetaDraft((current) => ({ ...current, src: value }))
                    }
                    placeholder="https://..."
                  />
                  <Field
                    label="Alt Text"
                    idSuffix="edit-gallery-alt"
                    value={editingGalleryMetaDraft.alt}
                    onChange={(value) =>
                      setEditingGalleryMetaDraft((current) => ({ ...current, alt: value }))
                    }
                    placeholder="Describe the image..."
                  />
                  <Field
                    label="Caption (optional)"
                    idSuffix="edit-gallery-caption"
                    value={editingGalleryMetaDraft.caption ?? ''}
                    onChange={(value) =>
                      setEditingGalleryMetaDraft((current) => ({ ...current, caption: value }))
                    }
                    placeholder="Optional caption"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveEditedGalleryMeta}
                      className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                    >
                      Save Metadata
                    </button>
                    <button
                      type="button"
                      onClick={cancelEditGalleryMeta}
                      className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              {isNewGalleryMetaFormOpen ? (
                <div className="border border-indigo/15 rounded-brutal p-3 space-y-3 bg-[#090B16]">
                  <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-indigo-bright">
                    New Gallery Metadata
                  </div>
                  <Field
                    label="Image URL"
                    idSuffix="new-gallery-src"
                    value={newGalleryMetaDraft.src}
                    onChange={(value) =>
                      setNewGalleryMetaDraft((current) => ({ ...current, src: value }))
                    }
                    placeholder="https://..."
                  />
                  <Field
                    label="Alt Text"
                    idSuffix="new-gallery-alt"
                    value={newGalleryMetaDraft.alt}
                    onChange={(value) =>
                      setNewGalleryMetaDraft((current) => ({ ...current, alt: value }))
                    }
                    placeholder="Describe the image..."
                  />
                  <Field
                    label="Caption (optional)"
                    idSuffix="new-gallery-caption"
                    value={newGalleryMetaDraft.caption ?? ''}
                    onChange={(value) =>
                      setNewGalleryMetaDraft((current) => ({ ...current, caption: value }))
                    }
                    placeholder="Optional caption"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={saveNewGalleryMeta}
                      className="px-3 py-1.5 border border-indigo/35 bg-indigo/20 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-indigo-bright hover:bg-indigo/30"
                    >
                      Save Metadata
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsNewGalleryMetaFormOpen(false);
                        setNewGalleryMetaDraft({ src: '', alt: '', caption: '' });
                      }}
                      className="px-3 py-1.5 border border-zinc-light/30 rounded-brutal font-mono text-[9px] tracking-[0.16em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/30"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={openNewGalleryMetaForm}
                  className="w-full py-2.5 border border-dashed border-indigo/20 rounded-brutal font-mono text-[10px] tracking-[0.18em] uppercase text-zinc-lighter hover:text-raw-white hover:border-indigo/35"
                >
                  + New Gallery Metadata
                </button>
              )}
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection title="What's Next" description="Future improvements and v2 ideas">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-2.5">
              <Field
                label="Planned Improvements (one per line)"
                idSuffix="planned-improvements"
                value={plannedImprovementsText}
                onChange={setPlannedImprovementsText}
                multiline
                rows={3}
                placeholder="One per line..."
              />
              <Field
                label="Unresolved Issues (one per line)"
                idSuffix="unresolved-issues"
                value={unresolvedIssuesText}
                onChange={setUnresolvedIssuesText}
                multiline
                rows={3}
                placeholder="One per line..."
              />
              <Field
                label="V2 Ideas (one per line)"
                idSuffix="v2-ideas"
                value={v2IdeasText}
                onChange={setV2IdeasText}
                multiline
                rows={3}
                placeholder="One per line..."
              />
            </div>
          </CollapsibleEditorSection>

          <CollapsibleEditorSection
            title="Related Projects"
            description="Link to related projects in the archive"
            badge={relatedSlugs.length}
          >
            {availableRelatedProjects.length === 0 ? (
              <p className="font-mono text-[10px] text-zinc-lighter">
                No other projects available yet. Create more projects to link related entries.
              </p>
            ) : (
              <div className="space-y-3">
                <p className="font-mono text-[10px] text-zinc-lighter">
                  Select projects to show in the Related Projects section on the public page.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {availableRelatedProjects.map((project) => {
                    const checked = relatedSlugs.includes(project.slug);
                    return (
                      <label
                        key={project.id}
                        className={`flex items-center gap-2.5 px-3 py-2 border rounded-brutal transition-colors cursor-pointer ${
                          checked
                            ? 'border-indigo/45 bg-indigo/12 text-indigo-bright'
                            : 'border-indigo/15 text-zinc-lighter hover:border-indigo/35 hover:text-raw-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRelatedSlug(project.slug)}
                          className="h-3.5 w-3.5 rounded border border-zinc-light/50 bg-[#0A0A0A] accent-indigo"
                        />
                        <span className="font-mono text-[10px] uppercase tracking-[0.14em]">
                          {project.title}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <div className="font-mono text-[10px] text-emerald-400">
                  {relatedSlugs.length === 0
                    ? 'No related projects selected'
                    : `${relatedSlugs.length} project${relatedSlugs.length === 1 ? '' : 's'} linked`}
                </div>
              </div>
            )}
          </CollapsibleEditorSection>
        </div>
      </div>

      <div className="bg-zinc border border-indigo/10 rounded-brutal p-4 space-y-3">
        <h2 className="font-mono text-[10px] tracking-[0.25em] uppercase text-indigo-bright">
          Project Links
        </h2>
        <div className="grid grid-cols-1 gap-3">
          <Field
            label="Live Demo URL"
            idSuffix="live-url"
            value={liveUrl}
            onChange={setLiveUrl}
            placeholder="https://..."
          />
          <Field
            label="GitHub Repo URL"
            idSuffix="repo-url"
            value={repoUrl}
            onChange={setRepoUrl}
            placeholder="https://github.com/..."
          />
          <Field
            label="Case Study URL"
            idSuffix="case-study-url"
            value={caseStudyUrl}
            onChange={setCaseStudyUrl}
            placeholder="https://..."
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {mode === 'create' ? (
          <>
            <button
              type="button"
              disabled={isPending || !isClientReady}
              onClick={() => {
                const baseError = validateBase();
                if (baseError) {
                  setFeedback({ type: 'error', message: baseError });
                  return;
                }
                runAction(() => saveProjectDraftAction(buildPayload('Draft')));
              }}
              className="px-4 py-2 border border-indigo/30 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-indigo-bright hover:bg-indigo/10"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={isPending || !isClientReady}
              onClick={() => {
                const baseError = validateBase();
                if (baseError) {
                  setFeedback({ type: 'error', message: baseError });
                  return;
                }
                runAction(() => createProjectAction(buildPayload()));
              }}
              className="px-4 py-2 border border-emerald-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-emerald-400 hover:bg-emerald-500/10"
            >
              Create Project
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              disabled={isPending || !initial || !isClientReady}
              onClick={() => {
                const baseError = validateBase();
                if (baseError) {
                  setFeedback({ type: 'error', message: baseError });
                  return;
                }

                runAction(() =>
                  updateProjectAction({
                    projectId: initial!.id,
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
                  disabled={isPending || !isClientReady}
                  onClick={() =>
                    runAction(() => setProjectVisibilityAction(initial.id, 'Public', initial.slug))
                  }
                  className="px-4 py-2 border border-emerald-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-emerald-400 hover:bg-emerald-500/10"
                >
                  Publish
                </button>
                <button
                  type="button"
                  disabled={isPending || !isClientReady}
                  onClick={() =>
                    runAction(() => setProjectVisibilityAction(initial.id, 'Draft', initial.slug))
                  }
                  className="px-4 py-2 border border-amber-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-amber-400 hover:bg-amber-500/10"
                >
                  Unpublish to Draft
                </button>
                <button
                  type="button"
                  disabled={isPending || !isClientReady}
                  onClick={() => {
                    const confirmed = window.confirm(
                      `Delete "${initial.title}" permanently? This cannot be undone.`
                    );
                    if (!confirmed) return;
                    startTransition(async () => {
                      const result = await deleteProjectAction(initial.id, initial.slug);
                      if (!result.ok) {
                        setFeedback({
                          type: 'error',
                          message: result.error || 'Failed to delete project.',
                        });
                        return;
                      }
                      router.push('/admin/projects');
                      router.refresh();
                    });
                  }}
                  className="px-4 py-2 border border-red-500/40 rounded-brutal font-mono text-[11px] uppercase tracking-[0.15em] text-red-400 hover:bg-red-500/10"
                >
                  Delete Project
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
  const fieldId = `project-field-${baseId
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
  const fieldId = `project-field-${baseId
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
  badge?: number;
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
            <div className="flex items-center gap-2">
              <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-raw-white">
                {props.title}
              </div>
              {typeof props.badge === 'number' ? (
                <span className="inline-flex h-4 min-w-[16px] items-center justify-center px-1 rounded-[2px] border border-indigo/35 bg-indigo/20 text-indigo-bright font-mono text-[9px]">
                  {props.badge}
                </span>
              ) : null}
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
