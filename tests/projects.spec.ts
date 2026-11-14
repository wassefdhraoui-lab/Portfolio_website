import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fixtures from "./fixtures/projects.json";
import { parseProjects, projectLinkLabels } from "../src/lib/project-content";

test("publication validation rejects incomplete and unsafe records", () => {
  expect(parseProjects(fixtures).map(project => project.slug)).toEqual(["synthetic-newer", "synthetic-ai", "synthetic-older"]);
  expect(() => parseProjects([...fixtures, fixtures[0]])).toThrow(/duplicate slug/);
  expect(() => parseProjects([{ ...fixtures[0], slug: "../escape" }])).toThrow(/URL-safe/);
  expect(() => parseProjects([{ ...fixtures[0], category: "unknown" }])).toThrow(/category/);
  expect(() => parseProjects([{ ...fixtures[0], publishedAt: "2026-02-30" }])).toThrow(/valid YYYY-MM-DD/);
  expect(() => parseProjects([{ ...fixtures[0], status: "complete" }])).toThrow(/status/);
  for (const key of Object.keys(projectLinkLabels)) {
    expect(() => parseProjects([{ ...fixtures[0], links: { ...fixtures[0].links, [key]: "" } }])).toThrow(new RegExp(`links.${key}`));
    expect(() => parseProjects([{ ...fixtures[0], links: { ...fixtures[0].links, [key]: "javascript:alert(1)" } }])).toThrow(/HTTP\(S\)/);
  }
  for (const change of [{ alt: "" }, { width: 0 }, { height: -1 }, { src: "/projects/synthetic-older/../private.webp" }]) {
    expect(() => parseProjects([{ ...fixtures[0], coverImage: { ...fixtures[0].coverImage, ...change } }])).toThrow(/coverImage/);
  }
  expect(parseProjects([{ slug: "unfinished", status: "draft" }])).toEqual([]);
});

test.describe("isolated published fixtures", () => {
  test.use({ baseURL: "http://127.0.0.1:3101" });

  test("categories, newest-first ordering, and private drafts", async ({ page, request }) => {
    await page.goto("/");
    await expect(page.locator(".portfolio-project")).toHaveCount(3);
    const games = page.locator('.project-category[aria-labelledby="category-2d-games"]');
    await expect(games.locator("h4")).toHaveText(["Synthetic newer game", "Synthetic older game"]);
    await expect(page.locator('.project-category[aria-labelledby="category-ai"] h4')).toHaveText("Synthetic AI fixture");
    await expect(page.locator(".category-empty")).toHaveCount(4);
    const html = await (await request.get("/")).text();
    expect(html).not.toContain("PRIVATE DRAFT SENTINEL");
    expect(html).not.toContain("PRIVATE PROGRESS SENTINEL");
    for (const slug of ["synthetic-draft", "synthetic-progress", "missing"]) {
      expect((await request.get(`/work/${slug}`)).status()).toBe(404);
    }
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/work/synthetic-newer");
    expect(sitemap).not.toMatch(/synthetic-draft|synthetic-progress/);
    const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? "{}");
    expect(schema["@type"]).toBe("ProfilePage");
    expect(schema.mainEntity.name).toBe("Wassef Dhraoui");
  });

  for (const width of [390, 768, 1440]) {
    test(`project page, gallery, links, and accessibility at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/work/synthetic-newer");
      await page.evaluate(() => document.fonts.ready);
      await expect(page).toHaveTitle("Synthetic newer game — Wassef's Portfolio");
      await expect(page.locator("h1")).toHaveText("Synthetic newer game");
      await expect(page.locator(".project-links a")).toHaveCount(4);
      for (const [key, label] of Object.entries(projectLinkLabels)) {
        const link = page.getByRole("link", { name: label, exact: true });
        await expect(link).toHaveAttribute("href", fixtures[2].links![key as keyof typeof projectLinkLabels]);
        await expect(link).toHaveAttribute("target", "_blank");
        await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }
      await page.locator(".case-image--mobile").scrollIntoViewIfNeeded();
      for (const img of await page.locator(".case-image img").all()) {
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
      await page.screenshot({ path: `qa-artifacts/project-fixture-${width}.png`, fullPage: true });
      await page.getByRole("link", { name: "Back to projects" }).click();
      await expect(page).toHaveURL(/\/#work-synthetic-newer$/);
      await expect(page.locator("#work-synthetic-newer")).toBeInViewport();
    });
  }

  test("feedback destination opens and project navigation works without JavaScript", async ({ page, browser }) => {
    await page.context().route("https://example.com/**", route => route.fulfill({ body: "Synthetic feedback destination", contentType: "text/plain" }));
    await page.goto("/work/synthetic-newer");
    const popupPromise = page.waitForEvent("popup");
    await page.getByRole("link", { name: projectLinkLabels.feedback }).click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    expect(popup.url()).toBe("https://example.com/synthetic-feedback");
    await popup.close();
    await page.locator(".next-project").click();
    await expect(page).toHaveURL(/\/work\/synthetic-ai$/);
    const context = await browser.newContext({ javaScriptEnabled: false });
    const staticPage = await context.newPage();
    await staticPage.goto("http://127.0.0.1:3101/");
    await staticPage.getByRole("link", { name: "Explore project: Synthetic newer game", exact: true }).click();
    await expect(staticPage.locator(".project-links a")).toHaveCount(4);
    await context.close();
  });
});
