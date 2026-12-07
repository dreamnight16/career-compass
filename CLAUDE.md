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
- `src/app/main/page.tsx` — Main app shell: staged Ink rail + module content
- `src/components/layout/AppSidebar.tsx` — staged navigation rail (4 stages + optional coach)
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

## Design System — DNDL 2.0 (DreamNight Design Language)

The product uses DNDL 2.0 (implementation 2.0.0, upstream `72b8eb4`). Read
`docs/design-process/dndl-adoption.md` for how it is wired in, and
`public/vendor/dndl/VERSION` for the pinned source.

- Token source of truth: `public/vendor/dndl/tokens.json`. The token block in
  `public/vendor/dndl/css/dndl.css` is generated from it. **Vendored files are byte-identical
  to upstream — never edit values in place.**
- `src/app/layout.tsx` loads `css/dndl.css` and mounts `DndlRuntime`; the document uses
  `data-product="lab"` (the documented light palette). `js/dndl.js` only drives reveal,
  stagger and spatial motion.
- `src/app/globals.css` maps shadcn semantic variables onto `--sys-*` and defines the
  product-local `--cc-*` / `.cc-*` layer. Do not redefine brand primitives there.
- Use semantic tokens (`bg-background`, `text-foreground`, `border-border`) first. The
  Tailwind `dn-*` aliases map to 2.0 reference tokens for the modules that still use them.

Rules that are easy to get wrong:

- **Tailwind v3 silently drops opacity modifiers on `var()` colours.** `bg-primary/10`
  and `text-muted-foreground/40` generate *nothing*. Use full-strength tokens, or the
  `.cc-tint-*` classes for tints.
- Text on the Ink field uses `text-[var(--cc-on-ink)]`; text on a brand colour field uses
  `text-[var(--ref-ink)]`. Never `text-white`.
- `text-muted-foreground` maps to `--sys-muted`; it is the only secondary text colour for
  small text. Do not reach for raw reference tokens to dim text.
- Shape follows the `--shape-*` scale. Product surfaces use `.d-card` / `.d-panel`;
  `rounded-full` is only for avatars, dots and status marks.
- No gradients, glass, blur, inner highlights or acrylic. Surfaces are solid; shadows use
  `--elev-*` only to explain elevation.
- Entrance motion comes from DNDL reveal/stagger and runs once; do not replay it on data
  refresh and do not add decorative infinite motion. Respect reduced-motion.
- Never fabricate dynamic data. Static values must be labelled as static.
