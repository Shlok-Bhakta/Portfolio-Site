import { expect, test } from "@playwright/test";

test("homepage prints the fetch card, experience log and skills tree", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Shlok Bhakta/);

  await expect(page.getByRole("link", { name: "Shlok Bhakta, home" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Shlok_Bhakta" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See Resume" })).toHaveAttribute("href", "/resume.pdf");
  await expect(page.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:shlokbhakta1@gmail.com");

  // each section is a shell command whose accessible name is plain English
  for (const name of ["Work Experience", "Personal Projects and Events", "Skills and technologies"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }

  await expect(page.locator(".log-entry", { hasText: "Cabin Connect" })).toContainText("winner");
  await expect(page.locator(".chip", { hasText: "Svelte" })).toHaveAttribute("href", /svelte/);
});

test("the homepage is one window: no panel sits inside another", async ({ page }) => {
  await page.goto("/");
  expect(await page.locator(".panel").count()).toBe(1);
  expect(await page.locator(".panel .panel").count()).toBe(0);
});

test("every image on the homepage loads", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.querySelectorAll("img").forEach((img) => (img.loading = "eager")));
  await page.waitForLoadState("networkidle");
  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src),
  );
  expect(broken).toEqual([]);
});

test("the accent colour stays the same across pages", async ({ page }) => {
  await page.goto("/");
  const accent = () => page.evaluate(() => document.documentElement.dataset.accent);
  const first = await accent();
  expect(first).toBeTruthy();

  await page.goto("/blog/");
  expect(await accent()).toBe(first);

  // client-side page transitions swap <html>'s attributes; the accent must come back
  await page.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveTitle(/Projects/);
  expect(await accent()).toBe(first);
});

test("the status bar navigates and marks the current window", async ({ page }) => {
  await page.goto("/");
  const bar = page.getByRole("navigation", { name: "Primary" });
  await expect(bar.getByRole("link", { name: "Home", exact: true })).toHaveText("0:home*");

  await bar.getByRole("link", { name: "Blog", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(bar.getByRole("link", { name: "Blog", exact: true })).toHaveText("1:blog*");
  await expect(bar.getByRole("link", { name: "Home", exact: true })).toHaveText("0:home");

  await bar.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page).toHaveTitle(/Projects/);
});

test("the status bar fits on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("the page renders without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByText("Full Stack Development")).toBeVisible();
  await expect(page.locator(".log-entry").first()).toBeVisible();
  await context.close();
});
