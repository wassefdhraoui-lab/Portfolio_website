import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, open, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";
import { cache } from "react";
import { seedImagePaths, seedProjects } from "@/data/projects";
import type { Project, ProjectDraft } from "./project-content";

export type ProjectEntry = {
  slug: string;
  revision: string;
  draft?: ProjectDraft;
  published?: Project;
};

type Snapshot = { entries: ProjectEntry[]; version?: string };

export class ProjectConflict extends Error {}

const snapshotName = "portfolio/projects-v1.json";
const seedEntries: ProjectEntry[] = seedProjects.map((project) => ({
  slug: project.slug,
  revision: `seed-${project.slug}`,
  published: project,
}));

function localRoot() {
  if (process.env.NODE_ENV === "development" && !process.env.VERCEL)
    return process.env.PORTFOLIO_ADMIN_LOCAL_DIR;
}

function blobToken() {
  return process.env.BLOB_READ_WRITE_TOKEN;
}

export function projectStorageConfigured() {
  return Boolean(localRoot() || blobToken());
}

async function readOptional(file: string) {
  try {
    return await readFile(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

function decodeSnapshot(json: string, version?: string): Snapshot {
  const document = JSON.parse(json);
  if (document?.schema !== 1 || !Array.isArray(document.entries))
    throw new Error("Unrecognized project storage format.");
  return { entries: document.entries, version };
}

async function readBlobSnapshotVersion(token: string) {
  try {
    const { etag } = await head(snapshotName, { token });
    if (!etag || etag.startsWith("W/")) throw new Error("Missing strong project storage ETag.");
    return etag;
  } catch (error) {
    if (!(error instanceof BlobNotFoundError)) throw error;
  }
}

export async function readProjectSnapshot({ forWrite = false } = {}): Promise<Snapshot> {
  const root = localRoot();
  if (root) {
    const bytes = await readOptional(path.join(root, snapshotName));
    if (bytes) return decodeSnapshot(bytes.toString("utf8"), createHash("sha256").update(bytes).digest("hex"));
  } else {
    const token = blobToken();
    if (token) {
      // The write API uses the metadata ETag. Downloads can have a representation ETag.
      // Read metadata first so a racing write can't give an older body a newer ETag.
      const version = forWrite ? await readBlobSnapshotVersion(token) : undefined;
      if (!forWrite || version !== undefined) {
        const result = await get(snapshotName, { access: "private", token, useCache: false });
        if (result?.statusCode === 200)
          return decodeSnapshot(await new Response(result.stream).text(), version);
        if (forWrite) throw new ProjectConflict();
      }
    }
  }
  return { entries: seedEntries };
}

export const getPublishedProjects = cache(async () => {
  const { entries } = await readProjectSnapshot();
  return entries.flatMap(({ published }) => published ? [published] : [])
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.slug.localeCompare(b.slug));
});

export async function writeProjectSnapshot(entries: ProjectEntry[], version?: string) {
  const json = JSON.stringify({ schema: 1, entries });
  const root = localRoot();
  if (root) {
    const file = path.join(root, snapshotName);
    const lockPath = `${file}.lock`;
    await mkdir(path.dirname(file), { recursive: true });
    const lock = await open(lockPath, "wx").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "EEXIST") throw new ProjectConflict();
      throw error;
    });
    const temporary = `${file}.${randomUUID()}.tmp`;
    try {
      if ((await readProjectSnapshot()).version !== version) throw new ProjectConflict();
      await writeFile(temporary, json, { mode: 0o600 });
      await rename(temporary, file);
    } finally {
      await lock.close();
      await rm(lockPath, { force: true });
      await rm(temporary, { force: true });
    }
    return;
  }

  const token = blobToken();
  if (!token) throw new Error("Project storage is unavailable.");
  try {
    await put(snapshotName, json, {
      access: "private",
      token,
      contentType: "application/json",
      allowOverwrite: version !== undefined,
      ifMatch: version,
    });
  } catch (error) {
    // The first writer creates the object without overwrite permission.
    if (error instanceof BlobPreconditionFailedError ||
      (version === undefined && await readBlobSnapshotVersion(token).catch(() => undefined)))
      throw new ProjectConflict();
    throw error;
  }
}

export async function writeProjectImage(name: string, bytes: Buffer) {
  const key = `portfolio/images/${name}`;
  const root = localRoot();
  if (root) {
    const file = path.join(root, key);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, bytes, { flag: "wx", mode: 0o600 });
    return;
  }
  const token = blobToken();
  if (!token) throw new Error("Project storage is unavailable.");
  await put(key, bytes, { access: "private", token, contentType: "image/webp" });
}

export async function readProjectImage(name: string) {
  const seedPath = seedImagePaths.get(name);
  if (seedPath) return new Uint8Array(await readFile(seedPath));

  const key = `portfolio/images/${name}`;
  const root = localRoot();
  if (root) {
    const bytes = await readOptional(path.join(root, key));
    return bytes ? new Uint8Array(bytes) : null;
  }
  const token = blobToken();
  if (!token) return null;
  const result = await get(key, { access: "private", token, useCache: false });
  return result?.statusCode === 200 ? result.stream : null;
}
