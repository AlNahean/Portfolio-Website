# AGENTS.md

Guidance for AI coding agents working in this repository.

## Stack
- **Framework:** Next.js 16.5.3 (App Router, Turbopack)
- **React:** 19.1
- **Package Manager:** `bun` (`bun.lock`)
- **Styling:** Tailwind CSS v4, shadcn/ui, Radix UI
- **Content / Docs:** Fumadocs (`fumadocs-core`, `fumadocs-mdx`, `fumadocs-ui`) under `content/`
- **Database:** Prisma (`prisma/schema.prisma`)

## Commands
- `bun run dev` — Start development server (Turbopack)
- `bun run build` — Generate Prisma client and run production build
- `bun run start` — Start production server
- `bun run lint` — Run ESLint
- `bun run build:registry` — Rebuild component registry (`public/r/*.json`)

## Project Layout
- `src/app/(main)/` — Main portfolio routes (`/`, `/blog`, `/projects`, `/docs`, `/blocks`, `/components`, `/rag`, `/guides`, `/publications`, etc.)
- `src/app/(view)/view/[name]/` — Isolated block preview pages (loaded in iframes on `/blocks`)
- `src/components/` — Shared UI components (`block-viewer.tsx`, `component-preview.tsx`, `site-header.tsx`, `site-footer.tsx`)
- `src/components/sections/` — Home page sections (`publications.tsx`, etc.)
- `src/registry/` — Component registry definitions and demos
- `content/` — MDX content sources for blog, docs, guides, RAG, projects, case studies, reflections, publications

## Next.js 16 Conventions
- `generateImageMetadata` **must** return objects with an `id` property (e.g. `id: "default"`).
- Do not use the removed `eslint` key in `next.config.ts`.
- Keep heavy/3D components (Three.js, Rapier) gated behind `IntersectionObserver`, `React.Suspense`, and fixed-height skeleton loaders to avoid TBT spikes and CLS.
- Use `loading="lazy"` on preview iframes and `priority` + `fetchPriority="high"` on above-the-fold hero images.
- Keep `<Analytics />` and `<GoogleAnalytics />` gated behind `process.env.VERCEL === "1"` so local builds stay free of 404s and extra main-thread JS.
- Never use emojis in UI components, code, comments, commit messages, or copy. Use `lucide-react` icons instead.

## Browser Log Forwarding
- `logging.browserToTerminal` is enabled in `next.config.ts` so client-side console logs and errors appear directly in the dev server terminal.

## Agent Browser (`agent-browser`)
- Installed as a dev dependency (`agent-browser@0.45.1`) for headless browser testing and verification by AI agents.
- Quick start: `bunx agent-browser skills get core`
- Common workflow:
  - `bunx agent-browser open http://localhost:3000`
  - `bunx agent-browser snapshot` (returns compact accessibility tree with `@e1`, `@e2` refs)
  - `bunx agent-browser click @e1` / `bunx agent-browser screenshot`
  - `bunx agent-browser console` / `bunx agent-browser errors` / `bunx agent-browser vitals`
  - `bunx agent-browser close`


<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
