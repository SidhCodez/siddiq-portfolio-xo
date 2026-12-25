"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  ArrowUpRight,
  List,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import { motion, AnimatePresence } from "motion/react";

const NAV_LINKS = [
  { label: "ABOUT", href: "/#about" },
  { label: "PROJECTS", href: "/projects" },
  { label: "SKILLS", href: "/#skills" },
  { label: "BLOG", href: "/blog" },
  { label: "BUILD LOG", href: "/build-in-public" },
  { label: "LINKS", href: "/links" },
  { label: "CERTS", href: "/certifications" },
  { label: "CONTACT", href: "/#contact" },
];

function openCommandPalette() {
  window.dispatchEvent(new Event("open-command-palette"));
}

export function Navigation() {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  const drawerRef = React.useRef<HTMLDivElement>(null);
  const menuTriggerRef = React.useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = React.useRef<HTMLElement | null>(null);

  const isCoverRoute = pathname === "/" || pathname.startsWith("/hero-preview");
  const onNight = isCoverRoute && !scrolled;

  React.useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the menu whenever the route changes.
  React.useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  React.useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Focus trap, Escape handling, and focus restoration for the mobile drawer.
  React.useEffect(() => {
    if (!mobileMenuOpen) return;

    previouslyFocusedRef.current =
      menuTriggerRef.current ?? (document.activeElement as HTMLElement | null);

    const drawer = drawerRef.current;
    if (!drawer) return;

    const getFocusable = () =>
      Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

    getFocusable()[0]?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMobileMenuOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
          onNight ? "night-surface !bg-transparent" : ""
        } ${
          scrolled
            ? "nav-glass py-0"
            : "border-transparent bg-transparent py-1"
        }`}
      >
        <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Main Navigation"
            className="flex h-20 items-center justify-between gap-4 md:h-[92px]"
          >
            {/* Left: script wordmark */}
            <div className="flex shrink-0 items-center">
              <BrandLogo />
            </div>

            {/* Center: uppercase index + tagline */}
            <div className="hidden min-w-0 flex-col items-center gap-1.5 lg:flex">
              <div className="flex items-center gap-4 xl:gap-6">
                {NAV_LINKS.map((link) => {
                  const isActive =
                    link.href === "/"
                      ? pathname === "/"
                      : link.href.startsWith("/#")
                      ? false
                      : pathname.startsWith(link.href);

                  return (
                    <Link
                      key={link.label}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`whitespace-nowrap font-inter text-[10px] font-bold uppercase tracking-[0.14em] transition-colors duration-200 xl:text-[11px] ${
                        isActive
                          ? "text-accent"
                          : "text-current opacity-70 hover:text-accent hover:opacity-100"
                      }`}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </div>
              <p className="font-inter text-[8.5px] font-semibold uppercase tracking-[0.24em] opacity-40 xl:text-[9px]">
                Companies come to me for my ability to ship quiet, deliberate systems
              </p>
            </div>

            {/* Right: search, theme, handle, contact */}
            <div className="hidden shrink-0 items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={openCommandPalette}
                aria-label="Open global search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-border-surface text-current/70 transition-colors hover:border-accent hover:text-accent"
              >
                <MagnifyingGlass size={16} aria-hidden="true" />
              </button>

              <ThemeToggle />

              <a
                href="https://github.com/SidhCodez"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden font-inter text-[11px] font-semibold tracking-[0.04em] text-current/80 transition-colors hover:text-accent xl:inline"
              >
                @siddiq
              </a>

              <a
                href="/siddiq-resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden font-inter text-[10px] font-bold uppercase tracking-[0.12em] text-current/70 transition-colors hover:text-accent lg:inline"
              >
                Résumé
              </a>

              <Link
                href="/#contact"
                className="btn-primary !min-h-[40px] !px-5 !text-[10.5px]"
              >
                <span>Contact</span>
                <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
              </Link>
            </div>

            {/* Mobile actions */}
            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={openCommandPalette}
                aria-label="Open global search"
                className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-border-surface text-current"
              >
                <MagnifyingGlass size={17} aria-hidden="true" />
              </button>

              <ThemeToggle />

              <button
                ref={menuTriggerRef}
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-navigation"
                className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-border-surface text-current"
              >
                {mobileMenuOpen ? <X size={19} /> : <List size={19} />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            ref={drawerRef}
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="night-surface fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto px-6 pb-10 pt-28 focus:outline-none lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 folio-grid opacity-50"
            />
            <div className="relative space-y-8">
              <div className="flex items-center gap-3 border-b border-border-surface pb-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                <span className="font-inter text-[10px] font-bold uppercase tracking-eyebrow text-accent">
                  Index
                </span>
              </div>

              <div className="flex flex-col gap-4">
                {NAV_LINKS.map((link, idx) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="group flex items-baseline gap-4 font-fraunces text-[2rem] font-light leading-none text-paper transition-colors hover:text-accent"
                  >
                    <span className="font-inter text-[10px] font-bold tracking-[0.14em] text-accent/70">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span>{link.label}</span>
                  </Link>
                ))}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openCommandPalette();
                  }}
                  className="mt-2 inline-flex items-center gap-3 self-start font-fraunces text-[2rem] font-light leading-none text-paper transition-colors hover:text-accent"
                >
                  <MagnifyingGlass size={22} aria-hidden="true" />
                  <span>Search</span>
                </button>
              </div>
            </div>

            <div className="relative mt-10 space-y-4 border-t border-border-surface pt-6">
              <a
                href="/siddiq-resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="btn-primary w-full"
              >
                <span>Download résumé</span>
                <ArrowUpRight size={14} weight="bold" />
              </a>
              <div className="text-center font-inter text-[10px] uppercase tracking-[0.22em] text-paper/50">
                Siddiq · Edition 01
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
