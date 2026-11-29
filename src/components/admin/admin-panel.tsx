"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowSquareOut,
  CaretDown,
  Plus,
  SignOut,
} from "@phosphor-icons/react";
import type { Project } from "@/data/projects";
import type { LinkCollection, CuratedLink } from "@/data/links";
import type { TrajectoryItem } from "@/data/trajectory";
import type { BlogPost } from "@/lib/blog";
import type { BlogPostInput, ContentSection } from "@/lib/content/schemas";

type AdminPost = BlogPost & { isNew?: boolean };

interface AdminPanelProps {
  csrf: string;
  trajectory: TrajectoryItem[];
  projects: Project[];
  links: LinkCollection[];
  posts: BlogPost[];
}

type Notice = { kind: "ok" | "error"; message: string } | null;

type FieldType = "text" | "textarea" | "number" | "checkbox" | "list" | "select";

interface FieldDef {
  key: string;
  label: string;
  type?: FieldType;
  options?: readonly string[];
  rows?: number;
  readOnly?: boolean;
  full?: boolean;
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
                onChange={(event) =>
                  set(
                    field.type === "list"
                      ? event.target.value.split("\n")
                      : event.target.value
                  )
                }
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
                type={field.type === "number" ? "number" : "text"}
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
                className={INPUT_CLASS}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function SectionHeader({
  title,
  description,
  count,
  onAdd,
  addLabel,
}: {
  title: string;
  description: string;
  count: number;
  onAdd: () => void;
  addLabel: string;
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-border-surface pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1">
        <h2 className="font-fraunces text-2xl font-semibold text-ink">
          {title}{" "}
          <span className="font-mono text-xs text-muted">({count})</span>
        </h2>
        <p className="font-inter text-xs text-muted">{description}</p>
      </div>
      <button
        type="button"
        onClick={onAdd}
        className="btn-secondary shrink-0 text-[11px]"
      >
        <Plus size={12} weight="bold" />
        <span>{addLabel}</span>
      </button>
    </div>
  );
}

function EntryCard({
  title,
  meta,
  busy,
  initialOpen = false,
  onSave,
  onDelete,
  children,
}: {
  title: string;
  meta?: string;
  busy: boolean;
  initialOpen?: boolean;
  onSave: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  return (
    <details
      open={initialOpen}
      className="group overflow-hidden rounded-lg border border-border-surface bg-surface shadow-[0_12px_32px_rgba(0,0,0,0.12)]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 transition-colors hover:bg-bg/40 sm:px-5 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <div className="truncate font-inter text-sm font-semibold text-ink">
            {title}
          </div>
          {meta && (
            <div className="truncate font-mono text-[10px] uppercase tracking-wider text-muted">
              {meta}
            </div>
          )}
        </div>
        <CaretDown
          size={16}
          weight="bold"
          aria-hidden="true"
          className="shrink-0 text-muted transition-transform duration-300 group-open:rotate-180"
        />
      </summary>

      <div className="space-y-5 border-t border-border-surface p-4 sm:p-5">
        {children}

        <div className="flex flex-wrap gap-2 border-t border-border-surface pt-4">
          <button
            type="button"
            onClick={onSave}
            disabled={busy}
            className="btn-primary text-[11px]"
          >
            <span>{busy ? "PUBLISHING…" : "SAVE & PUBLISH"}</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={busy}
            className="btn-secondary text-[11px]"
          >
            <span>DELETE</span>
          </button>
        </div>
      </div>
    </details>
  );
}

function TrajectoryTab({
  items,
  setItems,
  busy,
  publish,
}: {
  items: TrajectoryItem[];
  setItems: React.Dispatch<React.SetStateAction<TrajectoryItem[]>>;
  busy: boolean;
  publish: (section: ContentSection, data: unknown) => Promise<boolean>;
}) {
  const add = () => {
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

  const remove = async (index: number) => {
    if (!window.confirm("Delete this trajectory entry?")) return;
    const next = items.filter((_, i) => i !== index);
    if (await publish("trajectory", next)) setItems(next);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Trajectory"
        description="Experience entries shown on the homepage timeline."
        count={items.length}
        onAdd={add}
        addLabel="ADD ENTRY"
      />
      {items.map((item, index) => (
        <EntryCard
          key={index}
          title={item.role || "Untitled entry"}
          meta={item.organization || "Not published yet"}
          busy={busy}
          onSave={() => void publish("trajectory", items)}
          onDelete={() => remove(index)}
        >
          <FieldGrid
            value={item}
            fields={TRAJECTORY_FIELDS}
            onChange={(patch) => setItems(updateAt(items, index, patch))}
          />
        </EntryCard>
      ))}
      {items.length === 0 ? <p className="rounded-[3px] border border-border-surface bg-surface p-6 font-inter text-sm text-muted">No trajectory entries yet.</p> : null}
    </div>
  );
}

function ProjectsTab({
  items,
  setItems,
  busy,
  publish,
}: {
  items: Project[];
  setItems: React.Dispatch<React.SetStateAction<Project[]>>;
  busy: boolean;
  publish: (section: ContentSection, data: unknown) => Promise<boolean>;
}) {
  const add = () => {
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

  const remove = async (index: number) => {
    if (!window.confirm("Delete this project? This removes its case study page.")) {
      return;
    }
    const next = items.filter((_, i) => i !== index);
    if (await publish("projects", next)) setItems(next);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Projects"
        description="Case studies shown on the homepage and /projects."
        count={items.length}
        onAdd={add}
        addLabel="ADD PROJECT"
      />
      {items.map((item, index) => (
        <EntryCard
          key={index}
          title={item.title || "Untitled project"}
          meta={item.slug || "Not published yet"}
          busy={busy}
          onSave={() => void publish("projects", items)}
          onDelete={() => remove(index)}
        >
          <FieldGrid
            value={item}
            fields={PROJECT_FIELDS}
            onChange={(patch) => setItems(updateAt(items, index, patch))}
          />
        </EntryCard>
      ))}
      {items.length === 0 ? <p className="rounded-[3px] border border-border-surface bg-surface p-6 font-inter text-sm text-muted">No projects yet.</p> : null}
    </div>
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
  publish,
}: {
  collections: LinkCollection[];
  setCollections: React.Dispatch<React.SetStateAction<LinkCollection[]>>;
  busy: boolean;
  csrf: string;
  publish: (section: ContentSection, data: unknown) => Promise<boolean>;
}) {
  const [suggesting, setSuggesting] = React.useState<string | null>(null);
  const [importUrls, setImportUrls] = React.useState("");
  const [importInstruction, setImportInstruction] = React.useState("");
  const [importTarget, setImportTarget] = React.useState("new");
  const [importDraft, setImportDraft] = React.useState<BatchImportDraft | null>(null);
  const [importBusy, setImportBusy] = React.useState(false);
  const [importMessage, setImportMessage] = React.useState("");
  const addCollection = () => {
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

  const addLink = (collectionIndex: number) =>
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

  const removeLink = async (collectionIndex: number, linkIndex: number) => {
    if (!window.confirm("Delete this link?")) return;
    const next = collections.map((collection, i) =>
      i === collectionIndex
        ? {
            ...collection,
            links: collection.links.filter((_, j) => j !== linkIndex),
          }
        : collection
    );
    if (await publish("links", next)) setCollections(next);
  };

  const removeCollection = async (collectionIndex: number) => {
    if (!window.confirm("Delete this collection and all of its links?")) return;
    const next = collections.filter((_, i) => i !== collectionIndex);
    if (await publish("links", next)) setCollections(next);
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
      setCollections((current) => current.map((collection) =>
        collection.id === importTarget
          ? { ...collection, links: [...collection.links, ...importDraft.links.map((link, index) => ({ ...link, order: collection.links.length + index + 1 }))] }
          : collection
      ));
    }
    setImportMessage("Added to your draft. Open the collection and choose Save & publish when you're ready.");
    setImportDraft(null);
    setImportUrls("");
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Links"
        description="Collections and their links, shown on /links."
        count={collections.length}
        onAdd={addCollection}
        addLabel="ADD COLLECTION"
      />

      <details open className="overflow-hidden rounded-xl border border-border-surface bg-surface shadow-[0_16px_40px_rgba(0,0,0,0.18)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border-b border-border-surface bg-bg/35 px-4 py-4 [&::-webkit-details-marker]:hidden sm:px-5">
          <div>
            <h3 className="font-inter text-sm font-semibold text-ink">Batch link assistant</h3>
            <p className="mt-1 font-inter text-xs text-muted">Paste several links and tell the assistant how to describe and group them.</p>
          </div>
          <CaretDown size={16} weight="bold" className="shrink-0 text-muted" />
        </summary>
        <div className="space-y-4 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="batch-link-urls" className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">Links · one per line · up to 10</label>
              <textarea id="batch-link-urls" rows={6} value={importUrls} onChange={(event) => setImportUrls(event.target.value)} placeholder={'https://example.com\nhttps://another-site.dev'} className={INPUT_CLASS} />
            </div>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="batch-link-instruction" className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">Tell it what you want</label>
                <textarea id="batch-link-instruction" rows={3} value={importInstruction} onChange={(event) => setImportInstruction(event.target.value)} placeholder="Group these as developer tools. Keep descriptions practical and explain what each tool helps with." className={INPUT_CLASS} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="batch-link-target" className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">Add results to</label>
                <select id="batch-link-target" value={importTarget} onChange={(event) => setImportTarget(event.target.value)} className={INPUT_CLASS}>
                  <option value="new">Create a new collection from this request</option>
                  {collections.map((collection) => <option key={collection.id} value={collection.id}>{collection.title || "Untitled collection"}</option>)}
                </select>
              </div>
              <button type="button" onClick={() => void prepareImport()} disabled={importBusy || busy} className="btn-primary w-full justify-center text-[11px] disabled:opacity-50">
                <span>{importBusy ? "PREPARING DRAFT…" : `PREPARE ${importUrls.split(/\r?\n/).filter((url) => url.trim()).length || "LINK"} LINK DRAFTS`}</span>
              </button>
            </div>
          </div>
          <p className="font-inter text-[11px] leading-5 text-muted">AI drafts metadata from the URLs and your instructions; it does not verify page contents. Review the drafts before adding them, then publish from the collection card.</p>
          {importMessage && <p role="status" className="rounded-md border border-border-surface bg-bg/60 px-3 py-2 font-inter text-xs text-ink">{importMessage}</p>}
          {importDraft && (
            <div className="space-y-4 rounded-lg border border-accent/30 bg-bg/40 p-4">
              {importTarget === "new" && <div className="space-y-3"><h4 className="font-inter text-xs font-bold uppercase tracking-eyebrow text-ink">New collection details</h4><div className="grid gap-3"><div className="space-y-1.5"><label htmlFor="batch-collection-title" className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">Collection title</label><input id="batch-collection-title" value={importDraft.collectionTitle} onChange={(event) => setImportDraft((current) => current ? { ...current, collectionTitle: event.target.value } : current)} className={INPUT_CLASS} /></div><div className="space-y-1.5"><label htmlFor="batch-collection-description" className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">Collection description</label><textarea id="batch-collection-description" rows={2} value={importDraft.collectionDescription} onChange={(event) => setImportDraft((current) => current ? { ...current, collectionDescription: event.target.value } : current)} className={INPUT_CLASS} /></div></div></div>}
              <div className="space-y-3">
                <h4 className="font-inter text-xs font-bold uppercase tracking-eyebrow text-ink">Review links ({importDraft.links.length})</h4>
                {importDraft.links.map((link, index) => <div key={link.id} className="rounded-md border border-border-surface bg-surface p-3"><p className="mb-3 font-mono text-[10px] text-muted">DRAFT {String(index + 1).padStart(2, "0")}</p><FieldGrid value={link} fields={LINK_FIELDS} onChange={(patch) => setImportDraft((current) => current ? { ...current, links: updateAt(current.links, index, patch) } : current)} /></div>)}
              </div>
              <button type="button" onClick={addImportedLinks} disabled={busy} className="btn-primary text-[11px] disabled:opacity-50"><Plus size={12} weight="bold" /><span>ADD DRAFTS TO {importTarget === "new" ? "NEW COLLECTION" : "SELECTED COLLECTION"}</span></button>
            </div>
          )}
        </div>
      </details>

      {collections.map((collection, collectionIndex) => (
        <EntryCard
          key={collectionIndex}
          title={collection.title || "Untitled collection"}
          meta={`${collection.links.length} links · ${collection.createdAt}`}
          busy={busy}
          onSave={() => void publish("links", collections)}
          onDelete={() => removeCollection(collectionIndex)}
        >
          <FieldGrid
            value={collection}
            fields={COLLECTION_FIELDS}
            onChange={(patch) => updateCollection(collectionIndex, patch)}
          />

          <div className="space-y-3 border-t border-border-surface pt-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                Links ({collection.links.length})
              </h3>
              <button
                type="button"
                onClick={() => addLink(collectionIndex)}
                className="btn-secondary text-[10px]"
              >
                <Plus size={11} weight="bold" />
                <span>ADD LINK</span>
              </button>
            </div>

            {collection.links.map((link, linkIndex) => (
              <div
                key={linkIndex}
                className="space-y-3 rounded-[2px] border border-border-surface bg-bg/40 p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-inter text-xs text-muted">Paste a URL, then generate editable metadata for this link.</p>
                  <button
                    type="button"
                    onClick={() => void suggestLink(collectionIndex, linkIndex)}
                    disabled={busy || suggesting !== null || !link.url.trim()}
                    className="btn-secondary text-[10px] disabled:opacity-50"
                  >
                    <span>{suggesting === `${collectionIndex}:${linkIndex}` ? "THINKING…" : "SUGGEST WITH AI"}</span>
                  </button>
                </div>
                <FieldGrid
                  value={link}
                  fields={LINK_FIELDS}
                  onChange={(patch) =>
                    updateLink(collectionIndex, linkIndex, patch)
                  }
                />
                <button
                  type="button"
                  onClick={() => removeLink(collectionIndex, linkIndex)}
                  disabled={busy}
                  className="font-inter text-[10px] font-bold uppercase tracking-wider text-accent hover:underline"
                >
                  DELETE LINK
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => addLink(collectionIndex)}
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-border-surface bg-bg/30 px-4 py-3 font-inter text-[11px] font-bold uppercase tracking-eyebrow text-muted transition-colors hover:border-accent hover:text-ink disabled:opacity-50"
            >
              <Plus size={13} weight="bold" />
              <span>Add another link</span>
            </button>
          </div>
        </EntryCard>
      ))}
      {collections.length === 0 ? <p className="rounded-[3px] border border-border-surface bg-surface p-6 font-inter text-sm text-muted">No link collections yet.</p> : null}
    </div>
  );
}

function BlogsTab({
  posts,
  setPosts,
  busy,
  savePost,
  deletePost,
}: {
  posts: AdminPost[];
  setPosts: React.Dispatch<React.SetStateAction<AdminPost[]>>;
  busy: boolean;
  savePost: (post: BlogPostInput, originalSlug?: string) => Promise<boolean>;
  deletePost: (slug: string) => Promise<boolean>;
}) {
  const add = () => {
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
        isNew: true,
      },
      ...posts,
    ]);
  };

  const save = async (index: number) => {
    const post = posts[index];
    const ok = await savePost({
      slug: post.slug,
      title: post.title,
      subtitle: post.subtitle,
      publishedAt: post.publishedAt,
      category: post.category,
      excerpt: post.excerpt,
      tags: post.tags,
      content: post.content,
      coverImage: post.coverImage,
    }, post.isNew ? undefined : post.slug);

    if (ok) {
      setPosts((current) =>
        current.map((item, i) => (i === index ? { ...item, isNew: false } : item))
      );
    }
  };

  const remove = async (index: number) => {
    const post = posts[index];
    if (!window.confirm(`Delete “${post.title || post.slug}”?`)) return;

    if (await deletePost(post.slug)) {
      setPosts((current) => current.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        title="Blogs"
        description="MDX articles rendered at /blog/[slug]."
        count={posts.length}
        onAdd={add}
        addLabel="ADD POST"
      />

      {posts.map((post, index) => (
        <EntryCard
          key={index}
          title={post.title || "Untitled post"}
          meta={post.isNew ? "NEW · NOT PUBLISHED" : post.slug}
          busy={busy}
          onSave={() => void save(index)}
          onDelete={() => void remove(index)}
        >
          <FieldGrid
            value={post}
            fields={BLOG_FIELDS.map((field) =>
              field.key === "slug" && !post.isNew
                ? { ...field, readOnly: true }
                : field
            )}
            onChange={(patch) => setPosts(updateAt(posts, index, patch))}
          />

          <div className="space-y-1.5">
            <label
              htmlFor={`post-content-${index}`}
              className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted"
            >
              Body (Markdown / MDX)
            </label>
            <textarea
              id={`post-content-${index}`}
              rows={14}
              value={post.content}
              onChange={(event) =>
                setPosts(updateAt(posts, index, { content: event.target.value }))
              }
              className={INPUT_CLASS}
            />
          </div>
        </EntryCard>
      ))}
      {posts.length === 0 ? <p className="rounded-[3px] border border-border-surface bg-surface p-6 font-inter text-sm text-muted">No blog posts yet.</p> : null}
    </div>
  );
}

const TABS: { id: ContentSection | "blogs"; label: string }[] = [
  { id: "trajectory", label: "Trajectory" },
  { id: "blogs", label: "Blogs" },
  { id: "projects", label: "Projects" },
  { id: "links", label: "Links" },
];

export function AdminPanel({
  csrf,
  trajectory: initialTrajectory,
  projects: initialProjects,
  links: initialLinks,
  posts: initialPosts,
}: AdminPanelProps) {
  const router = useRouter();
  const [tab, setTab] = React.useState<ContentSection | "blogs">("trajectory");
  const [allExpanded, setAllExpanded] = React.useState(false);
  const mainRef = React.useRef<HTMLElement>(null);
  const [busy, setBusy] = React.useState(false);
  const busyRef = React.useRef(false);
  const [notice, setNotice] = React.useState<Notice>(null);
  const [trajectory, setTrajectory] = React.useState(initialTrajectory);
  const [projects, setProjects] = React.useState(initialProjects);
  const [collections, setCollections] = React.useState(initialLinks);
  const [posts, setPosts] = React.useState<AdminPost[]>(
    initialPosts.map((post) => ({ ...post }))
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

  const activeTab = TABS.find((item) => item.id === tab);

  return (
    <div className="relative min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
      <div className="absolute inset-0 editorial-grid-lines opacity-20 pointer-events-none" />

      <div className="relative mx-auto max-w-[1180px] space-y-6 sm:space-y-8">
        <header className="flex flex-col gap-5 rounded-xl border border-border-surface bg-surface/90 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="space-y-1">
            <div className="font-mono text-[10px] uppercase tracking-wider text-accent">
              Private · noindex
            </div>
            <h1 className="font-fraunces text-3xl font-semibold text-ink">
              Content studio
            </h1>
            <p className="font-inter text-xs text-muted">
              Your content workspace. Save each entry to update the site.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href="/" className="btn-secondary text-[11px]">
              <span>VIEW SITE</span>
              <ArrowSquareOut size={12} weight="bold" />
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="btn-secondary text-[11px]"
            >
              <SignOut size={12} weight="bold" />
              <span>LOG OUT</span>
            </button>
          </div>
        </header>

        <section className="grid gap-4 rounded-xl border border-border-surface bg-bg/70 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5">
          <div className="space-y-1">
            <p className="font-inter text-sm font-semibold text-ink">A simple publishing flow</p>
            <p className="max-w-2xl font-inter text-xs leading-5 text-muted">
              Choose a section, add or open an entry, make your changes, then use <strong className="text-ink">Save &amp; publish</strong>. For links, add a collection first, then add links inside it. AI suggestions fill editable fields from a URL.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-border-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">{activeTab?.label} · {tab === "trajectory" ? trajectory.length : tab === "blogs" ? posts.length : tab === "projects" ? projects.length : collections.length} items</span>
        </section>

        {notice && (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            className={`sticky top-3 z-20 flex items-start gap-3 rounded-lg border px-4 py-3 font-inter text-sm shadow-lg backdrop-blur-md ${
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
          className="sticky top-0 z-10 -mx-4 flex flex-wrap gap-2 border-y border-border-surface bg-bg/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-lg sm:border sm:px-3"
        >
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
              }}
              aria-pressed={tab === item.id}
              className={`px-3.5 py-2 rounded-[2px] font-inter text-[11px] font-bold uppercase tracking-eyebrow transition-colors ${
                tab === item.id
                  ? "bg-accent text-bg"
                  : "border border-border-surface bg-surface text-muted hover:text-ink"
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const cards = Array.from(mainRef.current?.querySelectorAll("details") ?? []);
              const next = cards.some((card) => !(card as HTMLDetailsElement).open);
              cards.forEach((card) => {
                (card as HTMLDetailsElement).open = next;
              });
              setAllExpanded(next);
            }}
            aria-pressed={allExpanded}
            className="ml-auto border border-border-surface bg-surface px-3.5 py-2 rounded-[2px] font-inter text-[11px] font-bold uppercase tracking-eyebrow text-muted hover:text-ink"
          >
            {allExpanded ? "COLLAPSE ALL" : "EXPAND ALL"}
          </button>
        </nav>

        <main ref={mainRef}>
          {tab === "trajectory" && (
            <TrajectoryTab
              items={trajectory}
              setItems={setTrajectory}
              busy={busy}
              publish={publish}
            />
          )}
          {tab === "blogs" && (
            <BlogsTab
              posts={posts}
              setPosts={setPosts}
              busy={busy}
              savePost={savePost}
              deletePost={deletePost}
            />
          )}
          {tab === "projects" && (
            <ProjectsTab
              items={projects}
              setItems={setProjects}
              busy={busy}
              publish={publish}
            />
          )}
          {tab === "links" && (
            <LinksTab
              collections={collections}
              setCollections={setCollections}
              busy={busy}
              csrf={csrf}
              publish={publish}
            />
          )}
        </main>
      </div>
    </div>
  );
}
