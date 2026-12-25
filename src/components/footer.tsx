"use client";

import * as React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { InstallPrompt } from "@/components/pwa/install-prompt";
import {
  ArrowUp,
  ArrowUpRight,
  GithubLogo,
  LinkedinLogo,
  EnvelopeSimple,
  Copy,
  Check,
} from "@phosphor-icons/react";

const NAV_DIRECTORY = [
  { label: "ALL PROJECTS", href: "/projects" },
  { label: "BLOG", href: "/blog" },
  { label: "BUILD LOG", href: "/build-in-public" },
  { label: "LINK CATALOGUE", href: "/links" },
  { label: "CERTIFICATIONS", href: "/certifications" },
  { label: "ABOUT SIDDIQ", href: "/#about" },
  { label: "CAPABILITIES", href: "/#skills" },
  { label: "CAREER TIMELINE", href: "/#experience" },
];

const SOCIAL_LINKS = [
  { label: "GITHUB", href: "https://github.com/SidhCodez", icon: GithubLogo },
  {
    label: "LINKEDIN",
    href: "https://www.linkedin.com/in/siddiq-dev/",
    icon: LinkedinLogo,
  },
  { label: "EMAIL", href: "mailto:siddiq080806@gmail.com", icon: EnvelopeSimple },
];

const CONTACT_EMAIL = "siddiq080806@gmail.com";

export function Footer() {
  const [copied, setCopied] = React.useState(false);
  const email = CONTACT_EMAIL;

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="night-surface relative mt-0 overflow-hidden border-t border-white/10">
      {/* Folio grid, crosshairs, and orbital arc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 folio-grid opacity-60"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 folio-crosshairs opacity-50"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 600"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
      >
        <circle cx="1080" cy="360" r="420" stroke="#F2EDE4" strokeWidth="1" />
        <circle cx="1080" cy="360" r="600" stroke="#FF4F2B" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto max-w-[1360px] px-4 pb-10 pt-20 sm:px-6 md:pt-28 lg:px-8">
        {/* Top call to action */}
        <div className="grid grid-cols-1 gap-12 border-b border-white/10 pb-16 md:pb-20 lg:grid-cols-12 lg:gap-16">
          <div className="space-y-7 lg:col-span-7">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-accent" aria-hidden="true" />
              <span className="font-inter text-[11px] font-bold uppercase tracking-eyebrow text-accent">
                Collaboration &amp; inquiries
              </span>
            </div>

            <h2 className="text-balance font-display text-[clamp(2.5rem,5.6vw,5.25rem)] font-extrabold uppercase leading-[0.88] tracking-[-0.045em] text-paper">
              Let&apos;s build{" "}
              <span className="serif-accent normal-case">something deliberate.</span>
            </h2>

            <p className="max-w-[54ch] font-fraunces text-[clamp(1.05rem,1.5vw,1.35rem)] font-light leading-relaxed text-paper/70">
              Available for full-time engineering appointments, high-assurance
              design system initiatives, and select digital product commissions.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <a href={`mailto:${email}`} className="btn-primary">
                <span>Send direct message</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-secondary"
              >
                {copied ? (
                  <>
                    <Check size={14} weight="bold" className="text-accent" />
                    <span>Copied to clipboard</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} weight="regular" />
                    <span>Copy email ({email})</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Directory & channels */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:col-span-5">
            <div className="space-y-4">
              <div className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-paper/45">
                Directory
              </div>
              <ul className="space-y-1 border-t border-white/10 pt-3">
                {NAV_DIRECTORY.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="block py-1.5 font-inter text-[11px] font-semibold uppercase tracking-[0.08em] text-paper/65 transition-colors hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <div className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-paper/45">
                  Channels
                </div>
                <ul className="space-y-1 border-t border-white/10 pt-2">
                  {SOCIAL_LINKS.map((link) => {
                    const Icon = link.icon;
                    return (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center justify-between border-b border-white/10 py-2.5 text-paper/80 transition-colors hover:text-accent"
                        >
                          <span className="flex items-center gap-2.5 font-inter text-[11px] font-semibold tracking-[0.1em]">
                            <Icon size={14} />
                            <span>{link.label}</span>
                          </span>
                          <ArrowUpRight
                            size={12}
                            className="opacity-40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                          />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="space-y-1.5 rounded-[19px] border border-white/10 bg-white/[0.03] p-4">
                <div className="font-inter text-[9px] font-bold uppercase tracking-eyebrow text-paper/45">
                  Current status
                </div>
                <div className="flex justify-between font-inter text-xs text-paper">
                  <span>CAPACITY</span>
                  <span className="font-mono text-accent">OPEN FOR ROLES</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col items-center justify-between gap-6 pt-9 sm:flex-row">
          <BrandLogo showWordmark={true} />

          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6">
            <span className="font-inter text-[10px] uppercase tracking-[0.12em] text-paper/45">
              Edition 01 · © {new Date().getFullYear()} All rights reserved
            </span>

            <InstallPrompt />

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll back to top"
              className="flex items-center gap-2 rounded-[10px] border border-white/20 px-3.5 py-2 text-paper transition-colors hover:border-accent hover:text-accent active:scale-95"
            >
              <span className="font-inter text-[10px] font-bold uppercase tracking-eyebrow">
                Top
              </span>
              <ArrowUp size={12} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
