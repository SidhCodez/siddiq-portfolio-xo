"use client";

import * as React from "react";
import { Compass, Code, Lightning } from "@phosphor-icons/react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionHeading } from "@/components/section-heading";

const VALUES = [
  {
    icon: Compass,
    title: "Editorial Restraint",
    desc: "Every pixel, divider, and token choice justifies its existence. Eliminating visual noise to let typography breathe.",
  },
  {
    icon: Code,
    title: "Type-Safe Rigor",
    desc: "Strict TypeScript interfaces, semantic ARIA hierarchies, and modular component trees engineered to endure.",
  },
  {
    icon: Lightning,
    title: "Tangible Performance",
    desc: "Sub-second LCP, zero cumulative layout shifts, and physical micro-motion that responds instantly to user interaction.",
  },
];

export function AboutSection() {
  return (
    <section id="about" className="relative px-4 py-24 sm:px-6 md:py-36 lg:px-8">
      <div className="relative mx-auto max-w-[1360px] space-y-16">
        <ScrollReveal yOffset={16}>
          <SectionHeading
            align="center"
            eyebrow="About me"
            title="I'm Siddiq, a developer &"
            accent="UI architect."
            description="I craft high-assurance web products, strict design token systems, and quiet digital interfaces — bridging engineering rigor with editorial design taste."
          />
        </ScrollReveal>

        {/* Editorial split */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Left: narrative */}
          <div className="space-y-6 lg:col-span-7">
            <ScrollReveal delay={0.08} yOffset={16}>
              <p className="font-fraunces text-[clamp(1.5rem,2.4vw,2.15rem)] font-light leading-[1.28] tracking-[-0.02em] text-ink">
                I eliminate the friction between Figma files and production code.
                I focus on software that feels physical, quietly authoritative,
                and blisteringly fast.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.14} yOffset={16}>
              <p className="font-inter text-sm leading-relaxed text-muted sm:text-base">
                With deep experience bridging engineering rigor and editorial design
                taste, I build accessible design tokens for enterprise applications
                and architect zero-trust dashboards with the same standard: precision
                in execution, generous whitespace, and absolute typographic clarity.
              </p>
            </ScrollReveal>

            <ScrollReveal delay={0.2} yOffset={16}>
              <div className="grid grid-cols-1 gap-4 pt-4 sm:grid-cols-2">
                <div className="rounded-[19px] border border-border-surface bg-surface p-5 sm:p-6">
                  <span className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                    Focus areas
                  </span>
                  <span className="mt-2 block font-inter text-sm font-medium text-ink">
                    Next.js · Design Systems · Fluid Motion
                  </span>
                </div>
                <div className="rounded-[19px] border border-border-surface bg-surface p-5 sm:p-6">
                  <span className="block font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                    Location
                  </span>
                  <span className="mt-2 block font-inter text-sm font-medium text-ink">
                    India · Remote Worldwide
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right: principles */}
          <div className="space-y-4 lg:col-span-5">
            {VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <ScrollReveal key={val.title} delay={0.12 + idx * 0.08} yOffset={20}>
                  <div className="group rounded-[19px] border border-border-surface bg-surface p-6 transition-colors duration-300 hover:border-accent sm:p-7">
                    <div className="flex items-start gap-4">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-border-surface bg-bg text-accent">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-4">
                          <h3 className="font-display text-lg font-bold leading-tight tracking-[-0.02em] text-ink sm:text-xl">
                            {val.title}
                          </h3>
                          <span className="font-fraunces text-sm font-light text-accent">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                        </div>
                        <p className="mt-2 font-inter text-sm leading-relaxed text-muted">
                          {val.desc}
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
