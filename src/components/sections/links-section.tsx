import Link from "next/link";
import { ArrowUpRight, LinkSimple } from "@phosphor-icons/react/dist/ssr";
import { ScrollReveal } from "@/components/scroll-reveal";
import { getLinkCount, getSortedCollections } from "@/data/links";

const VISIBLE_COLLECTIONS = 5;

/** Showcase only — the individual links live on /links. */
export function LinksSection() {
  const collections = getSortedCollections();
  if (collections.length === 0) return null;

  const totalLinks = getLinkCount(collections);
  const visible = collections.slice(0, VISIBLE_COLLECTIONS);
  const remaining = collections.length - visible.length;

  return (
    <section
      id="links"
      className="relative border-t border-border-surface px-4 py-24 sm:px-6 md:py-36 lg:px-8"
    >
      <div className="mx-auto max-w-[1360px] space-y-12">
        <ScrollReveal yOffset={16}>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-4">
              <div className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
                07 — LINK CATALOGUE
              </div>
              <h2 className="font-fraunces text-3xl font-semibold text-ink sm:text-4xl">
                A catalogue, not a feed.
              </h2>
              <p className="font-inter text-sm leading-relaxed text-muted sm:text-base">
                Talks, tools and references worth keeping — filed by collection,
                searchable by keyword, and cleared of SEO filler.
              </p>
            </div>

            <Link
              href="/links"
              className="btn-secondary self-start text-[11px] md:self-auto"
            >
              <span>BROWSE ALL {totalLinks} LINKS</span>
              <ArrowUpRight size={13} weight="bold" />
            </Link>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.1} yOffset={24}>
          <div className="grid gap-6 lg:grid-cols-12">
            {/* The count, treated as the section's anchor object */}
            <div className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[3px] border border-border-surface bg-surface p-8 sm:p-10 lg:col-span-5">
              <div className="relative flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-[2px] border border-border-surface bg-bg text-accent">
                  <LinkSimple size={17} weight="fill" aria-hidden="true" />
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                  Link catalogue
                </span>
              </div>

              <div className="relative mt-10 space-y-2">
                <div className="font-fraunces text-7xl font-semibold leading-none tabular-nums text-ink sm:text-[88px]">
                  {totalLinks}
                </div>
                <p className="max-w-[24ch] font-inter text-sm leading-relaxed text-muted">
                  hand-picked links across {collections.length} collections.
                </p>
              </div>

              <div className="relative mt-8 flex items-center justify-between border-t border-border-surface pt-4 font-mono text-[10px] uppercase tracking-wider text-muted">
                <span>Indexed · searchable</span>
                <span>{String(collections.length).padStart(2, "0")} collections</span>
              </div>
            </div>

            {/* Collection index */}
            <div className="overflow-hidden rounded-[3px] border border-border-surface bg-surface lg:col-span-7">
              <div className="flex items-center justify-between border-b border-border-surface px-6 py-4 font-mono text-[10px] uppercase tracking-wider text-muted">
                <span>Collections</span>
                <span>{String(collections.length).padStart(2, "0")}</span>
              </div>

              <ul className="divide-y divide-border-subtle">
                {visible.map((collection, index) => (
                  <li
                    key={collection.id}
                    className="flex items-center gap-4 px-6 py-4"
                  >
                    <span className="font-mono text-[10px] tabular-nums text-muted">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-inter text-[13px] uppercase tracking-wide text-ink">
                      {collection.title}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted">
                      {collection.links.length} links
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/links"
                className="group flex items-center justify-between gap-3 border-t border-border-surface px-6 py-4 font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent transition-colors hover:bg-bg/50"
              >
                <span>
                  {remaining > 0 ? `+${remaining} more collections · ` : ""}
                  Open the catalogue
                </span>
                <ArrowUpRight
                  size={13}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
