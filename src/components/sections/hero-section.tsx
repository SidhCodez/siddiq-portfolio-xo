"use client";

import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import * as React from "react";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")";

const HERO_META = [
  { label: "Focus", value: "Interface systems" },
  { label: "Stack", value: "Next.js · TypeScript" },
  { label: "Timezone", value: "IST · UTC+5:30" },
];

export function HeroSection() {
  const heroRef = React.useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const glowShift = useTransform(scrollYProgress, [0, 1], ["0%", "10%"]);
  const progress = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative isolate -mt-20 overflow-hidden bg-[#0F0C0D] md:-mt-24"
    >
      <div className="relative min-h-[100svh] overflow-hidden">
        {/* Garnet-on-obsidian radial bloom, breathing behind the hero copy. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={reduceMotion ? undefined : { y: glowShift }}
        >
          <AnimatedGradientBackground
            Breathing
            startingGap={135}
            animationSpeed={0.05}
            breathingRange={7}
            topOffset={-25}
            gradientColors={[
              "#0F0C0D",
              "#1A1012",
              "#2C1114",
              "#45161B",
              "#8E2C33",
              "#3B1418",
              "#0F0C0D",
            ]}
            gradientStops={[0, 22, 38, 52, 66, 82, 100]}
            containerClassName="opacity-90 mix-blend-screen"
          />
        </motion.div>

        {/* Paper grain: keeps the flat digital gradient from reading as a plastic wash. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-[0.045] mix-blend-overlay"
          style={{ backgroundImage: GRAIN, backgroundSize: "180px 180px" }}
        />

        {/* Scrim: pulls the edges back to obsidian so the copy never fights the bloom. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2]"
          style={{
            background:
              "radial-gradient(115% 85% at 50% 18%, rgba(15,12,13,0) 22%, rgba(15,12,13,0.5) 68%, #0F0C0D 100%)",
          }}
        />

        <div className="relative flex min-h-[100svh] flex-col justify-between px-4 pb-6 pt-[clamp(6.5rem,12.5svh,8rem)] sm:px-6 sm:pb-8 lg:px-8">
          <div className="hero-enter hero-enter--up relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between gap-4 border-b border-border-surface pb-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted sm:text-xs">
            <span className="inline-flex shrink-0 items-center gap-3">
              <span className="h-2.5 w-2.5 rotate-45 bg-accent" aria-hidden="true" />
              Siddiq <span className="text-accent">/</span> Edition 01
            </span>
            <span className="hidden truncate sm:block">
              Developer &amp; designer · India
            </span>
            <span className="inline-flex shrink-0 items-center gap-2">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-70 motion-reduce:animate-none" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              <span className="sm:hidden">Available</span>
              <span className="hidden sm:inline">Available for select work</span>
            </span>
          </div>

          <div className="relative z-10 mx-auto grid w-full max-w-[1360px] flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_264px] lg:gap-16 lg:py-6">
            <div>
              <div className="hero-enter" style={{ animationDelay: "80ms" }}>
                <p className="mb-6 flex items-center gap-3 font-inter text-[11px] font-bold uppercase tracking-[0.24em] text-accent sm:text-xs">
                  <span className="h-px w-8 bg-accent/60" aria-hidden="true" />
                  Independent digital craft
                </p>

                {/* Height-aware: a 700px-tall laptop must still fit the whole hero. */}
                <h1 className="max-w-[13ch] text-balance font-fraunces text-[clamp(2.5rem,min(8.4vw,12svh),8rem)] font-medium leading-[0.86] tracking-[-0.08em] text-ink">
                  <span className="block">
                    Quiet <span className="font-normal italic text-accent">luxury,</span>
                  </span>
                  <span className="mt-2 block sm:mt-3">
                    crafted code<span className="text-accent">.</span>
                  </span>
                </h1>

                <p className="mt-7 max-w-[46ch] font-inter text-base leading-relaxed text-muted sm:mt-9 sm:text-lg">
                  Developer designing deliberate digital systems where architectural restraint meets modern engineering speed.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                  <a href="#projects" className="btn-primary group w-full sm:w-auto">
                    <span>Explore work</span>
                    <ArrowDown
                      size={14}
                      weight="bold"
                      aria-hidden="true"
                      className="transition-transform duration-200 ease-editorial group-hover:translate-y-0.5"
                    />
                  </a>
                  <a href="#contact" className="btn-secondary group w-full sm:w-auto">
                    <span>Get in touch</span>
                    <ArrowUpRight
                      size={14}
                      weight="bold"
                      aria-hidden="true"
                      className="transition-transform duration-200 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                </div>
              </div>

              <dl
                className="hero-enter mt-9 hidden max-w-[520px] grid-cols-3 gap-0 border-t border-border-subtle pt-4 md:grid"
                style={{ animationDelay: "200ms" }}
              >
                {HERO_META.map((item) => (
                  <div key={item.label} className="pr-4">
                    <dt className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted/80">
                      {item.label}
                    </dt>
                    <dd className="mt-1.5 font-inter text-xs leading-snug text-ink/85">
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <aside
              className="hero-enter hero-enter--right relative hidden flex-col justify-center gap-10 overflow-hidden border-l border-border-surface pl-7 lg:flex lg:self-stretch"
              style={{ animationDelay: "180ms" }}
              aria-label="Design principles"
            >
              <p className="relative z-10 flex items-center justify-between font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted/70">
                <span>Index</span>
                <span>01 / 04</span>
              </p>

              <div className="relative z-10 border-t border-accent pt-5">
                <p className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                  The principle
                </p>
                <h2 className="mt-4 max-w-[9ch] text-balance font-fraunces text-3xl font-medium leading-[1.05] tracking-[-0.04em] text-ink">
                  Detail is the difference.
                </h2>
                <p className="mt-4 max-w-[30ch] font-inter text-sm leading-relaxed text-muted">
                  Considered detail, generous space, and calm confidence in every layout.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-border-surface pt-4">
                  <div>
                    <span className="block font-fraunces text-2xl font-medium text-ink">17:1</span>
                    <span className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">
                      Contrast ratio
                    </span>
                  </div>
                  <div>
                    <span className="block font-fraunces text-2xl font-medium text-ink">100%</span>
                    <span className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">
                      Fluid typesystem
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between gap-4 border-t border-border-surface pt-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
            <span className="truncate">Digital systems · Interface design</span>
            <span className="hidden shrink-0 items-center gap-2 sm:inline-flex">
              Scroll to explore
              <span className="text-accent" aria-hidden="true">↓</span>
            </span>
            <span className="shrink-0">01 — 08</span>
          </div>
        </div>

        {/* Reading progress hairline for the hero. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-px bg-border-subtle"
        >
          <motion.div
            className="h-px origin-left bg-accent"
            style={{ scaleX: progress }}
          />
        </div>
      </div>
    </section>
  );
}
