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

- `astro.config.mjs` - `output: "static"`, MDX, the Markdown pipeline, and redirects (including old PocketBase URLs, read from each entry's `legacyId`)
- `src/content.config.ts` - the `notes` and `projects` collections and their frontmatter schema
- `src/content/notes/<slug>/index.mdx`, `src/content/projects/<slug>/index.mdx` - content. The folder name is the URL slug. Each folder holds its own `thumbnail.*` and any images the entry uses
- `src/lib/content.ts` - `getNotes()`, `getProjects()` (newest first, drafts hidden in production), `formatDate()`
- `src/lib/wordlinks.ts` + `src/data/wordlinks.json` - rehype plugin that links tech names in prose to their homepage
- `src/data/tags.json` - colour and icon for each post tag. `src/data/experience.json` and `skills.json` feed the homepage
- `public/icons/` - tag and tech icons, stored locally (do not hotlink icon APIs). `public/media/` - video
- `src/layouts/Base.astro` - page shell: meta and link-preview tags, skip link, navbar, and the one script that drives the panel glow, title glitch and status-bar clock
- `src/components/Panel.astro` - the bordered box with a title tab that everything sits in. Server-rendered; works without JavaScript
- `src/components/Article.astro` - body of a note or project page; passes the MDX components (`mdx/Gallery.astro`, `mdx/Video.astro`) to the content
- `src/components/navbar.astro` (tmux status bar), `Prompt.astro`, `Tag.astro`, `postCard.astro` (listing tile)
- `src/lib/headings.ts` - rehype plugin that moves headings in a post down one level, so the post title is the only h1
- `src/styles/global.css` (theme tokens, navbar, panel, tag, card, hero), `blog.css` (rendered article)

**Routing**:
- `/` - Homepage: neofetch-style welcome, experience log, skills tree
- `/blog/` - Notes listing
- `/projects/` - Projects listing
- `/post/<slug>/` - A note
- `/project/<slug>/` - A project, with related notes (notes tagged with the project's `postTag`)
- `404.html` - one static page for every missing URL; the path in its prompt is filled in client-side

Everything must stay prerenderable. Do not add an adapter, middleware, API routes or anything that reads the request at render time. GitHub Pages cannot set response headers either.

## Design System

A terminal look in Catppuccin Mocha. This is the design Shlok wants; a minimal "binary fluid" redesign was tried in late 2026 and rejected.

- One typeface: CaskaydiaCove Nerd Font (`public/fonts/CaskCov.woff2`) for everything
- Dark `crust` page with the tiled `TileBG.webp` pattern. Each page is ONE terminal window (`Panel`, with the path in its title tab). Never put a panel or boxed card inside another
- Inside the window the page reads as a shell session: a `Prompt` line is the section heading (give it a plain-English `label`), and its output follows. Experience is a `.log` rail, skills a `.tree`, listings a `.tile-grid`
- Navigation is a tmux status bar (`navbar.astro`): session name, numbered windows, `*` on the current one
- The accent is always purple (Catppuccin mauve, `--accent`). It colours the status bar, art, titles and hover states. It used to be random per visit; Shlok removed that. Skill chips and listing tiles carry their own colour
- Font sizes come from the `--fs-*` scale in `global.css`. Nothing goes below 13px
- Keep utility names from the Catppuccin palette (`bg-mantle`, `text-subtext0`, ...), defined in `@theme` in `global.css`

## Accessibility and recruiters

Both are requirements, and `tests/e2e` enforces them:

- `accessibility.spec.ts` runs axe on every page at desktop and phone size, measures WCAG AA contrast directly (axe cannot see through the tiled background), and checks heading order, the skip link, focus rings and reduced motion
- `text.spec.ts` checks minimum font size and that nothing overflows from 320px to 1920px and at 200% font size
- Terminal decoration (prompts, `0:` window numbers, glitching titles) is `aria-hidden`; the real name goes in an `sr-only` span beside it. Do not put `aria-label` on plain `p`/`div`/`span`
- The first screen of the homepage must show name, role, resume and contact links without scrolling (`homepage.spec.ts`). The resume is linked from the status bar on every page

## Deployment

Push to `main`. `.github/workflows/cicd.yaml` runs unit tests, builds, runs Playwright against the build, then deploys `dist/` to GitHub Pages. `public/CNAME` sets the custom domain; Cloudflare DNS points `shlokbhakta.dev` at `shlok-bhakta.github.io`.

## Writing

Site copy and notes are in Shlok's own voice. No em dashes, no marketing phrasing.

## Posts and projects are human-written only

Everything under `src/content/` (blog posts and project pages) is Shlok's own writing. Do not write, rewrite, reword, add, remove or hide entries there, even when asked to "update the projects" or "clean up the copy": those requests mean the homepage (`src/pages/index.astro`, `src/data/experience.json`, `src/data/skills.json`). Format-only changes needed to keep a page building (such as swapping an HTML tag for an MDX component) are fine. If a test fails because of something in a post, change the test, not the post.
