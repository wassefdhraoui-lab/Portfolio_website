import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProjects } from "@/lib/project-store";
import { site } from "@/data/site";
import { getSiteUrl } from "@/lib/metadata";
import { ProjectDetails } from "@/components/ProjectDetails";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = (await getPublishedProjects()).find((item) => item.slug === slug);
  if (!project)
    return {
      title: "Project not found",
      robots: { index: false, follow: false },
    };
  return {
    title: project.title,
    description: project.summary,
    alternates: getSiteUrl()
      ? { canonical: `/work/${project.slug}` }
      : undefined,
    openGraph: {
      title: `${project.title} — ${site.name}`,
      description: project.summary,
      url: getSiteUrl() ? `/work/${project.slug}` : undefined,
      images: [
        {
          url: project.coverImage.src,
          width: project.coverImage.width,
          height: project.coverImage.height,
          alt: project.coverImage.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — ${site.name}`,
      description: project.summary,
      images: [project.coverImage.src],
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const publishedProjects = await getPublishedProjects();
  const index = publishedProjects.findIndex((item) => item.slug === slug);
  const project = publishedProjects[index];
  if (!project) notFound();
  const nextProject =
    publishedProjects.length > 1
      ? publishedProjects[(index + 1) % publishedProjects.length]
      : undefined;
  return <ProjectDetails project={project} nextProject={nextProject} />;
}
