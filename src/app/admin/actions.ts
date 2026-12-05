"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { endAdminSession, isPortfolioOwner, startAdminSession } from "@/lib/admin-session";
import { EditorError, formText, publishableProject, readEditorForm } from "@/lib/project-editor";
import { ProjectConflict, projectStorageConfigured, readProjectSnapshot, writeProjectImage, writeProjectSnapshot } from "@/lib/project-store";

export type AdminFormState = { error?: string };

export async function signIn(_state: AdminFormState, form: FormData): Promise<AdminFormState> {
  if (!projectStorageConfigured() || !await startAdminSession(form.get("password")))
    return { error: "Sign-in failed. Check your owner password." };
  redirect("/admin");
}

export async function signOut() {
  await endAdminSession();
  redirect("/admin");
}

function errorState(error: unknown): AdminFormState {
  if (error instanceof EditorError) return { error: error.message };
  if (error instanceof ProjectConflict) return { error: "This project changed while you were editing. Reload the editor and try again." };
  return { error: "Project storage is unavailable. Try again shortly." };
}

function invalidateProject(slug: string) {
  revalidatePath("/");
  revalidatePath(`/work/${slug}`);
  revalidatePath("/sitemap.xml");
}

export async function saveProject(_state: AdminFormState, form: FormData): Promise<AdminFormState> {
  if (!await isPortfolioOwner()) return { error: "Sign in to edit projects." };
  if (!projectStorageConfigured()) return errorState(undefined);
  let destination: string;
  try {
    const slug = formText(form, "slug", 120);
    const intent = formText(form, "intent", 16);
    const { entries, version } = await readProjectSnapshot({ forWrite: true });
    const entry = slug ? entries.find((item) => item.slug === slug) : undefined;
    if (slug && (!entry || entry.revision !== formText(form, "revision", 120))) throw new ProjectConflict();
    const { draft, upload } = await readEditorForm(form, entries, entry);
    const published = intent === "publish" ? publishableProject(draft) : entry?.published;
    if (upload) await writeProjectImage(upload.name, upload.bytes);
    await writeProjectSnapshot([
      ...entries.filter((item) => item.slug !== draft.slug),
      { slug: draft.slug, revision: randomUUID(), draft: intent === "publish" ? undefined : draft, published },
    ], version);
    if (intent === "publish") invalidateProject(draft.slug);
    destination = intent === "preview"
      ? `/admin/preview/${draft.slug}`
      : `/admin?edit=${draft.slug}&status=${intent === "publish" ? "published" : "saved"}`;
  } catch (error) {
    return errorState(error);
  }
  redirect(destination);
}

export async function unpublishProject(_state: AdminFormState, form: FormData): Promise<AdminFormState> {
  if (!await isPortfolioOwner()) return { error: "Sign in to edit projects." };
  if (!projectStorageConfigured()) return errorState(undefined);
  let slug: string;
  try {
    slug = formText(form, "slug", 120);
    const { entries, version } = await readProjectSnapshot({ forWrite: true });
    const entry = entries.find((item) => item.slug === slug);
    if (!entry?.published || entry.revision !== formText(form, "revision", 120)) throw new ProjectConflict();
    await writeProjectSnapshot(entries.map((item) => item.slug === slug
      ? { slug, revision: randomUUID(), draft: entry.draft ?? entry.published }
      : item), version);
    invalidateProject(slug);
  } catch (error) {
    return errorState(error);
  }
  redirect(`/admin?edit=${slug}&status=unpublished`);
}
