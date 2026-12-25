"use client";

import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionHeading } from "@/components/section-heading";
import { StaggerTestimonials } from "@/components/ui/stagger-testimonials";

export function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      className="relative py-24 md:py-36 px-4 sm:px-6 lg:px-8 border-t border-border-surface"
    >
      <div className="max-w-[1360px] mx-auto space-y-16">
        <ScrollReveal yOffset={16}>
          <SectionHeading
            align="center"
            eyebrow="08 — Testimonials"
            title="Kind"
            accent="words."
            description="Notes from the people I have built with — founders, engineers, and designers who care about the details as much as the outcome."
          />
        </ScrollReveal>

        <ScrollReveal delay={0.1} yOffset={24} duration={0.7}>
          <div className="rounded-[19px] border border-border-surface bg-surface/40 overflow-hidden">
            <StaggerTestimonials />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
