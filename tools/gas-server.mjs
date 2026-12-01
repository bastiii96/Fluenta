/* Fluenta – backend/Code.gs im Nachbau als lokaler HTTP-Server (für den Rauchtest, Pfad „Liga Ende-zu-Ende“).
   GET ?a=… → doGet, POST (text/plain, JSON) → doPost. CORS offen, weil die App auf einem anderen Port läuft.
   Aufruf einzeln: node tools/gas-server.mjs [port]   (Standard 8766) */
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadBackend } from "./gas-mock.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

export function startGasServer(port = 8766, file = path.join(here, "..", "backend", "Code.gs")) {
  const b = loadBackend(file);
  const srv = http.createServer((req, res) => {
    const send = o => {
      res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
      res.end(JSON.stringify(o));
    };
    const u = new URL(req.url, "http://x");
    if (req.method === "GET") return send(b.get(Object.fromEntries(u.searchParams)));
    let body = "";
    req.on("data", c => (body += c));
    req.on("end", () => send(b.raw(body)));
  });
  return new Promise(res => srv.listen(port, () => res({ server: srv, backend: b, close: () => srv.close() })));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = +process.argv[2] || 8766;
  await startGasServer(port);
  console.log(`Code.gs-Nachbau läuft auf http://localhost:${port}/exec`);
}
