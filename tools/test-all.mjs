/* Fluenta – alle Prüfungen mit einem Befehl (Schritt 7, B-020). Im App-Ordner:
     node tools/test-all.mjs                 alles (ca. 2 min, startet Webserver und Code.gs-Nachbau selbst)
     node tools/test-all.mjs --skip-smoke    nur die schnellen Prüfungen ohne Browser (ca. 10 s, NICHT freigabefähig)
     node tools/test-all.mjs --smoke-url file:///…/index.html   Rauchtest gegen eine andere Adresse (z. B. file://)
   Exit-Code: 0 = alles grün; 1 = mindestens ein Fehler; 2 = kein Fehler, aber Teile übersprungen (nicht freigabefähig).
   Ausgabe eines Teils erscheint vollständig nur, wenn er nicht grün ist. Was jeder Teil prüft: docs/09-Testplan.md. */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";

if (!existsSync("index.html") || !existsSync("tools/smoke.mjs")) {
  console.error("Bitte im App-Ordner aufrufen (dort, wo index.html liegt).");
  process.exit(1);
}
const args = process.argv.slice(2);
const ui = args.indexOf("--smoke-url");
const smokeArgs = ["tools/smoke.mjs", ...(ui >= 0 ? [args[ui + 1]] : [])];

const PARTS = [
  ["Inhalte (check-content)", ["tools/check-content.mjs"]],
  ["Selbsttest check-content", ["tools/check-content-selftest.mjs"]],
  ["SHELL-Abgleich (sw.js)", ["tools/check-shell.mjs"]],
  ["Selbsttest SHELL-Abgleich", ["tools/check-shell.mjs", "--selftest"]],
  ["Chrome-Suche (cdp.mjs)", ["tools/test-cdp.mjs"]],
  ["Backend (Code.gs-Nachbau)", ["tools/test-backend.mjs"]],
  ["Liga-App-Logik", ["tools/test-league.mjs"]],
  ["Rauchtest (Chrome)", smokeArgs, { smoke: true }]
];

const rows = [];
let fail = 0, skip = 0;
const t0 = Date.now();
for (const [name, cmd, opt = {}] of PARTS) {
  if (opt.smoke && args.includes("--skip-smoke")) {
    rows.push([name, "übersprungen", "–", "--skip-smoke"]);
    skip++;
    continue;
  }
  if (process.stdout.isTTY) process.stdout.write(`… ${name}\r`);
  const t = Date.now();
  const r = spawnSync(process.execPath, cmd, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: 15 * 60 * 1000 });
  const txt = (r.stdout || "") + (r.stderr || "");
  const sec = ((Date.now() - t) / 1000).toFixed(1) + " s";
  const lines = txt.trim().split("\n");
  let status, note;
  if (r.error) [status, note] = ["FEHLER", r.error.message];
  else if (r.status === 0) [status, note] = ["grün", lines[lines.length - 1].trim().slice(0, 90)];
  else if (opt.smoke && r.status === 2) [status, note] = ["übersprungen", (lines.find(l => l.startsWith("ÜBERSPRUNGEN")) || "Teile übersprungen").slice(0, 90)];
  else [status, note] = ["FEHLER", (lines.find(l => /FEHL/.test(l)) || lines[lines.length - 1] || "Exit-Code " + r.status).trim().slice(0, 90)];
  if (status === "FEHLER") fail++;
  if (status === "übersprungen") skip++;
  rows.push([name, status, sec, note]);
  if (status !== "grün") console.log(`\n===== ${name}: ${status} =====\n${txt.trim()}\n`);
}

const w = Math.max(...rows.map(r => r[0].length));
console.log("\nZusammenfassung");
for (const [n, s, d, note] of rows) console.log(`  ${(s === "grün" ? "✓" : s === "FEHLER" ? "✗" : "–")} ${n.padEnd(w)}  ${s.padEnd(12)} ${d.padStart(7)}  ${note}`);
const total = ((Date.now() - t0) / 1000).toFixed(0);
if (fail) console.log(`\nROT: ${fail} Teil(e) fehlgeschlagen (${total} s). Nicht mergen.`);
else if (skip) console.log(`\nKein Fehler, aber ${skip} Teil(e) übersprungen (${total} s). Nicht freigabefähig – vollständig laufen lassen.`);
else console.log(`\nALLES GRÜN (${total} s).`);
process.exit(fail ? 1 : skip ? 2 : 0);
