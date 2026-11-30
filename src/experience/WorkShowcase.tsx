import Image from "next/image";
import Link from "next/link";
import { getPublishedProjects } from "@/lib/project-store";
import { projectMediaPrefix } from "@/lib/project-content";
import { categories } from "@/data/categories";
import { copy, conversationHref } from "@/data/site";

export async function WorkShowcase() {
  const publishedProjects = await getPublishedProjects();
  return (
    <section id="work" className="work-section" aria-labelledby="work-heading">
      <div className="section-kicker">
        <span className="mono">{copy.work.kicker}</span><span className="mono">{copy.work.aside}</span>
      </div>
      <div className="work-title-row">
        <h2 id="work-heading">{copy.work.heading[0]}<br /><span className="serifless-italic">{copy.work.heading[1]}</span></h2>
        <span className="work-punctuation" aria-hidden="true">[w]</span>
      </div>
      <nav className="category-nav" aria-label={copy.work.categoryNav}>
        {categories.map((category) => <a key={category.id} href={`#category-${category.id}`}>{category.label}<span aria-hidden="true">↓</span></a>)}
      </nav>
      {publishedProjects.length === 0 && (
        <div className="work-in-progress" data-reactive>
          <span className="work-watermark" aria-hidden="true">{copy.work.empty.watermark}</span>
          <div className="work-proof" data-motion-target>
            <div className="proof-top mono"><span>{copy.work.empty.label}</span><span aria-hidden="true">●</span></div>
            <span className="proof-title">{copy.work.empty.title[0]}<br />{copy.work.empty.title[1]}</span>
            <div className="proof-bottom">
              <p>{copy.work.empty.message}<br />{copy.work.empty.detail}</p>
              <span className="mono">{copy.work.empty.signature}</span>
            </div>
          </div>
          <div className="work-empty-caption">
            <span className="mono">{copy.work.empty.caption}</span>
            <a href={conversationHref()} className="text-link">{copy.work.empty.contact}<span aria-hidden="true">↗</span></a>
          </div>
        </div>
      )}
      <div className="project-categories">
        {categories.map((category) => {
          const projects = publishedProjects.filter((project) => project.category === category.id);
          return (
            <section className="project-category" key={category.id} aria-labelledby={`category-${category.id}`}>
              <h3 id={`category-${category.id}`} tabIndex={-1} className="category-heading">{category.label}</h3>
              {projects.length === 0 ? <p className="category-empty">{copy.work.categoryEmpty}</p> : (
                <div className="project-sequence">
                  {projects.map((project) => {
                    const title = project.listingTitle ?? project.title;
                    return (
                      <article className="portfolio-project" key={project.slug}>
                        <Link className="project-row" id={`work-${project.slug}`} href={`/work/${project.slug}`}>
                          <div>
                            <h4>{title}</h4>
                            <p>{project.listingSubtitle ?? project.summary}</p>
                          </div>
                          <span className="project-row-action">
                            {project.category === "services" ? "View case study" : "View project"}
                            <span aria-hidden="true"> ↗</span>
                          </span>
                        </Link>
                        <figure className="project-preview">
                          <Image
                            src={project.coverImage.src}
                            alt={project.coverImage.alt}
                            width={project.coverImage.width}
                            height={project.coverImage.height}
                            sizes="(max-width: 480px) 90vw, (max-width: 739px) 420px, 360px"
                            loading="eager"
                            unoptimized={project.coverImage.src.startsWith(projectMediaPrefix)}
                          />
                          <figcaption>{title}</figcaption>
                        </figure>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </section>
  );
}
