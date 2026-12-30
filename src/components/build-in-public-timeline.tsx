"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import TimelineComponent05, { type Release } from "@/components/ui/shadcn-studio-timeline-component-05";
import { formatBuildEventDate, type BuildEvent } from "@/data/build-in-public";

const normalizeCategory = (value: string) => value.trim().toLowerCase().replace(/[-_]+/g, " ");
const labelCategory = (value: string) => value.trim().replace(/[-_]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
const pad = (value: number) => String(value).padStart(2, "0");

export function BuildInPublicTimeline({ events }: { events: BuildEvent[] }) {
  const [selectedCategory, setSelectedCategory] = React.useState("all");
  const categories = React.useMemo(() => {
    const seen = new Map<string, string>();
    events.forEach((event) => { if (event.category) seen.set(normalizeCategory(event.category), labelCategory(event.category)); });
    return Array.from(seen, ([key, label]) => ({ key, label }));
  }, [events]);
  const filtered = (selectedCategory === "all" ? events : events.filter((event) => normalizeCategory(event.category) === selectedCategory))
    .toSorted((a, b) => b.date.localeCompare(a.date));
  const releases: Release[] = filtered.map((event, index) => {
    const blocks: Release["blocks"] = [];
    if (event.description) blocks.push({ type: "paragraph", text: event.description });
    if (event.tags.length) blocks.push({ type: "chips", items: event.tags.map((tag) => ({ label: tag })) });
    return { version: `Entry ${pad(index + 1)}`, date: formatBuildEventDate(event.date), title: event.title || `Entry ${index + 1}`, summary: event.category ? <span className="font-mono text-[10px] uppercase tracking-eyebrow text-accent">{event.category}</span> : undefined, blocks, linkUrl: event.linkUrl, linkLabel: event.linkLabel };
  });

  if (!events.length) return <section className="px-4 py-24 text-center"><p className="font-mono text-xs uppercase tracking-eyebrow text-accent">Community notes</p><h2 className="mt-4 font-fraunces text-3xl font-semibold text-ink">The first note is still being written.</h2></section>;

  return <section className="relative min-h-screen px-4 py-8 sm:px-6 md:py-10 lg:px-8"><div className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-30" /><div className="relative mx-auto max-w-5xl"><Link href="/" className="mb-8 inline-flex min-h-10 items-center gap-2 font-inter text-xs font-semibold tracking-wider text-muted hover:text-ink"><ArrowLeft className="size-3.5" aria-hidden="true" />RETURN TO OVERVIEW</Link><div className="mb-8 flex flex-col gap-4 border-y border-border-surface py-4 sm:flex-row sm:items-center sm:justify-between"><div className="flex flex-wrap gap-2" role="group" aria-label="Filter community notes"><button type="button" aria-pressed={selectedCategory === "all"} onClick={() => setSelectedCategory("all")} className={`rounded-[2px] px-3 py-2 font-mono text-[10px] uppercase tracking-eyebrow ${selectedCategory === "all" ? "bg-accent text-bg" : "border border-border-surface text-muted"}`}>All ({pad(events.length)})</button>{categories.map((category) => <button key={category.key} type="button" aria-pressed={selectedCategory === category.key} onClick={() => setSelectedCategory(category.key)} className={`rounded-[2px] px-3 py-2 font-mono text-[10px] uppercase tracking-eyebrow ${selectedCategory === category.key ? "bg-accent text-bg" : "border border-border-surface text-muted"}`}>{category.label}</button>)}</div><span className="font-mono text-[10px] uppercase tracking-eyebrow text-muted">Showing {pad(filtered.length)} of {pad(events.length)}</span></div><TimelineComponent05 releases={releases} title="Community notes" description="A dated field log of meet-ups, hackathons, and the people who make building feel bigger." /></div></section>;
}
