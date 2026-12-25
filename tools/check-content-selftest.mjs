/* Fluenta – Selbsttest für check-content (B-064): manipulierte Kopien der Inhalte müssen ROT sein.
   Kopiert js/, content/ und tools/ in einen Temp-Ordner, verändert dort gezielt und ruft check-content auf.
   Aufruf im App-Ordner:  node tools/check-content-selftest.mjs [--check <pfad zu einer anderen check-content.mjs>]
   (--check dient nur dem Nachweis, dass der Selbsttest mit einem alten Prüfskript fehlschlägt.)
   Exit-Code 1, wenn ein Fall nicht wie erwartet ausgeht. */
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const ai = process.argv.indexOf("--check");
const altCheck = ai > 0 ? process.argv[ai + 1] : null;

/* Ersetzt genau eine Fundstelle; sonst ist die Manipulation nicht anwendbar (Fall rot) */
const edit = (dir, rel, from, to) => {
  const p = join(dir, rel);
  const s = readFileSync(p, "utf8");
  if (s.split(from).length !== 2) throw new Error(`Manipulation nicht anwendbar: „${from}“ nicht genau einmal in ${rel}`);
  writeFileSync(p, s.replace(from, to));
};

const CASES = [
  { name: "unveränderte Kopie ist grün", mut: () => {}, exit: 0 },
  {
    name: "fehlende id (Grammatik-Aufgabe)",
    mut: d => edit(d, "content/en/grammar-a1.js", '{id:"a1-be:0",', "{"),
    exit: 1,
    msg: "keine eigene id"
  },
  {
    name: "fehlende id (Lesefrage)",
    mut: d => edit(d, "content/en/reading.js", '{id:"r:r-a1-1:0",', "{"),
    exit: 1,
    msg: "keine eigene id"
  },
  {
    name: "fehlende id (Dialog)",
    mut: d => edit(d, "content/en/dialogs.js", '{id:"d:dialogs:0",', "{"),
    exit: 1,
    msg: "keine eigene id"
  },
  {
    name: "doppelte id",
    mut: d => edit(d, "content/en/grammar-a1.js", '{id:"a1-be:1",', '{id:"a1-be:0",'),
    exit: 1,
    msg: "doppelte id a1-be:0"
  },
  {
    name: "umbenannte Vokabel (Englisch geändert)",
    mut: d => edit(d, "content/en/vocab-alltag.js", '["house","Haus"', '["houses","Haus"'),
    exit: 1,
    msg: "eingefrorene Vokabel v:house ist verschwunden"
  },
  {
    name: "verschobenes Set (neues Wort ohne set vorne in A1-alltag)",
    mut: d => edit(d, "content/en/vocab-alltag.js", '{lv:"A1", rub:"alltag", words:[\n', '{lv:"A1", rub:"alltag", words:[\n["zzz selftest","Test","A test."],\n'),
    exit: 1,
    msg: "Set-Zuordnung geändert"
  },
  {
    name: "gelöschte Aufgabe (eingefrorene ID verschwunden)",
    mut: d => {
      const p = join(d, "content/en/grammar-a1.js");
      const s = readFileSync(p, "utf8").split("\n");
      const i = s.findIndex(l => l.startsWith('{id:"a1-be:8",'));
      if (i < 0) throw new Error("Manipulation nicht anwendbar: a1-be:8 fehlt");
      s.splice(i, 1);
      writeFileSync(p, s.join("\n"));
    },
    exit: 1,
    msg: "eingefrorene ID a1-be:8 ist verschwunden"
  },
  {
    name: "umbenannte Vokabel, als ausgemustert eingetragen, ist grün",
    mut: d => {
      edit(d, "content/en/vocab-alltag.js", '["house","Haus"', '["houses","Haus"');
      edit(d, "content/en/accept.js", '"house":"home"', '"houses":"home"'); // Alternativen hängen am englischen Wort
      const p = join(d, "tools/ids-frozen.json");
      const j = JSON.parse(readFileSync(p, "utf8"));
      j.en.retired["v:house"] = "Selbsttest";
      writeFileSync(p, JSON.stringify(j));
    },
    exit: 0
  },
  {
    name: "Alternative zu unbekanntem Wort (accept.js)",
    mut: d => edit(d, "content/en/accept.js", '"house":"home"', '"housse":"home"'),
    exit: 1,
    msg: "steht nicht im Wortschatz"
  },
  {
    name: "richtige Antwort an der Länge erkennbar (B-118)",
    mut: d => {
      const p = join(d, "content/en/dialogs.js");
      // erste Antwort jeder Dialogaufgabe künstlich verlängern
      writeFileSync(p, readFileSync(p, "utf8").replace(/(\bo:\s*\[\s*")/g, "$1Well, to be completely honest with you, "));
    },
    exit: 1,
    msg: "B-118"
  }
];

let fails = 0;
for (const c of CASES) {
  const dir = mkdtempSync(join(tmpdir(), "fluenta-cc-"));
  let res;
  try {
    for (const sub of ["js", "content", "tools"]) cpSync(sub, join(dir, sub), { recursive: true });
    if (altCheck) cpSync(altCheck, join(dir, "tools/check-content.mjs"));
    c.mut(dir);
    const r = spawnSync(process.execPath, ["tools/check-content.mjs"], { cwd: dir, encoding: "utf8" });
    const out = r.stdout + r.stderr;
    if (r.status !== c.exit) res = `Exit ${r.status}, erwartet ${c.exit}`;
    else if (c.msg && !out.includes(c.msg)) res = `Meldung „${c.msg}“ fehlt`;
    else res = "ok";
  } catch (e) {
    res = e.message;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  if (res !== "ok") fails++;
  console.log(`  ${res === "ok" ? "ok  " : "ROT "} ${c.name}${res === "ok" ? "" : ": " + res}`);
}
console.log(fails ? `FEHLER: ${fails} Fall/Fälle nicht wie erwartet.` : "Selbsttest check-content: alle Fälle wie erwartet.");
process.exit(fails ? 1 : 0);
