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

- `index.mdx`, the note itself
- `thumbnail.png` (or `.jpg`, `.webp`), the image on the card and at the top of the note

`index.mdx` starts with this block:

```mdx
---
title: "My new thing"
date: 2026-11-28
thumbnail: ./thumbnail.png
tags: ["HomeLab", "Docker"]
color: "#abe0e3"
---

The note, in Markdown.
```

`color` is the border of the note's card on the blog page. Add `draft: true` to keep a note out of the published site while you work on it. It still shows up in `bun run dev`.

Projects work the same way in `src/content/projects/` and are published at `/project/<folder>/`. A project can also set `postTag: "Website"`. Every note tagged `Website` then appears under that project as related.

### Tags

A tag's icon and colour come from `src/data/tags.json`. To add a tag, put its icon in `public/icons/tags/` and add an entry. A tag that is not in the file still works, it just shows without an icon.

### Components in a note

Notes are MDX, so you can use components in the middle of the Markdown. Two are available everywhere without an import:

```mdx
<Gallery>

![the new drive](./drive.jpeg)

![the server](./server.jpeg)

</Gallery>

<Video src="/media/demo.mp4" />
```

`Gallery` lays its images out in two columns. `Video` plays a file from `public/media/`. They live in `src/components/mdx/`. To make another one available everywhere, add it to the `components` list in `src/components/Article.astro`. You can also import any `.astro` component at the top of a single note:

```mdx
import Panel from "../../../components/Panel.astro";

<Panel title="note to self">Back up before you repartition.</Panel>
```

React or Svelte components need their integration first (`bunx astro add react`). After that they import the same way, with `client:load` if they need to run in the browser.

Because notes are MDX, a bare `<` or `{` in prose has to be escaped (`\<`, `\{`) or put in backticks.

### Images and video

For an image, drop the file in the note's folder and link it with a relative path. Astro resizes it during the build.

```md
![the new drive](./drive.jpg)
```

Video goes in `public/media/` and is linked as `/media/<file>`.

### Tech links

Names like Svelte or Docker turn into links to their homepage, underlined in the brand's colour. The list is `src/data/wordlinks.json`. Add a word there to link it everywhere.

## Tests

```bash
bun run test                               # unit tests
bun run build && bunx playwright test      # browser tests against dist/, including accessibility and text-size checks
```

## Deploy

Push to `main`. `.github/workflows/cicd.yaml` runs the tests, builds the site and deploys it to GitHub Pages. `public/CNAME` holds the custom domain. Cloudflare DNS points `shlokbhakta.dev` at `shlok-bhakta.github.io`.
