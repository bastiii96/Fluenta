/* Fluenta – B-064, EINMALIGES Skript: feste id für jede Grammatik-Aufgabe, jeden Dialog und jede Lesefrage.
   Die id ist gleich der ID, die die App bis 2.4.6 berechnet hat (thema:index, d:paket:index, r:text:index),
   damit bestehende Fortschritte an derselben Aufgabe hängen bleiben.
   Arbeitsweise: zeilenweise (ein Element pro Zeile), `id:"…",` direkt nach der öffnenden Klammer.
   Vor dem Schreiben wird alles mit der echten App-Logik (tools/load-content.mjs) vorher/nachher verglichen:
   gleiche IDs in gleicher Reihenfolge, gleiche Inhalte, gleiche Vokabeln und Sets, keine Inhaltsprobleme.
   Bei jeder Abweichung: Abbruch ohne zu schreiben (Exit 1).
   Aufruf im App-Ordner:  node tools/freeze-ids.mjs [sprache] [--dry]
   Nach dem Lauf nicht wieder benutzen: neue Inhalte bekommen ihre id von Hand (docs/06). */
import { readFileSync, writeFileSync } from "node:fs";
import { loadContent } from "./load-content.mjs";

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const lang = args.find(a => !a.startsWith("--")) || "en";
const dir = `content/${lang}`;
const fail = msg => {
  console.error("ABBRUCH, nichts geschrieben: " + msg);
  process.exit(1);
};

/* Manifest lesen (Dateireihenfolge wie in der App) */
let files = [];
{
  const Fluenta = { manifest: f => (files = f) };
  new Function("Fluenta", readFileSync(`${dir}/manifest.js`, "utf8"))(Fluenta);
}

const before = await loadContent(".", lang);
if (before.problems.length) fail("Inhaltsprobleme schon vorher: " + before.problems.join("; "));

/* Zeilenweise Einfügen */
const q = s => JSON.stringify(s);
const override = {};
let inserted = 0;
for (const f of files) {
  const rel = `${dir}/${f}`;
  const lines = readFileSync(rel, "utf8").split("\n");
  let pack = null;
  let section = null;
  let owner = null; // Thema- oder Lesetext-id
  let idx = 0;
  let dIdx = 0;
  let changed = false;
  lines.forEach((line, n) => {
    let m;
    if (/^Fluenta\.pack\(\{/.test(line)) {
      pack = null;
      section = null;
      dIdx = 0;
    }
    if ((m = line.match(/^id:\s*"([^"]+)"/))) pack = m[1];
    if ((m = line.match(/^(topics|vocab|reads|dialogs)\s*:\s*\[/))) {
      section = m[1];
      owner = null;
      return;
    }
    const at = `${f}:${n + 1}`;
    if (/^\{\s*id\s*:/.test(line) && section === "dialogs") fail(`${at}: hat schon eine id`);
    if (section === "topics") {
      if ((m = line.match(/^\{id:"([^"]+)", lv:/))) {
        owner = m[1];
        idx = 0;
        return;
      }
      if (/^\{(m|g|s|e|t):/.test(line)) {
        if (!owner) fail(`${at}: Aufgabe ohne Thema`);
        lines[n] = "{id:" + q(owner + ":" + idx++) + "," + line.slice(1);
        inserted++;
        changed = true;
      } else if (/^\{\s*id\s*:\s*"[^"]*:\d+"/.test(line)) fail(`${at}: Aufgabe hat schon eine id`);
    } else if (section === "reads") {
      if ((m = line.match(/^\{id:"([^"]+)", lv:/))) {
        owner = m[1];
        idx = 0;
        return;
      }
      if (/^\{q:/.test(line)) {
        if (!owner) fail(`${at}: Lesefrage ohne Lesetext`);
        lines[n] = "{id:" + q("r:" + owner + ":" + idx++) + "," + line.slice(1);
        inserted++;
        changed = true;
      }
    } else if (section === "dialogs") {
      if (/^\{/.test(line)) {
        if (!pack) fail(`${at}: Dialog ohne Paket-id`);
        lines[n] = "{id:" + q("d:" + pack + ":" + dIdx++) + "," + line.slice(1);
        inserted++;
        changed = true;
      }
    }
  });
  if (changed) override[rel] = lines.join("\n");
}

/* Vergleich vorher/nachher mit der echten App-Logik */
const after = await loadContent(".", lang, override);
const canon = o => JSON.stringify(o, (k, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(x => [x, v[x]])) : v));
if (after.problems.length) fail("Inhaltsprobleme nachher: " + after.problems.join("; "));
if (inserted !== before.items.length) fail(`${inserted} ids eingefügt, aber ${before.items.length} Elemente in der App`);
if (after.items.length !== before.items.length) fail("Anzahl Elemente geändert");
before.items.forEach((a, i) => {
  const b = after.items[i];
  if (a.id !== b.id) fail(`Element ${i}: ID ${a.id} → ${b.id}`);
  if (canon(a) !== canon(b)) fail(`Element ${a.id}: Inhalt weicht ab`);
});
/* jede Rohdatei hat jetzt eine eigene id, gleich der App-ID */
const raw = [];
for (const p of after.packs) {
  for (const t of p.topics || []) for (const it of t.items || []) raw.push(it.id);
  for (const r of p.reads || []) for (const x of r.q || []) raw.push(x.id);
  for (const d of p.dialogs || []) raw.push(d.id);
}
if (raw.some(x => typeof x !== "string" || !x)) fail("Element ohne eigene id");
if (new Set(raw).size !== raw.length) fail("doppelte id");
const ids = new Set(before.items.map(x => x.id));
if (raw.length !== ids.size || raw.some(x => !ids.has(x))) fail("eigene ids ≠ heutige App-IDs");
if (canon(after.v) !== canon(before.v)) fail("Vokabeln weichen ab");
if (canon(after.sets) !== canon(before.sets)) fail("Sets weichen ab");
if (canon(after.topics) !== canon(before.topics) || canon(after.reads) !== canon(before.reads)) fail("Themen/Lesetexte weichen ab");
/* Textprüfung: ohne die eingefügten ids ist jede Datei wieder byte-gleich */
for (const rel in override) {
  const back = override[rel].replace(/^\{id:"[^"]*",(?=\S)/gm, "{");
  if (back !== readFileSync(rel, "utf8")) fail(`${rel}: Text weicht außer den ids ab`);
}

console.log(`OK: ${inserted} ids in ${Object.keys(override).length} Dateien, alle IDs und Inhalte unverändert.`);
if (dry) console.log("--dry: nichts geschrieben.");
else for (const rel in override) writeFileSync(rel, override[rel]);
