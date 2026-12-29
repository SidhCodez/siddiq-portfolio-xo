"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowSquareOut,
  CaretDown,
  CaretUp,
  DotsSixVertical,
  FloppyDisk,
  Plus,
  SignOut,
} from "@phosphor-icons/react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Project } from "@/data/projects";
import type { LinkCollection, CuratedLink } from "@/data/links";
import type { TrajectoryItem } from "@/data/trajectory";
import type { Certification } from "@/data/certifications";
import { formatCommunityNoteDate, type CommunityNote } from "@/data/community-notes";
import type { BlogPost } from "@/lib/blog";
import {
  isLinkedInShortUrl,
  toLinkedInEmbedUrl,
} from "@/lib/community-notes";
import type { BlogPostInput, ContentSection } from "@/lib/content/schemas";

type AdminPost = BlogPost & { isNew?: boolean };

interface AdminPanelProps {
  csrf: string;
  trajectory: TrajectoryItem[];
  projects: Project[];
  links: LinkCollection[];
  posts: BlogPost[];
  certifications: Certification[];
  communityNotes: CommunityNote[];
}

type Notice = { kind: "ok" | "error"; message: string } | null;

type FieldType = "text" | "textarea" | "number" | "checkbox" | "list" | "select" | "date";

interface FieldDef {
  key: string;
  label: string;
  type?: FieldType;
  options?: readonly string[];
  rows?: number;
  readOnly?: boolean;
  full?: boolean;
  normalize?: (value: string) => string;
}

const INPUT_CLASS =
  "w-full rounded-[2px] border border-border-surface bg-bg px-3 py-2 font-inter text-sm text-ink outline-none focus:border-accent read-only:opacity-60";

const TRAJECTORY_FIELDS: FieldDef[] = [
  { key: "period", label: "Period" },
  { key: "role", label: "Role" },
  { key: "organization", label: "Organization" },
  { key: "location", label: "Location (optional)" },
  { key: "order", label: "Order", type: "number" },
  { key: "description", label: "Description", type: "textarea", full: true },
  {
    key: "deliverables",
    label: "Deliverables (one per line)",
    type: "list",
    full: true,
  },
];

const PROJECT_CATEGORIES = [
  "AI & SYSTEMS",
  "SECURITY & WEB3",
  "DATA & ARCHIVES",
  "UI ARCHITECTURE",
] as const;

const PROJECT_FIELDS: FieldDef[] = [
  { key: "title", label: "Title" },
  { key: "slug", label: "Slug" },
  { key: "subtitle", label: "Subtitle", full: true },
  { key: "category", label: "Category", type: "select", options: PROJECT_CATEGORIES },
  { key: "year", label: "Year" },
  { key: "role", label: "Role" },
  { key: "clientOrOrg", label: "Client / Org" },
  { key: "image", label: "Image URL (optional)" },
  { key: "displayOrder", label: "Display order", type: "number" },
  { key: "featured", label: "Featured on homepage", type: "checkbox" },
  { key: "metrics", label: "Metrics line" },
  { key: "description", label: "Card description", type: "textarea", full: true },
  { key: "longDescription", label: "Long description", type: "textarea", rows: 5, full: true },
  { key: "tags", label: "Tech tags (one per line)", type: "list", full: true },
  { key: "githubUrl", label: "GitHub URL" },
  { key: "liveUrl", label: "Live URL (optional)" },
  {
    key: "architectureNotes",
    label: "Architecture notes (one per line)",
    type: "list",
    full: true,
  },
  {
    key: "keyOutcomes",
    label: "Key outcomes (one per line)",
    type: "list",
    full: true,
  },
];

const COLLECTION_FIELDS: FieldDef[] = [
  { key: "title", label: "Title" },
  { key: "createdAt", label: "Created (YYYY-MM-DD)" },
  { key: "order", label: "Order", type: "number" },
  { key: "description", label: "Description", type: "textarea", full: true },
];

const LINK_FIELDS: FieldDef[] = [
  { key: "url", label: "URL", full: true },
  { key: "title", label: "Title" },
  { key: "keyword", label: "Keyword" },
  { key: "iconUrl", label: "Icon URL (optional)" },
  { key: "order", label: "Order", type: "number" },
  { key: "description", label: "Description", type: "textarea", full: true },
];

const CERTIFICATION_FIELDS: FieldDef[] = [
  { key: "title", label: "Title" },
  { key: "id", label: "ID (lowercase, hyphens)" },
  { key: "issuer", label: "Issuer" },
  { key: "issuedOn", label: "Issued (2026 or YYYY-MM-DD)" },
  { key: "grade", label: "Grade (optional)" },
  { key: "credentialId", label: "Reference / credential ID (optional)" },
  { key: "order", label: "Order", type: "number" },
  { key: "image", label: "Scan URL or site path", full: true },
  { key: "verifyUrl", label: "Verify URL (optional)", full: true },
  { key: "program", label: "Program / course", type: "textarea", full: true },
  { key: "description", label: "Description", type: "textarea", full: true },
];

const BLOG_FIELDS: FieldDef[] = [
  { key: "title", label: "Title" },
  { key: "slug", label: "Slug" },
  { key: "subtitle", label: "Subtitle", full: true },
  { key: "publishedAt", label: "Published (YYYY-MM-DD)" },
  { key: "category", label: "Category" },
  { key: "tags", label: "Tags (one per line)", type: "list", full: true },
  { key: "excerpt", label: "Excerpt", type: "textarea", full: true },
  { key: "coverImage", label: "Cover image URL (optional)", full: true },
];

function updateAt<T>(items: T[], index: number, patch: Partial<T>): T[] {
  return items.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function FieldGrid<T extends object>({
  value,
  fields,
  onChange,
}: {
  value: T;
  fields: FieldDef[];
  onChange: (patch: Partial<T>) => void;
}) {
  const uid = React.useId();
  const record = value as Record<string, unknown>;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => {
        const id = `${uid}-${field.key}`;
        const raw = record[field.key];
        const set = (next: unknown) =>
          onChange({ [field.key]: next } as Partial<T>);

        return (
          <div
            key={field.key}
            className={`space-y-1.5 ${field.full ? "sm:col-span-2" : ""}`}
          >
            <label
              htmlFor={id}
              className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted"
            >
              {field.label}
            </label>

            {field.type === "textarea" || field.type === "list" ? (
              <textarea
                id={id}
                rows={field.rows ?? (field.type === "list" ? 3 : 3)}
                readOnly={field.readOnly}
                value={
                  field.type === "list"
                    ? Array.isArray(raw)
                      ? (raw as string[]).join("\n")
                      : ""
                    : typeof raw === "string"
                      ? raw
                      : ""
                }
                onChange={(event) => {
                  const value =
                    field.type === "list"
                      ? event.target.value.split("\n")
                      : field.normalize
                        ? field.normalize(event.target.value)
                        : event.target.value;
                  set(value);
                }}
                className={INPUT_CLASS}
              />
            ) : field.type === "select" ? (
              <select
                id={id}
                value={typeof raw === "string" ? raw : ""}
                onChange={(event) => set(event.target.value)}
                className={INPUT_CLASS}
              >
                {field.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : field.type === "checkbox" ? (
              <input
                id={id}
                type="checkbox"
                checked={Boolean(raw)}
                onChange={(event) => set(event.target.checked)}
                className="h-4 w-4 accent-accent"
              />
            ) : (
              <input
                id={id}
                type={
                  field.type === "number"
                    ? "number"
                    : field.type === "date"
                      ? "date"
                      : "text"
                }
                readOnly={field.readOnly}
                value={
                  field.type === "number"
                    ? typeof raw === "number"
                      ? raw
                      : 0
                    : typeof raw === "string"
                      ? raw
                      : ""
                }
                onChange={(event) =>
                  set(
                    field.type === "number"
                      ? Number(event.target.value)
                      : event.target.value
                  )
                }
                className={`${INPUT_CLASS} [color-scheme:dark]`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function SortableEntry({
  entry,
  lastIndex,
  selected,
  canReorder,
  onSelect,
  onMove,
}: {
  entry: { title: string; meta: string; index: number };
  lastIndex: number;
  selected: boolean;
  canReorder: boolean;
  onSelect: () => void;
  onMove: (to: number) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: entry.index, disabled: !canReorder });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`group relative flex items-stretch gap-0.5 rounded-md border transition-colors ${
        selected
          ? "border-accent/50 bg-accent/10"
          : "border-transparent hover:border-border-surface hover:bg-surface"
      } ${isDragging ? "z-10 opacity-50" : ""}`}
    >
      {canReorder && (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag ${entry.title} to reorder`}
          title="Drag to reorder"
          className="flex shrink-0 cursor-grab touch-none items-center pl-1.5 text-muted/50 outline-none hover:text-muted focus-visible:text-ink active:cursor-grabbing"
        >
          <DotsSixVertical size={14} weight="bold" aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className="min-w-0 flex-1 px-2 py-2.5 text-left"
      >
        <span className="block truncate font-inter text-xs font-semibold text-ink">{entry.title}</span>
        <span className="mt-1 block truncate font-mono text-[9px] uppercase tracking-wider text-muted">{entry.meta}</span>
      </button>
      {canReorder && (
        <span className="flex shrink-0 flex-col items-center justify-center gap-0.5 pr-1">
          <button
            type="button"
            onClick={() => onMove(entry.index - 1)}
            disabled={entry.index === 0}
            aria-label={`Move ${entry.title} up`}
            title="Move up"
            className="grid h-4 w-6 place-items-center rounded-[2px] text-muted transition-colors hover:bg-bg hover:text-ink disabled:opacity-25"
          >
            <CaretUp size={9} weight="bold" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMove(entry.index + 1)}
            disabled={entry.index === lastIndex}
            aria-label={`Move ${entry.title} down`}
            title="Move down"
            className="grid h-4 w-6 place-items-center rounded-[2px] text-muted transition-colors hover:bg-bg hover:text-ink disabled:opacity-25"
          >
            <CaretDown size={9} weight="bold" aria-hidden="true" />
          </button>
        </span>
      )}
    </div>
  );
}

function SortableLinkRow({
  linkIndex,
  link,
  selected,
  disabled,
  onSelect,
}: {
  linkIndex: number;
  link: CuratedLink;
  selected: boolean;
  disabled: boolean;
  onSelect: () => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: linkIndex, disabled });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={`group relative flex items-stretch rounded-md border transition-colors ${
        selected
          ? "border-accent/50 bg-accent/10"
          : "border-transparent hover:border-border-surface hover:bg-surface"
      } ${isDragging ? "z-10 opacity-50" : ""}`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        disabled={disabled}
        aria-label={`Drag ${link.title || "link"} to reorder`}
        title="Drag to reorder"
        className="flex shrink-0 cursor-grab touch-none items-center pl-1 text-muted/50 outline-none hover:text-muted focus-visible:text-ink active:cursor-grabbing"
      >
        <DotsSixVertical size={12} weight="bold" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className="min-w-0 flex-1 px-1.5 py-2 text-left"
      >
        <span className="block truncate font-inter text-[11px] font-semibold text-ink">{link.title || "Untitled link"}</span>
        <span className="mt-0.5 block truncate font-mono text-[9px] text-muted">{link.url || "URL missing"}</span>
      </button>
    </div>
  );
}

function EntryWorkspace({
  title,
  description,
  entries,
  selectedIndex,
  onSelect,
  onAdd,
  onReorder,
  addLabel,
  children,
}: {
  title: string;
  description: string;
  entries: { title: string; meta: string }[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onReorder?: (from: number, to: number) => void;
  addLabel: string;
  children: React.ReactNode;
}) {
  const [query, setQuery] = React.useState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const matches = entries
    .map((entry, index) => ({ ...entry, index }))
    .filter((entry) => `${entry.title} ${entry.meta}`.toLowerCase().includes(query.toLowerCase()));
  const canReorder = Boolean(onReorder) && query.trim() === "";

  const move = (from: number, to: number) => {
    if (!onReorder || from === to || to < 0 || to >= entries.length) return;
    onReorder(from, to);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    if (!onReorder || event.over == null) return;
    const from = Number(event.active.id);
    const to = Number(event.over.id);
    if (Number.isInteger(from) && Number.isInteger(to) && from !== to) {
      onReorder(from, to);
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-4 px-1">
        <div className="min-w-0">
          <h2 className="font-fraunces text-xl font-semibold text-ink">
            {title} <span className="font-mono text-xs text-muted">({entries.length})</span>
          </h2>
          <p className="mt-0.5 truncate font-inter text-[11px] text-muted">{description}</p>
        </div>
        <button type="button" onClick={onAdd} className="btn-primary shrink-0 text-[10px]">
          <Plus size={12} weight="bold" />
          <span>{addLabel}</span>
        </button>
      </div>

      <div className="grid min-h-[460px] overflow-hidden rounded-lg border border-border-surface bg-surface lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col border-b border-border-surface bg-bg/45 lg:border-b-0 lg:border-r">
          <div className="border-b border-border-surface p-3">
            <label className="sr-only" htmlFor={`workspace-search-${title.toLowerCase()}`}>Filter {title}</label>
            <input
              id={`workspace-search-${title.toLowerCase()}`}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Find ${title.toLowerCase()}…`}
              className="w-full rounded-md border border-border-surface bg-surface px-3 py-2 font-inter text-xs text-ink outline-none placeholder:text-muted focus:border-accent"
            />
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <div className="max-h-[300px] space-y-1 overflow-y-auto p-2 lg:max-h-[620px]">
              <SortableContext
                items={entries.map((_, index) => index)}
                strategy={verticalListSortingStrategy}
              >
                {matches.map((entry) => (
                  <SortableEntry
                    key={entry.index}
                    entry={entry}
                    lastIndex={entries.length - 1}
                    selected={selectedIndex === entry.index}
                    canReorder={canReorder}
                    onSelect={() => onSelect(entry.index)}
                    onMove={(to) => move(entry.index, to)}
                  />
                ))}
              </SortableContext>
              {matches.length === 0 && <p className="px-3 py-5 font-inter text-xs text-muted">{entries.length ? "No matches." : `No ${title.toLowerCase()} yet.`}</p>}
            </div>
          </DndContext>
          {entries.length > 0 && (
            <div className="mt-auto border-t border-border-surface px-3 py-2 font-mono text-[9px] uppercase tracking-wider text-muted">
              {canReorder ? "Drag or use arrows · saves on SAVE ALL CHANGES" : `${entries.length} entries · select one to edit`}
            </div>
          )}
        </aside>
        <div className="min-w-0 p-3 sm:p-5">{children}</div>
      </div>
    </section>
  );
}

function EntryCard({
  title,
  meta,
  onDelete,
  children,
}: {
  title: string;
  meta?: string;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-surface pb-3">
        <div className="min-w-0">
          <h3 className="truncate font-inter text-sm font-semibold text-ink">{title}</h3>
          {meta && <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-muted">{meta}</p>}
        </div>
        <span className="rounded-full border border-border-surface px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted">Draft</span>
      </div>

      <div className="space-y-5">
        {children}

        <div className="flex flex-wrap items-center gap-3 border-t border-border-surface pt-4">
          <p className="font-inter text-[10px] text-muted">
            Edits stay as drafts until you press <span className="font-bold text-ink">SAVE ALL CHANGES</span>.
          </p>
          <button
            type="button"
            onClick={onDelete}
            className="btn-secondary ml-auto text-[11px]"
          >
            <span>DELETE</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function TrajectoryTab({
  items,
  setItems,
}: {
  items: TrajectoryItem[];
  setItems: React.Dispatch<React.SetStateAction<TrajectoryItem[]>>;
}) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const add = () => {
    setSelectedIndex(items.length);
    setItems([
      ...items,
      {
        id: `entry-${Date.now()}`,
        period: "",
        role: "",
        organization: "",
        location: "",
        description: "",
        deliverables: [],
        order: items.length + 1,
      },
    ]);
  };

  const remove = (index: number) => {
    if (!window.confirm("Delete this trajectory entry?")) return;
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    setSelectedIndex(Math.max(0, Math.min(index, next.length - 1)));
  };

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const selectedId = items[selectedIndex]?.id;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const ordered = next.map((item, index) => ({ ...item, order: index + 1 }));
    setItems(ordered);
    const nextSelected = ordered.findIndex((item) => item.id === selectedId);
    if (nextSelected >= 0) setSelectedIndex(nextSelected);
  };

  const selectedItem = items[selectedIndex];

  return (
    <EntryWorkspace
        title="Trajectory"
        description="Experience entries shown on the homepage timeline, in this order."
        entries={items.map((item) => ({ title: item.role || "Untitled entry", meta: item.organization || "Not published yet" }))}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onAdd={add}
        onReorder={reorder}
        addLabel="ADD ENTRY"
      >
      {selectedItem ? (
        <EntryCard
          title={selectedItem.role || "Untitled entry"}
          meta={selectedItem.organization || "Not published yet"}
          onDelete={() => remove(selectedIndex)}
        >
          <FieldGrid
            value={selectedItem}
            fields={TRAJECTORY_FIELDS}
            onChange={(patch) => setItems(updateAt(items, selectedIndex, patch))}
          />
        </EntryCard>
      ) : <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center"><p className="font-inter text-sm text-muted">No experience entries yet.</p><button type="button" onClick={add} className="btn-secondary text-[10px]"><Plus size={12} weight="bold" />ADD ENTRY</button></div>}
    </EntryWorkspace>
  );
}

function ProjectsTab({
  items,
  setItems,
}: {
  items: Project[];
  setItems: React.Dispatch<React.SetStateAction<Project[]>>;
}) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const add = () => {
    setSelectedIndex(items.length);
    setItems([
      ...items,
      {
        slug: "",
        title: "",
        subtitle: "",
        category: "UI ARCHITECTURE",
        year: String(new Date().getFullYear()),
        role: "",
        clientOrOrg: "",
        displayOrder: items.length + 1,
        description: "",
        longDescription: "",
        tags: [],
        metrics: "",
        githubUrl: "",
        liveUrl: "",
        image: "",
        featured: false,
        architectureNotes: [],
        keyOutcomes: [],
      },
    ]);
  };

  const remove = (index: number) => {
    if (!window.confirm("Delete this project? This removes its case study page.")) {
      return;
    }
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    setSelectedIndex(Math.max(0, Math.min(index, next.length - 1)));
  };

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const selectedSlug = items[selectedIndex]?.slug;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const ordered = next.map((item, index) => ({ ...item, displayOrder: index + 1 }));
    setItems(ordered);
    const nextSelected = ordered.findIndex((item) => item.slug === selectedSlug);
    if (nextSelected >= 0) setSelectedIndex(nextSelected);
  };

  const selectedItem = items[selectedIndex];

  return (
    <EntryWorkspace
        title="Projects"
        description="Case studies shown on the homepage and /projects, in this order."
        entries={items.map((item) => ({ title: item.title || "Untitled project", meta: item.slug || "Not published yet" }))}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onAdd={add}
        onReorder={reorder}
        addLabel="ADD PROJECT"
      >
      {selectedItem ? (
        <EntryCard
          title={selectedItem.title || "Untitled project"}
          meta={selectedItem.slug || "Not published yet"}
          onDelete={() => remove(selectedIndex)}
        >
          <FieldGrid
            value={selectedItem}
            fields={PROJECT_FIELDS}
            onChange={(patch) => setItems(updateAt(items, selectedIndex, patch))}
          />
        </EntryCard>
      ) : <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center"><p className="font-inter text-sm text-muted">No projects yet.</p><button type="button" onClick={add} className="btn-secondary text-[10px]"><Plus size={12} weight="bold" />ADD PROJECT</button></div>}
    </EntryWorkspace>
  );
}

function CertificationsTab({
  items,
  setItems,
  busy,
  csrf,
}: {
  items: Certification[];
  setItems: React.Dispatch<React.SetStateAction<Certification[]>>;
  busy: boolean;
  csrf: string;
}) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState("");
  const add = () => {
    setSelectedIndex(items.length);
    setItems([
      ...items,
      {
        id: "",
        title: "",
        issuer: "",
        program: "",
        issuedOn: String(new Date().getFullYear()),
        grade: "",
        credentialId: "",
        description: "",
        image: "",
        verifyUrl: "",
        order: items.length + 1,
      },
    ]);
  };

  const remove = (index: number) => {
    if (!window.confirm("Delete this certification?")) return;
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    setSelectedIndex(Math.max(0, Math.min(index, next.length - 1)));
  };

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const selectedId = items[selectedIndex]?.id;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const ordered = next.map((item, index) => ({ ...item, order: index + 1 }));
    setItems(ordered);
    const nextSelected = ordered.findIndex((item) => item.id === selectedId);
    if (nextSelected >= 0) setSelectedIndex(nextSelected);
  };

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/certifications/upload", {
        method: "POST",
        headers: { "x-admin-csrf": csrf },
        body,
      });
      const data = (await response.json()) as { error?: string; url?: string };
      if (!response.ok || !data.url) {
        throw new Error(data.error ?? "Upload failed.");
      }
      setItems(updateAt(items, selectedIndex, { image: data.url }));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const selectedItem = items[selectedIndex];

  return (
    <EntryWorkspace
      title="Certifications"
      description="Certificate cards shown on /certifications, in this order."
      entries={items.map((item) => ({
        title: item.title || "Untitled certificate",
        meta: item.issuer || "Not published yet",
      }))}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onAdd={add}
      onReorder={reorder}
      addLabel="ADD CERTIFICATE"
    >
      {selectedItem ? (
        <EntryCard
          title={selectedItem.title || "Untitled certificate"}
          meta={selectedItem.issuer || "Not published yet"}
          onDelete={() => remove(selectedIndex)}
        >
          <FieldGrid
            value={selectedItem}
            fields={CERTIFICATION_FIELDS}
            onChange={(patch) => setItems(updateAt(items, selectedIndex, patch))}
          />

          <div className="space-y-2 rounded-md border border-border-surface bg-bg/30 p-3">
            <label
              htmlFor={`cert-upload-${selectedItem.id || selectedIndex}`}
              className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted"
            >
              Upload scan · JPG, PNG or WebP · max 5 MB
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <input
                id={`cert-upload-${selectedItem.id || selectedIndex}`}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={uploading || busy}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (file) void upload(file);
                }}
                className="font-inter text-xs text-muted file:mr-3 file:rounded-[2px] file:border file:border-border-surface file:bg-surface file:px-3 file:py-2 file:font-inter file:text-[10px] file:font-bold file:uppercase file:tracking-wider file:text-ink"
              />
              {uploading && (
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Uploading…
                </span>
              )}
            </div>
            <p className="font-inter text-[10px] leading-4 text-muted">
              Uploaded to public/certificates right away; the image path above
              updates in your draft — press SAVE ALL CHANGES to publish it.
            </p>
            {uploadError && (
              <p role="alert" className="font-inter text-[11px] text-accent">
                {uploadError}
              </p>
            )}
            {selectedItem.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedItem.image}
                alt=""
                className="h-28 max-w-[240px] rounded-[2px] border border-border-surface bg-bone object-contain p-1"
              />
            )}
          </div>
        </EntryCard>
      ) : (
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
          <p className="font-inter text-sm text-muted">No certifications yet.</p>
          <button type="button" onClick={add} className="btn-secondary text-[10px]">
            <Plus size={12} weight="bold" />ADD CERTIFICATE
          </button>
        </div>
      )}
    </EntryWorkspace>
  );
}

function newLink(order: number): CuratedLink {
  return {
    id: `link-${Date.now()}-${Math.round(Math.random() * 1000)}`,
    url: "",
    title: "",
    description: "",
    keyword: "",
    iconUrl: "",
    order,
  };
}

interface BatchImportDraft {
  collectionTitle: string;
  collectionDescription: string;
  links: CuratedLink[];
}

function LinksTab({
  collections,
  setCollections,
  busy,
  csrf,
}: {
  collections: LinkCollection[];
  setCollections: React.Dispatch<React.SetStateAction<LinkCollection[]>>;
  busy: boolean;
  csrf: string;
}) {
  const [suggesting, setSuggesting] = React.useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [selectedLinkIndex, setSelectedLinkIndex] = React.useState(0);
  const [importUrls, setImportUrls] = React.useState("");
  const [importInstruction, setImportInstruction] = React.useState("");
  const [importTarget, setImportTarget] = React.useState("new");
  const [importDraft, setImportDraft] = React.useState<BatchImportDraft | null>(null);
  const [importBusy, setImportBusy] = React.useState(false);
  const [importMessage, setImportMessage] = React.useState("");
  const linkSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const reorderCollections = (from: number, to: number) => {
    if (from === to || to < 0 || to >= collections.length) return;
    const selectedId = collections[selectedIndex]?.id;
    const next = [...collections];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const ordered = next.map((collection, index) => ({
      ...collection,
      order: index + 1,
    }));
    setCollections(ordered);
    const nextSelected = ordered.findIndex((collection) => collection.id === selectedId);
    if (nextSelected >= 0) setSelectedIndex(nextSelected);
  };

  const reorderLinks = (collectionIndex: number, from: number, to: number) => {
    const collection = collections[collectionIndex];
    if (!collection || from === to || to < 0 || to >= collection.links.length) return;
    const links = [...collection.links];
    const [moved] = links.splice(from, 1);
    links.splice(to, 0, moved);
    const orderedLinks = links.map((link, index) => ({ ...link, order: index + 1 }));
    const next = collections.map((item, i) =>
      i === collectionIndex ? { ...item, links: orderedLinks } : item
    );
    setCollections(next);
    setSelectedLinkIndex(to);
  };

  const handleLinkDragEnd = (collectionIndex: number, event: DragEndEvent) => {
    if (event.over == null) return;
    const from = Number(event.active.id);
    const to = Number(event.over.id);
    if (Number.isInteger(from) && Number.isInteger(to) && from !== to) {
      reorderLinks(collectionIndex, from, to);
    }
  };

  const addCollection = () => {
    setSelectedIndex(collections.length);
    setSelectedLinkIndex(0);
    setCollections([
      ...collections,
      {
        id: `collection-${Date.now()}`,
        title: "",
        description: "",
        order: collections.length + 1,
        createdAt: today(),
        links: [newLink(1)],
      },
    ]);
  };

  const updateCollection = (
    collectionIndex: number,
    patch: Partial<LinkCollection>
  ) =>
    setCollections(
      collections.map((collection, i) =>
        i === collectionIndex ? { ...collection, ...patch } : collection
      )
    );

  const updateLink = (
    collectionIndex: number,
    linkIndex: number,
    patch: Partial<CuratedLink>
  ) =>
    setCollections(
      collections.map((collection, i) =>
        i === collectionIndex
          ? {
              ...collection,
              links: collection.links.map((link, j) =>
                j === linkIndex ? { ...link, ...patch } : link
              ),
            }
          : collection
      )
    );

  const addLink = (collectionIndex: number) => {
    setSelectedLinkIndex(collections[collectionIndex]?.links.length ?? 0);
    setCollections(
      collections.map((collection, i) =>
        i === collectionIndex
          ? {
              ...collection,
              links: [...collection.links, newLink(collection.links.length + 1)],
            }
          : collection
      )
    );
  };

  const removeLink = (collectionIndex: number, linkIndex: number) => {
    if (!window.confirm("Delete this link?")) return;
    const next = collections.map((collection, i) =>
      i === collectionIndex
        ? {
            ...collection,
            links: collection.links.filter((_, j) => j !== linkIndex),
          }
        : collection
    );
    setCollections(next);
    setSelectedLinkIndex(Math.max(0, Math.min(linkIndex, (next[collectionIndex]?.links.length ?? 0) - 1)));
  };

  const removeCollection = (collectionIndex: number) => {
    if (!window.confirm("Delete this collection and all of its links?")) return;
    const next = collections.filter((_, i) => i !== collectionIndex);
    setCollections(next);
    setSelectedIndex(Math.max(0, Math.min(collectionIndex, next.length - 1)));
    setSelectedLinkIndex(0);
  };

  const suggestLink = async (collectionIndex: number, linkIndex: number) => {
    const url = collections[collectionIndex]?.links[linkIndex]?.url;
    if (!url) return;
    const key = `${collectionIndex}:${linkIndex}`;
    setSuggesting(key);
    try {
      const response = await fetch("/api/admin/links/suggest", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-csrf": csrf },
        body: JSON.stringify({ url }),
      });
      const data = await response.json() as { error?: string; title?: string; description?: string; keyword?: string };
      if (!response.ok || !data.title || !data.description || !data.keyword) {
        throw new Error(data.error ?? "Could not create suggestions.");
      }
      updateLink(collectionIndex, linkIndex, {
        title: data.title,
        description: data.description,
        keyword: data.keyword,
      });
    } catch (error) {
      window.alert(error instanceof Error ? error.message : "Could not create suggestions.");
    } finally {
      setSuggesting(null);
    }
  };

  const prepareImport = async () => {
    const urls = importUrls.split(/\r?\n/).map((url) => url.trim()).filter(Boolean);
    if (urls.length < 1 || urls.length > 10) {
      setImportMessage("Paste between 1 and 10 links, one per line.");
      return;
    }
    setImportBusy(true);
    setImportDraft(null);
    setImportMessage("");
    try {
      const response = await fetch("/api/admin/links/import", {
        method: "POST",
        headers: { "content-type": "application/json", "x-admin-csrf": csrf },
        body: JSON.stringify({ urls, instruction: importInstruction }),
      });
      const data = await response.json() as {
        error?: string;
        collectionTitle?: string;
        collectionDescription?: string;
        links?: Array<{ url: string; title: string; description: string; keyword: string }>;
      };
      if (!response.ok || !data.links || !data.collectionTitle) {
        throw new Error(data.error ?? "Could not prepare this import.");
      }
      setImportDraft({
        collectionTitle: data.collectionTitle,
        collectionDescription: data.collectionDescription ?? "",
        links: data.links.map((link, index) => ({
          ...newLink((collections.find((collection) => collection.id === importTarget)?.links.length ?? 0) + index + 1),
          ...link,
        })),
      });
      setImportMessage("Draft ready. Review the details, then add them to the collection.");
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : "Could not prepare this import.");
    } finally {
      setImportBusy(false);
    }
  };

  const addImportedLinks = () => {
    if (!importDraft) return;
    if (importTarget === "new") {
      setSelectedIndex(collections.length);
      setSelectedLinkIndex(0);
      const collection: LinkCollection = {
        id: `collection-${Date.now()}`,
        title: importDraft.collectionTitle,
        description: importDraft.collectionDescription,
        order: collections.length + 1,
        createdAt: today(),
        links: importDraft.links.map((link, index) => ({ ...link, order: index + 1 })),
      };
      setCollections((current) => [...current, collection]);
    } else {
      setSelectedIndex(collections.findIndex((collection) => collection.id === importTarget));
      setSelectedLinkIndex(collections.find((collection) => collection.id === importTarget)?.links.length ?? 0);
      setCollections((current) => current.map((collection) =>
        collection.id === importTarget
          ? { ...collection, links: [...collection.links, ...importDraft.links.map((link, index) => ({ ...link, order: collection.links.length + index + 1 }))] }
          : collection
      ));
    }
    setImportMessage("Added to your draft. Press SAVE ALL CHANGES when you're ready to publish.");
    setImportDraft(null);
    setImportUrls("");
  };

  return (
    <div className="space-y-3">
      <details className="overflow-hidden rounded-lg border border-border-surface bg-surface">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
          <div><h3 className="font-inter text-xs font-semibold text-ink">Batch AI import</h3><p className="mt-0.5 font-inter text-[10px] text-muted">Draft several links together, with your own description instructions.</p></div>
          <CaretDown size={14} weight="bold" className="shrink-0 text-muted" />
        </summary>
        <div className="space-y-3 border-t border-border-surface p-3 sm:p-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_200px]">
            <div className="space-y-1"><label htmlFor="batch-link-urls" className="block font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Links · one per line · max 10</label><textarea id="batch-link-urls" rows={4} value={importUrls} onChange={(event) => setImportUrls(event.target.value)} placeholder={'https://example.com\nhttps://another-site.dev'} className={INPUT_CLASS} /></div>
            <div className="space-y-1"><label htmlFor="batch-link-instruction" className="block font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Description instructions</label><textarea id="batch-link-instruction" rows={4} value={importInstruction} onChange={(event) => setImportInstruction(event.target.value)} placeholder="Group these as developer tools. Keep the descriptions practical and concise." className={INPUT_CLASS} /></div>
            <div className="flex flex-col justify-between gap-2"><div className="space-y-1"><label htmlFor="batch-link-target" className="block font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Add results to</label><select id="batch-link-target" value={importTarget} onChange={(event) => setImportTarget(event.target.value)} className={INPUT_CLASS}><option value="new">New collection</option>{collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.title || "Untitled collection"}</option>)}</select></div><button type="button" onClick={() => void prepareImport()} disabled={importBusy || busy} className="btn-primary w-full justify-center text-[9px] disabled:opacity-50"><span>{importBusy ? "PREPARING…" : "PREPARE LINK DRAFTS"}</span></button></div>
          </div>
          <p className="font-inter text-[10px] leading-4 text-muted">AI drafts from URLs and instructions but doesn’t verify page contents. Review before publishing.</p>
          {importMessage && <p role="status" className="rounded-md border border-border-surface bg-bg/60 px-3 py-2 font-inter text-[11px] text-ink">{importMessage}</p>}
          {importDraft && <div className="space-y-3 rounded-md border border-accent/30 bg-bg/40 p-3">
            {importTarget === "new" && <div className="grid gap-2 sm:grid-cols-2"><div className="space-y-1"><label htmlFor="batch-collection-title" className="block font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Collection title</label><input id="batch-collection-title" value={importDraft.collectionTitle} onChange={(event) => setImportDraft((current) => current ? { ...current, collectionTitle: event.target.value } : current)} className={INPUT_CLASS} /></div><div className="space-y-1"><label htmlFor="batch-collection-description" className="block font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Collection description</label><textarea id="batch-collection-description" rows={2} value={importDraft.collectionDescription} onChange={(event) => setImportDraft((current) => current ? { ...current, collectionDescription: event.target.value } : current)} className={INPUT_CLASS} /></div></div>}
            <div className="grid gap-2 xl:grid-cols-2"><h4 className="sr-only">Review link drafts</h4>{importDraft.links.map((link, index) => <div key={link.id} className="rounded-md border border-border-surface bg-surface p-2.5"><p className="mb-2 font-mono text-[9px] uppercase tracking-wider text-muted">Draft {index + 1}</p><FieldGrid value={link} fields={LINK_FIELDS} onChange={(patch) => setImportDraft((current) => current ? { ...current, links: updateAt(current.links, index, patch) } : current)} /></div>)}</div>
            <button type="button" onClick={addImportedLinks} disabled={busy} className="btn-primary text-[10px] disabled:opacity-50"><Plus size={11} weight="bold" /><span>ADD DRAFTS TO COLLECTION</span></button>
          </div>}
        </div>
      </details>

      <EntryWorkspace
        title="Links"
        description="Collections and their links, shown on /links."
        entries={collections.map((collection) => ({ title: collection.title || "Untitled collection", meta: `${collection.links.length} links · ${collection.createdAt}` }))}
        selectedIndex={selectedIndex}
        onSelect={(index) => { setSelectedIndex(index); setSelectedLinkIndex(0); }}
        onAdd={addCollection}
        onReorder={reorderCollections}
        addLabel="ADD COLLECTION"
      >
      {collections[selectedIndex] ? (() => {
        const collection = collections[selectedIndex];
        const collectionIndex = selectedIndex;
        return (
        <EntryCard
          title={collection.title || "Untitled collection"}
          meta={`${collection.links.length} links · ${collection.createdAt}`}
          onDelete={() => removeCollection(collectionIndex)}
        >
          <FieldGrid
            value={collection}
            fields={COLLECTION_FIELDS}
            onChange={(patch) => updateCollection(collectionIndex, patch)}
          />

          <div className="space-y-3 border-t border-border-surface pt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Collection links · {collection.links.length}</h3>
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted">Drag to reorder · saves on SAVE ALL CHANGES</span>
            </div>
            <div className="grid gap-3 lg:grid-cols-[190px_minmax(0,1fr)]">
              <aside className="max-h-[65vh] space-y-2 overflow-y-auto overscroll-contain rounded-md border border-border-surface bg-bg/35 p-2">
                <DndContext
                  sensors={linkSensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(event) => handleLinkDragEnd(collectionIndex, event)}
                >
                  <SortableContext
                    items={collection.links.map((_, index) => index)}
                    strategy={verticalListSortingStrategy}
                  >
                    {collection.links.map((link, linkIndex) => (
                      <SortableLinkRow
                        key={link.id}
                        linkIndex={linkIndex}
                        link={link}
                        selected={selectedLinkIndex === linkIndex}
                        disabled={busy}
                        onSelect={() => setSelectedLinkIndex(linkIndex)}
                      />
                    ))}
                  </SortableContext>
                </DndContext>
                <button type="button" onClick={() => addLink(collectionIndex)} disabled={busy} className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-border-surface px-2 py-2 font-inter text-[9px] font-bold uppercase tracking-wider text-muted hover:border-accent hover:text-ink disabled:opacity-50"><Plus size={11} weight="bold" />ADD LINK</button>
              </aside>
              {collection.links[selectedLinkIndex] ? (() => {
                const link = collection.links[selectedLinkIndex];
                return <div className="space-y-3 rounded-md border border-border-surface bg-bg/30 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-inter text-[10px] text-muted">Edit fields here. AI suggestions remain available per link.</p><button type="button" onClick={() => void suggestLink(collectionIndex, selectedLinkIndex)} disabled={busy || suggesting !== null || !link.url.trim()} className="btn-secondary text-[9px] disabled:opacity-50"><span>{suggesting === `${collectionIndex}:${selectedLinkIndex}` ? "THINKING…" : "SUGGEST WITH AI"}</span></button></div>
                  <FieldGrid value={link} fields={LINK_FIELDS} onChange={(patch) => updateLink(collectionIndex, selectedLinkIndex, patch)} />
                  <button type="button" onClick={() => removeLink(collectionIndex, selectedLinkIndex)} disabled={busy} className="font-inter text-[9px] font-bold uppercase tracking-wider text-accent hover:underline">DELETE LINK</button>
                </div>;
              })() : <div className="flex min-h-[180px] items-center justify-center rounded-md border border-dashed border-border-surface font-inter text-xs text-muted">No links in this collection yet.</div>}
            </div>
          </div>
        </EntryCard>
        );
      })() : <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center"><p className="font-inter text-sm text-muted">No link collections yet.</p><button type="button" onClick={addCollection} className="btn-secondary text-[10px]"><Plus size={12} weight="bold" />ADD COLLECTION</button></div>}
      </EntryWorkspace>
    </div>
  );
}

function newEmbedNote(embedUrl: string, items: CommunityNote[]): CommunityNote {
  const match = /urn:li:[a-zA-Z]+:(\d+)/.exec(embedUrl);
  const base = `linkedin-${match?.[1] ?? Date.now().toString(36)}`.toLowerCase();
  const taken = new Set(items.map((item) => item.id));
  let id = base;
  let suffix = 2;
  while (taken.has(id)) {
    id = `${base}-${suffix}`;
    suffix += 1;
  }
  const order =
    items.reduce((highest, item) => Math.max(highest, item.order), 0) + 1;
  return {
    id: id.slice(0, 100),
    title: "",
    description: "",
    category: "",
    tags: [],
    date: today(),
    embedUrl,
    order,
  };
}

function CommunityNotesTab({
  items,
  setItems,
  csrf,
}: {
  items: CommunityNote[];
  setItems: React.Dispatch<React.SetStateAction<CommunityNote[]>>;
  csrf: string;
}) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [embedInput, setEmbedInput] = React.useState("");
  const [embedError, setEmbedError] = React.useState("");
  const [resolving, setResolving] = React.useState(false);
  const pasteRef = React.useRef<HTMLTextAreaElement>(null);

  const addEmbed = (raw: string) => {
    const embedUrl = toLinkedInEmbedUrl(raw);
    if (!embedUrl) {
      setEmbedError("Paste a LinkedIn post link or embed iframe.");
      return;
    }
    setItems([...items, newEmbedNote(embedUrl, items)]);
    setSelectedIndex(items.length);
    setEmbedInput("");
    setEmbedError("");
  };

  const resolveShortLink = async (url: string, targetIndex?: number) => {
    setResolving(true);
    setEmbedError("");
    try {
      const response = await fetch("/api/admin/linkedin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-csrf": csrf,
        },
        body: JSON.stringify({ url }),
      });
      const data = (await response.json().catch(() => null)) as {
        embedUrl?: string;
        error?: string;
      } | null;
      if (!response.ok || !data?.embedUrl) {
        setEmbedError(data?.error ?? "Could not resolve that LinkedIn link.");
        return;
      }
      if (typeof targetIndex === "number") {
        setItems((prev) =>
          prev.map((item, i) =>
            i === targetIndex ? { ...item, embedUrl: data.embedUrl } : item
          )
        );
      } else {
        addEmbed(data.embedUrl);
      }
    } catch {
      setEmbedError("Could not resolve that LinkedIn link.");
    } finally {
      setResolving(false);
    }
  };

  const submitEmbed = (raw: string) => {
    if (toLinkedInEmbedUrl(raw)) {
      addEmbed(raw);
    } else if (isLinkedInShortUrl(raw)) {
      void resolveShortLink(raw);
    } else {
      setEmbedError("Paste a LinkedIn post link or embed iframe.");
    }
  };

  const handleEmbedInput = (value: string) => {
    setEmbedInput(value);
    if (toLinkedInEmbedUrl(value)) {
      addEmbed(value);
    } else {
      setEmbedError("");
    }
  };

  const handleEmbedPaste = (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = event.clipboardData.getData("text");
    if (isLinkedInShortUrl(pasted)) {
      event.preventDefault();
      setEmbedInput(pasted);
      void resolveShortLink(pasted);
    }
  };

  const updateSelected = (patch: Partial<CommunityNote>) => {
    setItems(
      items.map((item, i) => (i === selectedIndex ? { ...item, ...patch } : item))
    );
  };

  const remove = (index: number) => {
    if (!window.confirm("Delete this community notes entry?")) return;
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    setSelectedIndex(Math.max(0, Math.min(index, next.length - 1)));
  };

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const selectedId = items[selectedIndex]?.id;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const ordered = next.map((item, index) => ({ ...item, order: index + 1 }));
    setItems(ordered);
    const nextSelected = ordered.findIndex((item) => item.id === selectedId);
    if (nextSelected >= 0) setSelectedIndex(nextSelected);
  };

  const selectedItem = items[selectedIndex];

  return (
    <EntryWorkspace
      title="Community notes"
      description="LinkedIn embed posts shown on /community-notes, in this order."
      entries={items.map((item) => ({
        title: item.title || "LinkedIn post",
        meta: `${formatCommunityNoteDate(item.date)}${
          item.category ? ` · ${item.category}` : ""
        }`,
      }))}
      selectedIndex={selectedIndex}
      onSelect={setSelectedIndex}
      onAdd={() => pasteRef.current?.focus()}
      onReorder={reorder}
      addLabel="PASTE LINK"
    >
      <div className="space-y-4">
        <div className="rounded-md border border-border-surface bg-bg/30 p-3 sm:p-4">
          <label
            htmlFor="community-notes-embed-input"
            className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted"
          >
            Paste LinkedIn post link or embed iframe
          </label>
          <textarea
            id="community-notes-embed-input"
            ref={pasteRef}
            value={embedInput}
            rows={2}
            disabled={resolving}
            onChange={(event) => handleEmbedInput(event.target.value)}
            onPaste={handleEmbedPaste}
            placeholder='https://www.linkedin.com/posts/... or <iframe src="https://www.linkedin.com/embed/..."></iframe>'
            className={`${INPUT_CLASS} mt-1.5 font-mono text-xs`}
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <p
              role={embedError ? "alert" : undefined}
              className={`font-inter text-[10px] leading-4 ${
                embedError ? "text-accent" : "text-muted"
              }`}
            >
              {embedError ||
                "Paste a link or iframe — the embed post is added to your draft automatically. Press SAVE ALL CHANGES to publish."}
            </p>
            {embedInput.trim() ? (
              <button
                type="button"
                onClick={() => submitEmbed(embedInput)}
                disabled={resolving}
                className="btn-secondary shrink-0 text-[10px] disabled:opacity-50"
              >
                {resolving ? "RESOLVING…" : "ADD EMBED"}
              </button>
            ) : null}
          </div>
        </div>

        {selectedItem ? (
          <EntryCard
            title={selectedItem.title || "LinkedIn post"}
            meta={`${formatCommunityNoteDate(selectedItem.date)}${
              selectedItem.category ? ` · ${selectedItem.category}` : ""
            }`}
            onDelete={() => remove(selectedIndex)}
          >
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                  Title
                </label>
                <input
                  value={selectedItem.title}
                  onChange={(event) =>
                    updateSelected({ title: event.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1">
                <label className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                  Category
                </label>
                <input
                  value={selectedItem.category}
                  onChange={(event) =>
                    updateSelected({ category: event.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div className="space-y-1">
                <label className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                  Date (YYYY-MM-DD)
                </label>
                <input
                  value={selectedItem.date}
                  onChange={(event) =>
                    updateSelected({ date: event.target.value })
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                Tags (comma-separated)
              </label>
              <input
                value={selectedItem.tags.join(", ")}
                onChange={(event) =>
                  updateSelected({
                    tags: event.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  })
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="space-y-1">
              <label className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                LinkedIn Embed URL or iframe
              </label>
              <input
                value={selectedItem.embedUrl ?? ""}
                onChange={(event) => {
                  const v = event.target.value;
                  const normalized = toLinkedInEmbedUrl(v);
                  updateSelected({ embedUrl: normalized ?? v });
                }}
                className={`${INPUT_CLASS} font-mono text-xs`}
              />
            </div>

            {selectedItem.embedUrl && toLinkedInEmbedUrl(selectedItem.embedUrl) ? (
              <div className="mx-auto w-full max-w-[540px] overflow-hidden rounded-[3px] border border-border-surface bg-bg">
                <iframe
                  title="LinkedIn embed preview"
                  src={toLinkedInEmbedUrl(selectedItem.embedUrl) ?? undefined}
                  width="504"
                  height="540"
                  frameBorder={0}
                  allowFullScreen
                  loading="lazy"
                  className="block h-[540px] w-full"
                />
              </div>
            ) : (
              <p className="rounded-md border border-border-surface bg-bg/30 p-3 font-inter text-xs text-muted">
                This entry has no valid LinkedIn embed yet. Paste a LinkedIn
                post URL or iframe into the field above (or use the box at the
                top to create a new entry).
              </p>
            )}

            <p className="rounded-md border border-border-surface bg-bg/30 p-3 font-inter text-[10px] leading-4 text-muted">
              Drag entries in the list (or use the arrows) to set the order.
              Edits stay in your draft until you press SAVE ALL CHANGES.
            </p>
          </EntryCard>
        ) : (
          <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center">
            <p className="font-inter text-sm text-muted">
              No community notes yet.
            </p>
            <button
              type="button"
              onClick={() => pasteRef.current?.focus()}
              className="btn-secondary text-[10px]"
            >
              <Plus size={12} weight="bold" />
              PASTE LINK
            </button>
          </div>
        )}
      </div>
    </EntryWorkspace>
  );
}

function BlogsTab({
  posts,
  setPosts,
}: {
  posts: AdminPost[];
  setPosts: React.Dispatch<React.SetStateAction<AdminPost[]>>;
}) {
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const add = () => {
    setSelectedIndex(0);
    setPosts([
      {
        slug: "",
        title: "",
        subtitle: "",
        publishedAt: today(),
        displayDate: "",
        readTime: "",
        category: "",
        excerpt: "",
        tags: [],
        content: "",
        order: 0,
        isNew: true,
      },
      ...posts,
    ]);
  };

  const remove = (index: number) => {
    const post = posts[index];
    if (!window.confirm(`Delete “${post.title || post.slug}”?`)) return;
    setPosts((current) => current.filter((_, i) => i !== index));
    setSelectedIndex(Math.max(0, Math.min(index, posts.length - 2)));
  };

  const reorder = (from: number, to: number) => {
    if (from === to || to < 0 || to >= posts.length) return;
    const next = [...posts];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    const ordered = next.map((post, index) => ({ ...post, order: index + 1 }));
    setPosts(ordered);
    let nextSelected = selectedIndex;
    if (selectedIndex === from) nextSelected = to;
    else if (from < selectedIndex && selectedIndex <= to) nextSelected = selectedIndex - 1;
    else if (to <= selectedIndex && selectedIndex < from) nextSelected = selectedIndex + 1;
    setSelectedIndex(nextSelected);
  };

  const selectedPost = posts[selectedIndex];

  return (
    <EntryWorkspace
        title="Blogs"
        description="MDX articles rendered at /blog/[slug], in this order."
        entries={posts.map((post) => ({ title: post.title || "Untitled post", meta: post.isNew ? "New · not published" : post.slug }))}
        selectedIndex={selectedIndex}
        onSelect={setSelectedIndex}
        onAdd={add}
        onReorder={reorder}
        addLabel="ADD POST"
      >

      {selectedPost ? (
        <EntryCard
          title={selectedPost.title || "Untitled post"}
          meta={selectedPost.isNew ? "NEW · NOT PUBLISHED" : selectedPost.slug}
          onDelete={() => remove(selectedIndex)}
        >
          <FieldGrid
            value={selectedPost}
            fields={BLOG_FIELDS.map((field) =>
              field.key === "slug" && !selectedPost.isNew
                ? { ...field, readOnly: true }
                : field
            )}
            onChange={(patch) => setPosts(updateAt(posts, selectedIndex, patch))}
          />

          <div className="space-y-1.5">
            <label
              htmlFor={`post-content-${selectedIndex}`}
              className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted"
            >
              Body (Markdown / MDX)
            </label>
            <textarea
              id={`post-content-${selectedIndex}`}
              rows={14}
              value={selectedPost.content}
              onChange={(event) =>
                setPosts(updateAt(posts, selectedIndex, { content: event.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </EntryCard>
      ) : <div className="flex min-h-[400px] flex-col items-center justify-center gap-3 text-center"><p className="font-inter text-sm text-muted">No blog posts yet.</p><button type="button" onClick={add} className="btn-secondary text-[10px]"><Plus size={12} weight="bold" />ADD POST</button></div>}
    </EntryWorkspace>
  );
}

function blogPayload(post: AdminPost): BlogPostInput {
  return {
    slug: post.slug,
    title: post.title,
    subtitle: post.subtitle,
    publishedAt: post.publishedAt,
    category: post.category,
    excerpt: post.excerpt,
    tags: post.tags,
    content: post.content,
    coverImage: post.coverImage,
    order: post.order,
  };
}

const TABS: { id: ContentSection | "blogs"; label: string }[] = [
  { id: "trajectory", label: "Trajectory" },
  { id: "blogs", label: "Blogs" },
  { id: "projects", label: "Projects" },
  { id: "communityNotes", label: "Community notes" },
  { id: "links", label: "Links" },
  { id: "certifications", label: "Certifications" },
];

export function AdminPanel({
  csrf,
  trajectory: initialTrajectory,
  projects: initialProjects,
  links: initialLinks,
  posts: initialPosts,
  certifications: initialCertifications,
  communityNotes: initialCommunityNotes,
}: AdminPanelProps) {
  const router = useRouter();
  const [tab, setTab] = React.useState<ContentSection | "blogs">("trajectory");
  const [busy, setBusy] = React.useState(false);
  const busyRef = React.useRef(false);
  const [notice, setNotice] = React.useState<Notice>(null);
  const [trajectory, setTrajectory] = React.useState(initialTrajectory);
  const [projects, setProjects] = React.useState(initialProjects);
  const [collections, setCollections] = React.useState(initialLinks);
  const [posts, setPosts] = React.useState<AdminPost[]>(
    initialPosts.map((post) => ({ ...post }))
  );
  const [certifications, setCertifications] = React.useState(initialCertifications);
  const [communityNotes, setCommunityNotes] = React.useState(initialCommunityNotes);
  const savedContent = React.useRef<Record<ContentSection, string>>({
    trajectory: JSON.stringify(initialTrajectory),
    projects: JSON.stringify(initialProjects),
    links: JSON.stringify(initialLinks),
    certifications: JSON.stringify(initialCertifications),
    communityNotes: JSON.stringify(initialCommunityNotes),
  });
  const savedPosts = React.useRef(
    new Map(initialPosts.map((post) => [post.slug, JSON.stringify(blogPayload(post))]))
  );

  const send = React.useCallback(
    async (url: string, body: unknown): Promise<boolean> => {
      if (busyRef.current) return false;
      busyRef.current = true;
      setBusy(true);
      setNotice(null);

      try {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-admin-csrf": csrf,
          },
          body: JSON.stringify(body),
        });
        const data = (await response.json().catch(() => ({}))) as {
          error?: string;
        };

        if (!response.ok) {
          throw new Error(data.error ?? "Request failed.");
        }

        setNotice({
          kind: "ok",
          message: process.env.NODE_ENV === "development"
            ? "Saved. The local preview refreshes with this content."
            : "Published. The change is live after the automatic deploy.",
        });
        router.refresh();
        return true;
      } catch (caught) {
        setNotice({
          kind: "error",
          message: caught instanceof Error ? caught.message : "Request failed.",
        });
        return false;
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [csrf, router]
  );

  const publish = React.useCallback(
    (section: ContentSection, data: unknown) =>
      send("/api/admin/content", { section, data }),
    [send]
  );

  const savePost = React.useCallback(
    (post: BlogPostInput, originalSlug?: string) =>
      send("/api/admin/blog", { action: "save", post, originalSlug }),
    [send]
  );

  const deletePost = React.useCallback(
    (slug: string) => send("/api/admin/blog", { action: "delete", slug }),
    [send]
  );

  const saveAll = async () => {
    let savedAnything = false;
    const sections: { section: ContentSection; data: unknown }[] = [
      { section: "trajectory", data: trajectory },
      { section: "projects", data: projects },
      { section: "communityNotes", data: communityNotes },
      { section: "links", data: collections },
      { section: "certifications", data: certifications },
    ];

    for (const { section, data } of sections) {
      const serialized = JSON.stringify(data);
      if (serialized === savedContent.current[section]) continue;
      if (!(await publish(section, data))) return;
      savedContent.current[section] = serialized;
      savedAnything = true;
    }

    const currentSlugs = new Set(posts.map((post) => post.slug).filter(Boolean));
    for (const slug of [...savedPosts.current.keys()]) {
      if (currentSlugs.has(slug)) continue;
      if (!(await deletePost(slug))) return;
      savedPosts.current.delete(slug);
      savedAnything = true;
    }

    for (let index = 0; index < posts.length; index += 1) {
      const post = posts[index];
      const payload = blogPayload(post);
      const serialized = JSON.stringify(payload);
      if (!post.isNew && savedPosts.current.get(post.slug) === serialized) {
        continue;
      }
      if (!(await savePost(payload, post.isNew ? undefined : post.slug))) return;
      savedPosts.current.set(post.slug, serialized);
      savedAnything = true;
      setPosts((current) =>
        current.map((item, currentIndex) =>
          currentIndex === index ? { ...item, isNew: false } : item
        )
      );
    }

    if (!savedAnything) {
      setNotice({ kind: "ok", message: "No changes to save." });
    }
  };

  const logout = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    try {
      const response = await fetch("/api/admin/logout", {
        method: "POST",
        headers: { "x-admin-csrf": csrf },
      });
      if (!response.ok) throw new Error("Could not log out. Please try again.");
      router.refresh();
    } catch (caught) {
      setNotice({ kind: "error", message: caught instanceof Error ? caught.message : "Could not log out." });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  return (
    <div className="relative min-h-screen px-3 py-4 sm:px-5 sm:py-6 lg:px-8">
      <div className="absolute inset-0 editorial-grid-lines opacity-20 pointer-events-none" />

      <div className="relative mx-auto max-w-[1380px] space-y-3">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border-surface bg-surface/90 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="h-2 w-2 shrink-0 rounded-full bg-accent" />
            <h1 className="font-fraunces text-xl font-semibold text-ink">Content studio</h1>
            <span className="hidden border-l border-border-surface pl-3 font-mono text-[9px] uppercase tracking-wider text-muted sm:inline">Private · noindex</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void saveAll()}
              disabled={busy}
              className="btn-primary text-[11px] disabled:opacity-50"
            >
              <FloppyDisk size={12} weight="bold" />
              <span>{busy ? "SAVING…" : "SAVE ALL CHANGES"}</span>
            </button>
            <Link href="/" className="btn-secondary text-[9px]">
              <span>VIEW SITE</span>
              <ArrowSquareOut size={11} weight="bold" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="btn-secondary text-[9px]"
            >
              <SignOut size={11} weight="bold" />
              <span>LOG OUT</span>
            </button>
          </div>
        </header>

        {notice && (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            className={`sticky top-2 z-20 flex items-start gap-3 rounded-md border px-3 py-2 font-inter text-xs shadow-lg backdrop-blur-md ${
              notice.kind === "ok"
                ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-50"
                : "border-accent bg-[#35191d]/95 text-ink"
            }`}
          >
            <span className="mt-0.5 font-bold">{notice.kind === "ok" ? "✓" : "!"}</span>
            <span>{notice.message}</span>
            <button type="button" onClick={() => setNotice(null)} className="ml-auto text-xs opacity-70 hover:opacity-100" aria-label="Dismiss notification">✕</button>
          </div>
        )}

        <nav
          aria-label="Content sections"
          className="sticky top-0 z-10 -mx-3 flex flex-wrap gap-1.5 border-y border-border-surface bg-bg/95 px-3 py-2 backdrop-blur-md sm:mx-0 sm:rounded-lg sm:border sm:px-2"
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
              }}
              aria-pressed={tab === item.id}
              className={`rounded-md px-3 py-1.5 font-inter text-[9px] font-bold uppercase tracking-eyebrow transition-colors ${
                tab === item.id
                  ? "bg-accent text-accent-ink"
                  : "border border-border-surface bg-surface text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <main>
          {tab === "trajectory" && (
            <TrajectoryTab items={trajectory} setItems={setTrajectory} />
          )}
          {tab === "blogs" && <BlogsTab posts={posts} setPosts={setPosts} />}
          {tab === "projects" && (
            <ProjectsTab items={projects} setItems={setProjects} />
          )}
          {tab === "communityNotes" && (
            <CommunityNotesTab
              items={communityNotes}
              setItems={setCommunityNotes}
              csrf={csrf}
            />
          )}
          {tab === "links" && (
            <LinksTab
              collections={collections}
              setCollections={setCollections}
              busy={busy}
              csrf={csrf}
            />
          )}
          {tab === "certifications" && (
            <CertificationsTab
              items={certifications}
              setItems={setCertifications}
              busy={busy}
              csrf={csrf}
            />
          )}
        </main>
      </div>
    </div>
  );
}
