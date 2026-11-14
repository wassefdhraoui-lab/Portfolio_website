// Isolated browser-test app: production src/data/projects.json is never changed.
import { cp, mkdir, mkdtemp, readFile, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
import sharp from "sharp";

const root = process.cwd();
const parent = path.join(root, "qa-artifacts", "fixtures");
await mkdir(parent, { recursive: true });
const checkout = await mkdtemp(path.join(parent, "run-"));
for (const entry of ["src", "public", "next.config.ts", "tsconfig.json", "next-env.d.ts", "package.json"]) {
  await cp(path.join(root, entry), path.join(checkout, entry), { recursive: true });
}
await symlink(path.join(root, "node_modules"), path.join(checkout, "node_modules"), process.platform === "win32" ? "junction" : "dir");
// Resolve the shared dependency junction inside Turbopack's allowed root.
const configPath = path.join(checkout, "next.config.ts");
const config = await readFile(configPath, "utf8");
await writeFile(configPath, config.replace("root: process.cwd()", `root: ${JSON.stringify(root)}`));
const fixtures = JSON.parse(await readFile(path.join(root, "tests/fixtures/projects.json"), "utf8"));
await writeFile(path.join(checkout, "src/data/projects.json"), JSON.stringify(fixtures, null, 2));
for (const project of fixtures.filter((item) => item.status === "published")) {
  const directory = path.join(checkout, "public", "projects", project.slug);
  await mkdir(directory, { recursive: true });
  // Synthetic image used exclusively by this isolated app, never production.
  await sharp({ create: { width: 640, height: 400, channels: 3, background: "#d9f76a" } }).webp().toFile(path.join(directory, "fixture.webp"));
}
console.log(`Isolated synthetic test app: ${checkout}`);
const options = {
  cwd: checkout,
  stdio: "inherit",
  env: { ...process.env, SITE_URL: "http://127.0.0.1:3101", NEXT_TELEMETRY_DISABLED: "1" },
};
const next = path.join(root, "node_modules/next/dist/bin/next");
let child = spawn(process.execPath, [next, "build"], options);
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => child.kill(signal));
const built = await new Promise((resolve) => child.on("exit", resolve));
if (built !== 0) process.exit(built ?? 1);
child = spawn(process.execPath, [next, "start", "--hostname", "127.0.0.1", "--port", "3101"], options);
child.on("exit", (code) => process.exit(code ?? 1));
