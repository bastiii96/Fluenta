/* Fluenta – Tests für backend/Code.gs im Nachbau (tools/gas-mock.mjs). Ohne Abhängigkeiten.
   Aufruf: node tools/test-backend.mjs [pfad/zu/Code.gs]
   Regressionstests für den Liga-Block (B-046, B-049, B-052, B-057, B-062) und die Vorbereitung der Server-Revision (04 §11).
   Exit-Code 1 bei Fehlern. */
import { loadBackend } from "./gas-mock.mjs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import crypto from "node:crypto";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] || path.join(here, "..", "backend", "Code.gs");

const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const pinH = (id, pin) => sha(`fluenta:${id}:${pin}`); // wie F.pinHash in der App
const newKey = () => crypto.randomBytes(16).toString("hex"); // wie F.devKey in der App
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const st = (id, extra) => JSON.stringify(Object.assign({ id, name: "X", xp: { total: 10 }, rev: 3 }, extra || {}));

const base = (id, g, key, more) =>
  Object.assign(
    { a: "push", g, id, key, lang: "en", name: "Anna", color: "#5b4cf5", lvl: "B1", tier: 1, week: "2026-W49", weekXP: 120, totalXP: 500, streak: 3, goal: 300, duelDate: today(), duelScore: -1, duelMs: 0 },
    more || {}
  );

const tests = [];
const T = (name, fn) => tests.push({ name, fn });
const must = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const allCells = env => Object.values(env.sheets).flatMap(s => s.data.flat().map(String));

/* ---------- B-052: Zugriff über eine fremde Gruppe ---------- */
T("B-052 fremde Gruppe liest den Spielstand nicht", () => {
  const b = loadBackend(file);
  const kv = newKey();
  must(b.post(base("opfer1", "familie", kv, { pin: pinH("opfer1", "1234"), state: st("opfer1", { geheim: "fehlerheft" }) })).ok, "Opfer kann sich nicht anlegen");
  const ka = newKey();
  const r1 = b.post(base("opfer1", "boese", ka, { pin: pinH("opfer1", "9999"), state: st("opfer1", { geheim: "angreifer" }) }));
  // Angreifer bekommt höchstens ein eigenes, leeres Profil in seiner Gruppe
  const r2 = b.post({ a: "login", g: "boese", id: "opfer1", pin: pinH("opfer1", "9999"), key: newKey() });
  must(!(r2.state || "").includes("fehlerheft"), "Spielstand des Opfers über fremde Gruppe lesbar");
  const r3 = b.post({ a: "login", g: "familie", id: "opfer1", pin: pinH("opfer1", "1234"), key: newKey() });
  must(r3.ok, "Opfer kann sich nicht mehr anmelden: " + JSON.stringify(r3));
  must(String(r3.state).includes("fehlerheft") && !String(r3.state).includes("angreifer"), "Spielstand des Opfers wurde über fremde Gruppe überschrieben");
  must(r1.ok, "eigene Gruppe mit gleicher ID sollte als eigenes Profil gehen");
});

/* ---------- B-049: kein Profil ohne Schutz ---------- */
T("B-049 Push ohne PIN legt kein Profil an", () => {
  const b = loadBackend(file);
  const r = b.post(base("neu1", "familie", newKey(), { state: st("neu1") }));
  must(!r.ok && r.code === "NEED_PIN", "Push ohne PIN nicht mit NEED_PIN abgelehnt: " + JSON.stringify(r));
  must(!allCells(b.env).includes("neu1"), "Zeile ohne PIN angelegt");
});
T("B-049 setpin/login für unbekanntes Profil abgelehnt", () => {
  const b = loadBackend(file);
  const r1 = b.post({ a: "setpin", g: "familie", id: "neu2", key: newKey(), newpin: pinH("neu2", "1111") });
  const r2 = b.post({ a: "login", g: "familie", id: "neu2", pin: pinH("neu2", "1111"), key: newKey() });
  must(!r1.ok && !r2.ok, "unbekanntes Profil übernehmbar: " + JSON.stringify([r1, r2]));
});
T("B-049 Push ohne Geräteschlüssel abgelehnt", () => {
  const b = loadBackend(file);
  const r = b.post(base("neu3", "familie", "", { pin: pinH("neu3", "1234") }));
  must(!r.ok, "Push ohne Schlüssel angenommen");
});

/* ---------- B-046: PIN-Hash ist kein Schlüssel, nichts im Klartext, Sperre ---------- */
T("B-046 PIN-Hash und Schlüssel nicht im Klartext in der Tabelle, pinHash aus dem Spielstand entfernt", () => {
  const b = loadBackend(file);
  const k = newKey(),
    ph = pinH("p1", "4711");
  must(b.post(base("p1", "familie", k, { pin: ph, state: st("p1", { pinHash: ph }) })).ok, "Anlegen scheitert");
  const cells = allCells(b.env).join("\n");
  must(!cells.includes(ph), "PIN-Hash der App steht in der Tabelle");
  must(!cells.includes(k), "Geräteschlüssel steht in der Tabelle");
});
T("B-046 PIN-Hash allein öffnet Push und setpin nicht", () => {
  const b = loadBackend(file);
  const ph = pinH("p2", "4711");
  b.post(base("p2", "familie", newKey(), { pin: ph, state: st("p2") }));
  const r1 = b.post(base("p2", "familie", newKey(), { pin: ph, state: st("p2", { boese: 1 }) }));
  must(!r1.ok && r1.code === "AUTH", "Push mit fremdem Schlüssel + PIN-Hash angenommen: " + JSON.stringify(r1));
  const r2 = b.post({ a: "setpin", g: "familie", id: "p2", pin: ph, key: newKey(), newpin: pinH("p2", "0000") });
  must(!r2.ok, "setpin mit PIN-Hash ohne gültigen Schlüssel angenommen");
});
T("B-046 Sperre nach 5 Fehlversuchen beim Anmelden, nach 15 min wieder frei", () => {
  const b = loadBackend(file);
  const k = newKey();
  b.post(base("p3", "familie", k, { pin: pinH("p3", "4711"), state: st("p3") }));
  for (let i = 0; i < 5; i++) {
    const r = b.post({ a: "login", g: "familie", id: "p3", pin: pinH("p3", String(1000 + i)), key: newKey() });
    must(!r.ok, "falsche PIN angenommen");
  }
  const r = b.post({ a: "login", g: "familie", id: "p3", pin: pinH("p3", "4711"), key: newKey() });
  must(!r.ok && r.code === "LOCKED", "keine Sperre nach 5 Fehlversuchen: " + JSON.stringify(r));
  // Die Sperre trifft das Anmelden, nicht das eigene Gerät (kein Aussperren durch Angreifer)
  must(b.post(base("p3", "familie", k, { state: st("p3") })).ok, "Sperre blockiert Push des eigenen Geräts");
  b.env.advance(15 * 60 * 1000 + 1000);
  const r2 = b.post({ a: "login", g: "familie", id: "p3", pin: pinH("p3", "4711"), key: newKey() });
  must(r2.ok, "nach 15 min nicht wieder frei: " + JSON.stringify(r2));
});
T("B-046 Anmelden mit PIN liefert Spielstand und verbindet das neue Gerät", () => {
  const b = loadBackend(file);
  b.post(base("p4", "familie", newKey(), { pin: pinH("p4", "4711"), state: st("p4", { marker: "m1" }) }));
  const k2 = newKey();
  const r = b.post({ a: "login", g: "familie", id: "p4", pin: pinH("p4", "4711"), key: k2 });
  must(r.ok && String(r.state).includes("m1"), "Anmelden liefert Spielstand nicht");
  must(b.post(base("p4", "familie", k2, { state: st("p4") })).ok, "neues Gerät kann danach nicht pushen");
});
T("B-046 höchstens 5 Geräteschlüssel je Profil, ältester fällt heraus", () => {
  const b = loadBackend(file);
  const k0 = newKey();
  b.post(base("p5", "familie", k0, { pin: pinH("p5", "4711") }));
  const ks = [];
  for (let i = 0; i < 5; i++) {
    const k = newKey();
    ks.push(k);
    must(b.post({ a: "login", g: "familie", id: "p5", pin: pinH("p5", "4711"), key: k }).ok, "Anmelden scheitert");
  }
  must(!b.post(base("p5", "familie", k0)).ok, "ältester Schlüssel gilt nach 6 Geräten noch");
  must(b.post(base("p5", "familie", ks[4])).ok, "neuester Schlüssel gilt nicht");
});

/* ---------- B-057: PIN ändern über den Geräteschlüssel ---------- */
T("B-057 PIN ändern: andere Geräte laufen weiter, alte PIN ungültig", () => {
  const b = loadBackend(file);
  const k1 = newKey(),
    k2 = newKey();
  b.post(base("p6", "familie", k1, { pin: pinH("p6", "1111"), state: st("p6") }));
  b.post({ a: "login", g: "familie", id: "p6", pin: pinH("p6", "1111"), key: k2 });
  const r = b.post({ a: "setpin", g: "familie", id: "p6", key: k2, newpin: pinH("p6", "2222") });
  must(r.ok, "setpin mit gültigem Schlüssel scheitert: " + JSON.stringify(r));
  must(b.post(base("p6", "familie", k1, { state: st("p6") })).ok, "Gerät 1 nach PIN-Änderung auf Gerät 2 ausgesperrt");
  must(!b.post({ a: "login", g: "familie", id: "p6", pin: pinH("p6", "1111"), key: newKey() }).ok, "alte PIN gilt noch");
  must(b.post({ a: "login", g: "familie", id: "p6", pin: pinH("p6", "2222"), key: newKey() }).ok, "neue PIN gilt nicht");
});

/* ---------- B-062: Werte und Formate ---------- */
T("B-062 Formate geprüft, Obergrenzen, keine Formeln", () => {
  const b = loadBackend(file);
  const r = b.post(
    base("p7", "familie", newKey(), {
      pin: pinH("p7", "4711"),
      name: '=HYPERLINK("http://x","y")',
      color: '"><svg onload=alert(1)>',
      lang: "=1+1",
      lvl: "+cmd",
      tier: 99,
      week: "@x",
      weekXP: 1e12,
      totalXP: -5,
      streak: 1e9,
      goal: "=2",
      duelScore: 5000,
      duelMs: 10,
      state: st("p7")
    })
  );
  must(r.ok, "Push scheitert: " + JSON.stringify(r));
  must(!b.env.formulas.length, "Formeln in der Tabelle: " + b.env.formulas.join(" | "));
  const p = (r.board.players || []).find(x => x.id === "p7");
  must(p, "Spieler fehlt im Board");
  must(p.color === "", "Farbe ungeprüft übernommen: " + p.color);
  must(p.lang === "en", "Sprache ungeprüft: " + p.lang);
  must(p.lvl === "", "Stufe ungeprüft: " + p.lvl);
  must(+p.tier >= 0 && +p.tier <= 6, "Liga-Stufe ohne Grenze: " + p.tier);
  must(p.week === "", "Woche ungeprüft: " + p.week);
  must(+p.weekXP <= 100000 && +p.totalXP >= 0 && +p.streak <= 10000, "Zahlen ohne Grenze: " + JSON.stringify(p));
  must(!(r.board.duel || []).some(d => d.id === "p7"), "Duell mit 5000 Punkten angenommen");
});
T("B-062 Duell: falsches Datum abgelehnt, gültiges zählt einmal", () => {
  const b = loadBackend(file);
  const k = newKey();
  const r1 = b.post(base("p8", "familie", k, { pin: pinH("p8", "4711"), duelDate: "2020-01-01", duelScore: 50, duelMs: 1000 }));
  must(!(b.env.sheets.duel?.data || []).some(r => r[2] === "p8"), "Duell mit altem Datum angenommen");
  b.post(base("p8", "familie", k, { duelScore: 60, duelMs: 1000 }));
  b.post(base("p8", "familie", k, { duelScore: 99, duelMs: 1000 }));
  const rows = b.env.sheets.duel.data.filter(r => r[2] === "p8");
  must(rows.length === 1 && +rows[0][6] === 60, "Duell nicht genau einmal mit erstem Wert: " + JSON.stringify(rows));
  must(r1.ok, "Push mit altem Duell-Datum sollte trotzdem gehen");
});
T("B-062 Spielstand mit fremder ID oder kaputtem JSON abgelehnt", () => {
  const b = loadBackend(file);
  const k = newKey();
  b.post(base("p9", "familie", k, { pin: pinH("p9", "4711"), state: st("p9", { m: "gut" }) }));
  b.post(base("p9", "familie", k, { state: st("anderer", { m: "fremd" }) }));
  b.post(base("p9", "familie", k, { state: "{kaputt" }));
  const r = b.post({ a: "login", g: "familie", id: "p9", pin: pinH("p9", "4711"), key: newKey() });
  must(String(r.state).includes("gut"), "Spielstand durch ungültigen ersetzt: " + String(r.state).slice(0, 80));
});
T("B-062 Spielstand-Stücke, die mit ' = + - @ beginnen, kommen unverändert zurück", () => {
  const b = loadBackend(file);
  const k = newKey();
  // 45.000-Zeichen-Grenze so legen, dass ein Stück mit Apostroph bzw. Minus beginnt
  const pad = n => "x".repeat(n);
  const s0 = JSON.stringify({ id: "pa", a: "" });
  const n = 45000 - (s0.length - 2); // danach beginnt das zweite Stück genau mit dem Apostroph
  const obj = { id: "pa", a: pad(n) + "'-=@+abc", b: "ende" };
  const s = JSON.stringify(obj);
  must(s[45000] === "'", "Testaufbau: zweites Stück beginnt nicht mit Apostroph");
  b.post(base("pa", "familie", k, { pin: pinH("pa", "4711"), state: s }));
  const r = b.post({ a: "login", g: "familie", id: "pa", pin: pinH("pa", "4711"), key: newKey() });
  must(r.ok && JSON.parse(r.state).a === obj.a && JSON.parse(r.state).b === "ende", "Spielstand nach Stückelung verändert");
});

/* ---------- 04 §11: Server-Revision (Vorbereitung B-083, noch ohne Prüfung) ---------- */
T("Server-Revision srvRev zählt je gespeichertem Spielstand hoch und wird zurückgegeben", () => {
  const b = loadBackend(file);
  const k = newKey();
  const r1 = b.post(base("pr", "familie", k, { pin: pinH("pr", "4711"), state: st("pr") }));
  const r2 = b.post(base("pr", "familie", k, { state: st("pr") }));
  must(r1.srvRev === 1 && r2.srvRev === 2, "srvRev falsch: " + JSON.stringify([r1.srvRev, r2.srvRev]));
  const r3 = b.post({ a: "login", g: "familie", id: "pr", pin: pinH("pr", "4711"), key: newKey() });
  must(r3.srvRev === 2, "login liefert srvRev nicht: " + r3.srvRev);
  // eine andere Gruppe hat ihre eigene Revision
  const r4 = b.post(base("pr", "andere", newKey(), { pin: pinH("pr", "1111"), state: st("pr") }));
  must(r4.srvRev === 1, "srvRev über Gruppen hinweg vermischt: " + r4.srvRev);
});

/* ---------- Grundfunktionen ---------- */
T("ping, board, unbekannte Aktion, ungültiges JSON", () => {
  const b = loadBackend(file);
  must(b.get({ a: "ping" }).ok, "ping");
  must(b.get({ a: "board", g: "familie" }).ok, "board");
  must(!b.post({ a: "xyz", g: "familie", id: "q", key: newKey() }).ok, "unbekannte Aktion angenommen");
  must(!b.raw("{kaputt").ok, "ungültiges JSON angenommen");
});
T("board enthält weder PIN noch Schlüssel noch Spielstand", () => {
  const b = loadBackend(file);
  b.post(base("pb", "familie", newKey(), { pin: pinH("pb", "4711"), state: st("pb") }));
  const p = b.get({ a: "board", g: "familie" }).board.players[0];
  must(p && !("pin" in p) && !("keys" in p) && !("state" in p), "board gibt Geheimnisse aus: " + JSON.stringify(p));
});

let fail = 0;
console.log("Backend-Tests gegen " + path.relative(process.cwd(), file));
for (const t of tests) {
  try {
    t.fn();
    console.log("  ok    " + t.name);
  } catch (e) {
    fail++;
    console.log("  FEHLER " + t.name + ": " + e.message);
  }
}
console.log(fail ? `FEHLER: ${fail} von ${tests.length} Tests fehlgeschlagen.` : `Alle ${tests.length} Backend-Tests grün.`);
process.exit(fail ? 1 : 0);
