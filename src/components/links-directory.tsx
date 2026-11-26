"use client";

import * as React from "react";
import Link from "next/link";
import { Command } from "cmdk";
import { ScrollReveal } from "@/components/scroll-reveal";
import {
  ArrowLeft,
  ArrowUpRight,
  CaretDown,
  LinkSimple,
  MagnifyingGlass,
} from "@phosphor-icons/react";
import {
  getLinkCount,
  getSortedCollections,
  searchLinks,
} from "@/data/links";

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

export function LinksDirectory() {
  const collections = React.useMemo(() => getSortedCollections(), []);
  const totalLinks = getLinkCount(collections);

  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const results = React.useMemo(
    () => searchLinks(query, collections),
    [query, collections]
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || isTypingTarget(event.target)) return;
      event.preventDefault();
      setOpen(true);
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) setQuery("");
  };

  return (
    <div className="relative min-h-screen px-4 sm:px-6 lg:px-8 py-12 md:py-16">
      <div className="absolute inset-0 editorial-grid-lines opacity-30 pointer-events-none" />

      <div className="relative max-w-[1120px] mx-auto space-y-14">
        <ScrollReveal yOffset={10}>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-inter text-xs font-semibold tracking-wider text-muted hover:text-ink transition-colors"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>RETURN TO OVERVIEW</span>
          </Link>
        </ScrollReveal>

        <ScrollReveal yOffset={16}>
          <div className="space-y-5 max-w-3xl">
            <div className="flex items-center gap-3">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
                LINK CATALOGUE · {String(totalLinks).padStart(2, "0")} LINKS
              </span>
            </div>

            <h1 className="font-fraunces text-4xl sm:text-5xl md:text-6xl text-ink font-semibold leading-[1.06]">
              Links worth <br />
              <span className="italic text-accent">passing on.</span>
            </h1>

            <p className="font-inter text-base sm:text-lg text-muted max-w-[54ch] leading-relaxed">
              Talks to watch and resources to keep — grouped into{" "}
              <span className="text-ink">{collections.length} collections</span>.
              No affiliate noise, no SEO filler. Just the links that survive
              being bookmarked twice.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1} yOffset={16}>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="group flex w-full items-center gap-3 rounded-[3px] border border-border-surface bg-surface p-4 text-left transition-colors hover:border-accent/60"
          >
            <MagnifyingGlass size={18} className="text-muted" aria-hidden="true" />
            <span className="font-inter text-sm text-muted">
              Search by keyword, title, description or collection…
            </span>
            <kbd className="ml-auto hidden sm:inline-flex shrink-0 items-center rounded-[2px] border border-border-surface bg-bg px-2 py-1 font-mono text-[10px] text-muted">
              /
            </kbd>
          </button>
        </ScrollReveal>

        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4 font-mono text-[10px] uppercase tracking-wider text-muted">
            <span>
              {String(collections.length).padStart(2, "0")} collections ·{" "}
              {String(totalLinks).padStart(2, "0")} links
            </span>
            <span className="hidden sm:block">Newest first</span>
          </div>

          {collections.map((collection, collectionIndex) => (
            <ScrollReveal
              key={collection.id}
              delay={0.05 + collectionIndex * 0.05}
              yOffset={18}
            >
              <details
                open={collectionIndex === 0}
                className="group overflow-hidden rounded-[3px] border border-border-surface bg-surface transition-colors hover:border-accent/60"
              >
                <summary className="grid cursor-pointer list-none grid-cols-1 gap-5 p-6 sm:p-8 md:grid-cols-12 md:gap-6 [&::-webkit-details-marker]:hidden">
                  <div className="flex items-start md:col-span-2">
                    <span className="font-fraunces text-4xl leading-none text-accent/45 tabular-nums">
                      {String(collectionIndex + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="space-y-2 md:col-span-8">
                    <div className="flex flex-wrap items-center gap-3 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                      <span className="flex items-center gap-1.5 text-accent">
                        <LinkSimple size={12} weight="bold" aria-hidden="true" />
                        Collection
                      </span>
                      <span>
                        {String(collection.links.length).padStart(2, "0")} links
                      </span>
                    </div>

                    <h2 className="font-fraunces text-2xl sm:text-3xl text-ink font-semibold leading-tight">
                      {collection.title}
                    </h2>
                    <p className="font-inter text-sm text-muted leading-relaxed max-w-[58ch]">
                      {collection.description}
                    </p>
                  </div>

                  <div className="flex items-start justify-between md:col-span-2 md:justify-end">
                    <CaretDown
                      size={18}
                      weight="bold"
                      aria-hidden="true"
                      className="text-muted transition-transform duration-300 group-open:rotate-180"
                    />
                  </div>
                </summary>

                <ul className="divide-y divide-border-surface border-t border-border-surface">
                  {collection.links.map((link) => (
                    <li key={link.id}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group/link grid grid-cols-1 gap-3 px-6 py-5 transition-colors hover:bg-bg/50 sm:px-8 sm:grid-cols-12 sm:items-center sm:gap-6"
                      >
                        <div className="space-y-1 sm:col-span-8">
                          <h3 className="font-inter text-sm font-semibold text-ink transition-colors group-hover/link:text-accent">
                            {link.title}
                          </h3>
                          <p className="font-inter text-xs text-muted leading-relaxed">
                            {link.description}
                          </p>
                        </div>

                        <div className="sm:col-span-3">
                          <span className="inline-block rounded-[2px] border border-border-surface bg-bg px-2 py-0.5 font-mono text-[10px] text-muted">
                            #{link.keyword}
                          </span>
                        </div>

                        <div className="hidden sm:col-span-1 sm:flex sm:justify-end">
                          <ArrowUpRight
                            size={16}
                            weight="bold"
                            aria-hidden="true"
                            className="text-muted transition-all duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 group-hover/link:text-accent"
                          />
                        </div>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </ScrollReveal>
          ))}
        </div>
      </div>

      <Command.Dialog
        open={open}
        onOpenChange={handleOpenChange}
        label="Search the link catalogue"
        shouldFilter={false}
        overlayClassName="fixed inset-0 z-[100] bg-bg/85 backdrop-blur-sm"
        contentClassName="fixed left-1/2 top-[10vh] z-[101] w-[calc(100%-2rem)] max-w-[640px] -translate-x-1/2 rounded-[3px] border border-border-surface bg-surface shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 border-b border-border-surface">
          <MagnifyingGlass
            size={18}
            className="text-muted shrink-0"
            aria-hidden="true"
          />
          <Command.Input
            value={query}
            onValueChange={setQuery}
            placeholder="Search links, keywords, collections…"
            className="flex-1 bg-transparent py-4 font-inter text-sm text-ink outline-none placeholder:text-muted/60"
          />
          <kbd className="hidden sm:inline-flex shrink-0 items-center rounded-[2px] border border-border-surface bg-bg px-1.5 py-0.5 font-mono text-[10px] text-muted">
            ESC
          </kbd>
        </div>

        <Command.List className="max-h-[min(62vh,440px)] overflow-y-auto p-2">
          <Command.Empty className="py-12 text-center font-inter text-xs text-muted">
            {query
              ? `No links match “${query}”.`
              : "Type a keyword, title or collection name."}
          </Command.Empty>

          {results.map(({ link, collection }) => (
            <Command.Item
              key={link.id}
              value={link.id}
              onSelect={() =>
                window.open(link.url, "_blank", "noopener,noreferrer")
              }
              className="cmdk-item"
            >
              <LinkSimple
                size={16}
                className="cmdk-item-icon shrink-0"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="block truncate font-inter text-sm text-ink">
                  {link.title}
                </span>
                <span className="block truncate font-inter text-[11px] text-muted">
                  {link.description}
                </span>
              </div>
              <span className="ml-auto shrink-0 truncate pl-4 font-mono text-[10px] uppercase tracking-wider text-muted">
                {collection.title}
              </span>
            </Command.Item>
          ))}
        </Command.List>

        <div className="flex items-center justify-between gap-4 border-t border-border-surface bg-bg/50 px-4 py-2.5 font-inter text-[10px] uppercase tracking-eyebrow text-muted">
          <span>↑↓ navigate · ↵ open</span>
          <span className="font-mono normal-case tracking-normal">
            {results.length} result{results.length === 1 ? "" : "s"}
          </span>
        </div>
      </Command.Dialog>
    </div>
  );
}
