import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import content from "./projects.json";
import { parseProjects, projectMediaPrefix } from "../lib/project-content";

export const seedProjects = parseProjects(content);
export const seedImagePaths = new Map<string, string>();

// Fail the build rather than publishing broken media.
for (const project of seedProjects) {
  for (const image of [project.coverImage, ...project.gallery]) {
    const name = image.src.startsWith(projectMediaPrefix) ? image.src.slice(projectMediaPrefix.length) : undefined;
    const file = name ? path.join(process.cwd(), "src/data/project-images", name) : path.join(process.cwd(), "public", image.src);
    if (!existsSync(file)) throw new Error(`Project content: ${project.slug} is missing ${image.src}`);
    if (name) seedImagePaths.set(name, file);
  }
}
