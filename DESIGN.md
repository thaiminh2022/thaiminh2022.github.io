# Design System

## Aesthetic Direction

High-contrast editorial **Rosé Pine** — a crisp, high-craft technical blog and game dev portfolio honoring the author's **Rosé Pine Dawn** (light) and **Rosé Pine Main** (dark) color identity, tuned for strong contrast, clear borders, and effortless scanning.

## Color System (High-Contrast WCAG AAA-Grade)

### Light — Rosé Pine Dawn (High Contrast)

| Token | Hex | Role |
|---|---|---|
| `--color-base-light` | `#f8f6f2` | Page ground |
| `--color-surface-light` | `#ffffff` | Cards, dialog, code blocks |
| `--color-overlay-light` | `#ede9e3` | Inline code, blockquotes, subtle bands |
| `--color-highlight-low-light` | `#f0ece6` | Soft hover tint |
| `--color-highlight-med-light` | `#c9c3bc` | Crisp hairline borders, dividers |
| `--color-highlight-high-light` | `#948d9e` | Stronger hover/active borders |
| `--color-text-light` | `#1e1b2e` | Primary body copy (~15.4:1 on base) |
| `--color-subtle-light` | `#433e5c` | Descriptions, metadata, captions (~9.2:1 on base) |
| `--color-muted-light` | `#524d6d` | Secondary labels (~7.4:1 on base) |
| `--color-love-light` | `#9b1c47` | Primary CTA, active accent (~9.1:1 on base) |
| `--color-gold-light` | `#7c4700` | Stack badge accent (~7.2:1 on base) |
| `--color-rose-light` | `#962d2a` | Brand name highlight (~8.2:1 on base) |
| `--color-pine-light` | `#15526b` | Primary links, focus rings (~7.8:1 on base) |
| `--color-foam-light` | `#165a66` | Secondary accent (~7.2:1 on base) |
| `--color-iris-light` | `#54357a` | Heading markers, tag chips (~8.8:1 on base) |

### Dark — Rosé Pine Main (High Contrast)

| Token | Hex | Role |
|---|---|---|
| `--color-base-dark` | `#14121f` | Page ground |
| `--color-surface-dark` | `#1c1a2b` | Cards, dialog, code blocks |
| `--color-overlay-dark` | `#27243b` | Inline code, blockquotes, subtle bands |
| `--color-highlight-low-dark` | `#221f33` | Soft hover tint |
| `--color-highlight-med-dark` | `#3e3a59` | Crisp visible borders, dividers |
| `--color-highlight-high-dark` | `#635d88` | Stronger hover/active borders |
| `--color-text-dark` | `#f5f3ff` | Primary body copy (~16.5:1 on base) |
| `--color-subtle-dark` | `#c4c0dc` | Descriptions, metadata, captions (~10.1:1 on base) |
| `--color-muted-dark` | `#aba6c7` | Secondary labels (~7.6:1 on base) |
| `--color-love-dark` | `#ff7a9f` | Accent highlight |
| `--color-gold-dark` | `#ffd089` | Stack badge accent |
| `--color-rose-dark` | `#ffb0ac` | Primary CTA, brand accent, progress bar |
| `--color-pine-dark` | `#6bc4e8` | Secondary accent |
| `--color-foam-dark` | `#a9e2eb` | Primary links, focus rings |
| `--color-iris-dark` | `#d4b8ff` | Heading markers, tag chips |

## Typography (Self-Hosted via `@fontsource`)

| Role | Family | Weights | Usage |
|---|---|---|---|
| Display / Headings | `Bricolage Grotesque` | 600, 700, 800 | Site title, page headings, post titles, section headings (`text-wrap: balance`) |
| Reading Body | `IBM Plex Sans` | 400, 400i, 500, 600, 700 | Prose (`17px` / `1.0625rem`, `1.78` light / `1.82` dark line height, `max-width: 65ch`) |
| Code / Metadata | `JetBrains Mono` | 400, 500, 600 | Shiki code blocks, inline `code`, dates (`tabular-nums`), `#tags`, `<kbd>` shortcuts |

## Layout & Navigation

- **Primary nav:** `Home`, `Games` (`/games`), `Blog` (`/blog`), `Tags` (`/tags`), `About` (`/blog/about-me`), plus `Search ⌘K` and theme toggle.
- **Standard shell (`MainLayout`):** `max-w-4xl`, generous horizontal padding (`px-5 sm:px-8`), canonical URL + OpenGraph/Twitter meta tags.
- **Article shell (`BlogLayout`):** `max-w-6xl` with centered two-column desktop grid `xl:grid-cols-[minmax(0,39rem)_15rem]` + `xl:gap-14` for ideal line length (<78 rendered chars) and sticky right `On this page` TOC rail.
- **Portfolio (`src/pages/games.astro`):** Featured `Cauldron Master` card with optimized cover image, playable itch.io games grid, GitHub engine/software projects grid, and grouped Tech Stack list.

## Code Blocks & Media

- **Shiki Dual Themes:** `github-light-high-contrast` (light) and `rose-pine` (dark) with language + Copy header bar.
- **Media:** Full-width rounded screenshots with crisp 1px borders, paired italic captions, and click-to-zoom `<dialog>` lightbox.
