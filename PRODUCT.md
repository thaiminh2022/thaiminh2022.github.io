# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary readers (inferred from repo content and author profile):
- Developers, game-dev peers, and classmates reading technical devlogs (such as Godot 4 procedural generation, shaders, and architecture notes) and learning from practical code snippets and screenshots.
- Recruiters, collaborators, or curious visitors checking out Hồ Quốc Thái's (Thaiminh2022) background, projects, tech stack, and contact channels.

## Product Purpose

A fast, static personal blog and profile site hosted on GitHub Pages (`https://thaiminh2022.github.io`) where Hồ Quốc Thái shares game-development devlogs, technical experiments, and personal updates, with effortless reading, navigation, and client-side search.

## Positioning

Authentic, playful, engineer-first devlogs by a third-year Software Development student from Vietnam focused on 3D game development (Godot, Bevy, C++/DirectX), pairing honest failure-to-fix storytelling and real screenshots with deep-dive collapsible shader/architecture notes.

## Operating Context

- Built with Astro 7 (Content Layer API), Tailwind CSS v4, React 19 (search dialog), and Fuse.js v7.
- Deployed via GitHub Actions to GitHub Pages on pushes to `master`.
- Content authored as Markdown files under `src/content/blog/` with Astro-optimized images under `src/assets/`.
- Surface mode: **Read** (calm editorial reading experience for articles, listings, and personal bio).

## Capabilities and Constraints

- Static site generation only (no server backend).
- Must support full Vietnamese diacritics (`Hồ Quốc Thái`) and Traditional Chinese (`繁體中文`).
- Must preserve both light and dark themes with zero flash of unstyled/wrong theme (FOUC) and remember the user's preference in `localStorage`.
- Client-side fuzzy search over post titles, descriptions, tags, slugs, and authors.
- Keep existing personal facts, Steam links, socials (GitHub, LinkedIn, Steam, school email `24521594@gm.uit.edu.vn`, main email `hoquocthai.hungbien+blog@gmail.com`, Discord `thaiminh2022`), and the `"Very cool"` footer vibe intact.

## Brand Commitments

- Name / handle: `Hồ Quốc Thái` / `Thaiminh2022`.
- Committed palette: **Rosé Pine Dawn** (light mode) and **Rosé Pine Moon** (dark mode).
- Tone: Friendly, self-deprecating, concise, developer-focused.
- Existing posts under `src/content/blog/` including `about-me.md`, `cauldron-master-devlog-1.md`, `updating-my-blog-theme-pt1.md`, and `updating-my-blog-theme-pt2.md`.

## Evidence on Hand

- `src/content/blog/cauldron-master-devlog-1.md` and 7 screenshots in `src/assets/cauldron-master-devlog-1/`.
- `src/content/blog/about-me.md` with computed GitHub repository tech stack and external profile/stat badges.
- `src/content/blog/updating-my-blog-theme-pt1.md` and `updating-my-blog-theme-pt2.md`.
- Do not fabricate metrics, testimonials, or additional blog posts.

## Product Principles

1. **Reading comfort first:** Calm, high-contrast prose at a comfortable measure beats decorative chrome.
2. **Code and screenshots shine:** Devlog screenshots, captions, collapsible deep-dives, and syntax-highlighted shaders deserve first-class presentation.
3. **Clear wayfinding:** Readers should always know where they are, what headings exist in a long post, and what to read next.
4. **Lightweight & accessible:** Self-hosted fonts, crisp inline SVG icons, keyboard-first search (`⌘K`), and WCAG AA contrast across both themes.

## Accessibility & Inclusion

- Target WCAG AA contrast (≥4.5:1 for body text, ≥3:1 for large headings/UI) on every surface in both light and dark themes.
- Full keyboard navigation: skip link, visible focus rings, `⌘K`/`Ctrl+K` search dialog, `Escape` closing for modals/lightboxes, and proper `aria-*` attributes.
- Respect `prefers-reduced-motion` while preserving clear state transitions.
