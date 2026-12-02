/* Fluenta – SHELL-Abgleich (B-070, Teil von B-071): Ist jede App-Datei im Vorab-Cache des Service Workers?
   Fehlt eine Datei in SHELL (sw.js), läuft die App online, offline nach der Installation aber nicht (Risiko Schritt 8:
   neue Dateien wie session-core.js). Prüft ohne Browser:
   1. jede Datei, die index.html lädt (script src, link href) und jedes Icon aus manifest.webmanifest steht in SHELL,
   2. jede Datei in js/, css/, img/ steht in SHELL (auch Dateien, die später dynamisch geladen würden),
   3. jeder SHELL-Eintrag existiert (fehlende Dateien übergeht die Installation still, sw.js catch),
   4. "./", "index.html", "config.js", "manifest.webmanifest" stehen in SHELL.
   Aufruf:  node tools/check-shell.mjs [app-ordner]      Selbsttest:  node tools/check-shell.mjs --selftest
   Exit-Code 1 bei Abweichung. */
import { readFileSync, readdirSync, existsSync, cpSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

export function readShell(root) {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const m = sw.match(/const SHELL\s*=\s*\[([\s\S]*?)\];/);
  if (!m) throw new Error("SHELL-Liste in sw.js nicht gefunden");
  return [...m[1].matchAll(/["']([^"']+)["']/g)].map(x => x[1]);
}

export function checkShell(root = ".") {
  const errs = [];
  const shell = readShell(root);
  const has = new Set(shell.map(s => s.replace(/^\.\//, "").split("?")[0]));
  const html = readFileSync(join(root, "index.html"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const refs = new Set();
  for (const [, src] of html.matchAll(/<script[^>]*\ssrc=["']([^"']+)["']/g)) refs.add(src);
  for (const [, href] of html.matchAll(/<link[^>]*\shref=["']([^"']+)["']/g)) refs.add(href);
  try {
    for (const i of JSON.parse(readFileSync(join(root, "manifest.webmanifest"), "utf8")).icons || []) refs.add(i.src);
  } catch (e) {
    errs.push("manifest.webmanifest nicht lesbar: " + e.message);
  }
  for (const r of refs) {
    if (/^(https?:)?\/\//.test(r)) {
      errs.push(`externe Datei in index.html: ${r} (nicht offline, verboten laut CLAUDE.md)`);
      continue;
    }
    const p = r.replace(/^\.\//, "").split("?")[0];
    if (!has.has(p)) errs.push(`index.html/manifest lädt „${p}“, fehlt in SHELL (sw.js)`);
  }
  for (const dir of ["js", "css", "img"]) {
    if (!existsSync(join(root, dir))) continue;
    for (const f of readdirSync(join(root, dir))) if (!has.has(`${dir}/${f}`)) errs.push(`„${dir}/${f}“ fehlt in SHELL (sw.js)`);
  }
  for (const s of shell) {
    const p = s.replace(/^\.\//, "").split("?")[0];
    if (p && !existsSync(join(root, p))) errs.push(`SHELL-Eintrag „${s}“ existiert nicht (Installation übergeht das still)`);
  }
  for (const must of ["./", "index.html", "config.js", "manifest.webmanifest"]) if (!shell.includes(must)) errs.push(`„${must}“ fehlt in SHELL`);
  return { shell, errs };
}

function selftest() {
  const root = ".";
  const copy = () => {
    const d = mkdtempSync(join(tmpdir(), "fluenta-shell-"));
    for (const f of ["index.html", "sw.js", "manifest.webmanifest", "config.js", "js", "css", "img"]) cpSync(join(root, f), join(d, f), { recursive: true });
    return d;
  };
  const edit = (d, rel, from, to) => {
    const s = readFileSync(join(d, rel), "utf8");
    if (s.split(from).length !== 2) throw new Error(`Manipulation nicht anwendbar: „${from}“ in ${rel}`);
    writeFileSync(join(d, rel), s.replace(from, to));
  };
  const CASES = [
    { name: "unveränderte Kopie ist grün", ok: true, mut: () => {} },
    {
      name: "neue App-Datei in index.html, nicht in SHELL (Schritt 8: session-core.js)",
      ok: false,
      mut: d => {
        writeFileSync(join(d, "js/session-core.js"), "");
        edit(d, "index.html", `<script src="js/session.js"></script>`, `<script src="js/session-core.js"></script>\n<script src="js/session.js"></script>`);
      }
    },
    { name: "Datei aus SHELL entfernt (js/check.js)", ok: false, mut: d => edit(d, "sw.js", `  "js/check.js",\n`, "") },
    { name: "neue Datei in js/ ohne Script-Tag und ohne SHELL", ok: false, mut: d => writeFileSync(join(d, "js/extra.js"), "") },
    { name: "SHELL-Eintrag ohne Datei", ok: false, mut: d => edit(d, "sw.js", `  "js/main.js"\n`, `  "js/main.js",\n  "js/gibtsnicht.js"\n`) },
    { name: "Stylesheet in index.html, nicht in SHELL", ok: false, mut: d => edit(d, "index.html", `<link rel="stylesheet" href="css/app.css">`, `<link rel="stylesheet" href="css/app.css"><link rel="stylesheet" href="css/neu.css">`) }
  ];
  let bad = 0;
  for (const c of CASES) {
    const d = copy();
    let res;
    try {
      c.mut(d);
      const { errs } = checkShell(d);
      res = errs.length === 0;
      const good = res === c.ok;
      if (!good) bad++;
      console.log(`  ${good ? "ok  " : "FEHL"} ${c.name}${good ? "" : " – erwartet " + (c.ok ? "grün" : "rot") + ", war " + (res ? "grün" : "rot: " + errs[0])}`);
    } catch (e) {
      bad++;
      console.log(`  FEHL ${c.name}: ${e.message}`);
    } finally {
      rmSync(d, { recursive: true, force: true });
    }
  }
  console.log(bad ? `Selbsttest check-shell: ${bad} Fall/Fälle falsch.` : "Selbsttest check-shell: alle Fälle wie erwartet.");
  return bad ? 1 : 0;
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop());
if (isMain) {
  if (process.argv.includes("--selftest")) process.exit(selftest());
  const { shell, errs } = checkShell(process.argv[2] || ".");
  if (errs.length) {
    console.log("FEHLER SHELL (sw.js):\n  " + errs.join("\n  "));
    process.exit(1);
  }
  console.log(`SHELL vollständig: ${shell.length} Einträge, alle App-Dateien enthalten.`);
}
