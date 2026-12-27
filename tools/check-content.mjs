/* Fluenta – Inhaltsprüfung ohne Browser und ohne Abhängigkeiten (Node 18+).
   Aufruf im App-Ordner:  node tools/check-content.mjs [sprache]      (Standard: en)
   Meldet FEHLER (App zeigt die Aufgabe nicht oder falsch) und HINWEISE (Qualität).
   Exit-Code 1 bei Fehlern, damit es sich auch in GitHub Actions nutzen lässt.
   Feste IDs (B-064): jede Grammatik-Aufgabe, jede Lesefrage und jeder Dialog braucht eine eigene id; alle IDs und die
   Set-Zuordnung der Vokabeln werden gegen tools/ids-frozen.json geprüft. Neue IDs übernehmen:
     node tools/check-content.mjs [sprache] --update-ids      (nur bei sonst fehlerfreien Inhalten) */
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import { loadContent } from "./load-content.mjs";
import { join } from "node:path";
import vm from "node:vm";

const argv = process.argv.slice(2);
const updateIds = argv.includes("--update-ids");
const lang = argv.find(a => !a.startsWith("--")) || "en";
const FROZEN = join("tools", "ids-frozen.json");
const dir = join("content", lang);
const LV = ["A1", "A2", "B1", "B2", "C1"];
const RUB = ["alltag", "essen", "reisen", "smalltalk", "business", "technik", "ingenieur", "gesundheit", "pruefung"];
const errors = [];
const hints = [];
const E = (where, msg) => errors.push(`${where}: ${msg}`);
const H = (where, msg) => hints.push(`${where}: ${msg}`);

let files = [];
let curr = [];
let story = null;
let accept = null;
let writing = null;
const packs = [];
const ctx = { Fluenta: { manifest: f => (files = f), curriculum: c => (curr = c), languages() {}, story: s => (story = s), accept: a => (accept = a), writing: w => (writing = w), pack: p => packs.push(p) } };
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
const ownIds = new Map(); // eigene id → Fundstelle (B-064)
const needId = (it, where) => {
  if (typeof it.id !== "string" || !it.id.trim()) return E(where, "keine eigene id (B-064, docs/06)");
  if (ownIds.has(it.id)) return E(where, `doppelte id ${it.id} (schon in ${ownIds.get(it.id)})`);
  ownIds.set(it.id, where);
};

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
      needId(it, W);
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
      needId(q, `${R}#${i}`);
      if (!q.q || !Array.isArray(q.o) || q.o.length < 2) E(`${R}#${i}`, "Frage fehlerhaft");
      else if (q.w && q.w.length !== q.o.length) E(`${R}#${i}`, "w und o ungleich lang");
    });
  }

  (p.dialogs || []).forEach((d, i) => {
    const D = `${P} › Dialog ${i}`;
    needId(d, D);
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
  if (n < 5 || n > 12) H(S, `${n} Pflicht-Einheiten (Ziel 5–12)`);
}

/* Story (docs/11): jede Stufe braucht Insel, Boss, Fundstück und zwei Logbuchseiten; Personen müssen existieren */
if (story) {
  const cards = (where, list) => {
    for (const c of list || []) {
      if (!Array.isArray(c) || c.length < 2 || c.some(x => !String(x || "").trim())) E(where, "Karte braucht [Person, Text(, Übersetzung)]");
      else if (c[0] !== "ich" && !(story.people || {})[c[0]]) E(where, `unbekannte Person ${c[0]}`);
    }
  };
  const boss = (where, b) => {
    if (!Array.isArray(b) || b.length !== 4 || !["f", "m"].includes(b[3])) E(where, "boss braucht [Name, Rolle, Satz, f/m]");
  };
  cards("story › prologue", story.prologue);
  cards("story › goal", story.goal);
  for (const lv of ["A1", "A2", "B1", "B2", "C1"]) {
    const a = (story.acts || {})[lv];
    if (!a || !a.title) E(`story › ${lv}`, "Akt fehlt");
    else {
      boss(`story › ${lv}`, a.boss);
      cards(`story › ${lv} intro`, a.intro);
      cards(`story › ${lv} outro`, a.outro);
    }
  }
  for (const id of stageIds) {
    const s = (story.stages || {})[id];
    const W = `story › ${id}`;
    if (!s) {
      E(W, "keine Insel für diese Stufe");
      continue;
    }
    if (!s.island) E(W, "ohne island");
    boss(W, s.boss);
    if (!Array.isArray(s.item) || s.item.length !== 2) E(W, "item braucht [Symbol, Name]");
    if (!Array.isArray(s.log) || s.log.length !== 2 || s.log.some(p => !p[0] || !p[1])) E(W, "log braucht zwei Seiten [Englisch, Deutsch]");
    // Zwischenszene: zwei passende Antworten, dazu ein Missverständnis (fünftes Feld 1)
    const rep = ((s.mid || []).find(c => Array.isArray(c[3])) || [])[3] || [];
    if (rep.length !== 3 || rep.filter(x => x[4]).length !== 1 || rep.some(x => x.slice(0, 4).some(t => !String(t || "").trim()))) E(W, "mid braucht zwei passende Antworten und ein Missverständnis");
    cards(W + " arrive", s.arrive);
    cards(W + " win", s.win);
  }
}

/* Schreibaufträge (F-092): je Insel einer, vollständig, Mustertext lang genug und ohne Fehlalarm der Tipp-Regeln */
if (writing) {
  const box = { window: {}, F: {} };
  vm.createContext(box);
  let hints = null;
  try {
    box.window.F = box.F;
    vm.runInContext(readFileSync("js/check.js", "utf8"), box);
    hints = box.F.textHints;
  } catch (e) {
    E("writing.js", "Tipp-Regeln nicht prüfbar: " + e.message);
  }
  for (const st of curr) if (!writing[st.id]) E("writing.js", "Auftrag fehlt: " + st.id);
  for (const [k, w] of Object.entries(writing)) {
    if (!curr.some(s => s.id === k)) E("writing.js", "Unbekannte Stufe " + k);
    if (!w.t || !w.m || !(w.n > 0) || (w.s || []).length !== 3 || (w.c || []).length !== 3) E("writing.js", k + ": t, n, 3 × s, 3 × c und m nötig");
    else if (w.m.split(/\s+/).length < w.n) E("writing.js", k + ": Mustertext kürzer als verlangt");
    else if (hints) for (const [m, tip] of hints(w.m)) E("writing.js", `${k}: Fehlalarm „${m}“ (${tip})`);
  }
}

/* Eingefrorene IDs (B-064): mit der echten App-Logik laden und gegen tools/ids-frozen.json prüfen */
let frozenAll = {};
try {
  if (existsSync(FROZEN)) frozenAll = JSON.parse(readFileSync(FROZEN, "utf8"));
} catch (e) {
  E(FROZEN, "nicht lesbar: " + e.message);
}
let app = null;
try {
  app = await loadContent(".", lang);
} catch (e) {
  E("App-Logik", "Inhalte lassen sich nicht laden: " + e.message);
}
let fresh = { items: [], vocab: {} };
if (app) {
  const fr = frozenAll[lang];
  const retired = (fr && fr.retired) || {};
  if (!fr) H(FROZEN, `keine eingefrorenen IDs für ${lang} (mit --update-ids anlegen)`);
  else {
    for (const id of fr.items || [])
      if (!app.ib[id] && !(id in retired)) E(FROZEN, `eingefrorene ID ${id} ist verschwunden (Aufgabe/Dialog/Lesefrage); nur als „ausgemustert“ (retired) erlaubt`);
    for (const [id, set] of Object.entries(fr.vocab || {})) {
      const v = app.vb[id];
      if (!v) {
        if (!(id in retired)) E(FROZEN, `eingefrorene Vokabel ${id} ist verschwunden (Englisch geändert oder gelöscht?); nur als „ausgemustert“ (retired) erlaubt`);
      } else if (v.set !== set) E(FROZEN, `Vokabel ${id}: Set-Zuordnung geändert ${set} → ${v.set} (Sterne/Fortschritt würden wandern)`);
    }
  }
  const known = new Set((fr && fr.items) || []);
  const knownV = (fr && fr.vocab) || {};
  fresh.items = app.items.map(x => x.id).filter(id => !known.has(id));
  for (const v of app.v) if (!(v.id in knownV)) fresh.vocab[v.id] = v.set;
  const nNew = fresh.items.length + Object.keys(fresh.vocab).length;
  if (fr && nNew) H(FROZEN, `${nNew} neue ID(s) noch nicht eingefroren (--update-ids): ` + [...fresh.items, ...Object.keys(fresh.vocab)].slice(0, 10).join(", "));
}

// Weitere richtige Antworten: Schlüssel muss ein Wort aus dem Wortschatz sein, sonst wirkt der Eintrag nie
if (accept && app) {
  const ens = new Set(app.v.map(v => v.en));
  for (const [k, a] of Object.entries(accept.alt || {})) {
    if (!ens.has(k)) E("accept.js", `„${k}“ steht nicht im Wortschatz`);
    if (!String(a).trim() || String(a).split("|").some(x => !x.trim())) E("accept.js", `„${k}“: leere Alternative`);
  }
}

// B-118: Die richtige Antwort darf nicht an der Länge zu erkennen sein (höchstens 40 % klar die längste)
{
  const g = {};
  for (const p of packs) {
    for (const r of p.reads || []) for (const x of r.q || []) (g["Lesefragen " + r.lv] = g["Lesefragen " + r.lv] || []).push(x);
    for (const d of p.dialogs || []) (g["Dialoge " + d.lv] = g["Dialoge " + d.lv] || []).push(d);
  }
  for (const [name, l] of Object.entries(g)) {
    const long = l.filter(x => Array.isArray(x.o) && x.o.length > 1 && x.o[0].length >= 1.15 * Math.max(...x.o.slice(1).map(o => o.length)));
    if (l.length >= 8 && long.length > l.length * 0.4)
      E(name, `bei ${long.length} von ${l.length} ist die richtige Antwort klar die längste (höchstens 40 %, B-118): ${long.map(x => x.id).slice(0, 5).join(", ")}`);
  }
}

console.log(
  `Fluenta-Inhalte (${lang}): ${packs.length} Pakete, ${topicIds.size} Grammatikthemen, ${nItems} Aufgaben, ` +
    `${vocab.size} Vokabeln, ${readIds.size} Lesetexte, ${curr.length} Stufen`
);
if (hints.length) console.log(`\nHINWEISE (${hints.length}):\n  ` + hints.join("\n  "));
if (updateIds && app) {
  if (errors.length) console.log("\n--update-ids: nicht geschrieben, zuerst die Fehler beheben.");
  else {
    const fr = (frozenAll[lang] = frozenAll[lang] || { items: [], vocab: {}, retired: {} });
    fr.items = [...(fr.items || []), ...fresh.items];
    fr.vocab = Object.fromEntries(Object.entries(Object.assign({}, fr.vocab, fresh.vocab)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
    fr.retired = fr.retired || {};
    writeFileSync(FROZEN, JSON.stringify(frozenAll, null, 1) + "\n");
    console.log(`\n--update-ids: ${fresh.items.length} Aufgaben-/Dialog-/Lese-IDs und ${Object.keys(fresh.vocab).length} Vokabeln in ${FROZEN} übernommen.`);
  }
}
if (errors.length) console.log(`\nFEHLER (${errors.length}):\n  ` + errors.join("\n  "));
else console.log("\nKeine Fehler.");
process.exit(errors.length ? 1 : 0);
