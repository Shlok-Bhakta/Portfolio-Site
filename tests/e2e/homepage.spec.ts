import { expect, test } from "@playwright/test";

test("homepage prints the fetch card, experience log and skills tree", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Shlok Bhakta/);

  await expect(page.getByRole("heading", { level: 1, name: "Shlok Bhakta" })).toBeVisible();

  // each section is a shell command whose accessible name is plain English
  for (const name of ["Work Experience", "Hackathons", "Projects", "Skills and technologies"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }

  await expect(page.locator(".log-entry", { hasText: "American Airlines" })).toContainText("06/2026 - Present");
  await expect(page.locator(".log-entry", { hasText: "HPC Runner" })).toContainText("2nd place overall");
  await expect(page.locator(".chip", { hasText: "Svelte" })).toBeVisible();

  // the strongest entries lead, and each link says where it goes
  const jobs = await page.locator(".log").nth(0).locator(".log-org").allTextContents();
  expect(jobs.map((job) => job.replace(/^@ at /, ""))).toEqual(["American Airlines", "USAA", "Texas A&M University"]);
  const hackathons = await page.locator(".log").nth(1).locator(".log-title").allTextContents();
  expect(hackathons).toEqual(["HPC Runner", "Triply", "Alpha", "Cabin Connect"]);
  const projects = await page.locator(".log").nth(2).locator(".log-title").allTextContents();
  expect(projects).toEqual(["Bandit", "Blender Web", "Gala Engine", "ResuMate", "Homelab"]);
  await expect(page.getByRole("link", { name: "HPC Runner devpost" })).toHaveAttribute("href", "https://devpost.com/software/slurmglue");
  await expect(page.getByRole("link", { name: "Cabin Connect devpost" })).toHaveAttribute("href", "https://devpost.com/software/cabin-connect");
});

// What a recruiter needs in the first few seconds: who, what, and how to reach him.
test("name, role, resume and contact are on the first screen", async ({ page }) => {
  for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "Shlok Bhakta" })).toBeInViewport({ ratio: 1 });
    await expect(page.getByText("Software developer at American Airlines.")).toBeInViewport({ ratio: 1 });
    const actions = page.getByRole("list", { name: "Resume and contact" });
    await expect(actions.getByRole("link", { name: "resume.pdf" })).toBeInViewport({ ratio: 1 });
    await expect(actions.getByRole("link", { name: "resume.pdf" })).toHaveAttribute("href", "/resume.pdf");
    await expect(actions.getByRole("link", { name: "email" })).toHaveAttribute("href", "mailto:shlokbhakta1@gmail.com");
    await expect(actions.getByRole("link", { name: "linkedin" })).toBeInViewport({ ratio: 1 });
    await expect(actions.getByRole("link", { name: "github" })).toBeInViewport({ ratio: 1 });
  }
});

test("the resume is one click away on every page", async ({ page }) => {
  for (const path of ["/", "/blog/", "/post/my-tech-stack/", "/projects/"]) {
    await page.goto(path);
    await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: /resume/ })).toHaveAttribute("href", "/resume.pdf");
  }
});

test("link previews have a title, description and image", async ({ page, request }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Shlok Bhakta | Software developer");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Shlok Bhakta/);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /software developer at American Airlines/);
  const image = await page.locator('meta[property="og:image"]').getAttribute("content");
  expect(image).toBe("https://shlokbhakta.dev/og.png");
  expect((await request.get("/og.png")).status()).toBe(200);
});

test("nothing looks clickable unless it goes somewhere", async ({ page }) => {
  await page.goto("/");
  // skill chips are labels, not links to vendor docs
  expect(await page.locator("a.chip").count()).toBe(0);
  const hrefs = await page.locator("main a").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  for (const href of hrefs) expect(href).toMatch(/^(\/|https:\/\/|mailto:)/);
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

test("the accent is always purple", async ({ page }) => {
  for (const path of ["/", "/blog/", "/post/my-tech-stack/"]) {
    await page.goto(path);
    const bar = await page.locator(".tmux").evaluate((nav) => getComputedStyle(nav).backgroundColor);
    expect(bar, path).toBe("rgb(203, 166, 247)");
  }
});

test("the status bar navigates and marks the current window", async ({ page }) => {
  await page.goto("/");
  const bar = page.getByRole("navigation", { name: "Primary" });
  await expect(bar.getByRole("link", { name: "home", exact: true })).toHaveText("0:home*");
  await expect(bar.getByRole("link", { name: "home", exact: true })).toHaveAttribute("aria-current", "page");

  await bar.getByRole("link", { name: "blog", exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(bar.getByRole("link", { name: "blog", exact: true })).toHaveText("1:blog*");
  await expect(bar.getByRole("link", { name: "home", exact: true })).toHaveText("0:home");

  await bar.getByRole("link", { name: "projects", exact: true }).click();
  await expect(page).toHaveURL(/\/projects\/$/);
  await expect(page).toHaveTitle(/Projects/);
});

test("the status bar fits on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "projects", exact: true })).toBeInViewport();
  await expect(page.getByRole("navigation", { name: "Primary" }).getByRole("link", { name: /resume/ })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
});

test("the page renders without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.getByText("Software developer at American Airlines.")).toBeVisible();
  await expect(page.locator(".log-entry").first()).toBeVisible();
  await context.close();
});
