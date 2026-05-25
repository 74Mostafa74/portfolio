# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server at http://localhost:3000
npm run build    # Production build
npm run start    # Run production server
npm run lint     # Run ESLint
```

No test runner is configured.

## Stack

- **Next.js 15 (App Router)** + **React 19** + **TypeScript 5**
- **Tailwind CSS v4** — uses `@tailwindcss/postcss`, no `tailwind.config.js`
- **GSAP 3** — all animations; use `gsap.matchMedia()` for responsive tweens
- **Three.js + React Three Fiber + Drei** — included but not yet used
- Path alias: `@/*` → `src/*`

## Architecture

Single-page portfolio. All source lives in `src/`.

**`src/app/`** — Next.js App Router root. `layout.tsx` loads fonts and sets `data-theme="light"` on `<html>`. `page.tsx` composes the four layout components in order: `Nav → Menu → Hero → BottomBar`.

**`src/components/`** — All UI components are Client Components (`"use client"`). GSAP animations are initialized in `useEffect` / `useLayoutEffect` with refs.

**Design tokens** are defined in `src/app/globals.css` as Tailwind `@theme` variables and mirrored as CSS custom properties. The token system covers:
- Colors: `--color-bg`, `--color-ink`, `--color-accent` (#e2502b orange)
- Spacing: 4pt grid `--space-{s1–s11}` (4px–192px)
- Motion: `--duration-{fast/base/slow/reveal}` + named easing curves
- Radii and shadows

**Theming** is toggled by swapping `data-theme` on `<html>` — light/dark token values are scoped to `[data-theme]` selectors in `globals.css`.

**Typography** uses four Google Fonts (loaded as CSS variables in `layout.tsx`) plus a local `Mixtape Extra Condensed` font declared in `globals.css`:
- `--font-serif` — Instrument Serif (display)
- `--font-sans` — Inter Tight (body/UI)
- `--font-mono` — JetBrains Mono
- `--font-condensed` — Barlow Condensed / Mixtape Extra Condensed (hero headlines)

## Styling conventions

- **No inline `style` props** — all styling goes in `className` (Tailwind utilities) or named CSS classes in `globals.css`. The only exception is a value that is computed at runtime from JavaScript (e.g. a track width derived from an array length); even then, minimize it to a single property.
- **Tailwind v4 canonical syntax** — use `(--var)` shorthand for CSS variables (`shadow-(--shadow-lg)`, `bg-(--bg)`) and ratio syntax for aspects (`aspect-16/10`). Avoid the `[var(--x)]` bracket form when the `(--x)` form works.
- **Component-scoped CSS classes** — when a component needs repeated or complex styles (multi-property combos, pseudo-selectors, `color-mix()`), define named classes in the `/* ---- Component ---- */` section at the bottom of `globals.css` instead of duplicating Tailwind utilities inline.
- **Dynamic state via `data-*` attributes** — for states driven by React state (active/inactive, visible/hidden), add `data-active={bool}` (or similar) to the element and target it in CSS with `[data-active="true"]`. Avoids mixing inline styles with className for toggled values.
- **Design tokens first** — always reach for a token (`--shadow-lg`, `--dur-base`, `--pad-page`, etc.) before a magic number. If the value recurs more than twice, add it as a token in `globals.css`.

## Animation conventions

- GSAP is the only animation library — do not introduce CSS keyframes or Framer Motion.
- Use `gsap.matchMedia()` for breakpoint-specific tweens (see `Menu.tsx` for reference).
- Text reveal pattern: `yPercent: 105 → 0` on a wrapper with `overflow-hidden`.
- Hover animations: set `paused: true` and call `.play()` / `.reverse()` in mouse event handlers.
