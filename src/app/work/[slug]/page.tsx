import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  publishedProjects,
  getProject,
  type ProjectImage,
} from "@/data/projects";
import { site, copy } from "@/data/site";
import { categoryLabel } from "@/data/categories";
import { projectLinkLabels } from "@/lib/project-content";
import { getSiteUrl } from "@/lib/metadata";
import { Identity } from "@/components/Identity";
import { Arrow } from "@/components/Arrow";
import { ContactLinks } from "@/components/ContactLinks";
import { EmbeddedGame } from "@/components/EmbeddedGame";

export function generateStaticParams() {
  return publishedProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const project = getProject((await params).slug);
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

function CaseImage({
  image,
  preload = false,
}: {
  image: ProjectImage;
  preload?: boolean;
}) {
  return (
    <figure
      className={`case-image${image.kind === "mobile" ? " case-image--mobile" : ""}`}
    >
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        style={{ maxWidth: image.width }}
        sizes={
          image.kind === "mobile"
            ? "(max-width: 600px) 90vw, 430px"
            : "(max-width: 1600px) 90vw, 1400px"
        }
        preload={preload}
      />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const index = publishedProjects.findIndex((item) => item.slug === project.slug);
  const nextProject =
    publishedProjects.length > 1
      ? publishedProjects[(index + 1) % publishedProjects.length]
      : undefined;
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="document-header">
        <Link href="/">
          <Identity />
        </Link>
        <Link
          className="text-link"
          href={`/#work-${project.slug}`}
        >
          {copy.project.back} <Arrow />
        </Link>
      </header>
      <main id="main" className="case-study">
        <Link className="mono accent" href={`/#category-${project.category}`}>{categoryLabel(project.category)}</Link>
        <h1>{project.title}</h1>
        <p className="case-intro">{project.summary}</p>
        <dl className="case-facts">
          <div>
            <dt>{copy.project.category}</dt>
            <dd>{categoryLabel(project.category)}</dd>
          </div>
          <div>
            <dt>{copy.project.date}</dt>
            <dd><time dateTime={project.publishedAt}>{project.publishedAt}</time></dd>
          </div>
          {project.technologies.length > 0 && <div>
            <dt>{copy.project.technologies}</dt>
            <dd>{project.technologies.join(" / ")}</dd>
          </div>}
        </dl>
        <nav className="project-links" aria-label={copy.project.links}>
          {Object.entries(projectLinkLabels).map(([key, label]) => {
            const href = project.links[key as keyof typeof projectLinkLabels];
            if (!href) return null;
            return (
              <a key={key} className="text-link" href={href} target="_blank" rel="noopener noreferrer" aria-describedby="project-link-hint">
                {key === "demo" ? project.demoLabel ?? label : label}<Arrow diagonal />
              </a>
            );
          })}
        </nav>
        <p className="mono muted project-link-hint" id="project-link-hint">{copy.project.newTab}</p>
        {project.embedDemo && project.links.demo && <EmbeddedGame src={project.links.demo} title={project.title} />}
        <CaseImage image={project.coverImage} preload />
        <section className="case-text">
          <h2>{project.sectionTitles?.challenge ?? copy.project.challenge}</h2>
          <p>{project.challenge}</p>
        </section>
        {project.approach && (
          <section className="case-text">
            <h2>{project.sectionTitles?.approach ?? copy.project.approach}</h2>
            <p>{project.approach}</p>
          </section>
        )}
        <section className="case-text">
          <h2>{project.sectionTitles?.solution ?? copy.project.solution}</h2>
          <p>{project.solution}</p>
        </section>
        {project.gallery.map((image) => (
          <CaseImage key={image.src} image={image} />
        ))}
        {nextProject && (
          <Link className="next-project" href={`/work/${nextProject.slug}`}>
            <span className="mono">{copy.project.next} / {categoryLabel(nextProject.category)}</span>
            <h2>
              {nextProject.title} <span aria-hidden="true">↗</span>
            </h2>
          </Link>
        )}
        <section className="case-contact">
          <h2>{copy.project.contact}</h2>
          <ContactLinks />
        </section>
      </main>
    </>
  );
}
