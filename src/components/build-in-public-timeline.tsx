"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { formatBuildEventDate, type BuildEvent } from "@/data/build-in-public";
import {
  getLinkedInPostUrl,
  isLinkedInEmbedUrl,
} from "@/lib/build-in-public";

const pad = (value: number) => String(value).padStart(2, "0");

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

function dateParts(date: string) {
  const [year = "", month = "", day = ""] = date.split("-");
  return {
    day,
    month: MONTHS[Number(month) - 1] ?? month,
    year,
  };
}

function ReadMoreLink({ href, label }: { href: string; label?: string }) {
  const className =
    "group/link inline-flex min-h-9 self-start items-center gap-2 border-b border-accent/50 pb-0.5 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent transition-colors hover:border-accent-strong hover:text-accent-strong sm:self-auto md:text-[11px]";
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

function TagList({
  tags,
  limit,
  tone = "default",
}: {
  tags: string[];
  limit?: number;
  tone?: "default" | "featured";
}) {
  if (tags.length === 0) return null;

  const visible = typeof limit === "number" ? tags.slice(0, limit) : tags;
  const remaining = tags.length - visible.length;

  return (
    <ul aria-label="Tags" className="flex list-none flex-wrap gap-1.5 p-0">
      {visible.map((tag) => (
        <li
          key={tag}
          className={`rounded-[2px] border px-2 py-1 font-mono text-[9px] uppercase leading-none tracking-eyebrow transition-colors ${
            tone === "featured"
              ? "border-border-strong bg-bg/70 text-ink"
              : "border-border-surface bg-bg/50 text-muted group-hover/card:border-border-strong group-hover/card:text-ink"
          }`}
        >
          {tag}
        </li>
      ))}
      {remaining > 0 ? (
        <li className="rounded-[2px] border border-border-subtle px-2 py-1 font-mono text-[9px] uppercase leading-none tracking-eyebrow text-muted/60">
          +{remaining}
        </li>
      ) : null}
    </ul>
  );
}

/**
 * The build log as an editorial field journal: a featured entry, a sticky
 * timeline index, and date-stamped event cards. Entries stay readable without
 * any scroll hijacking.
 */
export function BuildInPublicTimeline({ events }: { events: BuildEvent[] }) {
  const [activeId, setActiveId] = useState(events[0]?.id ?? "");
  const entryRefs = useRef<Array<HTMLElement | null>>([]);
  const eventKey = events.map((event) => event.id).join("|");

  useEffect(() => {
    const nodes = entryRefs.current.filter(
      (node): node is HTMLElement => Boolean(node)
    );
    if (nodes.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length === 0) return;
        const topmost = visible.reduce((a, b) =>
          a.boundingClientRect.top <= b.boundingClientRect.top ? a : b
        );
        setActiveId(topmost.target.id);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0 }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [eventKey]);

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

  const count = events.length;
  const featured = events[events.length - 1];
  const featuredDate = dateParts(featured.date);
  const years = events.map((event) => event.date.slice(0, 4)).sort();
  const yearLabel =
    years[0] === years[years.length - 1]
      ? years[0]
      : `${years[0]}—${years[years.length - 1]}`;

  const tagCounts = events
    .flatMap((event) => event.tags)
    .reduce<Record<string, number>>((counts, tag) => {
      counts[tag] = (counts[tag] ?? 0) + 1;
      return counts;
    }, {});
  const tags = Object.entries(tagCounts).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])
  );
  const categoryCount = new Set(events.map((event) => event.category)).size;

  const stats = [
    { label: "Entries", value: pad(count) },
    { label: "Categories", value: pad(categoryCount) },
    { label: "Tags", value: pad(tags.length) },
    { label: "Span", value: yearLabel },
  ];

  return (
    <section aria-labelledby="build-log-heading" className="relative border-t border-border-surface">
      <header className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="relative mx-auto max-w-[1360px] px-4 pb-12 pt-12 sm:px-6 md:pb-16 md:pt-16 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_390px] xl:gap-20">
            <div className="min-w-0">
              <p className="flex items-center gap-3 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent md:text-[11px]">
                <span aria-hidden="true" className="h-px w-7 bg-accent" />
                Build log · {yearLabel}
              </p>
              <h2
                id="build-log-heading"
                className="mt-5 max-w-[13ch] font-fraunces text-[clamp(38px,6.4vw,92px)] font-semibold leading-[0.92] tracking-[-0.055em]"
              >
                <span className="block text-ink">Build in public,</span>
                <span className="block text-muted">one entry at a time.</span>
              </h2>
              <p className="mt-6 max-w-[54ch] font-inter text-sm leading-relaxed text-muted md:mt-7 md:text-base">
                Hackathons, meet-ups and events I&apos;ve been part of — dated
                notes on what was built, who I met, and where it went next.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={`#${featured.id}`}
                  className="group inline-flex min-h-9 items-center gap-2 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-ink transition-colors hover:text-accent md:text-[11px]"
                >
                  Featured entry
                  <ArrowDown
                    className="size-3.5 transition-transform duration-300 ease-editorial group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </a>
                <span aria-hidden="true" className="h-3 w-px bg-border-surface" />
                <Link
                  href="/projects"
                  className="group inline-flex min-h-9 items-center gap-2 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted transition-colors hover:text-ink md:text-[11px]"
                >
                  Case studies
                  <ArrowUpRight
                    className="size-3.5 shrink-0 transition-transform duration-300 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border border-border-surface bg-border-surface sm:grid-cols-4">
                {stats.map((stat) => (
                  <div key={stat.label} className="bg-surface px-4 py-4 md:px-5 md:py-5">
                    <dt className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">
                      {stat.label}
                    </dt>
                    <dd className="mt-2 font-fraunces text-[clamp(26px,3.2vw,38px)] font-semibold leading-none tracking-[-0.05em] text-ink">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside aria-label="Featured build log entry" className="min-w-0">
              <div className="relative overflow-hidden rounded-[3px] border border-border-surface bg-surface">
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-accent" />
                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-accent">
                      Featured entry
                    </p>
                    <span className="font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                      No. {pad(count)}
                    </span>
                  </div>

                  <div className="mt-7 flex items-end gap-3">
                    <time
                      dateTime={featured.date}
                      className="font-fraunces text-[clamp(56px,8vw,76px)] font-semibold leading-[0.76] tracking-[-0.07em] text-ink"
                    >
                      {featuredDate.day}
                    </time>
                    <span className="pb-1 font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                      {featuredDate.month} {featuredDate.year}
                    </span>
                  </div>

                  <h3 className="mt-6 font-fraunces text-[clamp(24px,3vw,32px)] font-semibold leading-[1.05] tracking-[-0.04em] text-ink">
                    {featured.title}
                  </h3>
                  <p className="mt-3 line-clamp-3 font-inter text-sm leading-relaxed text-muted">
                    {featured.description}
                  </p>

                  <div className="mt-5">
                    <TagList tags={featured.tags} limit={4} tone="featured" />
                  </div>

                  <div className="mt-7 flex items-center justify-between gap-4 border-t border-border-subtle pt-4">
                    <span className="font-mono text-[9px] uppercase tracking-eyebrow text-muted">
                      {featured.category}
                    </span>
                    <a
                      href={`#${featured.id}`}
                      className="group inline-flex min-h-9 items-center gap-2 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-ink transition-colors hover:text-accent"
                    >
                      Read entry
                      <ArrowDown
                        className="size-3.5 transition-transform duration-300 ease-editorial group-hover:translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1360px] px-4 pb-16 sm:px-6 md:pb-24 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14 xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-16">
          <aside className="hidden lg:block">
            <div className="lg:sticky lg:top-28">
              <div className="flex items-baseline justify-between border-b border-border-surface pb-3">
                <h3 className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-ink">
                  Log index
                </h3>
                <span className="font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                  {pad(count)} entries
                </span>
              </div>

              <nav aria-label="Build log entries" className="relative mt-4">
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 left-[7px] top-3 w-px bg-border-surface"
                />
                <ol className="m-0 list-none p-0">
                  {events.map((event, index) => {
                    const active = event.id === activeId;
                    const parts = dateParts(event.date);
                    return (
                      <li key={event.id}>
                        <a
                          href={`#${event.id}`}
                          aria-current={active ? "location" : undefined}
                          className="group relative flex gap-3.5 py-2.5"
                        >
                          <span
                            className={`relative z-10 mt-1.5 grid size-[15px] shrink-0 place-items-center rounded-full border bg-bg transition-colors ${
                              active
                                ? "border-accent"
                                : "border-border-surface group-hover:border-muted"
                            }`}
                          >
                            <span
                              className={`size-1.5 rounded-full transition-colors ${
                                active
                                  ? "bg-accent"
                                  : "bg-muted/40 group-hover:bg-muted"
                              }`}
                            />
                          </span>
                          <span className="min-w-0">
                            <span
                              className={`flex items-baseline gap-2 font-mono text-[9px] uppercase tracking-eyebrow transition-colors ${
                                active ? "text-accent" : "text-muted"
                              }`}
                            >
                              <span>{pad(index + 1)}</span>
                              <span>
                                {parts.month} {parts.year}
                              </span>
                            </span>
                            <span
                              className={`mt-0.5 block font-inter text-[13px] font-medium leading-snug transition-colors ${
                                active ? "text-ink" : "text-muted group-hover:text-ink"
                              }`}
                            >
                              {event.title}
                            </span>
                          </span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </nav>

              <div className="mt-8 border-t border-border-surface pt-5">
                <p className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">
                  Filed under
                </p>
                <ul className="mt-3 flex list-none flex-wrap gap-1.5 p-0">
                  {tags.map(([tag, tagCount]) => (
                    <li
                      key={tag}
                      className="inline-flex items-center gap-1.5 rounded-[2px] border border-border-surface bg-surface px-2 py-1 font-mono text-[9px] uppercase leading-none tracking-eyebrow text-muted"
                    >
                      {tag}
                      <span className="text-muted/45">{pad(tagCount)}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="mt-6 font-inter text-[11px] leading-relaxed text-muted/80">
                Jump to any entry. The order mirrors Content Studio.
              </p>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="space-y-4">
              {events.map((event, index) => {
                const parts = dateParts(event.date);
                const embedUrl =
                  event.embedUrl && isLinkedInEmbedUrl(event.embedUrl)
                    ? event.embedUrl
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

                return (
                  <ScrollReveal key={event.id} yOffset={14} duration={0.5}>
                    <article
                      id={event.id}
                      ref={(node) => {
                        entryRefs.current[index] = node;
                      }}
                      className="group/card scroll-mt-28 overflow-hidden rounded-[3px] border border-border-surface bg-surface transition-colors duration-300 hover:border-border-strong md:scroll-mt-32"
                    >
                      <div className="grid md:grid-cols-[160px_minmax(0,1fr)] xl:grid-cols-[180px_minmax(0,1fr)]">
                        <div className="flex items-center justify-between gap-4 border-b border-border-surface bg-bg/40 px-5 py-4 md:flex-col md:items-start md:justify-between md:border-b-0 md:border-r md:px-6 md:py-6">
                          <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-eyebrow text-muted">
                            <span>Entry</span>
                            <span className="text-accent">{pad(index + 1)}</span>
                          </div>

                          <div className="text-right md:text-left">
                            <span className="block font-fraunces text-[clamp(38px,5vw,56px)] font-semibold leading-[0.78] tracking-[-0.06em] text-ink">
                              {parts.day}
                            </span>
                            <span className="mt-2 block font-mono text-[9px] uppercase tracking-eyebrow text-muted">
                              {parts.month} {parts.year}
                            </span>
                          </div>

                          <div className="hidden md:block">
                            <span className="block font-inter text-[9px] font-bold uppercase tracking-eyebrow text-accent">
                              {event.category}
                            </span>
                            <span className="mt-1 block font-mono text-[9px] uppercase tracking-eyebrow text-muted">
                              {formatBuildEventDate(event.date)}
                            </span>
                          </div>
                        </div>

                        <div className="p-5 sm:p-6 md:p-8">
                          <div className="flex flex-wrap items-center gap-2 md:hidden">
                            <span className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-accent">
                              {event.category}
                            </span>
                            <span aria-hidden="true" className="h-3 w-px bg-border-surface" />
                            <time
                              dateTime={event.date}
                              className="font-mono text-[9px] uppercase tracking-eyebrow text-muted"
                            >
                              {formatBuildEventDate(event.date)}
                            </time>
                          </div>

                          <div className="flex items-start justify-between gap-6">
                            <h3 className="max-w-[26ch] font-fraunces text-[clamp(23px,2.6vw,34px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink transition-colors duration-300 group-hover/card:text-accent-strong">
                              {event.title}
                            </h3>
                            <span
                              aria-hidden="true"
                              className="hidden shrink-0 font-mono text-[10px] tracking-eyebrow text-muted/40 md:block"
                            >
                              /{pad(index + 1)}
                            </span>
                          </div>

                          <div className="mt-3 max-w-[66ch] md:mt-4">
                            {paragraphs.map((paragraph, paragraphIndex) => (
                              <p
                                key={paragraphIndex}
                                className={`font-inter text-sm leading-relaxed text-muted md:text-[15px] ${
                                  paragraphIndex > 0 ? "mt-2.5" : ""
                                }`}
                              >
                                {paragraph}
                              </p>
                            ))}
                          </div>

                          <div className="mt-6 flex flex-col gap-4 border-t border-border-subtle pt-4 sm:flex-row sm:items-end sm:justify-between">
                            <TagList tags={event.tags} />
                            {linkHref ? (
                              <ReadMoreLink
                                href={linkHref}
                                label={linkLabel}
                              />
                            ) : null}
                          </div>
                        </div>
                      </div>

                      {embedUrl ? (
                        <div className="border-t border-border-surface bg-bg/25 px-5 py-5 sm:px-6 md:px-8 md:py-6">
                          <div className="flex justify-center md:justify-start">
                            <div className="w-full max-w-[504px] overflow-hidden rounded-[3px] border border-border-surface bg-bg">
                              <iframe
                                title={`LinkedIn post: ${event.title}`}
                                src={embedUrl}
                                height="708"
                                width="504"
                                frameBorder={0}
                                allowFullScreen
                                loading="lazy"
                                className="block h-[708px] w-full"
                              />
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  </ScrollReveal>
                );
              })}
            </div>

            <div className="mt-12 md:mt-16">
              <div className="relative overflow-hidden rounded-[3px] border border-border-surface bg-surface">
                <div
                  aria-hidden="true"
                  className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-20"
                />
                <div className="relative grid gap-8 p-6 sm:p-8 md:p-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
                  <div>
                    <p className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                      What&apos;s next
                    </p>
                    <h2 className="mt-4 max-w-[24ch] font-fraunces text-[clamp(30px,5vw,56px)] font-semibold leading-[0.98] tracking-[-0.05em] text-ink">
                      The next entry is already being built.
                    </h2>
                    <p className="mt-3 max-w-[48ch] font-inter text-sm leading-relaxed text-muted">
                      Follow the work in progress, or read the case studies
                      behind the log.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link href="/projects" className="btn-primary text-[10px]">
                      <span>See case studies</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    <Link href="/links" className="btn-secondary text-[10px]">
                      <span>Browse resources</span>
                      <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
