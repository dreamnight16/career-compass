# 歧点 — Project Context for AI Assistants

## What This Is
A career planning tool for Chinese university students. Helps students see the real costs and tradeoffs of each path so they can make their own decisions.

## Core Philosophy (NON-NEGOTIABLE)
- **H-I-P**: AI never says "你应该选X". It presents tradeoffs: "A has X salary but Y hours, B has W salary but Z freedom — which matters more to you?"
- **Role Card**: 8-dimension progressive profile building. Never recommend before 6/8 dimensions filled.
- **Data traceability**: Every AI claim must reference a source the user can verify.
- **Don't copy data, index where to find it**: The resource library links to authoritative sources, not our copies.

## Tech Stack
- Next.js 14 App Router + TypeScript strict
- Tailwind CSS (DNDL tokens mapped to shadcn semantic variables)
- Claude API (Anthropic) / DeepSeek for chat
- Python knowledge crawler for data collection

## Key Files
- `src/app/page.tsx` — Landing page: hero with a real data snapshot + the four-stage board
- `src/components/landing/FeatureGrid.tsx` — 四段路歧路板 (stages × module entries, real counts)
- `src/data/catalog.ts` — real numbers shown on the landing page (computed from the data files)
- `src/app/main/page.tsx` — Main app shell: d3-rail + d3-topbar + content router
- `src/components/layout/AppSidebar.tsx` — navigation rail (8 module routes, shared index)
- `src/components/chat/ChatInterface.tsx` — Main coaching chat
- `src/components/chat/ProfileCard.tsx` — 8-dimension role card
- `src/components/chat/ResourceBrowser.tsx` — Full-page resource directory (310+ links)
- `src/lib/rag.ts` — RAG retrieval + system prompt
- `src/lib/planner.ts` — Route generation from profile
- `src/lib/data-store.ts` — Unified data loading from public/data/*.json
- `src/data/resources.ts` — 310+ curated resource links (29 categories)
- `src/data/knowledge/` — Atomic knowledge facts (7 dimensions)

## Commands
```bash
npm run dev        # Development server
npm run build      # Production build
npm run typecheck  # tsc --noEmit
npm run test       # vitest
```

## Design System — DNDL 3.0 (Precision Paper)

The product uses DNDL 3.0 (fixed layer from dreamnight-design `dndl-3.0.0-rc.1`).
Read `docs/design-process/dndl-adoption.md` for the wiring, `docs/DNDL-DECISIONS.md`
for every deviation, and `public/vendor/dndl3/tokens.css` for the values.

- Fixed layer: `public/vendor/dndl3/tokens.css`, `public/vendor/dndl3/dndl.css`,
  `public/vendor/dndl3/js/dndl.js` and `public/vendor/dndl3/assets/fonts` are copied
  byte-identical from upstream. **Never edit values in place.**
- Three layers: `tokens.css` holds values, `dndl.css` holds implementation, the upstream
  SPEC holds the rules. The product only sets `data-theme` / `data-density` and writes
  its own `.cc-*` layout classes.
- `src/app/layout.tsx` loads `tokens.css` and `dndl.css`, sets `data-theme="paper"` and
  mounts `DndlRuntime`; `js/dndl.js` drives reveal, motion and `[data-theme-toggle]`
  (persisted in `localStorage` under `dndl-theme`).
- Component markup is copied from `pages/components.html` (`d3-btn`, `d3-field`,
  `d3-table`, `d3-dialog`, ...). Do not fork component CSS or its radius, height or type.
- Tailwind aliases live in `tailwind.config.ts`: semantic colours map to `--d3-*`,
  `dn-*` maps to `--d3-accent-1..8`, `borderRadius` is forced to `0`.

Rules that are easy to get wrong:

- **Tailwind v3 silently drops opacity modifiers on `var()` colours.** `bg-primary/10`
  generates *nothing*. Use full-strength tokens, or the `.cc-tint-*` classes for tints.
- Page CSS never writes hex colours. Brand chips and charts are the only exception.
- Four font roles: serif display, sans body/controls, narrow numerals, mono technical text.
- Signal (`--d3-signal`) marks state and action only; keep it under 10% of any screen.
  Use `.cc-ink` / `.d3-ink-field` for large dark blocks instead of a signal field.
- Control heights are 28 / 32 / 40 / 48 only; navigation hit targets are at least 44px
  (`--d3-target-min`).
- Focus must stay visible; dialogs and menus close on Esc and return focus to the trigger.
- Status never relies on colour alone. Static data is labelled as static — never fabricate
  live state, timestamps or progress.
