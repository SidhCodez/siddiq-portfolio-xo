"use client";

import * as React from "react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionHeading } from "@/components/section-heading";
import { TRAJECTORY_BY_ORDER } from "@/data/trajectory";

export function ExperienceSection() {
  return (
    <section id="experience" className="relative py-24 md:py-36 px-4 sm:px-6 lg:px-8 border-t border-border-surface">
      <div className="max-w-[1360px] mx-auto space-y-16">
        {/* Section Header with Scroll Reveal */}
        <ScrollReveal yOffset={16}>
          <SectionHeading
            align="center"
            eyebrow="04 — Trajectory"
            title="Chronicle of"
            accent="practice."
            description="A track record of engineering leadership, design fidelity, and deliberate problem solving across startups, collectives, and specialized client ventures."
          />
        </ScrollReveal>

        {/* Editorial Timeline with Clean Hairline Dividers and Staggered Scroll Reveal */}
        <div className="border-t border-border-surface divide-y divide-border-surface">
          {TRAJECTORY_BY_ORDER.map((exp, idx) => (
            <ScrollReveal key={`${exp.organization}-${idx}`} delay={0.08 * idx} yOffset={18}>
              <div className="group grid grid-cols-1 items-start gap-6 rounded-[19px] px-3 py-10 transition-colors duration-200 hover:bg-surface/60 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-8">
                {/* Period & Meta */}
                <div className="lg:col-span-3 space-y-1">
                  <span className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
                    {exp.period}
                  </span>
                  {exp.location && (
                    <div className="font-inter text-xs text-muted">
                      {exp.location}
                    </div>
                  )}
                </div>

                {/* Role & Organization */}
                <div className="lg:col-span-4 space-y-1">
                  <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
                    {exp.role}
                  </h3>
                  <div className="font-inter text-sm font-medium text-muted">
                    {exp.organization}
                  </div>
                </div>

                {/* Description & Deliverables */}
                <div className="lg:col-span-5 space-y-4">
                  <p className="font-inter text-sm text-muted leading-relaxed">
                    {exp.description}
                  </p>
                  <ul className="space-y-1.5 pt-1">
                    {exp.deliverables.map((d, i) => (
                      <li
                        key={i}
                        className="font-inter text-xs text-ink/90 flex items-start gap-2"
                      >
                        <span className="text-accent mt-0.5">•</span>
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
