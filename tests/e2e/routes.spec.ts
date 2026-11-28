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
  await expect(page.getByRole("heading", { level: 1, name: "Shlok_Bhakta" })).toBeVisible();
});

test("static assets are served", async ({ request }) => {
  for (const path of ["/favicon.svg", "/resume.pdf", "/icons/tech/devicon-linux.svg"]) {
    expect((await request.get(path)).status()).toBe(200);
  }
});
