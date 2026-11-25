"use client";

import * as React from "react";
import { ScrollReveal } from "@/components/scroll-reveal";

interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  location?: string;
  description: string;
  deliverables: string[];
}

const EXPERIENCES: ExperienceItem[] = [
  {
    period: "JULY 2026 — AUGUST 2026",
    role: "Web Development Intern",
    organization: "3SKILL",
    location: "Internship",
    description:
      "Contributed to live web development tasks and collaborative engineering workflows.",
    deliverables: [
      "Built and tested responsive web features alongside the development team.",
      "Measured project requirements against strict code standards to ensure quality delivery.",
    ],
  },
  {
    period: "SEPTEMBER 2025",
    role: "Freelance Web Designer, Developer & Hosting Manager",
    organization: "Royal Communications (Client Project)",
    location: "Bangalore, India",
    description:
      "Established the primary digital presence for a leading Bangalore advertising agency with 25+ years of industry experience.",
    deliverables: [
      "Handled full-cycle requirement collection, UI/UX design, and hosted the final product on Hostinger.",
      "Built a zero-dependency, pure HTML/CSS/JS production website featuring GSAP-powered animations.",
      "Engineered a scalable architecture to support and showcase 9 distinct advertising verticals.",
    ],
  },
  {
    period: "JANUARY 2026",
    role: "Freelance Web Designer, Developer & Hosting Manager",
    organization: "SA Chicken (Client Project)",
    location: "Client Project",
    description:
      "Delivered a responsive, production-ready website for a food-service brand, handling the design, development, and deployment from start to finish.",
    deliverables: [
      "Handled end-to-end requirement collection and UI/UX design to build a mobile-first, responsive layout tailored to the client.",
      "Integrated Google Sheets to enable real-time, client-managed live pricing updates on the menu.",
      "Implemented WhatsApp-based ordering functionality to streamline direct customer conversions and deployed the site end-to-end.",
    ],
  },
];

export function ExperienceSection() {
  return (
    <section id="experience" className="relative py-24 md:py-36 px-4 sm:px-6 lg:px-8 border-t border-border-surface">
      <div className="max-w-[1360px] mx-auto space-y-16">
        {/* Section Header with Scroll Reveal */}
        <ScrollReveal yOffset={16}>
          <div className="space-y-4 max-w-3xl">
            <div className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
              04 — TRAJECTORY
            </div>
            <h2 className="font-fraunces text-3xl sm:text-4xl text-ink font-semibold">
              Chronicle of practice.
            </h2>
            <p className="font-inter text-sm sm:text-base text-muted leading-relaxed">
              A track record of engineering leadership, design fidelity, and deliberate problem
              solving across startups, collectives, and specialized client ventures.
            </p>
          </div>
        </ScrollReveal>

        {/* Editorial Timeline with Clean Hairline Dividers and Staggered Scroll Reveal */}
        <div className="border-t border-border-surface divide-y divide-border-surface">
          {EXPERIENCES.map((exp, idx) => (
            <ScrollReveal key={`${exp.organization}-${idx}`} delay={0.08 * idx} yOffset={18}>
              <div className="py-10 sm:py-14 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start group transition-colors duration-200 hover:bg-surface/40 px-2 sm:px-4 rounded-[2px]">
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
                  <h3 className="font-fraunces text-2xl text-ink font-semibold group-hover:text-accent transition-colors">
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
