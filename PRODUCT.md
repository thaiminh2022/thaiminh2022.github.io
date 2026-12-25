# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary readers (inferred from repo content and author profile):
- Developers, game-dev peers, and classmates reading technical devlogs (such as Godot 4 procedural generation, shaders, and architecture notes) and playing browser games from `thaiminh2022.itch.io`.
- Recruiters, collaborators, or curious visitors checking out Hồ Quốc Thái's (Thaiminh2022) game dev portfolio, GitHub projects, tech stack, and contact channels.

## Product Purpose

A fast, static personal blog and game dev portfolio hosted on GitHub Pages (`https://thaiminh2022.github.io`) where Hồ Quốc Thái showcases playable games from `thaiminh2022.itch.io`, engine/software repositories, devlogs, and personal updates, with effortless high-contrast reading and client-side search.

## Positioning

Authentic, playful, engineer-first devlogs and playable indie prototypes by a third-year Software Development student at UIT (VNUHCM), Vietnam, focused on 3D game development (Godot, Bevy, C++/DirectX).

## Operating Context

- Built with Astro 7 (Content Layer API), Tailwind CSS v4, React 19 (search dialog), and Fuse.js v7.
- Deployed via GitHub Actions to GitHub Pages on pushes to `master`.
- Content authored as Markdown files under `src/content/blog/` with Astro-optimized images under `src/assets/`.
- Shared portfolio data lives in `src/data/portfolio.ts` and powers both `/` and `/games`.
- Surface mode: **Read** (calm, high-contrast editorial experience for articles, portfolio listings, and personal bio).

## Capabilities and Constraints

- Static site generation only (no server backend).
- Must support full Vietnamese diacritics (`Hồ Quốc Thái`) and Traditional Chinese (`繁體中文`).
- Must preserve both light and dark themes with zero flash of unstyled/wrong theme (FOUC) and remember the user's preference in `localStorage`.
- Client-side fuzzy search over post titles, descriptions, tags, slugs, and authors.
- Keep existing personal facts, `thaiminh2022.itch.io`, Steam links, socials (itch.io, GitHub, LinkedIn, Steam, school email `24521594@gm.uit.edu.vn`, main email `hoquocthai.hungbien+blog@gmail.com`, Discord `thaiminh2022`), and the `"Very cool"` footer vibe intact.

## Brand Commitments

- Name / handle: `Hồ Quốc Thái` / `Thaiminh2022`.
- Committed palette: **High-Contrast Rosé Pine Dawn** (light mode) and **High-Contrast Rosé Pine Main** (dark mode).
- Tone: Friendly, self-deprecating, concise, developer-focused.
- Portfolio URL: `https://thaiminh2022.itch.io`.

## Evidence on Hand

- `src/content/blog/cauldron-master-devlog-1.md` and 7 screenshots in `src/assets/cauldron-master-devlog-1/`.
- Verified itch.io games: `Golden Sickle` (`https://thaiminh2022.itch.io/golden-sickle`) and `The Lost Records of Foxy` (`https://thaiminh2022.itch.io/nhom1-the-lost-records-of-foxy`).
- Verified GitHub repositories: `se102-mario`, `bevy_health_system`, `KitchenChaos2D`, `se104-survey-system`.
- `src/content/blog/about-me.md`, `updating-my-blog-theme-pt1.md`, and `updating-my-blog-theme-pt2.md`.
- Do not fabricate metrics, testimonials, or additional games/posts.

## Product Principles

1. **High-contrast reading comfort first:** Crisp AAA-grade body contrast and calm prose at a readable measure beat muted decoration.
2. **Playable games and code shine:** Showcase `thaiminh2022.itch.io`, devlog screenshots, collapsible deep-dives, and high-contrast syntax-highlighted shaders prominently.
3. **Clear wayfinding & coverage:** Visitors immediately see who the author is, where to play their games, what they build, and how to read or reach out.
4. **Lightweight & accessible:** Self-hosted fonts, crisp inline SVG icons, keyboard-first search (`⌘K`), OpenGraph/canonical metadata, and high contrast across both themes.

## Accessibility & Inclusion

- Target high-contrast readability (WCAG AAA-grade body copy, crisp visible borders) on every surface in both light and dark themes.
- Full keyboard navigation: skip link, visible focus rings, `⌘K`/`Ctrl+K` search dialog, `Escape` closing for modals/lightboxes, and proper `aria-*` attributes.
- Respect `prefers-reduced-motion` while preserving clear state transitions.
