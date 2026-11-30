import { categories, type Category } from "../data/categories";

export type ProjectImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  kind?: "desktop" | "mobile" | "detail";
};

export const projectLinkLabels = {
  demo: "Live demo",
  github: "GitHub",
  linkedin: "LinkedIn post",
  feedback: "Leave a review or feedback",
} as const;

export type ProjectDraft = {
  slug: string;
  title: string;
  listingTitle?: string;
  listingSubtitle?: string;
  category: Category;
  publishedAt?: string;
  summary: string;
  description?: string;
  technologies: string[];
  challenge?: string;
  solution?: string;
  approach?: string;
  sectionTitles?: Partial<Record<"challenge" | "approach" | "solution", string>>;
  coverImage?: ProjectImage;
  gallery: ProjectImage[];
  links: Partial<Record<keyof typeof projectLinkLabels, string>>;
  demoLabel?: string;
  embedDemo?: boolean;
  embedUrl?: string;
};

export type Project = ProjectDraft & {
  status: "published";
  publishedAt: string;
  coverImage: ProjectImage;
  links: ProjectDraft["links"] & { github: string };
};

export const projectMediaPrefix = "/api/project-media/";
export const projectMediaName = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}\.webp$/;

type RecordValue = Record<string, unknown>;

function fail(field: string, message: string): never {
  throw new Error(`Project content: ${field} ${message}`);
}

function record(value: unknown, field: string): RecordValue {
  if (!value || typeof value !== "object" || Array.isArray(value))
    fail(field, "must be an object.");
  return value as RecordValue;
}

function text(value: unknown, field: string): string {
  if (typeof value !== "string" || !value.trim())
    fail(field, "must be non-empty text.");
  return value.trim();
}

function optionalText(value: unknown, field: string) {
  return value === undefined ? undefined : text(value, field);
}

function image(value: unknown, field: string, slug: string): ProjectImage {
  const data = record(value, field);
  const src = text(data.src, `${field}.src`);
  const uploaded = src.startsWith(projectMediaPrefix) && projectMediaName.test(src.slice(projectMediaPrefix.length));
  const bundled = src.startsWith(`/projects/${slug}/`) &&
    /^\/projects\/[a-z0-9-]+\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(webp|avif)$/.test(src);
  if (!uploaded && !bundled)
    fail(`${field}.src`, `must be an uploaded image or a WebP/AVIF path under /projects/${slug}/.`);
  for (const key of ["width", "height"] as const) {
    if (typeof data[key] !== "number" || !Number.isInteger(data[key]) || data[key] <= 0)
      fail(`${field}.${key}`, "must be a positive integer matching the real image.");
  }
  if (data.kind !== undefined && !["desktop", "mobile", "detail"].includes(String(data.kind)))
    fail(`${field}.kind`, "must be desktop, mobile, or detail.");
  return {
    src,
    alt: text(data.alt, `${field}.alt`),
    width: data.width as number,
    height: data.height as number,
    caption: optionalText(data.caption, `${field}.caption`),
    kind: data.kind as ProjectImage["kind"],
  };
}

export function projectDestination(value: unknown, field: string) {
  const href = text(value, field);
  let url: URL;
  try { url = new URL(href); } catch { return fail(field, "must be an absolute HTTP(S) URL."); }
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || /[\s\\]/.test(href))
    fail(field, "must be an HTTP(S) URL without credentials, whitespace, or backslashes.");
  return href;
}

function optionalDestination(value: unknown, field: string) {
  return value === undefined ? undefined : projectDestination(value, field);
}

// Validate all identities, but only require complete content when publishing.
// Draft content is never returned to pages or serialized into their HTML.
export function parseProjects(value: unknown): Project[] {
  if (!Array.isArray(value)) fail("projects.json", "must contain an array.");
  const slugs = new Set<string>();
  const published: Project[] = [];
  for (const [index, entry] of value.entries()) {
    const data = record(entry, `entry ${index + 1}`);
    const slug = text(data.slug, `entry ${index + 1}.slug`);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug))
      fail(slug, "needs a lowercase, URL-safe slug (words separated by hyphens).");
    if (slugs.has(slug)) fail(slug, "has a duplicate slug.");
    slugs.add(slug);
    if (!["draft", "in-progress", "published"].includes(String(data.status)))
      fail(`${slug}.status`, "must be draft, in-progress, or published.");
    if (data.status !== "published") continue;

    const field = (key: string) => `${slug}.${key}`;
    if (!categories.some((category) => category.id === data.category))
      fail(field("category"), `must be one of: ${categories.map((category) => category.id).join(", ")}.`);
    const publishedAt = text(data.publishedAt, field("publishedAt"));
    const date = new Date(`${publishedAt}T00:00:00Z`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(publishedAt) || Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== publishedAt)
      fail(field("publishedAt"), "must be a valid YYYY-MM-DD date.");
    const links = record(data.links, field("links"));
    const demo = optionalDestination(links.demo, field("links.demo"));
    const embedUrl = optionalDestination(data.embedUrl, field("embedUrl"));
    if (embedUrl && new URL(embedUrl).protocol !== "https:")
      fail(field("embedUrl"), "must use HTTPS.");
    if (data.embedDemo !== undefined && typeof data.embedDemo !== "boolean")
      fail(field("embedDemo"), "must be a boolean.");
    if ((data.embedDemo || data.demoLabel !== undefined) && !demo)
      fail(field("links.demo"), "is required for a demo label or embed.");
    const sectionTitles = data.sectionTitles === undefined
      ? undefined
      : record(data.sectionTitles, field("sectionTitles"));
    const technologies = data.technologies ?? [];
    if (!Array.isArray(technologies)) fail(field("technologies"), "must be an array of text labels.");
    const gallery = data.gallery ?? [];
    if (!Array.isArray(gallery)) fail(field("gallery"), "must be an array of images.");
    const description = optionalText(data.description, field("description"));
    published.push({
      slug,
      status: "published",
      title: text(data.title, field("title")),
      listingTitle: optionalText(data.listingTitle, field("listingTitle")),
      listingSubtitle: optionalText(data.listingSubtitle, field("listingSubtitle")),
      category: data.category as Category,
      publishedAt,
      summary: text(data.summary, field("summary")),
      description,
      technologies: technologies.map((item, i) => text(item, field(`technologies[${i}]`))),
      challenge: description ? optionalText(data.challenge, field("challenge")) : text(data.challenge, field("challenge")),
      solution: description ? optionalText(data.solution, field("solution")) : text(data.solution, field("solution")),
      approach: optionalText(data.approach, field("approach")),
      sectionTitles: sectionTitles && {
        challenge: optionalText(sectionTitles.challenge, field("sectionTitles.challenge")),
        approach: optionalText(sectionTitles.approach, field("sectionTitles.approach")),
        solution: optionalText(sectionTitles.solution, field("sectionTitles.solution")),
      },
      coverImage: image(data.coverImage, field("coverImage"), slug),
      gallery: gallery.map((item, i) => image(item, field(`gallery[${i}]`), slug)),
      links: {
        demo,
        github: projectDestination(links.github, field("links.github")),
        linkedin: optionalDestination(links.linkedin, field("links.linkedin")),
        feedback: optionalDestination(links.feedback, field("links.feedback")),
      },
      demoLabel: optionalText(data.demoLabel, field("demoLabel")),
      embedDemo: data.embedDemo,
      embedUrl,
    });
  }
  return published.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
}
