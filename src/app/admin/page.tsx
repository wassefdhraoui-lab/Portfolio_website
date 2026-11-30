import Link from "next/link";
import { categoryLabel } from "@/data/categories";
import { Identity } from "@/components/Identity";
import { adminCredentialsConfigured, isPortfolioOwner } from "@/lib/admin-session";
import { projectStorageConfigured, readProjectSnapshot } from "@/lib/project-store";
import { signOut } from "./actions";
import { ProjectEditor, SignInForm, UnpublishForm } from "./AdminForms";

export const dynamic = "force-dynamic";

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ edit?: string; status?: string }>;
}) {
  const configured = adminCredentialsConfigured() && projectStorageConfigured();
  const owner = configured && await isPortfolioOwner();
  const snapshot = owner ? await readProjectSnapshot().catch(() => undefined) : undefined;
  const { edit, status } = owner ? await searchParams : {};
  const entries = snapshot?.entries.toSorted((a, b) => a.slug.localeCompare(b.slug)) ?? [];
  const selected = entries.find((entry) => entry.slug === edit);
  const message = status === "published" ? "Project published." : status === "saved" ? "Draft saved privately."
    : status === "unpublished" ? "Project unpublished. Your draft is still available." : undefined;

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-main">Skip to content</a>
      <header className="admin-header">
        <Link href="/" aria-label="View portfolio"><Identity /></Link>
        {owner && <form action={signOut}><button>Sign out</button></form>}
      </header>
      <main id="admin-main">
        <h1>Project admin</h1>
        {!configured ? <p className="admin-sign-in">Admin setup is required. See the portfolio README to enable sign-in and storage.</p>
          : !owner ? <section className="admin-sign-in" aria-label="Owner sign-in"><SignInForm /></section>
          : !snapshot ? <p role="alert">Project storage is unavailable. Try again shortly.</p>
          : (
            <div className="admin-dashboard">
              <aside className="admin-library" aria-labelledby="admin-projects">
                <div className="admin-library-heading">
                  <h2 id="admin-projects">Projects</h2>
                  <Link href="/admin">Add project</Link>
                </div>
                <ul>
                  {entries.map((entry) => {
                    const project = entry.draft ?? entry.published!;
                    return (
                      <li key={entry.slug}>
                        <Link href={`/admin?edit=${entry.slug}`} aria-current={selected?.slug === entry.slug ? "page" : undefined}>
                          <strong>{project.title}</strong>
                          <span>{categoryLabel(project.category)} · {entry.published ? (entry.draft ? "Published · draft edits" : "Published") : "Draft"}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </aside>
              <section className="admin-editor" aria-labelledby="editor-title">
                <h2 id="editor-title">{selected ? "Edit project" : "New project"}</h2>
                {message && selected && <p className="admin-notice" role="status">{message}</p>}
                {selected?.draft && <Link className="admin-preview-link" href={`/admin/preview/${selected.slug}`}>Preview saved draft</Link>}
                <ProjectEditor key={selected?.revision ?? "new"} entry={selected} />
                {selected?.published && (
                  <div className="admin-published-actions">
                    <Link href={`/work/${selected.slug}`}>View published project</Link>
                    <UnpublishForm key={selected.revision} entry={selected} />
                  </div>
                )}
              </section>
            </div>
          )}
      </main>
    </div>
  );
}
