import { expect, test } from "@playwright/test";

const PAGES = ["/", "/blog/", "/projects/", "/post/upgrading-the-homelab-server/", "/project/my-website/", "/definitely-not-a-real-page"];
const WIDTHS = [320, 360, 390, 768, 1024, 1440, 1920];
const MIN_FONT_PX = 13;

// Text must stay readable and inside the page at every common screen width.
for (const width of WIDTHS) {
  test(`text is sized and laid out correctly at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of PAGES) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const report = await page.evaluate((minimum) => {
        const tooSmall: string[] = [];
        const clipped: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const seen = new Set<Element>();
        while (walker.nextNode()) {
          const element = walker.currentNode.parentElement;
          if (!element || seen.has(element) || !walker.currentNode.textContent?.trim()) continue;
          seen.add(element);
          if (element.closest("script, style, .sr-only, .skip-link, .fetch-art")) continue;
          const style = getComputedStyle(element);
          const box = element.getBoundingClientRect();
          if (style.visibility === "hidden" || box.width === 0) continue;
          const label = `${element.tagName.toLowerCase()}.${element.className} "${element.textContent?.trim().slice(0, 30)}"`;
          if (parseFloat(style.fontSize) < minimum) tooSmall.push(`${parseFloat(style.fontSize)}px ${label}`);
          // text running outside the viewport, unless an ancestor scrolls it (code blocks)
          const scrolls = element.closest("pre");
          if (!scrolls && (box.right > window.innerWidth + 1 || box.left < -1)) clipped.push(label);
        }
        return {
          tooSmall,
          clipped,
          pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      }, MIN_FONT_PX);
      expect(report, `${path} at ${width}px`).toEqual({ tooSmall: [], clipped: [], pageOverflow: 0 });
    }
  });
}

test("text still fits when the reader doubles their browser font size", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of PAGES) {
    await page.goto(path);
    await page.addStyleTag({ content: "html { font-size: 200% }" });
    await page.evaluate(() => document.fonts.ready);
    const widest = await page.evaluate(() => {
      const over = Array.from(document.querySelectorAll<HTMLElement>("body *")).filter(
        (element) => !element.closest("pre") && element.getBoundingClientRect().right > window.innerWidth + 1,
      );
      return over.slice(0, 3).map((element) => `${element.tagName.toLowerCase()}.${element.className}`);
    });
    expect(widest, path).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), path).toBe(0);
  }
});

test("the ASCII art scales with the screen instead of overflowing", async ({ page }) => {
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const fits = await page.locator(".fetch-art").evaluate((art) => {
      const panel = art.closest(".panel-body")!.getBoundingClientRect();
      const box = art.getBoundingClientRect();
      return box.left >= panel.left && box.right <= panel.right;
    });
    expect(fits, `${width}px`).toBe(true);
  }
});
