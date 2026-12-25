"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionHeading } from "@/components/section-heading";
import {
  SKILL_CATEGORIES,
  SKILLS,
  type Skill,
  type SkillCategoryId,
  type SkillIcon,
} from "@/data/skills";

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Bento spans:
 * - mobile: single stack (DOM order: frontend, design, product, backend)
 * - tablet: frontend full width; design + backend paired; product full width
 * - desktop: frontend (8) + design (4); product (7) + backend (5)
 */
const CARD_LAYOUT: Record<
  SkillCategoryId,
  { wrapper: string; skills: string }
> = {
  frontend: {
    wrapper: "md:col-span-2 lg:col-span-8",
    skills: "sm:grid-cols-2",
  },
  design: {
    wrapper: "md:col-span-1 lg:col-span-4",
    skills: "",
  },
  product: {
    wrapper: "md:col-span-2 md:order-4 lg:order-3 lg:col-span-7",
    skills: "sm:grid-cols-2",
  },
  backend: {
    wrapper: "md:col-span-1 md:order-3 lg:order-4 lg:col-span-5",
    skills: "lg:grid-cols-2",
  },
};

const GROUPED_SKILLS = SKILL_CATEGORIES.map((category) => ({
  category,
  skills: SKILLS.filter((skill) => skill.category === category.id),
}));

function SkillIconView({
  icon,
  className = "",
}: {
  icon: SkillIcon | SkillIcon[];
  className?: string;
}) {
  const icons = Array.isArray(icon) ? icon : [icon];

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center gap-1 ${className}`}
    >
      {icons.map((Icon, index) => {
        const Glyph = Icon as React.ComponentType<{
          size?: number;
          className?: string;
          "aria-hidden"?: boolean;
        }>;
        return (
          <Glyph
            key={index}
            size={22}
            aria-hidden={true}
            className="h-[22px] w-[22px] shrink-0"
          />
        );
      })}
    </span>
  );
}

function SkillRow({ skill, index }: { skill: Skill; index: number }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.li
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{
        duration: 0.35,
        delay: shouldReduceMotion ? 0 : index * 0.035,
        ease: EDITORIAL_EASE,
      }}
      tabIndex={0}
      className="group -mx-2 flex min-h-[44px] items-center gap-3 rounded-[8px] px-2 py-1.5 transition-colors duration-200 hover:bg-bg focus-visible:bg-bg"
    >
      <SkillIconView
        icon={skill.icon}
        className="text-ink transition-colors duration-200 group-hover:text-accent group-focus:text-accent"
      />
      <span className="font-inter text-[13px] font-medium leading-snug text-ink sm:text-sm">
        {skill.name}
      </span>
    </motion.li>
  );
}

export function SkillsSection() {
  return (
    <section
      id="skills"
      className="relative border-t border-border-surface px-4 py-24 sm:px-6 md:py-36 lg:px-8"
    >
      <div className="mx-auto max-w-[1360px] space-y-10 md:space-y-12">
        <ScrollReveal yOffset={16}>
          <SectionHeading
            align="center"
            eyebrow="03 — Capabilities matrix"
            title="Disciplined"
            accent="execution."
            description="What I work with, grouped by how it shows up in real products."
          />
        </ScrollReveal>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-12 lg:gap-6">
          {GROUPED_SKILLS.map(({ category, skills }, idx) => {
            const layout = CARD_LAYOUT[category.id];

            return (
              <ScrollReveal
                key={category.id}
                delay={0.05 + idx * 0.07}
                yOffset={16}
                className={`h-full ${layout.wrapper}`}
              >
                <article className="flex h-full flex-col rounded-[19px] border border-border-surface bg-surface p-5 sm:p-6 lg:p-7">
                  <header>
                    <div className="flex items-center justify-between gap-4 border-b border-border-surface pb-3">
                      <span className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                        {category.index} — {category.eyebrow}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-muted">
                        {String(skills.length).padStart(2, "0")} skills
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold leading-tight tracking-[-0.02em] text-ink sm:text-2xl">
                      {category.title}
                    </h3>
                    <p className="mt-1.5 max-w-[52ch] font-inter text-xs leading-relaxed text-muted sm:text-sm">
                      {category.description}
                    </p>
                  </header>

                  <ul
                    className={`mt-5 grid flex-1 grid-cols-1 content-start gap-x-6 gap-y-0.5 ${layout.skills}`}
                  >
                    {skills.map((skill, skillIdx) => (
                      <SkillRow
                        key={skill.name}
                        skill={skill}
                        index={skillIdx}
                      />
                    ))}
                  </ul>
                </article>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
