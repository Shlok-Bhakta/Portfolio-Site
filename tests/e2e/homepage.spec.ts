import { expect, test } from "@playwright/test";

test("homepage shows the fetch card, experience and skills", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Shlok Bhakta/);

  await expect(page.getByRole("link", { name: "Shlok Bhakta, home" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Shlok_Bhakta" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See Resume" })).toHaveAttribute("href", "/resume.pdf");
  await expect(page.getByRole("link", { name: "Email" })).toHaveAttribute("href", "mailto:shlokbhakta1@gmail.com");

  const tabs = await page.locator("main > .panel > .panel-tab").allTextContents();
  expect(tabs).toEqual(["Welcome", "Experience", "Skills & Technologies", "Bye 👋"]);

  await expect(page.locator(".panel-tab", { hasText: "Cabin Connect" })).toBeVisible();
  await expect(page.locator(".panel-tab", { hasText: "Svelte" })).toBeVisible();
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
  await page.getByRole("link", { name: "./projects" }).click();
  await expect(page).toHaveTitle(/Projects/);
  expect(await accent()).toBe(first);
});

test("navbar links navigate to the blog and projects pages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "./blog" }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page).toHaveTitle(/Blog/);

  await page.getByRole("link", { name: "./projects" }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page).toHaveTitle(/Projects/);
});

test("the mobile menu opens and navigates", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "./blog" }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
});

test("a panel renders without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByText("Full Stack Development")).toBeVisible();
  await expect(page.locator(".panel-tab", { hasText: "Experience" })).toBeVisible();
  await context.close();
});
