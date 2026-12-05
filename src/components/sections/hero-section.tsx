"use client";

import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import { motion } from "motion/react";
import ChromeArcs from "@/components/ui/chrome-arcs";
import AnimatedGradientBackground from "@/components/ui/animated-gradient-background";

export function HeroSection() {
  return (
    <section id="hero" className="relative isolate -mt-20 overflow-hidden md:-mt-24">
      <ChromeArcs
        className="min-h-[100svh]"
        rings={0.82}
        speed={0.35}
        intensity={0.9}
      >
        {/* Garnet-on-obsidian radial bloom, screened over the chrome arcs. */}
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
          containerClassName="pointer-events-none z-0 opacity-70 mix-blend-screen"
        />

        <div className="relative flex min-h-[100svh] flex-col justify-between px-4 pb-6 pt-28 sm:px-6 sm:pb-8 md:pt-32 lg:px-8">
          <div className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between border-b border-border-surface pb-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted sm:text-xs">
            <span className="inline-flex items-center gap-3">
              <span className="h-2.5 w-2.5 rotate-45 bg-accent" aria-hidden="true" />
              Siddiq <span className="text-accent">/</span> Edition 01
            </span>
            <span className="hidden sm:block">Developer &amp; designer · India</span>
            <span className="sm:hidden">Available worldwide</span>
          </div>

          <div className="relative z-10 mx-auto grid w-full max-w-[1360px] flex-1 items-center gap-10 py-10 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-16 lg:py-6">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            >
              <p className="mb-6 font-inter text-[11px] font-bold uppercase tracking-[0.24em] text-accent sm:text-xs">
                Independent digital craft
              </p>

              <h1 className="max-w-[12ch] font-fraunces text-[clamp(2.75rem,8.8vw,8.5rem)] font-medium leading-[0.8] tracking-[-0.085em] text-ink">
                <span className="block whitespace-nowrap">Quiet <span className="font-normal italic text-accent">luxury,</span></span>
                <span className="mt-3 block whitespace-nowrap">crafted code<span className="text-accent">.</span></span>
              </h1>

              <p className="mt-8 max-w-[45ch] font-inter text-base leading-relaxed text-muted sm:mt-10 sm:text-lg">
                Developer designing deliberate digital systems where architectural restraint meets modern engineering speed.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
                <a href="#projects" className="btn-primary w-full sm:w-auto">
                  <span>Explore work</span>
                  <ArrowDown size={14} weight="bold" aria-hidden="true" />
                </a>
                <a href="#contact" className="btn-secondary w-full sm:w-auto">
                  <span>Get in touch</span>
                  <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                </a>
              </div>
            </motion.div>

            <motion.aside
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              className="relative hidden min-h-[390px] flex-col justify-end overflow-hidden border-l border-border-surface pl-7 lg:flex"
              aria-label="Design principles"
            >
              <span
                className="absolute -right-5 -top-10 select-none font-fraunces text-[20rem] font-semibold leading-none tracking-[-0.12em] text-transparent"
                style={{ WebkitTextStroke: "1px var(--border-strong)" }}
                aria-hidden="true"
              >
                01
              </span>

              <div className="relative z-10 border-t border-accent pt-5">
                <p className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                  The principle
                </p>
                <h2 className="mt-4 max-w-[9ch] font-fraunces text-3xl font-medium leading-[1.05] tracking-[-0.04em] text-ink">
                  Detail is the difference.
                </h2>
                <p className="mt-4 max-w-[30ch] font-inter text-sm leading-relaxed text-muted">
                  Considered detail, generous space, and calm confidence in every layout.
                </p>

                <div className="mt-8 grid grid-cols-2 gap-4 border-t border-border-surface pt-4">
                  <div>
                    <span className="block font-fraunces text-2xl font-medium text-ink">17:1</span>
                    <span className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Contrast ratio</span>
                  </div>
                  <div>
                    <span className="block font-fraunces text-2xl font-medium text-ink">100%</span>
                    <span className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-muted">Fluid typesystem</span>
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>

          <div className="relative z-10 mx-auto flex w-full max-w-[1360px] items-center justify-between border-t border-border-surface pt-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-muted">
            <span>Digital systems · Interface design</span>
            <span className="hidden sm:block">Scroll to explore <span className="ml-2 text-accent">↓</span></span>
            <span>01 — 08</span>
          </div>
        </div>
      </ChromeArcs>
    </section>
  );
}
