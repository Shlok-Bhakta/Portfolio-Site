import { existsSync, readdirSync, readFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import rehypeShiftHeadings from "./src/lib/headings";
import rehypeWordLinks from "./src/lib/wordlinks";

// Posts and projects used to live in PocketBase at /post/<record id> and
// /project/<record id>-<Title>. Entries migrated from there keep a `legacyId`
// in their frontmatter so those old links still land on the right page.
function legacyRedirects() {
  const redirects = {};
  for (const [collection, route] of [["notes", "post"], ["projects", "project"]]) {
    const root = new URL(`./src/content/${collection}/`, import.meta.url);
    for (const slug of readdirSync(root)) {
      const file = [".mdx", ".md"].map((ext) => new URL(`${slug}/index${ext}`, root)).find((url) => existsSync(url));
      if (!file) continue;
      const frontmatter = readFileSync(file, "utf8").split("\n---")[0];
      const id = frontmatter.match(/^legacyId: (\S+)$/m)?.[1];
      const title = frontmatter.match(/^title: "?(.+?)"?$/m)?.[1];
      // drafts are not published, so there is nothing to redirect to
      if (!id || /^draft: true$/m.test(frontmatter)) continue;
      redirects[route === "post" ? `/post/${id}` : `/project/${id}-${title}`] = `/${route}/${slug}/`;
    }
  }
  return redirects;
}

// https://astro.build/config
export default defineConfig({
  site: "https://shlokbhakta.dev",
  output: "static",
  trailingSlash: "ignore",
  integrations: [mdx()],
  redirects: {
    "/contact": "/",
    ...legacyRedirects(),
  },
  markdown: {
    // Posts are written plainly: keep straight quotes and "--" as typed.
    processor: unified({ smartypants: false, rehypePlugins: [rehypeShiftHeadings, rehypeWordLinks] }),
    shikiConfig: { theme: "catppuccin-mocha" },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
