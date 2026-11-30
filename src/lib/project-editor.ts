import "server-only";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { categories, type Category } from "@/data/categories";
import { parseProjects, projectDestination, projectMediaPrefix, type ProjectDraft, type ProjectImage } from "./project-content";
import { type ProjectEntry } from "./project-store";

export class EditorError extends Error {}

export function formText(form: FormData, name: string, limit = 6000) {
  const value = form.get(name);
  if (value === null) return "";
  if (typeof value !== "string" || value.length > limit)
    throw new EditorError("One of the fields exceeds its length limit.");
  return value.trim();
}

export function availableSlug(title: string, entries: ProjectEntry[]) {
  const base = title.normalize("NFKD").toLowerCase().replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").slice(0, 80).replace(/^-|-$/g, "") || `project-${randomUUID().slice(0, 8)}`;
  const used = new Set(entries.map(({ slug }) => slug));
  let slug = base;
  for (let suffix = 2; used.has(slug); suffix++) slug = `${base}-${suffix}`;
  return slug;
}

function url(form: FormData, key: string, label: string) {
  const value = formText(form, key, 2048);
  if (!value) return undefined;
  try {
    return projectDestination(value, label);
  } catch {
    throw new EditorError(`${label} must be a complete HTTP or HTTPS URL without credentials.`);
  }
}

async function prepareThumbnail(file: File, alt: string) {
  if (file.size > 3 * 1024 * 1024) throw new EditorError("The thumbnail must be 3 MB or smaller.");
  try {
    const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24_000_000 });
    const meta = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) throw new Error("Unsupported format");
    const { data: bytes, info } = await image.rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 }).toBuffer({ resolveWithObject: true });
    const name = `${randomUUID()}.webp`;
    const cover: ProjectImage = { src: `${projectMediaPrefix}${name}`, width: info.width, height: info.height, alt };
    return { name, bytes, cover };
  } catch {
    throw new EditorError("Upload a valid JPEG, PNG, or WebP thumbnail no larger than 24 megapixels.");
  }
}

export async function readEditorForm(form: FormData, entries: ProjectEntry[], entry?: ProjectEntry) {
  const title = formText(form, "title", 140);
  if (!title) throw new EditorError("Enter a title.");
  const category = formText(form, "category", 32) as Category;
  if (!["2d-games", "3d-games", "websites", "services"].includes(category))
    throw new EditorError("Choose a project category.");

  const previous = entry?.draft ?? entry?.published;
  const sameCategory = previous?.category === category ? previous : undefined;
  const game = category === "2d-games" || category === "3d-games";
  const automation = category === "services";
  const summary = formText(form, "summary", 300);
  const description = formText(form, "description") || undefined;
  const challenge = formText(form, "challenge") || undefined;
  const approach = formText(form, "approach") || undefined;
  const solution = formText(form, "solution") || undefined;
  const demo = url(form, "demo", "Live URL");
  const github = url(form, "github", "GitHub URL");
  const embedUrl = game ? url(form, "embedUrl", "Embed URL") : undefined;
  if (embedUrl && new URL(embedUrl).protocol !== "https:") throw new EditorError("Embed URL must use HTTPS.");

  const alt = formText(form, "alt", 240);
  const file = form.get("thumbnail");
  const hasUpload = file instanceof File && file.size > 0;
  if ((hasUpload || previous?.coverImage) && !alt) throw new EditorError("Describe the thumbnail in the alt text field.");
  const upload = hasUpload ? await prepareThumbnail(file, alt) : undefined;
  const coverImage = upload?.cover ?? (previous?.coverImage && { ...previous.coverImage, alt });

  const draft: ProjectDraft = {
    slug: entry?.slug ?? availableSlug(title, entries),
    title,
    category: categories.find((item) => item.id === category)!.id,
    listingTitle: automation ? "Automation" : sameCategory?.listingTitle,
    listingSubtitle: automation ? title : sameCategory?.listingSubtitle,
    publishedAt: previous?.publishedAt,
    summary,
    description,
    challenge,
    approach,
    solution,
    sectionTitles: automation ? { challenge: "The problem", approach: "The workflow", solution: "The result" }
      : game ? { ...sameCategory?.sectionTitles, solution: "How to play" } : sameCategory?.sectionTitles,
    coverImage,
    gallery: previous?.gallery ?? [],
    technologies: previous?.technologies ?? [],
    links: { ...previous?.links, demo, github },
    demoLabel: demo ? sameCategory?.demoLabel ?? (game ? "Play in a new tab" : category === "websites" ? "Visit website" : undefined) : undefined,
    embedUrl,
  };
  return { draft, upload };
}

export function publishableProject(draft: ProjectDraft) {
  if (!draft.summary) throw new EditorError("Enter a summary before publishing.");
  if (!draft.coverImage) throw new EditorError("Upload a thumbnail before publishing.");
  if (!draft.links.github) throw new EditorError("Enter a GitHub URL before publishing.");
  if (!draft.description && !(draft.challenge && draft.solution))
    throw new EditorError("Enter a full description before publishing.");
  if ((draft.category === "2d-games" || draft.category === "3d-games") && !draft.solution)
    throw new EditorError("Enter how-to-play instructions before publishing.");
  if (draft.category === "services" && !(draft.challenge && draft.approach && draft.solution))
    throw new EditorError("Fill in The problem, The workflow, and The result before publishing.");

  const [project] = parseProjects([{
    ...draft,
    status: "published",
    publishedAt: draft.publishedAt ?? new Date().toISOString().slice(0, 10),
  }]);
  return project;
}
