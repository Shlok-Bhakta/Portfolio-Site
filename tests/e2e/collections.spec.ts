import { expect, test } from "@playwright/test";

// Notes and projects are Markdown files under src/content, built into static pages.

test("notes page lists every note, newest first", async ({ page }) => {
  await page.goto("/blog/");
  await expect(page).toHaveTitle(/Notes/);
  await expect(page.getByRole("heading", { level: 1, name: /^Notes/ })).toBeVisible();

  const cards = page.locator('a[href^="/post/"]');
  expect(await cards.count()).toBeGreaterThan(0);

  const dates = await page.locator(".entry time").evaluateAll((times) => times.map((time) => time.getAttribute("datetime") ?? ""));
  expect(dates).toEqual([...dates].sort().reverse());
});

test("a note renders its Markdown, code blocks and tech links", async ({ page }) => {
  await page.goto("/post/upgrading-the-homelab-server/");
  await expect(page.getByRole("heading", { level: 1, name: "Upgrading the Homelab Server" })).toBeVisible();
  await expect(page.locator(".article-hero img")).toBeVisible();
  await expect(page.locator(".article-body pre").first()).toBeVisible();
  await expect(page.locator(".article-body pre .copy-button").first()).toBeAttached();
  await expect(page.locator(".article-body a.word-link").first()).toHaveAttribute("href", /^https:\/\//);
  expect(await page.locator(".article-body pre a").count()).toBe(0);
});

test("projects page lists projects and a project links its related notes", async ({ page }) => {
  await page.goto("/projects/");
  await expect(page).toHaveTitle(/Projects/);
  await expect(page.getByRole("heading", { level: 1, name: /^Projects/ })).toBeVisible();
  expect(await page.locator('a[href^="/project/"]').count()).toBeGreaterThan(0);

  await page.goto("/project/my-website/");
  await expect(page.getByRole("heading", { level: 1, name: "My Website" })).toBeVisible();
  await expect(page.locator('.related-posts a[href="/post/my-tech-stack/"]')).toBeVisible();
});

test("links from the PocketBase era redirect to the new pages", async ({ page }) => {
  await page.goto("/post/vo4jvaz9pze5ti0");
  await expect(page).toHaveURL(/\/post\/my-tech-stack\/$/);

  await page.goto("/project/t4sbrzx65fm2hbk-My%20Blender%20Journey");
  await expect(page).toHaveURL(/\/project\/my-blender-journey\/$/);
});
