"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, CaretDown, X } from "@phosphor-icons/react";
import { LinkIcon } from "@/components/link-icon";

export type ArtPreset = "aurora" | "ember" | "dusk" | "glacier" | "verdant";
export type FolderFile = {
  name: string;
  meta?: string;
  href?: string;
  description?: string;
  iconUrl?: string;
  notes?: string;
  tags?: string[];
};

export type GlassFolderProps = {
  label: string;
  description?: string;
  meta?: string;
  files: FolderFile[];
  art?: ArtPreset | "none";
  seed?: number;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  width?: number;
  className?: string;
};

const artwork: Record<ArtPreset, string> = {
  aurora: "#c2433f, #22395e, #6f97c2",
  ember: "#07090c, #3d5f68, #ef4a2b",
  dusk: "#120c18, #8f6c9c, #eab08a",
  glacier: "#d9e2ea, #9fb4c7, #ffffff",
  verdant: "#070b08, #4f7a5a, #e9cf87",
};

/** A responsive, keyboard-operable glass folder for a real list of links. */
export default function GlassFolder({
  label,
  description,
  meta,
  files,
  art = "aurora",
  seed = 0,
  defaultOpen = false,
  onOpenChange,
  width,
  className = "",
}: GlassFolderProps) {
  const [open, setOpen] = React.useState(defaultOpen);
  const id = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const toggle = () => {
    const next = !open;
    setOpen(next);
    onOpenChange?.(next);
  };
  const close = React.useCallback(() => {
    setOpen(false);
    onOpenChange?.(false);
  }, [onOpenChange]);
  React.useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open, close]);
  const colors = art === "none" ? "#272326, #151315, #30252a" : artwork[art];

  return (
    <article className={`gf-card ${className}`} style={width ? { maxWidth: width } : undefined}>
      <div className="gf-visual" data-open={open || undefined}>
        <div
          aria-hidden="true"
          className="gf-art"
          style={{
            backgroundImage: `radial-gradient(ellipse at 70% 20%, color-mix(in srgb, ${colors.split(", ")[1]} 70%, transparent), transparent 55%), linear-gradient(135deg, ${colors})`,
            backgroundPosition: `${seed % 100}% center`,
          }}
        />
        <div aria-hidden="true" className="gf-paper gf-paper-back" />
        <div aria-hidden="true" className="gf-paper gf-paper-middle" />
        <div className="gf-glass" />
        <button
          ref={triggerRef}
          type="button"
          className="gf-face"
          aria-expanded={open}
          aria-controls={id}
          onClick={toggle}
        >
          <span className="gf-face-top">
            <span className="gf-number">{String(files.length).padStart(2, "0")}</span>
            <span className="gf-open-label">{open ? "CLOSE" : "OPEN"}<CaretDown size={13} weight="bold" /></span>
          </span>
          <h2 className="gf-name">{label}</h2>
          {description ? <span className="gf-description">{description}</span> : null}
          <span className="gf-count">{meta ?? `${files.length} ${files.length === 1 ? "link" : "links"}`}</span>
        </button>
      </div>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="gf-modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) close();
              }}
            >
              <section
                id={id}
                className="gf-dialog"
                role="dialog"
                aria-modal="true"
                tabIndex={-1}
                aria-labelledby={`${id}-title`}
                aria-describedby={description ? `${id}-description` : undefined}
                onKeyDown={(event) => {
                  if (event.key !== "Tab") return;
                  const focusable = event.currentTarget.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
                  );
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
                }}
              >
                <header className="gf-dialog-header">
                  <div className="gf-dialog-heading">
                    <span className="gf-dialog-count">{meta ?? `${files.length} ${files.length === 1 ? "link" : "links"}`}</span>
                    <h2 id={`${id}-title`}>{label}</h2>
                    {description ? <p id={`${id}-description`}>{description}</p> : null}
                  </div>
                  <button ref={closeRef} type="button" className="gf-close" onClick={close} aria-label={`Close ${label}`}>
                    <X size={18} weight="bold" />
                  </button>
                </header>
                <div className="gf-modal-content">
                  <ul>
                    {files.map((file) => (
                      <li key={file.href ?? file.name}>
                        <a href={file.href} target="_blank" rel="noopener noreferrer">
                          <LinkIcon url={file.href ?? ""} iconUrl={file.iconUrl} title={file.name} />
                          <span className="gf-file-copy">
                            <span className="gf-file-name">{file.name}</span>
                            {file.description ? <span className="gf-file-description">{file.description}</span> : null}
                            {file.meta ? (
                              <span className="gf-file-meta">
                                {file.meta}
                                {file.tags?.length ? ` · ${file.tags.slice(0, 4).join(" · ")}` : ""}
                              </span>
                            ) : null}
                          </span>
                          <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                        </a>
                        {file.notes ? (
                          <details className="gf-file-notes">
                            <summary>Saved note</summary>
                            <pre>{file.notes}</pre>
                          </details>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>,
            document.body
          )
        : null}

      <style jsx>{`
        .gf-card { min-width: 0; width: 100%; color: var(--ink); }
        .gf-visual { position: relative; isolation: isolate; height: 236px; perspective: 900px; }
        .gf-art { position: absolute; inset: 7px 9px 18px; overflow: hidden; border: 1px solid rgba(255,255,255,.15); border-radius: 4px; transition: transform .65s cubic-bezier(.2,.8,.2,1), filter .65s; }
        .gf-paper { position: absolute; z-index: 1; left: 9%; width: 82%; height: 72%; bottom: 25px; border: 1px solid rgba(255,255,255,.22); border-radius: 4px 4px 2px 2px; background: linear-gradient(160deg, rgba(243,239,235,.94), rgba(213,208,205,.82)); box-shadow: 0 12px 28px rgba(0,0,0,.2); transition: transform .65s cubic-bezier(.2,.8,.2,1); }
        .gf-paper-back { transform: translateY(-15px) rotate(-3deg); }
        .gf-paper-middle { transform: translateY(-9px) rotate(2deg); background: linear-gradient(160deg, rgba(246,244,241,.96), rgba(222,218,215,.88)); }
        .gf-glass { position: absolute; z-index: 3; inset: 22% 0 0; border: 1px solid rgba(255,255,255,.14); border-radius: 4px; background: linear-gradient(160deg, rgba(80,72,73,.25), rgba(22,19,21,.76)); backdrop-filter: blur(12px) saturate(1.25); box-shadow: inset 0 1px rgba(255,255,255,.13), 0 15px 30px rgba(0,0,0,.23); transform-origin: 50% 100%; transition: transform .65s cubic-bezier(.2,.8,.2,1), background .4s; }
        .gf-face { position: absolute; z-index: 4; inset: 22% 0 0; display: flex; flex-direction: column; align-items: stretch; justify-content: space-between; padding: 22px 24px; width: 100%; border: 0; border-radius: 4px; background: transparent; color: inherit; text-align: left; cursor: pointer; }
        .gf-face:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }
        .gf-face-top { display: flex; justify-content: space-between; align-items: flex-start; }
        .gf-number { font: 300 29px/1 var(--font-cabinet), sans-serif; color: #f4eeec; font-variant-numeric: tabular-nums; }
        .gf-open-label { display: inline-flex; align-items: center; gap: 8px; font: 10px ui-monospace, monospace; letter-spacing: .12em; color: rgba(244,238,236,.68); }
        .gf-open-label :global(svg) { transition: transform .3s; }
        .gf-face[aria-expanded="true"] .gf-open-label :global(svg) { transform: rotate(180deg); }
        .gf-name { max-width: 90%; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 clamp(18px, 2vw, 23px)/1.15 var(--font-cabinet), sans-serif; letter-spacing: -.02em; color: #f4eeec; }
        .gf-description { display: -webkit-box; overflow: hidden; -webkit-box-orient: vertical; -webkit-line-clamp: 2; font: 12px/1.45 var(--font-cabinet), sans-serif; color: rgba(244,238,236,.68); }
        .gf-count { margin-top: -11px; font: 11px/1.3 var(--font-cabinet), sans-serif; color: rgba(244,238,236,.62); }
        .gf-visual:hover .gf-paper-back, .gf-visual:focus-within .gf-paper-back { transform: translateY(-27px) rotate(-4deg); }
        .gf-visual:hover .gf-paper-middle, .gf-visual:focus-within .gf-paper-middle { transform: translateY(-17px) rotate(3deg); }
        .gf-visual:hover .gf-art, .gf-visual:focus-within .gf-art { filter: saturate(1.13); transform: translateY(-2px); }
        .gf-visual[data-open] .gf-paper-back { transform: translateY(-35px) rotate(-6deg); }
        .gf-visual[data-open] .gf-paper-middle { transform: translateY(-24px) rotate(5deg); }
        .gf-visual[data-open] .gf-glass { transform: perspective(700px) rotateX(-8deg); }
        .gf-modal-backdrop { position: fixed; z-index: 1000; inset: 0; display: grid; place-items: center; padding: 24px; background: rgba(8,7,8,.72); backdrop-filter: blur(10px); animation: gf-fade-in .18s ease-out both; }
        .gf-dialog { display: flex; flex-direction: column; width: min(720px, 100%); max-height: min(82svh, 780px); overflow: hidden; border: 1px solid rgba(255,255,255,.16); border-radius: 8px; color: var(--ink); background: color-mix(in srgb, var(--surface) 92%, #131112); box-shadow: 0 28px 100px rgba(0,0,0,.55), inset 0 1px rgba(255,255,255,.08); animation: gf-dialog-in .24s cubic-bezier(.2,.8,.2,1) both; }
        .gf-dialog-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; padding: 22px 24px 18px; border-bottom: 1px solid var(--border-surface); background: linear-gradient(130deg, color-mix(in srgb, var(--accent) 11%, var(--surface)), var(--surface) 65%); }
        .gf-dialog-heading { min-width: 0; }
        .gf-dialog-count { display: block; margin-bottom: 7px; font: 10px ui-monospace, monospace; letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
        .gf-dialog-heading h2 { margin: 0; font: 600 clamp(21px, 3vw, 29px)/1.15 var(--font-cabinet), sans-serif; letter-spacing: -.025em; color: var(--ink); }
        .gf-dialog-heading p { max-width: 60ch; margin: 8px 0 0; font: 13px/1.5 var(--font-cabinet), sans-serif; color: var(--muted); }
        .gf-close { display: grid; width: 38px; height: 38px; flex: none; place-items: center; border: 1px solid var(--border-surface); border-radius: 4px; color: var(--ink); background: color-mix(in srgb, var(--bg) 65%, transparent); cursor: pointer; transition: background .18s, border-color .18s; }
        .gf-close:hover { border-color: var(--border-strong); background: var(--bg); }
        .gf-close:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
        .gf-modal-content { min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-color: var(--border-strong) transparent; scrollbar-width: thin; }
        .gf-modal-content ul { margin: 0; padding: 0; list-style: none; }
        .gf-modal-content li + li { border-top: 1px solid var(--border-surface); }
        .gf-modal-content a { min-height: 68px; display: flex; align-items: center; gap: 13px; padding: 13px 24px; color: inherit; text-decoration: none; transition: background .2s, color .2s; }
        .gf-modal-content a:hover { background: color-mix(in srgb, var(--accent) 7%, transparent); color: var(--accent); }
        .gf-modal-content a:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }
        @keyframes gf-fade-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes gf-dialog-in { from { opacity: 0; transform: translateY(10px) scale(.985); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .gf-file-copy { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 3px; }
        .gf-file-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 500 13px var(--font-cabinet), sans-serif; }
        .gf-file-description { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 12px/1.4 var(--font-cabinet), sans-serif; color: var(--muted); }
        .gf-file-meta { font: 9px ui-monospace, monospace; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
        .gf-file-notes { padding: 0 24px 12px 67px; color: var(--muted); font: 11px/1.45 ui-monospace, monospace; }
        .gf-file-notes summary { cursor: pointer; width: fit-content; letter-spacing: .06em; text-transform: uppercase; font-size: 9px; color: var(--accent); user-select: none; }
        .gf-file-notes pre { margin: 8px 0 0; padding: 10px 12px; border: 1px solid var(--border-surface); border-radius: 4px; background: color-mix(in srgb, var(--bg) 75%, transparent); color: var(--ink); white-space: pre-wrap; word-break: break-word; font: 11.5px/1.5 ui-monospace, monospace; }
        @media (max-width: 520px) { .gf-visual { height: 220px; } .gf-face { padding: 19px; } .gf-modal-backdrop { padding: 10px; } .gf-dialog { max-height: 88svh; border-radius: 6px; } .gf-dialog-header { padding: 18px 16px 14px; } .gf-modal-content a { padding-inline: 16px; } }
        @media (prefers-reduced-motion: reduce) { .gf-card *, .gf-card *::before, .gf-card *::after, .gf-modal-backdrop, .gf-dialog { transition-duration: .01ms !important; animation-duration: .01ms !important; } }
      `}</style>
    </article>
  );
}
