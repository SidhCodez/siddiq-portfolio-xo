# DESIGN.md — Siddiq Portfolio (Editorial Night & Paper)

This visual system was reshaped from a `dembrandt` extraction of
[guiferreira.com/en](https://guiferreira.com/en/) (v0.44.0, 2026-12-24).
Raw evidence lives in `design-reference/guiferreira/` (`DESIGN.md`,
`theme.css`, `shadcn.css`, `dembrandt-tokens.json`, `screenshot.png`).
The implementation lives in `src/app/globals.css`, `tailwind.config.ts`,
`src/components/sections/`, and `src/app/layout.tsx`.

## 1. Identity

Folio-front editorial: deep-night covers alternating with warm paper
interiors. Oversized Bricolage Grotesque headlines mix with light Fraunces
serif phrases in vermilion. Hairline grids and crosshairs sit behind the
content; rounding is soft (8–19px) and buttons are compact, uppercase, and
tracked.

## 2. Colour

Tokens are CSS variables on `:root` (paper, default) and overridden under
`[data-theme="dark"]`. `.night-surface` opts a subtree into the night tokens
(the hero, footer, and mobile drawer use it regardless of page theme).

| Token | Paper (default) | Night | Use |
| --- | --- | --- | --- |
| `--bg` | `#F2EDE4` | `#0E0D12` | Page ground / cover |
| `--surface` | `#EBE4D8` | `#16141B` | Raised cards, inputs |
| `--ink` | `#16141B` | `#F2EDE4` | Primary text |
| `--accent` | `#FF4F2B` | `#FF4F2B` | Vermilion: rules, accents, CTAs |
| `--accent-strong` | `#D94325` | `#FF6B4A` | Hover / active accent |
| `--accent-ink` | `#16141B` | `#16141B` | Text on vermilion fills |
| `--secondary` | `#B3A596` | `#B3A596` | Supporting tags, bust tones |
| `--muted` | `#625D55` | `#AAA49D` | Secondary copy, labels |
| `--border-subtle` | `rgba(22,20,27,.09)` | `rgba(242,237,228,.1)` | Micro hairlines |
| `--border-surface` | `#D8CDC0` | `rgba(242,237,228,.16)` | Structural rules |
| `--border-strong` | `rgba(255,79,43,.45)` | `rgba(255,79,43,.5)` | Emphasis borders |
| `--paper` / `--night` | `#F2EDE4` / `#0E0D12` | fixed | Cover/paper pair |

Rules
- Vermilion is a signal, never a large fill except the primary CTA and the
  accent phrase inside a headline. Text on vermilion is always `#16141B`.
- The hero and footer are always night surfaces; body sections follow the
  active theme (paper by default, night when toggled).
- Contrast: paper/ink is 15.66:1 (AAA); ink/vermilion is 5.57:1 (AA).

## 3. Typography

Both faces are self-hosted WOFF2 in `src/app/fonts/` and loaded via
`next/font/local` in `src/app/layout.tsx`.

- **Bricolage Grotesque Variable** (`--font-bricolage`, Tailwind `font-display`,
  `font-inter` legacy alias): weights 200–800. Used for uppercase display
  headlines (`font-extrabold`, tracking `-0.045em`, leading `0.90`), UI
  labels, and body copy.
- **Fraunces Variable** (`--font-fraunces`, Tailwind `font-fraunces` /
  `font-serif`): normal + italic. Used at light 300 for the vermilion accent
  phrases inside headlines (`.serif-accent`, `normal-case`) and for editorial
  lead paragraphs and large numerals.
- Utility labels: uppercase, `text-[10px]`–`text-[11px]`, `font-bold`,
  `tracking-eyebrow` (`0.16em`).
- Body: `text-sm`–`text-base`, `leading-relaxed`, max width `54–58ch`.

Rules
- Headlines are two-tone: grotesque uppercase in ink/paper + one Fraunces
  light phrase in vermilion (`SectionHeading`, `HeroSection`, footer).
- Fluid sizes use `clamp()`; minimums must fit a 320px viewport.
- Never set `whitespace-nowrap` on a headline; use `text-balance`.
- `--font-cabinet` is kept as an alias of `--font-bricolage` for legacy
  component CSS (`fan-deck`, `glass-folder`, `process-stepper`).

## 4. Layout

- Content width: `max-w-[1360px]` (nav `1500px`), inset `px-4 sm:px-6 lg:px-8`.
- Sections: `py-24 md:py-36`, separated by hairline `border-border-surface`.
- Background: fixed `180px` folio grid (`GridVignetteBackground`) plus
  crosshair marks (`folio-crosshairs`); hero/footer carry their own grid and
  orbital arcs.
- Radii: cards `19.2px` (`rounded-[19px]`), controls/buttons `10px`,
  small tags `8px`, pills/steps `999px` only where circular.
- Grids degrade 4 → 2 → 1.

## 5. Motion

- Curve: `cubic-bezier(0.16, 1, 0.3, 1)` (`ease-editorial`); durations
  0.2s–0.7s.
- Hero content enters via CSS keyframes (`.hero-enter`), so the resting copy
  is server-rendered readable. `KineticGrid` provides cursor-reactive
  linework and renders a static frame under reduced motion.
- Every animation must respect `prefers-reduced-motion`.

## 6. Components

- `.btn-primary` — vermilion fill, `#16141B` label, 46px min height, 10px
  radius, uppercase `11.5px` bold tracked, slight lift + glow on hover.
- `.btn-secondary` — transparent, ink-tinted border, 10px radius, fills with
  6% ink on hover.
- `.nav-glass` — fixed top bar; transparent over the night hero, frosted
  surface once scrolled.
- `.night-surface` — token scope for night covers (background `#0E0D12`).
- `SectionHeading` — vermilion rule + kicker, display headline with
  `serif-accent`, optional lead; centered or left aligned.
- Focus ring: `2px solid var(--accent)` with 2px offset on `:focus-visible`.
- Skip link, command palette (`cmdk`), PWA install prompt inherit the tokens.

## 7. Hero & footer contracts

- **Hero** (`src/components/sections/hero-section.tsx`): `#hero` is a
  `.night-surface` containing `KineticGrid` (canvas + interactive grid),
  folio grid/crosshairs, orbital SVG arcs, centered kicker, two-line mixed
  headline (“Quiet Luxury, Engineered / Beyond the Obvious.”), Fraunces
  lead, primary/secondary CTAs, three-item meta strip, and a bottom status
  rule.
- **Footer** (`src/components/footer.tsx`): `.night-surface` folio grid,
  mixed display CTA (“Let’s build something deliberate.”), email/copy
  actions, directory + channels columns, status chip, and bottom bar with
  brand, edition line, install prompt, and back-to-top.
- **Navigation** (`src/components/navigation.tsx`): fixed full-width bar;
  on the cover routes before scroll it borrows `.night-surface` tokens with a
  transparent background, then switches to `nav-glass`. Center column holds
  the uppercase index with a tracked tagline; right side holds search, theme
  toggle, handle, résumé, and the vermilion Contact CTA. Mobile opens a
  full-screen night drawer with indexed Fraunces links and focus trapping.
