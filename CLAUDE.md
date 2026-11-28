# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is Shlok Bhakta's personal portfolio website. It is a fully static Astro site styled with Tailwind CSS. Notes and projects are Markdown files in the repo, rendered at build time. GitHub Actions deploys the build to GitHub Pages at shlokbhakta.dev. There is no backend: PocketBase, the SSR server, the Svelte blog editor and the Docker image were removed in November 2026.

## Development Commands

- `bun run dev` - Start development server
- `bun run build` - Typecheck (`astro check`) and build the static site into `dist/`
- `bun run preview` - Serve `dist/` locally
- `bun run check` - Typecheck the project
- `bun run test` - Unit tests (`tests/unit`)
- `bunx playwright test` (or `bun run test:e2e`) - Browser tests against `dist/` (run `bun run build` first)

Scripts run Astro under Bun (`bunx --bun astro`), so no Node install is needed.

## Architecture

- `astro.config.mjs` - `output: "static"`, the Markdown pipeline, and redirects (including old PocketBase URLs, read from each entry's `legacyId`)
- `src/content.config.ts` - the `notes` and `projects` collections and their frontmatter schema
- `src/content/notes/<slug>/index.md`, `src/content/projects/<slug>/index.md` - content. The folder name is the URL slug. Each folder holds its own `thumbnail.*`
- `src/lib/content.ts` - `getNotes()`, `getProjects()` (newest first, drafts hidden in production), `formatDate()`
- `src/lib/wordlinks.ts` + `src/data/wordlinks.json` - rehype plugin that links tech names in prose to their homepage
- `public/media/` - video and images referenced from raw HTML inside Markdown
- `/src/layouts/Base.astro` - Shared page shell: fonts, meta, nav, footer, per-visit accent colour, scroll reveals
- `/src/components/` - `homepage/BinaryFluid.astro` (canvas "binary fluid", used on the homepage hero and 404), `navbar.astro`, `footer.astro`, `postCard.astro`
- `/src/lib/accent.ts` - Catppuccin accent palette. An inline script in `Base.astro` picks one per visit in the browser and keeps it in an `accent` cookie
- `/src/styles/` - `global.css` (tokens + shared chrome), `homepage.css`, `collection.css`, `blog.css` (article body)

**Routing**:
- `/` - Homepage: binary-fluid hero, experience, hackathons, personal projects (from `src/data/experience.json`)
- `/blog/` - Notes listing
- `/projects/` - Projects archive
- `/post/<slug>/` - A note
- `/project/<slug>/` - A project, with related notes (notes tagged with the project's `postTag`)
- `404.html` - one static page for every missing URL; the path in its prompt is filled in client-side

Everything must stay prerenderable. Do not add an adapter, middleware, API routes or anything that reads the request at render time. GitHub Pages cannot set response headers either.

## Design System

Minimal dark layout with a terminal flavour:
- Colors: near-black `--ink` background, `--paper` text, one Catppuccin `--accent` per visit (footer dot cycles it)
- Type: Inter Variable (headings/body), Instrument Serif italic (display titles, accents), CaskaydiaCove mono (labels, prompts)
- Keep subtext to a minimum: big titles, short mono meta, no paragraphs of description on listing pages
- Shared classes in `global.css`: `.pill`, `.display-title` (serif italic title with a mono `<sup>` count), `.it`, `.reveal`
- Tailwind's Catppuccin utility names still exist (neutrals retuned to the palette above); avoid naming custom classes after Tailwind utilities (e.g. `outline`)

## Deployment

Push to `main`. `.github/workflows/cicd.yaml` runs unit tests, builds, runs Playwright against the build, then deploys `dist/` to GitHub Pages. `public/CNAME` sets the custom domain; Cloudflare DNS points `shlokbhakta.dev` at `shlok-bhakta.github.io`.

## Writing

Site copy and notes are in Shlok's own voice. No em dashes, no marketing phrasing.
