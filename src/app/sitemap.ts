import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/project-store";
import { getSiteUrl } from "@/lib/metadata";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = getSiteUrl();
  if (!origin) return [];
  const publishedProjects = await getPublishedProjects();
  return [
    { url: origin.href, priority: 1 },
    ...publishedProjects.map((project) => ({
      url: new URL(`/work/${project.slug}`, origin).href,
      priority: 0.8,
    })),
  ];
}
