import { createHash, randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const production = process.argv[2] === "--production-credentials";
const directory = path.resolve(".portfolio-admin", production ? "production" : "preview");
await mkdir(directory, { recursive: true, mode: 0o700 });

async function localSecret(filename, encoding) {
  const file = path.join(directory, filename);
  try {
    await writeFile(file, `${randomBytes(32).toString(encoding)}\n`, { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  return (await readFile(file, "utf8")).trim();
}

const password = await localSecret("owner-password.txt", "base64url");
const credentials = {
  PORTFOLIO_ADMIN_PASSWORD_HASH: createHash("sha256").update(password).digest("hex"),
  PORTFOLIO_ADMIN_SESSION_SECRET: await localSecret("session-key.txt", "hex"),
};

if (production) {
  const config = Object.entries(credentials).map(([key, value]) => `${key}=${value}`).join("\n");
  await writeFile(path.join(directory, "vercel.env"), `${config}\n`, { mode: 0o600 });
  console.log("Wrote the environment settings and owner password to .portfolio-admin/production/.");
} else {
  const port = process.argv[2] ?? "3010";
  if (!/^\d{4,5}$/.test(port) || Number(port) > 65535) throw new Error("Use an unprivileged port number.");
  const origin = `http://127.0.0.1:${port}`;
  await writeFile(path.join(directory, "tsconfig.json"), JSON.stringify({ extends: "../../tsconfig.json" }));
  console.log(`Admin preview: ${origin}/admin`);
  console.log("The local owner password is in .portfolio-admin/preview/owner-password.txt.");
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1", "--port", port], {
    stdio: "inherit",
    env: {
      ...process.env,
      ...credentials,
      PORTFOLIO_ADMIN_LOCAL_DIR: path.join(directory, "data"),
      PORTFOLIO_ADMIN_PREVIEW: "1",
      SITE_URL: origin,
      NEXT_TELEMETRY_DISABLED: "1",
    },
  });
  server.on("exit", (code) => { process.exitCode = code ?? 1; });
}
