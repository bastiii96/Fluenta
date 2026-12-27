/* Fluenta – schreibt grafik/liste.js: alle Grafiken und ein Prüfwert über ihren Inhalt (E-063).
   Nach jeder Änderung in grafik/ aufrufen:  node tools/grafik-liste.mjs
   Der Service Worker lädt die Grafiken nur neu, wenn sich der Prüfwert ändert. check-shell.mjs prüft, ob die Liste stimmt. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function scan(root = ".") {
  const h = createHash("sha256"),
    dateien = [];
  for (const dir of readdirSync(join(root, "grafik"), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort())
    for (const f of readdirSync(join(root, "grafik", dir)).sort()) {
      const p = `grafik/${dir}/${f}`;
      dateien.push(p);
      h.update(p).update(readFileSync(join(root, p)));
    }
  return { stand: h.digest("hex").slice(0, 10), dateien };
}
export function readList(root = ".") {
  const m = readFileSync(join(root, "grafik/liste.js"), "utf8").match(/FLUENTA_GRAFIK = (\{[\s\S]*\});/);
  if (!m) throw new Error("grafik/liste.js nicht lesbar");
  return JSON.parse(m[1]);
}
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const l = scan();
  writeFileSync("grafik/liste.js", `/* Automatisch erzeugt von tools/grafik-liste.mjs. Nicht von Hand ändern. */\nself.FLUENTA_GRAFIK = ${JSON.stringify(l, null, 1)};\n`);
  console.log(`${l.dateien.length} Grafiken, Stand ${l.stand}`);
}
