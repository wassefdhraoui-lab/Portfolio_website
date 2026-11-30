import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { categories } from "../src/data/categories";

const projectTitles = ["Gravity Flip", "LD Connect website", "Automation"];

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 1366, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
]) {
  test(`portfolio at ${viewport.width}×${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveTitle("Wassef's Portfolio");
    await expect(page.locator(".site-header .identity")).toHaveText("Wassef's Portfolio");
    await expect(page.locator("h1")).toHaveCount(1);
    await page.screenshot({ path: `qa-artifacts/portfolio-hero-${viewport.width}.png` });
    await expect(page.locator(".project-row h4")).toHaveText(projectTitles);
    if (viewport.width < 740) {
      for (const project of await page.locator(".portfolio-project").all()) {
        const row = project.locator(".project-row");
        const preview = project.locator(".project-preview");
        await expect(preview).toBeVisible();
        expect((await preview.boundingBox())!.y).toBeGreaterThanOrEqual((await row.boundingBox())!.y + (await row.boundingBox())!.height);
      }
    }
    for (const id of ["work", "about", "contact"]) {
      await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView());
      await expect(page.locator(`#${id} h2`).first()).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      await page.screenshot({ path: `qa-artifacts/portfolio-${id}-${viewport.width}.png` });
    }
    const contact = page.locator("#contact .contact-links");
    await expect(contact.locator('a[href^="mailto:"]')).toHaveAttribute("href", "mailto:wassefdhraoui@gmail.com");
    const linkedin = contact.getByRole("link", { name: "LinkedIn", exact: true });
    await expect(linkedin).toBeVisible();
    await expect(linkedin).toHaveAttribute("href", "https://www.linkedin.com/in/wassef-dhraoui-a61004267/");
    await expect(page.locator("body")).not.toContainText(/AZER|Jari|studio|monthly|pricing|Co-founder/i);
    await expect(page.locator('a[href*="azerkahwech"]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("keyboard category links reach every category", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  for (const category of categories) {
    const link = page.locator(`.category-nav a[href="#category-${category.id}"]`);
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(new RegExp(`#category-${category.id}$`));
    const heading = page.locator(`#category-${category.id}`);
    await expect(heading).toBeInViewport();
    await expect(heading).toBeFocused();
  }
});

test("desktop project rows preview on hover and Tab without moving the next category", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#work");
  const project = page.locator(".portfolio-project").first();
  const row = project.locator(".project-row");
  const preview = project.locator(".project-preview");
  const nextHeading = page.locator("#category-3d-games");
  const documentOffset = () => nextHeading.evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const position = await documentOffset();
  await expect(preview).toBeHidden();
  await row.hover();
  await expect(preview).toBeVisible();
  expect(await documentOffset()).toBe(position);
  await page.mouse.move(0, 0);
  await expect(preview).toBeHidden();
  await page.locator("#category-2d-games").focus();
  await page.keyboard.press("Tab");
  await expect(row).toBeFocused();
  await expect(preview).toBeVisible();
  expect(await documentOffset()).toBe(position);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: "Gravity Flip" })).toBeVisible();
});

test("pointer response and native scroll are preserved", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const hero = page.locator(".hero-type");
  await expect.poll(() => page.locator(".hero-proof").evaluate(el => el.getAttribute("style"))).not.toBeNull();
  const box = (await hero.boundingBox())!;
  await page.mouse.move(box.x + box.width * .8, box.y + box.height * .7);
  await expect.poll(() => page.locator(".hero-second").evaluate(el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41))).toBeGreaterThan(1);
  await page.mouse.move(0, 0);
  await expect.poll(() => page.locator(".hero-second").evaluate(el => getComputedStyle(el).transform)).toBe("matrix(1, 0, 0, 1, 0, 0)");
  const nav = page.locator('.site-header a[href="#work"]');
  const navBox = (await nav.boundingBox())!;
  await page.mouse.move(navBox.x + navBox.width * .85, navBox.y + navBox.height * .6);
  await expect.poll(() => nav.locator("[data-motion-target]").evaluate(el => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m41))).toBeGreaterThan(.5);
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(page.locator(".site-footer")).toBeInViewport();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator("h1")).toBeInViewport();
});

test("reduced motion, accessible semantics, and no-JavaScript browsing", async ({ page, browser }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await expect(page.locator(".hero-second")).not.toHaveAttribute("style", /transform/);
  const context = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await context.newPage();
  await staticPage.goto("http://127.0.0.1:3000/");
  await staticPage.locator('.category-nav a[href="#category-ai"]').click();
  await expect(staticPage.locator("#category-ai")).toBeInViewport();
  await expect(staticPage.locator(".category-empty")).toHaveCount(3);
  await expect(staticPage.locator(".project-row h4")).toHaveText(projectTitles);
  await context.close();
});

test("unknown projects return 404 and identity appears in SEO metadata", async ({ page, request }) => {
  expect((await page.goto("/work/not-published"))?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Back to the portfolio" })).toBeVisible();
  await page.goto("/");
  for (const name of ["og:site_name", "og:title"]) {
    await expect(page.locator(`meta[property="${name}"]`)).toHaveAttribute("content", "Wassef's Portfolio");
  }
  await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute("content", "Wassef's Portfolio");
  for (const route of ["/robots.txt", "/sitemap.xml", "/opengraph-image"])
    expect((await request.get(route)).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/work/");
});
