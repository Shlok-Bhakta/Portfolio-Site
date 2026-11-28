import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PAGES = [
  "/",
  "/blog/",
  "/projects/",
  "/post/upgrading-the-homelab-server/",
  "/post/my-tech-stack/",
  "/post/setting-up-my-ci-cd-pipeline/",
  "/post/yapping-away/",
  "/project/my-website/",
  "/project/hpc-runner/",
  "/project/blender-web/",
  "/project/my-blender-journey/",
  "/definitely-not-a-real-page",
];

const VIEWPORTS = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "phone", width: 390, height: 844 },
];

async function settle(page: Page, path: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

// axe-core against WCAG 2.0/2.1/2.2 A and AA, plus its best-practice rules.
for (const viewport of VIEWPORTS) {
  for (const path of PAGES) {
    test(`axe finds no violations on ${path} (${viewport.name})`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await settle(page, path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      const summary = violations.map(({ id, impact, nodes }) => ({
        id,
        impact,
        nodes: nodes.slice(0, 4).map((node) => `${node.target.join(" ")} :: ${node.failureSummary?.split("\n").slice(1, 3).join(" | ")}`),
      }));
      expect(summary).toEqual([]);
    });
  }
}

// axe cannot judge contrast over the tiled background image and reports those
// nodes as "incomplete", so measure it here: composite each text colour over
// the solid colours painted behind it and require WCAG AA (4.5:1, or 3:1 for
// large text). The tile pattern is a faint variation of the page's base colour.
test("all text meets WCAG AA contrast", async ({ page }) => {
  for (const path of PAGES) {
    await settle(page, path);
    const failures = await page.evaluate(() => {
      type RGBA = [number, number, number, number];
      const parse = (value: string): RGBA => {
        const parts = value.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
        return [parts[0], parts[1], parts[2], parts[3] ?? 1];
      };
      const over = (top: RGBA, bottom: RGBA): RGBA => {
        const alpha = top[3];
        return [0, 1, 2].map((i) => top[i] * alpha + bottom[i] * (1 - alpha)).concat(1) as RGBA;
      };
      const luminance = ([r, g, b]: RGBA) => {
        const channel = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const background = (element: Element): RGBA => {
        const layers: RGBA[] = [];
        for (let node: Element | null = element; node; node = node.parentElement) {
          const colour = parse(getComputedStyle(node).backgroundColor);
          if (colour[3] > 0) layers.push(colour);
          if (colour[3] === 1) break;
        }
        return layers.reverse().reduce((bottom, top) => over(top, bottom), [17, 17, 27, 1] as RGBA);
      };

      const failures: string[] = [];
      const seen = new Set<Element>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const element = walker.currentNode.parentElement;
        if (!element || seen.has(element) || !walker.currentNode.textContent?.trim()) continue;
        seen.add(element);
        // block characters and box drawing are not text; the skip link is off-screen until focused
        if (element.closest("script, style, .sr-only, .fetch-art, .fetch-swatches, .skip-link")) continue;
        const style = getComputedStyle(element);
        if (style.visibility === "hidden" || element.getBoundingClientRect().width === 0) continue;
        const back = background(element);
        const fore = over(parse(style.color), back);
        const [light, dark] = [luminance(fore), luminance(back)].sort((a, b) => b - a);
        const ratio = (light + 0.05) / (dark + 0.05);
        const size = parseFloat(style.fontSize);
        const large = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700);
        if (ratio < (large ? 3 : 4.5)) {
          failures.push(`${ratio.toFixed(2)}:1 ${style.color} on rgb(${back.slice(0, 3).map(Math.round).join(", ")}) "${element.textContent?.trim().slice(0, 28)}"`);
        }
      }
      return [...new Set(failures)];
    });
    expect(failures, path).toEqual([]);
  }
});

test("each page has exactly one h1 and headings never skip a level", async ({ page }) => {
  for (const path of PAGES) {
    await settle(page, path);
    const levels = await page.locator("h1, h2, h3, h4, h5, h6").evaluateAll((headings) => headings.map((heading) => Number(heading.tagName[1])));
    expect(levels.filter((level) => level === 1), path).toHaveLength(1);
    levels.forEach((level, index) => {
      if (index > 0) expect(level - levels[index - 1], `${path} heading ${index}`).toBeLessThanOrEqual(1);
    });
  }
});

test("the skip link is the first tab stop and jumps to the content", async ({ page }) => {
  await settle(page, "/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main$/);
});

test("every link and button shows a focus ring when tabbed to", async ({ page }) => {
  await settle(page, "/");
  const count = await page.locator("a[href], button").count();
  for (let index = 0; index < Math.min(count, 25); index++) {
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => {
      const style = getComputedStyle(document.activeElement!);
      return { width: parseFloat(style.outlineWidth), style: style.outlineStyle, tag: document.activeElement!.outerHTML.slice(0, 80) };
    });
    expect(outline.style, outline.tag).not.toBe("none");
    expect(outline.width, outline.tag).toBeGreaterThanOrEqual(2);
  }
});

test("the status bar announces plain names and the current page", async ({ page }) => {
  await settle(page, "/blog/");
  const bar = page.getByRole("navigation", { name: "Primary" });
  await expect(bar.getByRole("link", { name: "blog", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(bar.getByRole("link", { name: "home", exact: true })).not.toHaveAttribute("aria-current");
});

test("with reduced motion nothing animates and the hero is not typed out", async ({ page }) => {
  await settle(page, "/");
  await expect(page.getByText("Software developer at American Airlines.")).toBeVisible();
  const animated = await page.evaluate(() => document.getAnimations().filter((animation) => animation.playState === "running").length);
  expect(animated).toBe(0);
});
