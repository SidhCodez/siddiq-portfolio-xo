"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { formatBuildEventDate, type BuildEvent } from "@/data/build-in-public";
import {
  getLinkedInPostUrl,
  toLinkedInEmbedUrl,
} from "@/lib/build-in-public";

const pad = (value: number) => String(value).padStart(2, "0");

function ReadMoreLink({ href, label }: { href: string; label?: string }) {
  const className =
    "group/link inline-flex min-h-9 items-center gap-2 border-b border-accent/50 pb-0.5 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent transition-colors hover:border-accent-strong hover:text-accent-strong md:text-[11px]";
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
          className="rounded-[2px] border border-border-surface bg-bg/50 px-2 py-1 font-mono text-[9px] uppercase leading-none tracking-eyebrow text-muted transition-colors group-hover/card:border-border-strong group-hover/card:text-ink"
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
 * The build log as a feed of LinkedIn post embeds. Paste-only entries render
 * just the embedded post; legacy entries keep their caption and read-more link.
 */
export function BuildInPublicTimeline({ events }: { events: BuildEvent[] }) {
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

  return (
    <section aria-labelledby="build-log-heading" className="relative border-t border-border-surface">
      <header className="relative overflow-hidden border-b border-border-surface">
        <div
          aria-hidden="true"
          className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-20"
        />
        <div className="relative mx-auto max-w-[1180px] px-4 pb-10 pt-12 sm:px-6 md:pb-14 md:pt-16 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
              <p className="flex items-center gap-3 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent md:text-[11px]">
                <span aria-hidden="true" className="h-px w-7 bg-accent" />
                Build log · {yearLabel}
              </p>
              <h2
                id="build-log-heading"
                className="mt-5 max-w-[15ch] font-fraunces text-[clamp(40px,6.8vw,86px)] font-semibold leading-[0.92] tracking-[-0.055em] text-ink"
              >
                Build in public.
              </h2>
              <p className="mt-5 max-w-[54ch] font-inter text-sm leading-relaxed text-muted md:text-base">
                Hackathons, meet-ups and shipped experiments — posted straight
                from LinkedIn.
              </p>
            </div>
            <p className="shrink-0 border-l border-border-surface pl-4 font-mono text-[10px] uppercase tracking-eyebrow text-muted">
              {pad(events.length)} {events.length === 1 ? "post" : "posts"}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="flex flex-wrap justify-center gap-5 md:gap-6">
          {events.map((event, index) => {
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
            const hasText = Boolean(event.title || paragraphs.length);

            return (
              <ScrollReveal
                key={event.id}
                yOffset={14}
                duration={0.5}
                className="w-full max-w-[560px]"
              >
                <article
                  id={event.id}
                  className="group/card flex h-full scroll-mt-28 flex-col overflow-hidden rounded-[3px] border border-border-surface bg-surface transition-colors duration-300 hover:border-border-strong md:scroll-mt-32"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-surface px-4 py-3 sm:px-5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-eyebrow text-muted">
                      <span className="text-accent">Entry {pad(index + 1)}</span>
                      <span aria-hidden="true" className="h-3 w-px bg-border-surface" />
                      <time dateTime={event.date}>
                        {formatBuildEventDate(event.date)}
                      </time>
                      {event.category ? (
                        <>
                          <span aria-hidden="true" className="h-3 w-px bg-border-surface" />
                          <span>{event.category}</span>
                        </>
                      ) : null}
                    </div>
                    {linkHref ? (
                      <ReadMoreLink href={linkHref} label={linkLabel} />
                    ) : null}
                  </div>

                  {hasText ? (
                    <div className="px-4 pb-4 pt-4 sm:px-5 sm:pb-5 sm:pt-5">
                      {event.title ? (
                        <h3 className="max-w-[34ch] font-fraunces text-[clamp(22px,2.4vw,30px)] font-semibold leading-[1.08] tracking-[-0.035em] text-ink transition-colors duration-300 group-hover/card:text-accent-strong">
                          {event.title}
                        </h3>
                      ) : null}
                      {paragraphs.length > 0 ? (
                        <div
                          className={`max-w-[62ch] ${
                            event.title ? "mt-2.5" : ""
                          }`}
                        >
                          {paragraphs.map((paragraph, paragraphIndex) => (
                            <p
                              key={paragraphIndex}
                              className={`font-inter text-[13px] leading-relaxed text-muted sm:text-sm ${
                                paragraphIndex > 0 ? "mt-2" : ""
                              }`}
                            >
                              {paragraph}
                            </p>
                          ))}
                        </div>
                      ) : null}
                      {event.tags.length > 0 ? (
                        <div className="mt-3">
                          <TagList tags={event.tags} limit={5} />
                        </div>
                      ) : null}
                    </div>
                  ) : null}

                  {embedUrl ? (
                    <div
                      className={`w-full bg-bg/25 p-3 sm:p-4 ${
                        hasText ? "border-t border-border-surface" : ""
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
                  ) : null}
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
