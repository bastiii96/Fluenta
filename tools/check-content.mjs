/* Fluenta – Inhaltsprüfung ohne Browser und ohne Abhängigkeiten (Node 18+).
   Aufruf im App-Ordner:  node tools/check-content.mjs [sprache]      (Standard: en)
   Meldet FEHLER (App zeigt die Aufgabe nicht oder falsch) und HINWEISE (Qualität).
   Exit-Code 1 bei Fehlern, damit es sich auch in GitHub Actions nutzen lässt. */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const lang = process.argv[2] || "en";
const dir = join("content", lang);
const LV = ["A1", "A2", "B1", "B2", "C1"];
const RUB = ["alltag", "essen", "reisen", "smalltalk", "business", "technik", "ingenieur", "gesundheit", "pruefung"];
const errors = [];
const hints = [];
const E = (where, msg) => errors.push(`${where}: ${msg}`);
const H = (where, msg) => hints.push(`${where}: ${msg}`);

let files = [];
let curr = [];
const packs = [];
const ctx = { Fluenta: { manifest: f => (files = f), curriculum: c => (curr = c), languages() {}, pack: p => packs.push(p) } };
vm.createContext(ctx);
const run = (file, tag) => {
  try {
    const before = packs.length;
    vm.runInContext(readFileSync(file, "utf8"), ctx, { filename: file });
    for (let i = before; i < packs.length; i++) packs[i].__file = tag;
  } catch (e) {
    E(tag, "Datei lässt sich nicht ausführen: " + e.message);
  }
};

if (!existsSync(join(dir, "manifest.js"))) {
  console.error(`Kein Manifest in ${dir}. Im App-Ordner starten.`);
  process.exit(2);
}
run(join(dir, "manifest.js"), "manifest.js");
for (const f of files) existsSync(join(dir, f)) ? run(join(dir, f), f) : E("manifest.js", `Datei fehlt: ${f}`);

const kind = it => (it.m ? "m" : it.g ? "g" : it.s ? "s" : it.e ? "e" : it.t ? "t" : null);
const packIds = new Set();
const topicIds = new Set();
const readIds = new Set();
const sets = new Set();
const vocab = new Map();
let nItems = 0;

for (const p of packs) {
  const P = p.__file;
  if (!p.id) E(P, "Paket ohne id");
  else if (packIds.has(p.id)) E(P, `doppelte Paket-id ${p.id}`);
  packIds.add(p.id);

  for (const t of p.topics || []) {
    const T = `${P} › ${t.id}`;
    if (!t.id || !LV.includes(t.lv)) E(T, "Thema ohne id oder gültiges lv");
    if (topicIds.has(t.id)) E(T, "doppelte Themen-id");
    topicIds.add(t.id);
    if (!t.tip) H(T, "kein tip (Aha!-Box)");
    if ((t.items || []).length < 6) H(T, `nur ${(t.items || []).length} Aufgaben (Ziel 8–10)`);
    (t.items || []).forEach((it, i) => {
      nItems++;
      const W = `${T}#${i}`;
      const k = kind(it);
      if (!k) return E(W, "unbekannter Aufgabentyp");
      if (k === "m") {
        if (!it.m.includes("___")) E(W, "m ohne ___");
        if (!Array.isArray(it.o) || it.o.length < 2) E(W, "m braucht mind. 2 Optionen");
        else {
          if (!it.w) H(W, "keine Erklärungen w");
          else if (it.w.length !== it.o.length) E(W, `w (${it.w.length}) und o (${it.o.length}) ungleich lang`);
          else if (it.w.slice(1).some(x => !String(x).trim())) H(W, "falsche Option ohne Erklärung");
          if (new Set(it.o.map(x => String(x).toLowerCase())).size !== it.o.length) E(W, "doppelte Option");
        }
      }
      if (k === "g" && (!it.g.includes("___") || !Array.isArray(it.a) || !it.a.length)) E(W, "g braucht ___ und a[]");
      if (k === "t" && (!Array.isArray(it.a) || !it.a.length)) E(W, "t braucht a[]");
      if (k === "s" && /[.?!,]$/.test(it.s.trim())) H(W, "Satzbau s mit Satzzeichen am Ende");
      if (k === "e") {
        const n = it.e.split(" ").length;
        if (typeof it.x !== "number" || it.x < 0 || it.x >= n) E(W, "x außerhalb des Satzes");
        if (!it.f || !it.why) E(W, "e braucht f und why");
      }
      for (const tr of it.tr || []) {
        try {
          new RegExp(tr[0], "i");
        } catch {
          E(W, `ungültiger Regex ${tr[0]}`);
        }
      }
    });
  }

  for (const g of p.vocab || []) {
    const G = `${P} › Vokabeln ${g.set || g.lv + "/" + g.rub}`;
    if (!LV.includes(g.lv)) E(G, `ungültiges lv ${g.lv}`);
    if (g.rub && !RUB.includes(g.rub)) E(G, `unbekannte Rubrik ${g.rub}`);
    if (g.set) sets.add(g.set);
    for (const w of g.words || []) {
      const [en, de, ex] = w;
      if (!en || !de) {
        E(G, `Vokabel ohne en/de: ${JSON.stringify(w)}`);
        continue;
      }
      const key = en.toLowerCase().trim();
      if (vocab.has(key) && vocab.get(key).de !== de)
        H(G, `„${en}“ schon in ${vocab.get(key).file} mit anderer Bedeutung („${vocab.get(key).de}“ ≠ „${de}“)`);
      if (!vocab.has(key)) vocab.set(key, { de, file: P });
      if (ex && !/[.?!]$/.test(ex.trim())) H(G, `Beispiel ohne Satzzeichen: ${ex}`);
      if (ex && ex.split(" ").length > 16) H(G, `Beispiel sehr lang (${ex.split(" ").length} Wörter): ${en}`);
    }
  }

  for (const r of p.reads || []) {
    const R = `${P} › ${r.id}`;
    if (readIds.has(r.id)) E(R, "doppelte Lesetext-id");
    readIds.add(r.id);
    (r.q || []).forEach((q, i) => {
      if (!q.q || !Array.isArray(q.o) || q.o.length < 2) E(`${R}#${i}`, "Frage fehlerhaft");
      else if (q.w && q.w.length !== q.o.length) E(`${R}#${i}`, "w und o ungleich lang");
    });
  }

  (p.dialogs || []).forEach((d, i) => {
    const D = `${P} › Dialog ${i}`;
    if (!d.c || !Array.isArray(d.o) || d.o.length < 2) E(D, "Dialog fehlerhaft");
    else if (d.w && d.w.length !== d.o.length) E(D, "w und o ungleich lang");
  });
}

/* Lernpfad: verweist jede Einheit auf etwas, das es gibt? (v:-Sets ohne set-Angabe heißen z. B. B1-alltag-2) */
const stageIds = new Set();
for (const s of curr) {
  const S = `curriculum › ${s.id}`;
  if (stageIds.has(s.id)) E(S, "doppelte Stufen-id");
  stageIds.add(s.id);
  for (const ref of [...(s.units || []), ...(s.extra || [])]) {
    const [k, id] = [ref[0], ref.slice(2)];
    const ok = k === "g" ? topicIds.has(id) : k === "r" ? readIds.has(id) : k === "v" ? sets.has(id) || /^(A1|A2|B1|B2|C1)-[a-z]+-\d+$/.test(id) : false;
    if (!ok) E(S, `Einheit ${ref} existiert nicht`);
  }
  const n = (s.units || []).length;
  if (n < 5 || n > 10) H(S, `${n} Pflicht-Einheiten (Ziel 5–10)`);
}

console.log(
  `Fluenta-Inhalte (${lang}): ${packs.length} Pakete, ${topicIds.size} Grammatikthemen, ${nItems} Aufgaben, ` +
    `${vocab.size} Vokabeln, ${readIds.size} Lesetexte, ${curr.length} Stufen`
);
if (hints.length) console.log(`\nHINWEISE (${hints.length}):\n  ` + hints.join("\n  "));
if (errors.length) console.log(`\nFEHLER (${errors.length}):\n  ` + errors.join("\n  "));
else console.log("\nKeine Fehler.");
process.exit(errors.length ? 1 : 0);
