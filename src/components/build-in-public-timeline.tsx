"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { formatBuildEventDate, type BuildEvent } from "@/data/build-in-public";
import {
  getLinkedInPostUrl,
  toLinkedInEmbedUrl,
} from "@/lib/build-in-public";

const pad = (value: number) => String(value).padStart(2, "0");

function normalizeCategory(category: string): string {
  return category.trim().toLowerCase().replace(/[-_]+/g, " ");
}

function formatCategoryLabel(category: string): string {
  return category
    .trim()
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function ReadMoreLink({ href, label }: { href: string; label?: string }) {
  const className =
    "group/link inline-flex min-h-11 items-center gap-2 border-b border-accent/50 pb-0.5 font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent transition-colors hover:border-accent-strong hover:text-accent-strong";
  const content = (
    <>
      <span>{label ?? "Read more"}</span>
      <ArrowUpRight
        className="size-3.5 shrink-0 transition-transform duration-300 ease-editorial group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5"
        aria-hidden="true"
      />
    </>
  );

  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  );
}

function TagList({ tags, limit }: { tags: string[]; limit?: number }) {
  if (tags.length === 0) return null;

  const visible = typeof limit === "number" ? tags.slice(0, limit) : tags;
  const remaining = tags.length - visible.length;

  return (
    <ul aria-label="Tags" className="flex list-none flex-wrap gap-1.5 p-0">
      {visible.map((tag) => (
        <li
          key={tag}
          className="rounded-[2px] border border-border-surface bg-bg/60 px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-eyebrow text-muted transition-colors group-hover/card:border-border-strong group-hover/card:text-ink"
        >
          {tag}
        </li>
      ))}
      {remaining > 0 ? (
        <li className="rounded-[2px] border border-border-subtle px-2.5 py-1 font-mono text-[10px] uppercase leading-none tracking-eyebrow text-muted/60">
          +{remaining}
        </li>
      ) : null}
    </ul>
  );
}

/**
 * The build log as an editorial folio: sticky dated index on desktop,
 * category filter bar, and adaptive split cards for embeds and write-ups.
 */
export function BuildInPublicTimeline({ events }: { events: BuildEvent[] }) {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("all");

  const categories = React.useMemo(() => {
    const map = new Map<string, string>();
    for (const event of events) {
      if (!event.category) continue;
      const key = normalizeCategory(event.category);
      if (!map.has(key)) {
        map.set(key, formatCategoryLabel(event.category));
      }
    }
    return Array.from(map.entries()).map(([key, label]) => ({ key, label }));
  }, [events]);

  const filteredEvents = React.useMemo(() => {
    if (selectedCategory === "all") return events;
    return events.filter(
      (event) =>
        event.category && normalizeCategory(event.category) === selectedCategory
    );
  }, [events, selectedCategory]);

  if (events.length === 0) {
    return (
      <section className="mx-auto max-w-[1360px] px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
          Build log
        </p>
        <h2 className="mt-4 font-fraunces text-3xl font-semibold text-ink md:text-4xl">
          The first entry is still being built.
        </h2>
        <p className="mt-3 font-inter text-sm text-muted">
          Published events and hackathon write-ups will appear here.
        </p>
      </section>
    );
  }

  const years = events.map((event) => event.date.slice(0, 4)).sort();
  const yearLabel =
    years[0] === years[years.length - 1]
      ? years[0]
      : `${years[0]}—${years[years.length - 1]}`;
  const embedCount = events.filter((event) => Boolean(event.embedUrl)).length;

  return (
    <section
      aria-labelledby="build-log-heading"
      className="relative min-h-screen px-4 py-12 sm:px-6 md:py-16 lg:px-8"
    >
      <div
        aria-hidden="true"
        className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-30"
      />

      <div className="relative mx-auto max-w-[1360px] space-y-10 md:space-y-12">
        <ScrollReveal yOffset={10}>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 font-inter text-xs font-semibold tracking-wider text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>RETURN TO OVERVIEW</span>
          </Link>
        </ScrollReveal>

        {/* Editorial Masthead */}
        <header className="border-b border-border-surface pb-10 md:pb-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="flex items-center gap-3 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent md:text-[11px]">
                <span aria-hidden="true" className="h-px w-7 bg-accent" />
                Build log · {yearLabel}
              </p>
              <h2
                id="build-log-heading"
                className="mt-4 text-balance font-fraunces text-[clamp(38px,5.6vw,72px)] font-semibold leading-[0.96] tracking-[-0.045em] text-ink"
              >
                Build in public.
              </h2>
              <p className="mt-4 max-w-[54ch] font-inter text-sm leading-relaxed text-muted md:text-base">
                A dated field log of hackathons, community meet-ups, and shipped
                experiments — notes from the room and posts straight from
                LinkedIn.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-border-surface pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                  Entries
                </span>
                <span className="mt-1 block font-fraunces text-2xl font-semibold text-ink md:text-3xl">
                  {pad(events.length)}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                  Embeds
                </span>
                <span className="mt-1 block font-fraunces text-2xl font-semibold text-ink md:text-3xl">
                  {pad(embedCount)}
                </span>
              </div>
              <div>
                <span className="block font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                  Topics
                </span>
                <span className="mt-1 block font-fraunces text-2xl font-semibold text-ink md:text-3xl">
                  {pad(categories.length)}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Category Filter Bar */}
        {categories.length > 1 ? (
          <div className="flex flex-col gap-3 rounded-[3px] border border-border-surface bg-surface p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
            <div
              role="group"
              aria-label="Filter build log by category"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                aria-pressed={selectedCategory === "all"}
                className={`min-h-9 rounded-[2px] px-3.5 py-1.5 font-inter text-[11px] font-bold uppercase tracking-eyebrow transition-colors ${
                  selectedCategory === "all"
                    ? "bg-accent text-bg"
                    : "border border-border-surface bg-bg text-muted hover:border-border-strong hover:text-ink"
                }`}
              >
                All ({pad(events.length)})
              </button>
              {categories.map((category) => {
                const isSelected = selectedCategory === category.key;
                return (
                  <button
                    key={category.key}
                    type="button"
                    onClick={() => setSelectedCategory(category.key)}
                    aria-pressed={isSelected}
                    className={`min-h-9 rounded-[2px] px-3.5 py-1.5 font-inter text-[11px] font-bold uppercase tracking-eyebrow transition-colors ${
                      isSelected
                        ? "bg-accent text-bg"
                        : "border border-border-surface bg-bg text-muted hover:border-border-strong hover:text-ink"
                    }`}
                  >
                    {category.label}
                  </button>
                );
              })}
            </div>
            <p className="font-mono text-[10px] uppercase tracking-eyebrow text-muted">
              Showing {pad(filteredEvents.length)} of {pad(events.length)}
            </p>
          </div>
        ) : null}

        {/* Desktop Folio Grid: Sticky Index Rail + Entry Stream */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <aside
            aria-label="Entry index"
            className="hidden lg:col-span-3 lg:block"
          >
            <div className="sticky top-28 rounded-[3px] border border-border-surface bg-surface p-4">
              <p className="border-b border-border-surface pb-3 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                Index · {pad(filteredEvents.length)}{" "}
                {filteredEvents.length === 1 ? "Entry" : "Entries"}
              </p>
              <nav aria-label="Jump to build log entry" className="mt-3">
                <ol className="space-y-1.5">
                  {filteredEvents.map((event, index) => (
                    <li key={event.id}>
                      <a
                        href={`#${event.id}`}
                        className="group/nav flex items-start gap-3 rounded-[2px] px-2 py-2 transition-colors hover:bg-bg/70"
                      >
                        <span className="mt-0.5 font-mono text-[10px] text-accent">
                          {pad(index + 1)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-inter text-xs font-medium text-ink transition-colors group-hover/nav:text-accent-strong">
                            {event.title || `Entry ${pad(index + 1)}`}
                          </span>
                          <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                            {formatBuildEventDate(event.date)}
                          </span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </div>
          </aside>

          <div className="space-y-6 lg:col-span-9">
            {filteredEvents.map((event, index) => {
              // Normalize at render time so raw iframe snippets or post URLs
              // already committed to content still render as embeds.
              const embedUrl = event.embedUrl
                ? toLinkedInEmbedUrl(event.embedUrl)
                : null;
              const postUrl = embedUrl
                ? getLinkedInPostUrl(embedUrl)
                : undefined;
              const linkHref = event.linkUrl || postUrl;
              const linkLabel = event.linkUrl
                ? event.linkLabel
                : "Open on LinkedIn";
              const paragraphs = event.description
                .split(/\n+/)
                .map((paragraph) => paragraph.trim())
                .filter(Boolean);

              if (embedUrl) {
                const hasLeftMeta = Boolean(event.title || event.tags.length > 0);
                return (
                  <ScrollReveal
                    key={event.id}
                    yOffset={14}
                    duration={0.5}
                    className="w-full"
                  >
                    <article
                      id={event.id}
                      className="group/card scroll-mt-28 overflow-hidden rounded-[3px] border border-border-surface bg-surface transition-colors duration-300 hover:border-border-strong md:scroll-mt-32"
                    >
                      <div className="grid grid-cols-1 xl:grid-cols-12">
                        {hasLeftMeta ? (
                          <div className="flex flex-col justify-between p-5 sm:p-6 xl:col-span-5 xl:p-7">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                                <span className="text-accent">
                                  Entry {pad(index + 1)}
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="h-3 w-px bg-border-surface"
                                />
                                <time dateTime={event.date}>
                                  {formatBuildEventDate(event.date)}
                                </time>
                                {event.category ? (
                                  <>
                                    <span
                                      aria-hidden="true"
                                      className="h-3 w-px bg-border-surface"
                                    />
                                    <span>
                                      {formatCategoryLabel(event.category)}
                                    </span>
                                  </>
                                ) : null}
                              </div>

                              {event.title ? (
                                <h3 className="mt-4 text-balance font-fraunces text-[clamp(22px,2.2vw,30px)] font-semibold leading-[1.12] tracking-[-0.03em] text-ink transition-colors duration-300 group-hover/card:text-accent-strong">
                                  {event.title}
                                </h3>
                              ) : null}
                            </div>

                            {event.tags.length > 0 ? (
                              <div className="mt-6 border-t border-border-surface pt-5">
                                <TagList tags={event.tags} limit={5} />
                              </div>
                            ) : null}
                          </div>
                        ) : (
                          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-surface px-5 py-4 xl:col-span-12">
                            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                              <span className="text-accent">
                                Entry {pad(index + 1)}
                              </span>
                              <span
                                aria-hidden="true"
                                className="h-3 w-px bg-border-surface"
                              />
                              <time dateTime={event.date}>
                                {formatBuildEventDate(event.date)}
                              </time>
                            </div>
                          </div>
                        )}

                        <div
                          className={`bg-bg/35 p-4 sm:p-5 ${
                            hasLeftMeta
                              ? "border-t border-border-surface xl:col-span-7 xl:border-l xl:border-t-0"
                              : "xl:col-span-12"
                          }`}
                        >
                          <div className="mx-auto w-full max-w-[504px] overflow-hidden rounded-[3px] border border-border-surface bg-bg">
                            <iframe
                              title={`LinkedIn post: ${
                                event.title || `Entry ${index + 1}`
                              }`}
                              src={embedUrl}
                              width="504"
                              height="540"
                              frameBorder={0}
                              allowFullScreen
                              loading="lazy"
                              className="block h-[540px] w-full"
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  </ScrollReveal>
                );
              }

              return (
                <ScrollReveal
                  key={event.id}
                  yOffset={14}
                  duration={0.5}
                  className="w-full"
                >
                  <article
                    id={event.id}
                    className="group/card scroll-mt-28 overflow-hidden rounded-[3px] border border-border-surface bg-surface p-5 transition-colors duration-300 hover:border-border-strong sm:p-6 md:scroll-mt-32 lg:p-7"
                  >
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-8">
                      <div className="flex flex-col justify-between gap-4 border-b border-border-surface pb-4 md:col-span-4 md:border-b-0 md:border-r md:pb-0 md:pr-6">
                        <div className="space-y-2 font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                          <span className="block text-accent">
                            Entry {pad(index + 1)}
                          </span>
                          <time dateTime={event.date} className="block text-ink">
                            {formatBuildEventDate(event.date)}
                          </time>
                          {event.category ? (
                            <span className="inline-block rounded-[2px] border border-border-surface bg-bg/60 px-2 py-1 text-[9px] text-muted">
                              {formatCategoryLabel(event.category)}
                            </span>
                          ) : null}
                        </div>

                        {event.tags.length > 0 ? (
                          <TagList tags={event.tags} limit={5} />
                        ) : null}
                      </div>

                      <div className="flex flex-col justify-between md:col-span-8">
                        <div>
                          {event.title ? (
                            <h3 className="text-balance font-fraunces text-[clamp(22px,2.2vw,30px)] font-semibold leading-[1.12] tracking-[-0.03em] text-ink transition-colors duration-300 group-hover/card:text-accent-strong">
                              {event.title}
                            </h3>
                          ) : null}

                          {paragraphs.length > 0 ? (
                            <div
                              className={`max-w-[62ch] space-y-2.5 ${
                                event.title ? "mt-3" : ""
                              }`}
                            >
                              {paragraphs.map((paragraph, paragraphIndex) => (
                                <p
                                  key={paragraphIndex}
                                  className="font-inter text-sm leading-relaxed text-muted"
                                >
                                  {paragraph}
                                </p>
                              ))}
                            </div>
                          ) : null}
                        </div>

                        {linkHref ? (
                          <div className="mt-5 pt-1">
                            <ReadMoreLink href={linkHref} label={linkLabel} />
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
