"use client";

import { ArrowDown, ArrowUpRight } from "@phosphor-icons/react";
import * as React from "react";
import KineticGrid from "@/components/ui/kinetic-grid";

const HERO_META = [
  { label: "Focus", value: "Interface systems" },
  { label: "Stack", value: "Next.js · TypeScript" },
  { label: "Timezone", value: "IST · UTC+5:30" },
];

/**
 * Night-cover hero in the guiferreira.com language:
 * interactive hairline grid + crosshairs, oversized mixed Bricolage/Fraunces
 * typography (cream + vermilion), and a pair of pill-radius CTAs.
 */
export function HeroSection() {
  return (
    <section
      id="hero"
      className="night-surface relative isolate -mt-20 overflow-hidden md:-mt-24"
    >
      <KineticGrid className="min-h-[100svh]">
        {/* Faint folio grid and crosshairs over the interactive canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] folio-grid opacity-50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] folio-crosshairs opacity-60"
        />

        {/* Concentric orbital arcs echoing the reference hero */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 z-[1] h-full w-full opacity-[0.16]"
        >
          <circle cx="622" cy="560" r="430" stroke="#F2EDE4" strokeWidth="1" />
          <circle cx="622" cy="560" r="620" stroke="#F2EDE4" strokeWidth="1" />
          <circle cx="1150" cy="120" r="500" stroke="#FF4F2B" strokeWidth="1" />
          <path
            d="M-40 900 L1440 120"
            stroke="#F2EDE4"
            strokeWidth="1"
            strokeDasharray="3 9"
          />
        </svg>

        <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1500px] flex-col px-4 pb-6 pt-28 sm:px-8 sm:pb-8 md:pt-32">
          <div className="hero-enter flex flex-1 flex-col items-center justify-center py-10 text-center">
            <p
              className="hero-enter mb-7 inline-flex items-center gap-3 font-inter text-[10px] font-bold uppercase tracking-[0.22em] text-paper/70 sm:text-[12px]"
              style={{ animationDelay: "60ms" }}
            >
              <span className="h-px w-6 bg-accent sm:w-8" aria-hidden="true" />
              Developer · UI Architect · Design Systems
              <span className="h-px w-6 bg-accent sm:w-8" aria-hidden="true" />
            </p>

            <h1
              className="hero-enter w-full max-w-[1500px] text-balance font-display text-[clamp(2.5rem,7vw,8rem)] font-extrabold uppercase leading-[0.86] tracking-[-0.055em] text-paper"
              style={{ animationDelay: "120ms" }}
            >
              <span className="block">
                Quiet Luxury,{" "}
                <span className="serif-accent tracking-[-0.035em]">
                  Engineered
                </span>
              </span>
              <span className="mt-1 block sm:mt-2">
                Beyond the{" "}
                <span className="serif-accent tracking-[-0.035em]">
                  Obvious.
                </span>
              </span>
            </h1>

            <p
              className="hero-enter mt-8 max-w-[44ch] font-fraunces text-[clamp(1.05rem,1.65vw,1.65rem)] font-light leading-[1.45] text-paper/85"
              style={{ animationDelay: "220ms" }}
            >
              I&apos;m Siddiq — a developer and UI architect building high-performance
              Next.js systems where architectural restraint meets modern engineering
              speed.
            </p>

            <div
              className="hero-enter mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4"
              style={{ animationDelay: "300ms" }}
            >
              <a href="#contact" className="btn-primary group w-full sm:w-auto">
                <span>Talk to Siddiq</span>
                <ArrowUpRight
                  size={14}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-editorial group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
              <a href="#projects" className="btn-secondary group w-full sm:w-auto">
                <span>Explore the work</span>
                <ArrowDown
                  size={14}
                  weight="bold"
                  aria-hidden="true"
                  className="transition-transform duration-200 ease-editorial group-hover:translate-y-0.5"
                />
              </a>
            </div>

            <dl
              className="hero-enter mt-12 hidden w-full max-w-[640px] grid-cols-3 gap-0 border-t border-white/10 pt-5 md:grid"
              style={{ animationDelay: "380ms" }}
            >
              {HERO_META.map((item) => (
                <div
                  key={item.label}
                  className="border-r border-white/10 px-4 last:border-r-0"
                >
                  <dt className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-paper/45">
                    {item.label}
                  </dt>
                  <dd className="mt-1.5 font-inter text-xs leading-snug text-paper/85">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero-enter relative z-10 flex w-full items-center justify-between gap-4 border-t border-white/10 pt-4 font-inter text-[10px] font-bold uppercase tracking-eyebrow text-paper/55">
            <span className="inline-flex items-center gap-2.5">
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent opacity-70 motion-reduce:animate-none" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-accent" />
              </span>
              Available for select work
            </span>
            <span className="hidden items-center gap-2 sm:inline-flex">
              Scroll to explore <span className="text-accent" aria-hidden="true">↓</span>
            </span>
            <span className="shrink-0">Edition 01 · India</span>
          </div>
        </div>
      </KineticGrid>
    </section>
  );
}
