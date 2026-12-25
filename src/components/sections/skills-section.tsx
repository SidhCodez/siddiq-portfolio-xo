"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ScrollReveal } from "@/components/scroll-reveal";

type SignalLevel = 2 | 3 | 4 | 5;

interface SkillItem {
  name: string;
  tag: string;
  level: SignalLevel;
  note: string;
}

interface SkillCluster {
  id: string;
  index: string;
  title: string;
  category: string;
  hook: string;
  principle: string;
  skills: SkillItem[];
}

const EDITORIAL_EASE = [0.16, 1, 0.3, 1] as const;

const SKILL_CLUSTERS: SkillCluster[] = [
  {
    id: "architecture",
    index: "01",
    title: "Architecture",
    category: "ENGINEERING",
    hook: "Type-safe frontends and predictable state trees built to survive scale.",
    principle:
      "Every interface starts with strict data contracts, semantic markup, and zero-surprise state flow.",
    skills: [
      {
        name: "HTML",
        tag: "Expert",
        level: 5,
        note: "Semantic landmarks, native form controls, and zero-div-soup document structure.",
      },
      {
        name: "CSS",
        tag: "Expert",
        level: 5,
        note: "Custom properties, fluid clamp() scales, subgrid layouts, and zero-runtime styling.",
      },
      {
        name: "JavaScript",
        tag: "Expert",
        level: 5,
        note: "Event loop mastery, async orchestration, and lean DOM performance.",
      },
      {
        name: "TypeScript / Strict Types",
        tag: "Expert",
        level: 5,
        note: "Discriminated unions, strict compiler flags, and end-to-end schema inference.",
      },
      {
        name: "React 19 / Modern Hooks",
        tag: "Advanced",
        level: 4,
        note: "Server/Client boundaries, concurrent transitions, and composable hook primitives.",
      },
      {
        name: "State Architecture (Zustand)",
        tag: "Advanced",
        level: 4,
        note: "Atomic selectors, persisted stores, and clean separation from server cache.",
      },
      {
        name: "REST & GraphQL APIs",
        tag: "Proficient",
        level: 3,
        note: "Typed fetch wrappers, optimistic mutations, and resilient error boundaries.",
      },
    ],
  },
  {
    id: "ui-systems",
    index: "02",
    title: "UI Systems & Design",
    category: "CREATIVE DIRECTION",
    hook: "Editorial restraint, token discipline, and motion that earns its pixels.",
    principle:
      "Typography and hairline structure carry the hierarchy—ornament never competes with copy.",
    skills: [
      {
        name: "Design Tokens & Palettes",
        tag: "Expert",
        level: 5,
        note: "Dual-theme CSS variable systems with verified contrast floors across surfaces.",
      },
      {
        name: "Editorial Serif Typestacks",
        tag: "Specialist",
        level: 5,
        note: "Variable font pairing, optical tracking, and fluid measure caps for readability.",
      },
      {
        name: "Micro-interactions (Motion)",
        tag: "Advanced",
        level: 4,
        note: "Editorial easing curves, GPU-only transforms, and full reduced-motion fallbacks.",
      },
      {
        name: "WCAG 2.1 AA Accessibility",
        tag: "Strict",
        level: 5,
        note: "44px touch targets, roving keyboard focus, and screen-reader-first DOM order.",
      },
      {
        name: "Figma Component Systems",
        tag: "Advanced",
        level: 4,
        note: "Auto-layout parity between Figma variants and production React primitives.",
      },
    ],
  },
  {
    id: "tooling",
    index: "03",
    title: "Tooling & Infrastructure",
    category: "DEPLOYMENT",
    hook: "Fast feedback loops, edge-ready builds, and clean shipping pipelines.",
    principle:
      "Automate checks early so production deploys are boring, reversible, and fast.",
    skills: [
      {
        name: "Tailwind CSS v3 & v4",
        tag: "Expert",
        level: 5,
        note: "Token-mapped utility configs, custom plugins, and tiny production CSS bundles.",
      },
      {
        name: "Git Workflow & CI/CD",
        tag: "Advanced",
        level: 4,
        note: "Atomic commits, automated typecheck/lint gates, and preview branch workflows.",
      },
      {
        name: "Vercel & Cloudflare Edge",
        tag: "Advanced",
        level: 4,
        note: "Edge caching headers, environment isolation, and zero-downtime rollouts.",
      },
      {
        name: "Node.js / Edge APIs",
        tag: "Proficient",
        level: 3,
        note: "Lightweight route handlers, Zod validation, and rate-limited endpoints.",
      },
      {
        name: "PostgreSQL & Prisma",
        tag: "Intermediate",
        level: 2,
        note: "Relational schema modeling, typed migrations, and indexed query patterns.",
      },
    ],
  },
  {
    id: "product",
    index: "04",
    title: "Product Management",
    category: "PRODUCT STRATEGY",
    hook: "Framing the right problem before writing a single line of interface code.",
    principle:
      "Every technical decision should trace back to a real user friction and a measurable outcome.",
    skills: [
      {
        name: "Product Thinking & Problem Framing",
        tag: "Practicing",
        level: 3,
        note: "Distilling ambiguous goals into clear user pain points and success criteria.",
      },
      {
        name: "PRDs & Requirement Gathering",
        tag: "Practicing",
        level: 3,
        note: "Structured specs covering edge cases, non-goals, and acceptance criteria.",
      },
      {
        name: "MVP Scoping & Feature Prioritization",
        tag: "Developing",
        level: 2,
        note: "Cutting scope ruthlessly to ship the smallest valuable loop first.",
      },
      {
        name: "User Research & UX Principles",
        tag: "Developing",
        level: 2,
        note: "Qualitative interviews, usability observation, and friction audits.",
      },
      {
        name: "User Flows & Journey Mapping",
        tag: "Developing",
        level: 2,
        note: "Mapping happy paths, empty states, and recovery flows end to end.",
      },
      {
        name: "Product Roadmapping",
        tag: "Learning",
        level: 2,
        note: "Sequencing bets across now, next, and later horizons.",
      },
      {
        name: "Feature Planning & Documentation",
        tag: "Practicing",
        level: 3,
        note: "Living decision logs and clear handoff notes across design and engineering.",
      },
    ],
  },
];

function SignalGauge({ level, active }: { level: SignalLevel; active?: boolean }) {
  return (
    <span className="inline-flex items-end gap-[3px]" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((tick) => {
        const filled = tick <= level;
        return (
          <span
            key={tick}
            className={`w-[2.5px] transition-colors duration-200 ${
              tick <= 2 ? "h-2" : tick <= 4 ? "h-2.5" : "h-3"
            } ${
              filled
                ? active
                  ? "bg-accent"
                  : "bg-ink/75 group-hover:bg-accent"
                : "bg-border-surface"
            }`}
          />
        );
      })}
    </span>
  );
}

function SkillSpecCell({
  skill,
  cellCode,
  isSelected,
  onInspect,
  onLeave,
  onClick,
}: {
  skill: SkillItem;
  cellCode: string;
  isSelected: boolean;
  onInspect?: () => void;
  onLeave?: () => void;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onMouseEnter={onInspect}
      onFocus={onInspect}
      onMouseLeave={onLeave}
      onClick={onClick ?? onInspect}
      aria-pressed={isSelected}
      className={`group relative w-full min-h-[44px] text-left rounded-[2px] border px-3.5 py-3 transition-colors duration-200 flex flex-col justify-between gap-2.5 ${
        isSelected
          ? "border-accent bg-bg"
          : "border-border-surface bg-bg/70 hover:border-accent/60 hover:bg-bg"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="font-mono text-[10px] tracking-wider text-muted/80">
          {cellCode}
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <SignalGauge level={skill.level} active={isSelected} />
          <span
            className={`font-mono text-[10px] uppercase tracking-wider transition-colors ${
              isSelected ? "text-accent" : "text-muted group-hover:text-ink"
            }`}
          >
            {skill.tag}
          </span>
        </div>
      </div>

      <span className="font-inter text-xs sm:text-[13px] font-medium text-ink leading-snug">
        {skill.name}
      </span>
    </button>
  );
}

export function SkillsSection() {
  const shouldReduceMotion = useReducedMotion();
  const [activeId, setActiveId] = React.useState<string>(SKILL_CLUSTERS[0].id);
  const [inspectedSkillName, setInspectedSkillName] = React.useState<string | null>(null);
  const [viewMode, setViewMode] = React.useState<"blueprint" | "ledger">("blueprint");
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const activeCluster =
    SKILL_CLUSTERS.find((cluster) => cluster.id === activeId) ?? SKILL_CLUSTERS[0];

  const inspectedSkill =
    activeCluster.skills.find((s) => s.name === inspectedSkillName) ?? null;

  const handleSelectCluster = (id: string) => {
    setActiveId(id);
    setInspectedSkillName(null);
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      nextIdx = (idx + 1) % SKILL_CLUSTERS.length;
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      nextIdx = (idx - 1 + SKILL_CLUSTERS.length) % SKILL_CLUSTERS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = SKILL_CLUSTERS.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      const nextCluster = SKILL_CLUSTERS[nextIdx];
      handleSelectCluster(nextCluster.id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="skills"
      className="relative py-24 md:py-36 px-4 sm:px-6 lg:px-8 border-t border-border-surface"
    >
      <div className="max-w-[1360px] mx-auto space-y-12 md:space-y-16">
        {/* Section Header + View Switcher */}
        <ScrollReveal yOffset={16}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                <span className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
                  03 — CAPABILITIES MATRIX
                </span>
              </div>
              <h2 className="font-fraunces text-3xl sm:text-4xl text-ink font-semibold text-balance">
                Disciplined execution.
              </h2>
              <p className="font-inter text-sm sm:text-base text-muted leading-relaxed max-w-[46ch]">
                Select a discipline to inspect the stack, or switch to the full ledger to scan
                every capability side by side.
              </p>
            </div>

            {/* Architectural View Mode Toggle */}
            <div
              role="group"
              aria-label="Capabilities view mode"
              className="inline-flex self-start lg:self-auto rounded-[2px] border border-border-surface bg-surface p-1"
            >
              <button
                type="button"
                onClick={() => setViewMode("blueprint")}
                aria-pressed={viewMode === "blueprint"}
                className={`min-h-[44px] px-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow rounded-[2px] transition-colors duration-200 ${
                  viewMode === "blueprint"
                    ? "bg-accent text-bg"
                    : "text-muted hover:text-ink"
                }`}
              >
                Blueprint
              </button>
              <button
                type="button"
                onClick={() => setViewMode("ledger")}
                aria-pressed={viewMode === "ledger"}
                className={`min-h-[44px] px-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow rounded-[2px] transition-colors duration-200 ${
                  viewMode === "ledger"
                    ? "bg-accent text-bg"
                    : "text-muted hover:text-ink"
                }`}
              >
                Full Ledger
              </button>
            </div>
          </div>
        </ScrollReveal>

        {viewMode === "blueprint" ? (
          /* Interactive Split-Pane Blueprint */
          <ScrollReveal delay={0.08} yOffset={18}>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Left Rail: Compact 2x2 Selector on Mobile, Vertical Ledger on Desktop */}
              <div
                role="tablist"
                aria-label="Skill disciplines"
                className="lg:col-span-5 grid grid-cols-2 lg:flex lg:flex-col gap-2 lg:gap-0 lg:border-t lg:border-border-surface"
              >
                {SKILL_CLUSTERS.map((cluster, idx) => {
                  const isActive = cluster.id === activeCluster.id;
                  return (
                    <button
                      key={cluster.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`skill-tab-${cluster.id}`}
                      aria-selected={isActive}
                      aria-controls={`skill-panel-${cluster.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => handleSelectCluster(cluster.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`group relative w-full min-h-[44px] text-left rounded-[2px] lg:rounded-none border lg:border-0 lg:border-b border-border-surface px-3 py-3 lg:px-5 lg:py-6 transition-colors duration-200 ${
                        isActive
                          ? "bg-surface border-accent/60 lg:border-border-surface"
                          : "bg-surface/40 lg:bg-transparent hover:bg-surface/60"
                      }`}
                    >
                      {/* Active accent bar: bottom hairline on mobile, left rail on desktop */}
                      {isActive && (
                        <motion.span
                          layoutId={shouldReduceMotion ? undefined : "skills-active-rail"}
                          transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                          aria-hidden="true"
                          className="hidden lg:block absolute left-0 top-0 bottom-0 w-[2px] bg-accent"
                        />
                      )}

                      <div className="flex items-center lg:items-start gap-2.5 sm:gap-3 lg:gap-5">
                        <span
                          className={`font-mono text-base sm:text-lg lg:text-3xl font-normal tabular-nums leading-none transition-colors duration-200 lg:pt-0.5 ${
                            isActive
                              ? "text-accent"
                              : "text-muted/50 group-hover:text-muted"
                          }`}
                        >
                          {cluster.index}
                        </span>

                        <div className="flex-1 min-w-0 lg:space-y-1.5">
                          <div className="hidden lg:flex items-center justify-between gap-2">
                            <span className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
                              {cluster.category}
                            </span>
                            <span className="font-mono text-[10px] text-muted/80 shrink-0">
                              {String(cluster.skills.length).padStart(2, "0")} SPECS
                            </span>
                          </div>

                          <h3
                            className={`font-fraunces text-sm sm:text-base lg:text-2xl font-medium leading-tight transition-colors duration-200 ${
                              isActive ? "text-ink" : "text-ink/80 group-hover:text-ink"
                            }`}
                          >
                            {cluster.title}
                          </h3>

                          <p className="hidden lg:block font-inter text-xs sm:text-sm text-muted leading-relaxed line-clamp-2">
                            {cluster.hook}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right Stage: Architectural Blueprint Inspector */}
              <div
                role="tabpanel"
                id={`skill-panel-${activeCluster.id}`}
                aria-labelledby={`skill-tab-${activeCluster.id}`}
                className="lg:col-span-7 relative rounded-[3px] border border-border-surface bg-surface overflow-hidden flex flex-col justify-between"
              >
                {/* Subtle drafting-table grid */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 editorial-grid-lines opacity-40"
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCluster.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={shouldReduceMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                    className="relative z-10 p-5 sm:p-8 flex-1 flex flex-col justify-between gap-8"
                  >
                    {/* Plate Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border-surface">
                      <div className="space-y-1.5">
                        <div className="font-mono text-[10px] uppercase tracking-eyebrow text-accent">
                          PLATE {activeCluster.index} · {activeCluster.category}
                        </div>
                        <h3 className="font-fraunces text-2xl sm:text-3xl text-ink font-semibold leading-tight">
                          {activeCluster.title}
                        </h3>
                        <p className="lg:hidden font-inter text-xs text-muted leading-relaxed">
                          {activeCluster.hook}
                        </p>
                      </div>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Hover or tap a spec to inspect
                      </span>
                    </div>

                    {/* Tactile Spec Cell Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeCluster.skills.map((skill, sIdx) => {
                        const letter = String.fromCharCode(97 + sIdx);
                        const cellCode = `${activeCluster.index}.${letter}`;
                        return (
                          <SkillSpecCell
                            key={skill.name}
                            skill={skill}
                            cellCode={cellCode}
                            isSelected={inspectedSkillName === skill.name}
                            onInspect={() => setInspectedSkillName(skill.name)}
                            onLeave={() => setInspectedSkillName(null)}
                          />
                        );
                      })}
                    </div>

                    {/* Live Spec Footnote Bar */}
                    <div className="pt-4 border-t border-border-surface flex items-start gap-3 min-h-[52px]">
                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-[1px] transition-colors duration-200 ${
                          inspectedSkill ? "bg-accent" : "bg-secondary"
                        }`}
                      />
                      <div className="space-y-0.5">
                        <div className="font-mono text-[10px] uppercase tracking-eyebrow text-muted">
                          {inspectedSkill
                            ? `${inspectedSkill.name} · ${inspectedSkill.tag}`
                            : "DISCIPLINE PRINCIPLE"}
                        </div>
                        <p className="font-inter text-xs sm:text-sm text-ink/90 leading-relaxed">
                          {inspectedSkill ? inspectedSkill.note : activeCluster.principle}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </ScrollReveal>
        ) : (
          /* Full Ledger View: 2x2 Architectural Folio */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SKILL_CLUSTERS.map((cluster, idx) => (
              <ScrollReveal
                key={cluster.id}
                delay={0.05 + idx * 0.06}
                yOffset={16}
                className="h-full"
              >
                <div className="h-full rounded-[3px] border border-border-surface bg-surface p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div className="space-y-3 pb-5 border-b border-border-surface">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                        {cluster.index} · {cluster.category}
                      </span>
                      <span className="font-mono text-[10px] text-muted">
                        {String(cluster.skills.length).padStart(2, "0")} SPECS
                      </span>
                    </div>
                    <h3 className="font-fraunces text-2xl text-ink font-semibold leading-tight">
                      {cluster.title}
                    </h3>
                    <p className="font-inter text-xs sm:text-sm text-muted leading-relaxed">
                      {cluster.hook}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 flex-1">
                    {cluster.skills.map((skill, sIdx) => {
                      const letter = String.fromCharCode(97 + sIdx);
                      return (
                        <SkillSpecCell
                          key={skill.name}
                          skill={skill}
                          cellCode={`${cluster.index}.${letter}`}
                          isSelected={false}
                          onClick={() => {
                            setActiveId(cluster.id);
                            setInspectedSkillName(skill.name);
                            setViewMode("blueprint");
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
