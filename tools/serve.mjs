/* Fluenta – kleiner statischer Webserver für die Tests (ersetzt python3 -m http.server, läuft auch unter Windows).
   startStatic(root, port) → { url, port, close }. port 0 = freier Port.
   Einzeln:  node tools/serve.mjs [port]   (Standard 8765, App unter http://127.0.0.1:8765/index.html) */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, normalize, extname, resolve } from "node:path";

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".md": "text/plain; charset=utf-8"
};

export function startStatic(root = ".", port = 0) {
  const base = resolve(root);
  const sockets = new Set();
  const edit = { fn: null }; // Tests können Dateien beim Ausliefern verändern, z. B. eine neue Version vortäuschen (B-107)
  const srv = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = normalize(join(base, p));
      if (!file.startsWith(base)) throw Object.assign(new Error("außerhalb"), { code: "ENOENT" });
      const data = await readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Cache-Control": "no-cache" });
      res.end(edit.fn ? edit.fn(p, data) : data);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404");
    }
  });
  srv.on("connection", s => {
    sockets.add(s);
    s.on("close", () => sockets.delete(s));
  });
  return new Promise((ok, fail) => {
    srv.once("error", fail);
    srv.listen(port, "127.0.0.1", () => {
      const p = srv.address().port;
      ok({
        port: p,
        edit,
        url: `http://127.0.0.1:${p}/index.html`,
        // Verbindungen hart schließen: sonst hält Chrome sie offen und „offline“ wäre nicht offline
        close: () =>
          new Promise(r => {
            for (const s of sockets) s.destroy();
            srv.close(() => r());
          })
      });
    });
  });
}

if (process.argv[1] && import.meta.url.endsWith("serve.mjs") && process.argv[1].replace(/\\/g, "/").endsWith("serve.mjs")) {
  const s = await startStatic(".", +(process.argv[2] || 8765));
  console.log("Fluenta läuft unter " + s.url + " (Strg+C beendet)");
}
