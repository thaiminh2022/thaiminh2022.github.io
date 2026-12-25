# Design System

## Aesthetic Direction

Editorial **Rosé Pine** — a calm, high-craft technical blog and devlog notebook honoring the author's committed **Rosé Pine Dawn** (light) and **Rosé Pine Moon** (dark) color palettes. No generic monochrome SaaS cards, no single-side stripe decorations, no monospace-as-body-copy costume.

## Color System (WCAG AA Verified)

### Light — Rosé Pine Dawn (Refined Foreground Contrast)

| Token | Hex | Role |
|---|---|---|
| `--color-base-light` | `#faf4ed` | Page ground |
| `--color-surface-light` | `#fffaf3` | Cards, dialog, elevated surfaces |
| `--color-overlay-light` | `#f2e9e1` | Inline code, blockquotes, subtle bands |
| `--color-highlight-low-light` | `#f4ede8` | Soft hover tint |
| `--color-highlight-med-light` | `#dfdad9` | Hairline borders, dividers |
| `--color-highlight-high-light` | `#cecacd` | Stronger borders, active outlines |
| `--color-text-light` | `#575279` | Primary body copy (6.8:1 on base) |
| `--color-subtle-light` | `#5e597c` | Dates, metadata, captions (5.9:1 on base, 5.4:1 on overlay) |
| `--color-muted-light` | `#6d688a` | Secondary labels (4.9:1 on base) |
| `--color-love-light` | `#a63d5c` | Active accent, progress bar, hover link (5.5:1 on base) |
| `--color-gold-light` | `#945a0c` | Warm highlight, headings accent (5.2:1 on base, 4.7:1 on overlay) |
| `--color-rose-light` | `#9e4541` | Brand accent (5.6:1 on base) |
| `--color-pine-light` | `#286983` | Primary links, focus rings (5.5:1 on base) |
| `--color-foam-light` | `#2c6d78` | Secondary accent (5.3:1 on base) |
| `--color-iris-light` | `#6b538a` | Heading hash/markers, tag accent (5.9:1 on base) |

### Dark — Rosé Pine Moon

| Token | Hex | Role |
|---|---|---|
| `--color-base-dark` | `#232136` | Page ground |
| `--color-surface-dark` | `#2a273f` | Cards, dialog, elevated surfaces |
| `--color-overlay-dark` | `#393552` | Inline code, blockquotes, subtle bands |
| `--color-highlight-low-dark` | `#2a283e` | Soft hover tint |
| `--color-highlight-med-dark` | `#44415a` | Hairline borders, dividers |
| `--color-highlight-high-dark` | `#56526e` | Stronger borders, active outlines |
| `--color-text-dark` | `#e0def4` | Primary body copy |
| `--color-subtle-dark` | `#a6a2c2` | Dates, metadata, captions |
| `--color-muted-dark` | `#8e8aa8` | Secondary labels |
| `--color-love-dark` | `#eb6f92` | Active accent |
| `--color-gold-dark` | `#f6c177` | Warm highlight |
| `--color-rose-dark` | `#ea9a97` | Brand accent, progress bar |
| `--color-pine-dark` | `#58a6c7` | Focus rings, secondary link |
| `--color-foam-dark` | `#9ccfd8` | Primary links |
| `--color-iris-dark` | `#c4a7e7` | Heading markers, tag accent |

## Typography (Self-Hosted via `@fontsource`)

| Role | Family | Weights | Usage |
|---|---|---|---|
| Display / Headings | `Bricolage Grotesque` | 600, 700, 800 | Site title, page headings, post titles, section headings (`text-wrap: balance`) |
| Reading Body | `IBM Plex Sans` | 400, 400i, 500, 600, 700 | Prose (`17px` / `1.0625rem`, `1.78` line height in light, `1.82` in dark), UI copy (`text-wrap: pretty`) |
| Code / Metadata | `JetBrains Mono` | 400, 500, 600 | Shiki code blocks, inline `code`, dates, reading times (`tabular-nums`), `#tags`, `<kbd>` shortcuts |

All three families include `latin`, `latin-ext`, and `vietnamese` subsets so names like `Hồ Quốc Thái` render natively without fallback shift.

## Layout & Spacing

- **Standard shell (`MainLayout`):** `max-w-4xl`, generous horizontal padding (`px-5 sm:px-8`).
- **Article shell (`BlogLayout`):** `max-w-6xl` with centered two-column desktop grid `xl:grid-cols-[minmax(0,68ch)_15rem]` + `xl:gap-14`:
  - Main reading column capped at `68ch`.
  - Sticky right `On this page` TOC rail (`top-24`) with `IntersectionObserver` active heading tracking.
  - Collapsible inline TOC on `< xl` viewports.
- **Navigation:** Single-row hairline-separated header with active route state, clean Search button (`⌘K`), theme toggle, and accessible mobile menu.
- **Elevation:** Flat editorial hierarchy — borders (`1px highlight-med`) or soft elevation (`shadow-sm` on zoomed screenshots/dialogs/scroll-to-top), never nested card grids.

## Components & Interactive Details

- **Icons:** Crisp inline 24×24 SVG icon set (`src/components/Icon.astro`), zero external icon CDN.
- **Code Blocks:** Shiki dual themes (`rose-pine-dawn` / `rose-pine-moon`), rounded 12px frame, horizontal scroll, one-click Copy button.
- **Media:** Full-width rounded screenshots with subtle hairline border, paired italic captions, and click-to-zoom `<dialog>` lightbox. Shields.io badges and profile GIFs remain inline.
- **Disclosure:** Full-bordered `<details>`/`<summary>` cards with animated rotating chevron for deep-dive technical sections.
- **Search:** Command-palette `<dialog>` triggered via header button or `Cmd+K` / `Ctrl+K`, showing recent posts on empty query and Fuse.js fuzzy matches while typing.
- **Reading Chrome:** 3px top reading progress bar, Previous/Next article footer navigation, and floating scroll-to-top button appearing after 300px scroll.
