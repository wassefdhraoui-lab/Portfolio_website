import { existsSync } from "node:fs";
import path from "node:path";
import content from "./projects.json";
import { parseProjects } from "../lib/project-content";

export type { Project, ProjectImage } from "../lib/project-content";
export const publishedProjects = parseProjects(content);

// Fail the build rather than publishing broken media.
for (const project of publishedProjects) {
  for (const image of [project.coverImage, ...project.gallery]) {
    if (!existsSync(path.join(process.cwd(), "public", image.src)))
      throw new Error(`Project content: ${project.slug} is missing public${image.src}`);
  }
}
export const getProject = (slug: string) =>
  publishedProjects.find((project) => project.slug === slug);
