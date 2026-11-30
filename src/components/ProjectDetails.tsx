import Image from "next/image";
import Link from "next/link";
import { categoryLabel } from "@/data/categories";
import { copy } from "@/data/site";
import { projectLinkLabels, projectMediaPrefix, type ProjectDraft, type ProjectImage } from "@/lib/project-content";
import { Identity } from "./Identity";
import { Arrow } from "./Arrow";
import { ContactLinks } from "./ContactLinks";
import { EmbeddedGame } from "./EmbeddedGame";

function CaseImage({ image, preload = false }: { image: ProjectImage; preload?: boolean }) {
  return (
    <figure className={`case-image${image.kind === "mobile" ? " case-image--mobile" : ""}`}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        style={{ maxWidth: image.width }}
        sizes={image.kind === "mobile" ? "(max-width: 600px) 90vw, 430px" : "(max-width: 1600px) 90vw, 1400px"}
        preload={preload}
        unoptimized={image.src.startsWith(projectMediaPrefix)}
      />
      {image.caption && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}

export function ProjectDetails({ project, nextProject, preview = false }: {
  project: ProjectDraft;
  nextProject?: ProjectDraft;
  preview?: boolean;
}) {
  const embedUrl = project.embedUrl ?? (project.embedDemo ? project.links.demo : undefined);
  const sections = [
    { heading: "Description", text: project.description },
    ...(["challenge", "approach", "solution"] as const).map((key) => ({
      heading: project.sectionTitles?.[key] ?? copy.project[key],
      text: project[key],
    })),
  ];
  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="document-header">
        <Link href="/"><Identity /></Link>
        <Link className="text-link" href={preview ? `/admin?edit=${project.slug}` : `/#work-${project.slug}`}>
          {preview ? "Back to editor" : copy.project.back} <Arrow />
        </Link>
      </header>
      <main id="main" className="case-study">
        {preview ? <p className="mono accent">Private preview · {categoryLabel(project.category)}</p> : (
          <Link className="mono accent" href={`/#category-${project.category}`}>{categoryLabel(project.category)}</Link>
        )}
        <h1>{project.title}</h1>
        {project.summary && <p className="case-intro">{project.summary}</p>}
        <dl className="case-facts">
          <div>
            <dt>{copy.project.category}</dt>
            <dd>{categoryLabel(project.category)}</dd>
          </div>
          {project.publishedAt && <div>
            <dt>{copy.project.date}</dt>
            <dd><time dateTime={project.publishedAt}>{project.publishedAt}</time></dd>
          </div>}
          {project.technologies.length > 0 && <div>
            <dt>{copy.project.technologies}</dt>
            <dd>{project.technologies.join(" / ")}</dd>
          </div>}
        </dl>
        {Object.values(project.links).some(Boolean) && (
          <>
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
          </>
        )}
        {embedUrl && <EmbeddedGame src={embedUrl} title={project.title} />}
        {project.coverImage && <CaseImage image={project.coverImage} preload />}
        {sections.map(({ heading, text }, index) => text && (
          <section className="case-text" key={index}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
        {project.gallery.map((image) => <CaseImage key={image.src} image={image} />)}
        {nextProject && (
          <Link className="next-project" href={`/work/${nextProject.slug}`}>
            <span className="mono">{copy.project.next} / {categoryLabel(nextProject.category)}</span>
            <h2>{nextProject.title} <span aria-hidden="true">↗</span></h2>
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
