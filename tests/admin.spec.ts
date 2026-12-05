import { expect, test } from "@playwright/test";
import sharp from "sharp";

test.use({ baseURL: "http://127.0.0.1:3102" });

test("admin creates, saves, previews and publishes across Blob revisions", async ({ page, context, request }) => {
  const title = "Synthetic admin project";
  const slug = "synthetic-admin-project";
  const editor = "/admin?edit=" + slug;
  const preview = "/admin/preview/" + slug;
  const publicPage = "/work/" + slug;
  const revision = page.locator('input[name="revision"]');
  const summary = page.getByLabel("Summary");
  const draftSaved = page.getByRole("status").filter({ hasText: "Draft saved privately." });
  const save = page.getByRole("button", { name: "Save draft", exact: true });

  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "New project" })).toHaveCount(0);
  await page.getByLabel("Owner password").fill("a".repeat(43));
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page.getByRole("heading", { name: "New project" })).toBeVisible();
  const existingProjectLinks = await page.locator(".admin-library li a").evaluateAll(links => links.map(link => link.getAttribute("href")));
  expect(existingProjectLinks.length).toBeGreaterThan(0);

  await page.getByLabel("Project title").fill(title);
  await page.getByLabel("Category").selectOption("websites");
  await summary.fill("Original private draft");
  await page.getByLabel("Full description").fill("A synthetic project for the admin workflow test.");
  await page.getByLabel("GitHub URL").fill("https://example.com/synthetic-admin");
  await page.getByLabel("Thumbnail alt text").fill("Synthetic thumbnail");
  const png = await sharp({ create: { width: 40, height: 24, channels: 3, background: "#d9f76a" } }).png().toBuffer();
  await page.getByLabel("Upload thumbnail").setInputFiles({ name: "synthetic.png", mimeType: "image/png", buffer: png });
  await save.click();
  await expect(draftSaved).toBeVisible();
  const createdRevision = await revision.inputValue();
  const thumbnail = page.getByRole("img", { name: "Synthetic thumbnail" });
  await expect(thumbnail).toHaveAttribute("src", /^\/api\/project-media\/.+\.webp$/);
  const media = (await thumbnail.getAttribute("src"))!;
  expect(await page.evaluate(async (url) => (await fetch(url)).status, media)).toBe(200);
  expect((await request.get(media)).status()).toBe(404);
  expect((await request.get(publicPage)).status()).toBe(404);

  const staleEditor = await context.newPage();
  await staleEditor.goto(editor);
  await expect(staleEditor.locator('input[name="revision"]')).toHaveValue(createdRevision);
  await summary.fill("Edited private draft");
  await save.click();
  await expect(revision).not.toHaveValue(createdRevision);
  await expect(draftSaved).toBeVisible();
  await expect(thumbnail).toHaveAttribute("src", media);

  await staleEditor.getByLabel("Summary").fill("A conflicting edit");
  await staleEditor.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(staleEditor.locator(".admin-editor").getByRole("alert")).toHaveText(
    "This project changed while you were editing. Reload the editor and try again.",
  );
  expect((await request.get(publicPage)).status()).toBe(404);
  await staleEditor.close();

  const editedRevision = await revision.inputValue();
  await summary.fill("Previewed private draft");
  await page.getByRole("button", { name: "Save and preview" }).click();
  await expect(page).toHaveURL(new RegExp(preview + "$"));
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByText("Previewed private draft", { exact: true })).toBeVisible();
  expect((await request.get(preview, { maxRedirects: 0 })).status()).toBe(307);
  await page.getByRole("link", { name: "Back to editor" }).click();
  await expect(summary).toHaveValue("Previewed private draft");
  await expect(revision).not.toHaveValue(editedRevision);

  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Project published." })).toBeVisible();
  for (const href of existingProjectLinks)
    await expect(page.locator('.admin-library a[href="' + href + '"]')).toBeVisible();
  expect((await request.get(media)).status()).toBe(200);
  expect(await (await request.get("/")).text()).toContain(title);
  await page.getByRole("link", { name: "View published project" }).click();
  await expect(page).toHaveURL(new RegExp(publicPage + "$"));
  await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
  await expect(page.getByText("Previewed private draft", { exact: true })).toBeVisible();
  await expect(thumbnail).toHaveAttribute("src", media);

  await page.goto(editor);
  await summary.fill("Unpublished changes to a live project");
  await save.click();
  await expect(draftSaved).toBeVisible();
  const live = await request.get(publicPage);
  expect(live.status()).toBe(200);
  expect(await live.text()).not.toContain("Unpublished changes to a live project");
  await page.getByRole("button", { name: "Publish changes", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Project published." })).toBeVisible();
  expect(await (await request.get(publicPage)).text()).toContain("Unpublished changes to a live project");

  await page.getByRole("button", { name: "Unpublish", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Project unpublished." })).toBeVisible();
  expect((await request.get(publicPage)).status()).toBe(404);
  await expect(thumbnail).toHaveAttribute("src", media);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByLabel("Owner password")).toBeVisible();
});
