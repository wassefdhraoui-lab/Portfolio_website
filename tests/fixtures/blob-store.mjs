import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { gzipSync } from "node:zlib";

// Intercept the installed Blob SDK's HTTP transport while running the production build.
const { Agent, setGlobalDispatcher } = createRequire(import.meta.resolve("@vercel/blob"))("undici");
const api = "https://vercel.com";
const store = "https://testcatalog.private.blob.vercel-storage.com";
const snapshot = "portfolio/projects-v1.json";
const blobs = new Map();

process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_testcatalog_fixture";
process.env.VERCEL_BLOB_API_URL = api + "/api/blob";
process.env.VERCEL_BLOB_RETRIES = "0";
process.env.PORTFOLIO_ADMIN_PASSWORD_HASH = createHash("sha256").update("a".repeat(43)).digest("hex");
process.env.PORTFOLIO_ADMIN_SESSION_SECRET = "b".repeat(64);
process.env.NEXT_TELEMETRY_DISABLED = "1";

const server = createServer(async (req, res) => {
  const url = new URL(req.url, store);
  if (req.method === "GET") {
    if (url.pathname === "/api/blob") {
      const key = url.searchParams.get("url");
      const blob = blobs.get(key);
      res.setHeader("Content-Type", "application/json");
      if (!blob) return res.writeHead(404).end(JSON.stringify({ error: { code: "not_found" } }));
      return res.end(JSON.stringify({ etag: blob.etag }));
    }

    const key = url.pathname.slice(1);
    const blob = blobs.get(key);
    if (!blob) return res.writeHead(404).end();
    if (url.searchParams.get("cache") !== "0")
      return res.writeHead(500).end("Expected a consistent read");

    const compress = key === snapshot && req.headers["accept-encoding"] !== "identity";
    const headers = { "Content-Type": blob.contentType, ETag: blob.etag };
    if (compress) {
      headers.ETag = "W/" + blob.etag;
      headers["Content-Encoding"] = "gzip";
    }
    return res.writeHead(200, headers).end(compress ? gzipSync(blob.body) : blob.body);
  }

  const key = url.searchParams.get("pathname");
  if (req.method !== "PUT" || url.pathname !== "/api/blob/" || !key || req.headers["x-vercel-blob-access"] !== "private")
    return res.writeHead(501).end();

  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = Buffer.concat(chunks);
  const current = blobs.get(key);
  const expected = req.headers["x-if-match"];
  if ((current && (req.headers["x-allow-overwrite"] !== "1" || expected !== current.etag)) || (!current && expected)) {
    res.setHeader("Content-Type", "application/json");
    return res.writeHead(412).end(JSON.stringify({ error: { code: "precondition_failed" } }));
  }

  const etag = '"' + createHash("sha256").update(body).digest("hex") + '"';
  const contentType = req.headers["x-content-type"];
  blobs.set(key, { body, etag, contentType });
  const blobUrl = store + "/" + key;
  res.setHeader("Content-Type", "application/json");
  return res.end(JSON.stringify({ url: blobUrl, downloadUrl: blobUrl + "?download=1", pathname: key, contentType, etag }));
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
server.unref();
const fixtureOrigin = "http://127.0.0.1:" + server.address().port;
const dispatcher = new Agent();
setGlobalDispatcher({
  dispatch(options, handler) {
    const origin = String(options.origin);
    if (origin === api || origin === store)
      return dispatcher.dispatch({ ...options, origin: fixtureOrigin }, handler);
    if (new URL(origin).hostname === "127.0.0.1")
      return dispatcher.dispatch(options, handler);
    throw new Error("Unmocked network request from admin fixture");
  },
});
