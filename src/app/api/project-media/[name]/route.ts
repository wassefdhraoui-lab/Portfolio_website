import { isPortfolioOwner } from "@/lib/admin-session";
import { projectMediaName, projectMediaPrefix, type ProjectDraft } from "@/lib/project-content";
import { readProjectImage, readProjectSnapshot } from "@/lib/project-store";

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };

export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const missing = () => new Response(null, { status: 404, headers });
  if (!projectMediaName.test(name)) return missing();

  const src = projectMediaPrefix + name;
  const usesImage = (project?: ProjectDraft) =>
    project?.coverImage?.src === src || project?.gallery.some((image) => image.src === src);
  const { entries } = await readProjectSnapshot();
  const published = entries.some((entry) => usesImage(entry.published));
  if (!published && !(entries.some((entry) => usesImage(entry.draft)) && await isPortfolioOwner()))
    return missing();

  const image = await readProjectImage(name);
  return image ? new Response(image, { headers: { ...headers, "Content-Type": "image/webp" } }) : missing();
}
