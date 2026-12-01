/* Fluenta – Inhalte mit der echten App-Logik laden (js/util.js + js/content.js), ohne Browser.
   Ergebnis ist F.C wie in der App: items/ib (Grammatik, Lesefragen, Dialoge), v/vb (Vokabeln), sets.
   Genutzt von check-content (eingefrorene IDs) und freeze-ids (B-064).
   root = App-Ordner; override = { "content/en/datei.js": "Text" } ersetzt Dateien nur im Speicher. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

export async function loadContent(root = ".", lang = "en", override = {}) {
  const read = rel => (rel in override ? override[rel] : readFileSync(join(root, rel), "utf8"));
  const noop = () => {};
  const ctx = {
    console: { log: noop, warn: noop, error: console.error },
    setTimeout,
    clearTimeout,
    location: { protocol: "file:" },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    addEventListener: noop,
    removeEventListener: noop
  };
  ctx.window = ctx;
  ctx.self = ctx;
  const run = rel => vm.runInContext(read(rel), ctx, { filename: rel });
  ctx.document = {
    addEventListener: noop,
    createElement: () => ({ remove: noop }),
    head: {
      appendChild(s) {
        const rel = String(s.src).split("?")[0];
        try {
          run(rel);
        } catch (e) {
          if (e.code === "ENOENT") return s.onerror && s.onerror();
          throw e;
        }
        s.onload && s.onload();
      }
    }
  };
  vm.createContext(ctx);
  run("js/util.js");
  run("js/content.js");
  const F = ctx.F;
  await F.loadLanguages();
  await F.loadContent(lang);
  return F.C;
}
