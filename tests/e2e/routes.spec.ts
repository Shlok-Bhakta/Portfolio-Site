import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("unknown route renders the 404 page with the missing path", async ({ page }) => {
  const res = await page.goto("/definitely-not-a-real-page");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: /404/ })).toBeVisible();
  await expect(page.getByText("bash: cd: /definitely-not-a-real-page: No such file or directory")).toBeVisible();
  await expect(page.getByRole("link", { name: "cd ~" })).toHaveAttribute("href", "/");
});

test("/contact sends visitors home", async ({ page }) => {
  await page.goto("/contact/");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Shlok Bhakta" })).toBeVisible();
});

test("static assets are served", async ({ request }) => {
  for (const path of ["/favicon.svg", "/resume.pdf", "/icons/tech/devicon-linux.svg"]) {
    expect((await request.get(path)).status()).toBe(200);
  }
});

// Crawl every internal link on every page: nothing on the site may lead to a 404.
test("no page links to a missing page or file", async ({ page, request }) => {
  const queue = ["/"];
  const seen = new Set<string>(queue);
  const broken: string[] = [];
  // Posts and projects are Shlok's own writing and are not edited to satisfy this test.
  // His game jam post links to a game that is no longer hosted.
  const knownDead = new Set(["/Spread-The-Light/STL1.html"]);
  while (queue.length > 0) {
    const path = queue.shift()!;
    if (knownDead.has(path)) continue;
    // files (images, video, the resume) are checked on disk in the build output
    if (/\.[a-z0-9]+$/i.test(path)) {
      if (!existsSync(`dist${decodeURIComponent(path)}`)) broken.push(`missing file ${path}`);
      continue;
    }
    const response = await request.get(path);
    if (response.status() !== 200) {
      broken.push(`${response.status()} ${path}`);
      continue;
    }
    await page.goto(path);
    const links = await page.locator("a[href], img[src], source[src]").evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("href") ?? element.getAttribute("src") ?? ""),
    );
    for (const link of links) {
      if (!link.startsWith("/") || link.startsWith("//")) continue;
      const target = link.split("#")[0];
      if (target && !seen.has(target)) {
        seen.add(target);
        queue.push(target);
      }
    }
  }
  expect(broken).toEqual([]);
  expect(seen.size).toBeGreaterThan(15);
});
