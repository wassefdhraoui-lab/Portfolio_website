import { notFound, redirect } from "next/navigation";
import { ProjectDetails } from "@/components/ProjectDetails";
import { isPortfolioOwner } from "@/lib/admin-session";
import { readProjectSnapshot } from "@/lib/project-store";

export const dynamic = "force-dynamic";

export default async function AdminPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (!await isPortfolioOwner()) redirect("/admin");
  const { slug } = await params;
  const { entries } = await readProjectSnapshot();
  const draft = entries.find((entry) => entry.slug === slug)?.draft;
  if (!draft) notFound();
  return <ProjectDetails project={draft} preview />;
}
