"use client";

import Image from "next/image";
import { useActionState, useState } from "react";
import { categories, type Category } from "@/data/categories";
import { projectMediaPrefix, type ProjectDraft } from "@/lib/project-content";
import type { ProjectEntry } from "@/lib/project-store";
import { saveProject, signIn, unpublishProject } from "./actions";

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form className="admin-form" action={action}>
      <label>
        Owner password
        <input name="password" type="password" autoComplete="current-password" required maxLength={43} />
      </label>
      {state.error && <p className="admin-error" role="alert">{state.error}</p>}
      <button className="admin-primary" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

function EntryIdentity({ entry }: { entry?: ProjectEntry }) {
  return entry && <>
    <input type="hidden" name="slug" value={entry.slug} />
    <input type="hidden" name="revision" value={entry.revision} />
  </>;
}

export function ProjectEditor({ entry }: { entry?: ProjectEntry }) {
  const project = entry?.draft ?? entry?.published;
  const [state, action, pending] = useActionState(saveProject, {});
  const [category, setCategory] = useState<Category>(project?.category ?? "2d-games");
  const [fields, setFields] = useState({
    title: project?.title ?? "",
    summary: project?.summary ?? "",
    description: project?.description ?? "",
    challenge: project?.challenge ?? "",
    approach: project?.approach ?? "",
    solution: project?.solution ?? "",
    demo: project?.links.demo ?? "",
    github: project?.links.github ?? "",
    embedUrl: project?.embedUrl ?? (project?.embedDemo ? project.links.demo ?? "" : ""),
    alt: project?.coverImage?.alt ?? "",
  });
  const game = category === "2d-games" || category === "3d-games";
  const automation = category === "services";
  const legacy = project?.category === category ? project : undefined;
  const cover = project?.coverImage;

  function field(name: keyof typeof fields, label: string, limit: number, type: "text" | "url" | "area" = "text") {
    const labelId = `editor-label-${name}`;
    const input = {
      name,
      "aria-labelledby": labelId,
      value: fields[name],
      maxLength: limit,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        setFields((current) => ({ ...current, [name]: value }));
      },
    };
    return <label><span id={labelId}>{label}</span>{type === "area" ? <textarea {...input} rows={4} /> : <input {...input} type={type} required={name === "title"} />}</label>;
  }

  return (
    <form className="admin-form" action={action}>
      <EntryIdentity entry={entry} />
      <fieldset disabled={pending}>
        <div className="admin-fields">
          {field("title", "Project title", 140)}
          <label>
            Category
            <select name="category" value={category} onChange={(event) => setCategory(event.target.value as Category)}>
              {categories.filter(({ id }) => ["2d-games", "3d-games", "websites", "services"].includes(id)).map(({ id, label }) => (
                <option key={id} value={id}>{id === "services" ? "Services → Automation" : label}</option>
              ))}
            </select>
          </label>
        </div>
        {field("summary", "Summary", 300, "area")}
        {field("description", "Full description", 6000, "area")}
        {(automation || legacy?.challenge) && field("challenge", automation ? "The problem" : heading(legacy, "challenge", "The idea"), 6000, "area")}
        {(automation || legacy?.approach) && field("approach", automation ? "The workflow" : heading(legacy, "approach", "My approach"), 6000, "area")}
        {(automation || game || legacy?.solution) && field("solution", automation ? "The result" : game ? "How to play" : heading(legacy, "solution", "What I built"), 6000, "area")}
        <div className="admin-fields">
          {field("demo", "Live URL (optional)", 2048, "url")}
          {field("github", "GitHub URL", 2048, "url")}
        </div>
        {game && field("embedUrl", "Embed URL (optional, HTTPS)", 2048, "url")}
        <div className="admin-thumbnail">
          {cover && (
            <Image
              src={cover.src}
              alt={cover.alt}
              width={cover.width}
              height={cover.height}
              sizes="240px"
              unoptimized={cover.src.startsWith(projectMediaPrefix)}
            />
          )}
          <label>
            {cover ? "Replace thumbnail" : "Upload thumbnail"}
            <input name="thumbnail" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="thumbnail-help" />
          </label>
          <p id="thumbnail-help">JPEG, PNG, or WebP up to 3 MB.</p>
          {field("alt", "Thumbnail alt text", 240)}
        </div>
        {state.error && <p className="admin-error" role="alert">{state.error}</p>}
        <div className="admin-actions">
          <button type="submit" name="intent" value="save">Save draft</button>
          <button type="submit" name="intent" value="preview">Save and preview</button>
          <button className="admin-primary" type="submit" name="intent" value="publish">{entry?.published ? "Publish changes" : "Publish"}</button>
          {pending && <span role="status">Saving…</span>}
        </div>
      </fieldset>
    </form>
  );
}

function heading(project: ProjectDraft | undefined, key: "challenge" | "approach" | "solution", fallback: string) {
  return project?.sectionTitles?.[key] ?? fallback;
}

export function UnpublishForm({ entry }: { entry: ProjectEntry }) {
  const [state, action, pending] = useActionState(unpublishProject, {});
  return (
    <form className="admin-unpublish" action={action}>
      <EntryIdentity entry={entry} />
      <button type="submit" disabled={pending}>{pending ? "Unpublishing…" : "Unpublish"}</button>
      {state.error && <p className="admin-error" role="alert">{state.error}</p>}
    </form>
  );
}
