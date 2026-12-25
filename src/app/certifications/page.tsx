import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";
import { ScrollReveal } from "@/components/scroll-reveal";
import { FanDeckCard, type DeckCard } from "@/components/ui/fan-deck-card";
import { CERTIFICATIONS_BY_ORDER } from "@/data/certifications";

const total = CERTIFICATIONS_BY_ORDER.length;
const description =
  total === 1
    ? "Certificates I've actually completed — issuer, grade and reference ID, straight from the document."
    : `${total} certificates I've actually completed — issuer, grade and reference ID, straight from each document.`;

export const metadata: Metadata = {
  title: "Certifications",
  description,
  alternates: { canonical: "/certifications" },
  openGraph: {
    type: "website",
    title: "Certifications — Siddiq",
    description,
    url: "/certifications",
  },
  twitter: {
    card: "summary_large_image",
    title: "Certifications — Siddiq",
    description,
    images: ["/opengraph-image"],
  },
};

/** Cycled so a new certificate always gets a distinct top-edge accent. */
const TINTS = ["#E0A24A", "#8EA582", "#1C9AA6", "#B04A4A", "#5A5FD6"];

const cards: DeckCard[] = CERTIFICATIONS_BY_ORDER.map((certification, index) => ({
  id: certification.id,
  title: certification.title,
  meta: `${certification.issuer} · ${certification.issuedOn}`,
  blurb: certification.description,
  tint: TINTS[index % TINTS.length],
  art: (
    <Image
      src={certification.image}
      alt=""
      fill
      sizes="(min-width: 1024px) 268px, (min-width: 640px) 240px, 210px"
    />
  ),
}));

export default function CertificationsPage() {
  return (
    <div className="relative min-h-screen px-4 py-12 sm:px-6 md:py-16 lg:px-8">
      <div className="editorial-grid-lines pointer-events-none absolute inset-0 opacity-30" />

      <div className="relative mx-auto w-full max-w-5xl space-y-10">
        <ScrollReveal yOffset={10}>
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-inter text-xs font-semibold tracking-wider text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft size={14} weight="bold" />
            <span>RETURN TO OVERVIEW</span>
          </Link>
        </ScrollReveal>

        <ScrollReveal yOffset={16}>
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 shrink-0 bg-accent" aria-hidden="true" />
              <span className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
                CREDENTIALS · {String(total).padStart(2, "0")} VERIFIED
              </span>
            </div>

            <h1 className="font-display text-[clamp(2.6rem,6vw,5.5rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.045em] text-ink">
              Proof, <span className="serif-accent normal-case">on the record.</span>
            </h1>

            <p className="max-w-[54ch] font-inter text-base leading-relaxed text-muted sm:text-lg">
              Course certificates with the issuer, grade and reference ID kept
              intact. Hover, swipe or use the arrow keys to deal through the
              deck.
            </p>
          </div>
        </ScrollReveal>

        <FanDeckCard cards={cards} label="Verified certificates" theme="paper" />

        <p className="border-t border-border-surface pt-5 font-mono text-[10px] uppercase tracking-wider text-muted">
          {total === 0
            ? "No certificates published yet."
            : "Scans are the originals issued to me. Verify any reference ID with the issuing institution."}
        </p>
      </div>
    </div>
  );
}
