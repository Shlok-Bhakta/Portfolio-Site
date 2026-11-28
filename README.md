# Shlok Bhakta's website

[shlokbhakta.dev](https://shlokbhakta.dev/)

My portfolio, notes and projects. It is a static Astro site. GitHub Actions builds it on every push to `main` and publishes it to GitHub Pages. There is no server and no database.

## Run it

You need [Bun](https://bun.sh).

```bash
bun install
bun run dev        # http://localhost:4321
bun run build      # typecheck, then write the site to dist/
bun run preview    # serve dist/
```

## Write a note

Make a folder in `src/content/notes/`. The folder name becomes the URL, so `src/content/notes/my-new-thing/` is published at `/post/my-new-thing/`.

Put two files in it:

- `index.md`, the note itself
- `thumbnail.png` (or `.jpg`, `.webp`), the image on the card and at the top of the note

`index.md` starts with this block:

```md
---
title: "My new thing"
date: 2026-11-28
thumbnail: ./thumbnail.png
tags: ["HomeLab", "Docker"]
---

The note, in Markdown.
```

Add `draft: true` to keep a note out of the published site while you work on it. It still shows up in `bun run dev`.

Projects work the same way in `src/content/projects/` and are published at `/project/<folder>/`. A project can also set `postTag: "Website"`. Every note tagged `Website` then appears under that project as related.

### Images and video in a note

For an image, drop the file in the note's folder and link it with a relative path. Astro resizes it during the build.

```md
![the new drive](./drive.jpg)
```

Video and anything you reference from raw HTML go in `public/media/` and are linked as `/media/<file>`.

### Tech links

Names like Svelte or Docker turn into links to their homepage, and take their brand colour on hover. The list is `src/data/wordlinks.json`. Add a word there to link it everywhere.

## Tests

```bash
bun run test                               # unit tests
bun run build && bunx playwright test      # browser tests against dist/
```

## Deploy

Push to `main`. `.github/workflows/cicd.yaml` runs the tests, builds the site and deploys it to GitHub Pages. `public/CNAME` holds the custom domain. Cloudflare DNS points `shlokbhakta.dev` at `shlok-bhakta.github.io`.
