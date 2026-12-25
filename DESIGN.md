# DESIGN.md — Siddiq Portfolio

The visual system this site actually ships, recorded so the next change belongs with the rest.
Written against the implementation in `src/app/globals.css`, `tailwind.config.ts` and `src/components/sections/`, following the [Impeccable](https://impeccable.style) `document`/`harden` practice.

## 1. Identity

Editorial, restrained, architectural. Charcoal-black and saffron, hairline rules, one display face, one utility face, no rounded-pill shapes, no drop shadows beyond a 1px lift, no gradients except the hero bloom.

The page should read like a printed folio: a masthead line, a numbered index, generous margins, and type doing most of the work.

## 2. Colour

All colour is a CSS variable on `:root` and overridden under `[data-theme="light"]`.

| Token | Dark (default) | Light | Use |
| --- | --- | --- | --- |
| `--bg` | `#0B0A07` | `#FAF5EA` | Page ground |
| `--surface` | `#16130D` | `#F0E7D6` | Raised cards, nav glass fill |
| `--ink` | `#F4EDDF` | `#1C1710` | Primary text |
| `--accent` | `#E0A24A` | `#A45E10` | Saffron: rules of emphasis, links, focus |
| `--accent-strong` | `#F2C26F` | `#743F05` | Hover and active accent states |
| `--secondary` | `#8EA582` | `#4F6B52` | Sage: supporting tags and highlights |
| `--muted` | `#B8AC98` | `#6F6252` | Secondary text, labels |
| `--border-subtle` | `rgba(244,237,223,.07)` | `rgba(28,23,16,.08)` | Micro hairlines |
| `--border-surface` | `#2A241A` | `#E3D6C2` | Structural rules |
| `--border-strong` | `rgba(224,162,74,.4)` | `rgba(164,94,16,.4)` | Outlined numerals, emphasis borders |
| `--success` | `oklch(0.765 0.177 163.223)` | `oklch(0.432 0.095 166.913)` | Completed status text only |
| `--warning` | `oklch(0.828 0.189 84.429)` | `oklch(0.473 0.137 46.201)` | Ongoing / in-progress status text only |

Tailwind exposes them as `bg-bg`, `text-ink`, `text-muted`, `text-accent`, `text-secondary`, `text-success`, `text-warning`, `border-border-surface`, `border-border-subtle`.

Rules
- Accent is an exception, never a fill for large areas. One accent element per viewport band.
- Never tint text with a colour the eye must work to read: secondary copy is `--muted`, not `--accent`.
- The hero follows the active theme. It carries its own ground (`--bg`) and is the one place the full saffron ramp appears.

## 3. Typography

- `font-fraunces` and `font-inter` both resolve to the self-hosted **Cabinet Grotesk variable** face (`--font-cabinet`). The naming is historical; treat `font-fraunces` as "display" and `font-inter` as "utility".
- Display: `font-medium`, tracking from `-0.04em` (h2) to `-0.08em` (hero h1), `leading-[0.86]`.
- Utility/labels: uppercase, `text-[9px]`–`text-xs`, `font-bold`, `tracking-eyebrow` (`0.18em`).
- Body: `text-sm`–`text-lg`, `leading-relaxed`, `max-w-[45ch]`–`[46ch]`.

Rules
- Fluid sizes use `clamp(min, vw, max)`; minimums must survive a 320px viewport.
- Never set `whitespace-nowrap` on a headline line. Long names, translations and 200% zoom must wrap, not overflow.
- Use `text-balance` on headlines of two lines or fewer.

## 4. Layout

- Content width: `max-w-[1360px]`, inset by `px-4 sm:px-6 lg:px-8`.
- Section rhythm: hairline rule + generous vertical space; sections are separated by borders, not by background changes.
- Radii: `rounded-btn`/`rounded-card` = 2–3px. Nothing is pill-shaped.
- Grids degrade 4 → 2 → 1.

## 5. Motion

- Curve is `cubic-bezier(0.16, 1, 0.3, 1)` (`ease-editorial`), durations 0.2s (micro) to 0.7s (entrance).
- Entrances: opacity + 12–18px travel, staggered by 0.08–0.2s. Never bounce, never spring on layout.
- Hero entrances are CSS keyframes (`.hero-enter` + `--up`/`--right`), not JS-set initial styles: the server sends the resting, readable state, so the copy survives a failed or blocked hydration. Do not reintroduce `initial={{ opacity: 0 }}` on above-the-fold content.
- Every animation must pass `prefers-reduced-motion`: entrances collapse to a static state, looping/`requestAnimationFrame` work does not run.
- Continuous work (the hero gradient) pauses when the section is off-screen or the tab is hidden.

## 6. Components

- `.btn-primary` — saffron fill, `--bg` label, 44px min height, 2px radius, 1px lift on hover.
- `.btn-secondary` — transparent, `--muted` border that darkens to `--ink` on hover.
- `.nav-glass` — fixed, translucent `--surface`, hairline border, blur.
- `.skip-link` — visible on focus only.
- Focus ring: global `outline: 2px solid var(--accent); outline-offset: 2px` on `:focus-visible`.
- Eyebrow/kicker: uppercase utility text with a short accent rule where it introduces a large block.

## 7. Hero contract (`src/components/sections/hero-section.tsx`)

Layer order, bottom to top. Do not reorder; each layer exists for a reason.

1. `z-0` — `AnimatedGradientBackground`: saffron-on-charcoal radial ramp, breathing at 0.05%/frame, 7-point range, screened over the charcoal ground, gently parallaxed on scroll.
2. `z-[1]` — SVG `feTurbulence` grain at 4.5% opacity, `mix-blend-overlay`. Stops the gradient reading as a plastic wash.
3. `z-[2]` — radial scrim from transparent (22%) to `#0B0A07` (100%). Guarantees text contrast at the edges.
4. `z-10` — content: masthead, headline, sub-copy, CTAs, meta rail, spec aside, footer strip.
5. `z-10` — 1px scroll-progress hairline pinned to the section's bottom edge.

Content rules
- Headline: two blocks, second block optional at very small widths; wraps freely. Its size is capped by viewport height (`min(8.4vw, 12svh)`) and the shell's top padding is `clamp(6.5rem,12.5svh,8rem)`, so the whole hero still fits a 700px-tall laptop instead of scrolling the footer strip away.
- The shell's top padding also keeps the masthead clear of the fixed nav at every height; never drop it below `6.5rem`.
- The meta rail (Focus / Stack / Timezone) is `md` and up only.
- The spec aside (index row, principle, two stats) is `lg` and up only, and stretches to the full height of its grid row so its hairline rule anchors the column. No outlined numerals or other ornament behind its copy.
- Status dot pulses; `motion-reduce:animate-none`.
- Availability copy is honest: "Available for select work". Do not invent slots, rates or client names.

## 8. Accessibility floors

- Contrast: body copy ≥ 4.5:1 against its real backdrop; the hero scrim exists to keep this true over the bloom.
- Targets: 44px minimum on all interactive elements.
- Everything decorative is `aria-hidden="true"` and `pointer-events-none`.
- Keyboard: skip link first, visible focus everywhere, no keyboard traps in the mobile drawer.

## 9. Harden checklist for any hero/section change

- 320px wide, 200% zoom, 1000px tall — does anything overflow horizontally? (Check `overflow-x` on `body`.)
- Long translated strings in the masthead and CTA labels — do they wrap or truncate deliberately?
- Reduced motion on — is anything still looping?
- Background tab for a minute — is the rAF loop idling?
- Gradient/WebGL failure — is there a solid ground underneath?
- Screen reader order: masthead → headline → sub-copy → CTAs → meta rail → aside.

## 10. Do not

- No purple-to-blue gradients, no glassmorphism cards nested in cards, no rounded-square icon above every heading.
- No more than two typefaces, no more than one accent hue (sage is a supporting neutral, not a second accent).
- No shadow stacks to fake depth; use hairlines and space.
- No new colour token without adding it to both themes and to this file.
