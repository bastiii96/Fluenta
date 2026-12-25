/* Fluenta – Tests für backend/Code.gs im Nachbau (tools/gas-mock.mjs). Ohne Abhängigkeiten.
   Aufruf: node tools/test-backend.mjs [pfad/zu/Code.gs]
   Regressionstests für den Liga-Block (B-046, B-049, B-052, B-057, B-062), die Befunde aus dem Review
   (EXISTS, dauerhafte Sperre, öffentliche Kennung, Grenzen) und die Server-Revision (04 §11).
   Jeder Fall läuft in allen Varianten des Nachbaus (MODES: Apostroph bleibt, Zahlen als Text, strenge Bereiche),
   weil Googles Verhalten dort nicht live geprüft ist (B-050). Exit-Code 1 bei Fehlern. */
import { loadBackend, MODES } from "./gas-mock.mjs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import crypto from "node:crypto";

const here = path.dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] || path.join(here, "..", "backend", "Code.gs");

const URL = "https://script.google.com/macros/s/test/exec";
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
const pinH = (g, pin) => sha(`fluenta:${URL}|${g}:${pin}`); // wie F.pinHash in der App (Liga-Adresse + Gruppe + PIN)
const newKey = () => crypto.randomBytes(16).toString("hex"); // wie F.devKey in der App
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const st = (id, extra) => JSON.stringify(Object.assign({ id, name: "X", xp: { total: 10 }, rev: 3 }, extra || {}));
const U = v => (String(v).startsWith("'") ? String(v).slice(1) : String(v)); // Zelle lesen wie Code.gs

const base = (id, g, key, more) =>
  Object.assign(
    { a: "push", g, id, key, lang: "en", name: "Anna", color: "#5b4cf5", lvl: "B1", tier: 1, week: "2026-W49", weekXP: 120, totalXP: 500, streak: 3, goal: 300, duelDate: today(), duelScore: -1, duelMs: 0 },
    more || {}
  );

let mode = {};
const load = () => loadBackend(file, mode);
/* Profil anlegen; liefert { key, pub } */
const create = (b, id, g, pin, more) => {
  const key = newKey();
  const r = b.post(base(id, g, key, Object.assign({ pin: pinH(g, pin), state: st(id) }, more || {})));
  if (!r.ok) throw new Error("Anlegen von " + id + " scheitert: " + JSON.stringify(r));
  return { key, pub: r.pub };
};
const login = (b, g, who, pin, key) =>
  b.post(Object.assign({ a: "login", g, pin: pinH(g, pin), key: key || newKey() }, who.length === 16 && /^[0-9a-f]+$/.test(who) ? { pub: who } : { id: who }));

const tests = [];
const T = (name, fn) => tests.push({ name, fn });
const must = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
const allCells = env => Object.values(env.sheets).flatMap(s => s.data.flat().map(String));

/* ---------- B-052: Zugriff über eine fremde Gruppe ---------- */
T("B-052 fremde Gruppe liest und überschreibt den Spielstand nicht", () => {
  const b = load();
  create(b, "opfer1", "familie", "123456", { state: st("opfer1", { geheim: "fehlerheft" }) });
  create(b, "opfer1", "boese", "999999", { state: st("opfer1", { geheim: "angreifer" }) });
  const r2 = login(b, "boese", "opfer1", "999999");
  must(r2.ok && !String(r2.state).includes("fehlerheft"), "Spielstand des Opfers über fremde Gruppe lesbar");
  const r3 = login(b, "familie", "opfer1", "123456");
  must(r3.ok && String(r3.state).includes("fehlerheft") && !String(r3.state).includes("angreifer"), "Spielstand des Opfers über fremde Gruppe verändert: " + JSON.stringify(r3).slice(0, 120));
});

/* ---------- B-049: kein Profil ohne Schutz ---------- */
T("B-049 Push ohne PIN legt kein Profil an", () => {
  const b = load();
  const r = b.post(base("neu1", "familie", newKey(), { state: st("neu1") }));
  must(!r.ok && r.code === "NEED_PIN", "Push ohne PIN nicht mit NEED_PIN abgelehnt: " + JSON.stringify(r));
  must(!allCells(b.env).some(c => U(c) === "neu1"), "Zeile ohne PIN angelegt");
});
T("B-049 setpin/login für unbekanntes Profil abgelehnt", () => {
  const b = load();
  const r1 = b.post({ a: "setpin", g: "familie", id: "neu2", key: newKey(), newpin: pinH("familie", "111111") });
  const r2 = login(b, "familie", "neu2", "111111");
  must(!r1.ok && !r2.ok, "unbekanntes Profil übernehmbar: " + JSON.stringify([r1, r2]));
});
T("B-049 Push ohne Geräteschlüssel abgelehnt", () => {
  const b = load();
  const r = b.post(base("neu3", "familie", "", { pin: pinH("familie", "123456") }));
  must(!r.ok, "Push ohne Schlüssel angenommen");
});
T("check: unbekannt → NEED_PIN, fremdes Gerät → AUTH, eigenes → ok mit Kennung, ohne etwas zu schreiben", () => {
  const b = load();
  const r0 = b.post({ a: "check", g: "familie", id: "c1", key: newKey() });
  must(!r0.ok && r0.code === "NEED_PIN", "unbekanntes Profil: " + JSON.stringify(r0));
  const { key, pub } = create(b, "c1", "familie", "123456");
  const w = b.env.writes;
  const r1 = b.post({ a: "check", g: "familie", id: "c1", key: newKey() });
  must(!r1.ok && r1.code === "AUTH", "fremdes Gerät: " + JSON.stringify(r1));
  const r2 = b.post({ a: "check", g: "familie", id: "c1", key });
  must(r2.ok && r2.pub === pub, "eigenes Gerät: " + JSON.stringify(r2));
  must(b.env.writes === w, "check schreibt in die Tabelle");
});

/* ---------- Review Befund 1: PIN beim push für bestehendes Profil ---------- */
T("Review-1 push mit PIN für bestehendes Profil → EXISTS, nichts geändert, alte PIN gilt", () => {
  const b = load();
  const { key } = create(b, "e1", "familie", "111111", { state: st("e1", { m: "alt" }) });
  const r = b.post(base("e1", "familie", key, { pin: pinH("familie", "222222"), state: st("e1", { m: "neu" }) }));
  must(!r.ok && r.code === "EXISTS", "PIN beim push nicht abgelehnt: " + JSON.stringify(r));
  must(login(b, "familie", "e1", "111111").ok, "alte PIN gilt nicht mehr");
  must(!login(b, "familie", "e1", "222222").ok, "PIN aus push übernommen");
  must(String(login(b, "familie", "e1", "111111").state).includes("alt"), "Spielstand trotz EXISTS überschrieben");
  // fremdes Gerät mit PIN bekommt AUTH, nicht EXISTS (verrät nichts, ändert nichts)
  must(b.post(base("e1", "familie", newKey(), { pin: pinH("familie", "333333") })).code === "AUTH", "fremdes Gerät nicht mit AUTH abgelehnt");
});

/* ---------- B-046: PIN-Hash ist kein Schlüssel, nichts im Klartext, Sperre ---------- */
T("B-046 PIN-Hash und Schlüssel nicht im Klartext in der Tabelle, pinHash/pinSet aus dem Spielstand entfernt", () => {
  const b = load();
  const k = newKey(),
    ph = pinH("familie", "471100");
  must(b.post(base("p1", "familie", k, { pin: ph, state: st("p1", { pinHash: ph, pinSet: true }) })).ok, "Anlegen scheitert");
  const cells = allCells(b.env).join("\n");
  must(!cells.includes(ph), "PIN-Hash der App steht in der Tabelle");
  must(!cells.includes(k), "Geräteschlüssel steht in der Tabelle");
  must(!cells.includes("pinSet"), "pinSet im gespeicherten Spielstand");
});
T("B-046 gleiche PIN bei zwei Profilen ergibt verschiedene Prüfsummen", () => {
  const b = load();
  create(b, "s1", "familie", "123456");
  create(b, "s2", "familie", "123456");
  const pins = b.env.sheets.players.data.slice(1).map(r => U(r[8]));
  must(pins[0] && pins[0] !== pins[1], "gleiche Prüfsumme verrät gleiche PIN");
});
T("B-046 PIN-Hash allein öffnet Push und setpin nicht", () => {
  const b = load();
  create(b, "p2", "familie", "471100");
  const r1 = b.post(base("p2", "familie", newKey(), { state: st("p2", { boese: 1 }) }));
  must(!r1.ok && r1.code === "AUTH", "Push mit fremdem Schlüssel angenommen: " + JSON.stringify(r1));
  const r2 = b.post({ a: "setpin", g: "familie", id: "p2", pin: pinH("familie", "471100"), key: newKey(), newpin: pinH("familie", "000000") });
  must(!r2.ok, "setpin mit PIN-Hash ohne gültigen Schlüssel angenommen");
});
T("B-046/Review-4 Sperre nach 5 Fehlversuchen, dauerhaft (auch wenn der Cache leer ist), nach 15 min frei", () => {
  const b = load();
  const { key, pub } = create(b, "p3", "familie", "471100");
  for (let i = 0; i < 5; i++) {
    b.env.cache = {}; // Google darf Cache-Einträge jederzeit verdrängen: die Sperre darf daran nicht hängen
    must(!login(b, "familie", pub, String(100000 + i)).ok, "falsche PIN angenommen");
  }
  b.env.cache = {};
  const r = login(b, "familie", pub, "471100");
  must(!r.ok && r.code === "LOCKED", "keine Sperre nach 5 Fehlversuchen: " + JSON.stringify(r));
  // Die Sperre trifft das Anmelden, nicht das eigene Gerät
  must(b.post(base("p3", "familie", key, { state: st("p3") })).ok, "Sperre blockiert Push des eigenen Geräts");
  must(b.post(base("p3", "familie", key)).ok, "Push setzt die Sperre zurück oder scheitert");
  must(login(b, "familie", pub, "471100").code === "LOCKED", "Push hebt die Sperre auf");
  b.env.advance(15 * 60 * 1000 + 1000);
  must(login(b, "familie", pub, "471100").ok, "nach 15 min nicht wieder frei");
});
T("Review-4 Durchprobieren aller 6-stelligen PINs ist ausgebremst (max. 5 Versuche je 15 min)", () => {
  const b = load();
  const { pub } = create(b, "p3b", "familie", "000042");
  let tried = 0,
    ok = false;
  for (let p = 0; p < 200; p++) {
    b.env.cache = {};
    const r = login(b, "familie", pub, String(p).padStart(6, "0"));
    if (r.code !== "LOCKED") tried++;
    if (r.ok) ok = true;
  }
  must(!ok && tried <= 5, `in einem 15-min-Fenster ${tried} echte Versuche, gefunden=${ok}`);
});
T("B-046 erfolgreiches Anmelden setzt den Fehlversuchszähler zurück", () => {
  const b = load();
  const { pub } = create(b, "p3c", "familie", "471100");
  for (let i = 0; i < 4; i++) login(b, "familie", pub, "999999");
  must(login(b, "familie", pub, "471100").ok, "Anmelden scheitert");
  for (let i = 0; i < 4; i++) login(b, "familie", pub, "999999");
  must(login(b, "familie", pub, "471100").ok, "Zähler nicht zurückgesetzt: nach 4+4 Fehlversuchen gesperrt");
});
T("B-046 Anmelden über Kennung oder ID liefert Spielstand, ID, Kennung und verbindet das neue Gerät", () => {
  const b = load();
  const { pub } = create(b, "p4", "familie", "471100", { state: st("p4", { marker: "m1" }) });
  const k2 = newKey();
  const r = login(b, "familie", pub, "471100", k2);
  must(r.ok && String(r.state).includes("m1") && r.id === "p4" && r.pub === pub, "Anmelden über Kennung: " + JSON.stringify(r).slice(0, 120));
  must(b.post(base("p4", "familie", k2, { state: st("p4") })).ok, "neues Gerät kann danach nicht pushen");
  const r2 = login(b, "familie", "p4", "471100");
  must(r2.ok && r2.pub === pub, "Anmelden über ID scheitert");
  must(!login(b, "andere", pub, "471100").ok, "Kennung gilt in fremder Gruppe");
});
T("B-046 höchstens 5 Geräteschlüssel je Profil, ältester fällt heraus", () => {
  const b = load();
  const { key: k0, pub } = create(b, "p5", "familie", "471100");
  const ks = [];
  for (let i = 0; i < 5; i++) {
    const k = newKey();
    ks.push(k);
    must(login(b, "familie", pub, "471100", k).ok, "Anmelden scheitert");
  }
  must(!b.post(base("p5", "familie", k0)).ok, "ältester Schlüssel gilt nach 6 Geräten noch");
  must(b.post(base("p5", "familie", ks[4])).ok, "neuester Schlüssel gilt nicht");
});

/* ---------- B-057: PIN ändern über den Geräteschlüssel ---------- */
T("B-057 PIN ändern: andere Geräte laufen weiter, alte PIN ungültig", () => {
  const b = load();
  const { key: k1, pub } = create(b, "p6", "familie", "111111");
  const k2 = newKey();
  login(b, "familie", pub, "111111", k2);
  const r = b.post({ a: "setpin", g: "familie", id: "p6", key: k2, newpin: pinH("familie", "222222") });
  must(r.ok, "setpin mit gültigem Schlüssel scheitert: " + JSON.stringify(r));
  must(b.post(base("p6", "familie", k1, { state: st("p6") })).ok, "Gerät 1 nach PIN-Änderung auf Gerät 2 ausgesperrt");
  must(!login(b, "familie", pub, "111111").ok, "alte PIN gilt noch");
  must(login(b, "familie", pub, "222222").ok, "neue PIN gilt nicht");
});

/* ---------- B-062: Werte und Formate ---------- */
T("B-062 Formate geprüft, Obergrenzen, keine Formeln", () => {
  const b = load();
  const r = b.post(
    base("p7", "familie", newKey(), {
      pin: pinH("familie", "471100"),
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
  const p = (r.board.players || []).find(x => x.pub === r.pub);
  must(p, "Spieler fehlt im Board");
  must(p.name === '=HYPERLINK("http://x","y")'.slice(0, 20), "Name verändert (erwartet: als Text, auf 20 Zeichen gekürzt): " + p.name);
  must(p.color === "", "Farbe ungeprüft übernommen: " + p.color);
  must(p.lang === "en", "Sprache ungeprüft: " + p.lang);
  must(p.lvl === "", "Stufe ungeprüft: " + p.lvl);
  must(p.tier >= 0 && p.tier <= 6, "Liga-Stufe ohne Grenze: " + p.tier);
  must(p.week === "", "Woche ungeprüft: " + p.week);
  must(p.weekXP <= 100000 && p.totalXP >= 0 && p.streak <= 10000, "Zahlen ohne Grenze: " + JSON.stringify(p));
  must(typeof p.weekXP === "number" && typeof p.updated === "number", "Zahlen kommen nicht als Zahl zurück");
  must(!(r.board.duel || []).length, "Duell mit 5000 Punkten angenommen");
});
T("B-062 Name mit führendem Apostroph wird ohne Apostroph gespeichert", () => {
  const b = load();
  const r = b.post(base("p7b", "familie", newKey(), { pin: pinH("familie", "471100"), name: "''Ann" }));
  must(r.ok && r.board.players[0].name === "Ann", "Name: " + JSON.stringify(r.board && r.board.players[0]));
});
T("B-062 Duell: falsches Datum abgelehnt, gültiges zählt einmal, mit Kennung statt ID", () => {
  const b = load();
  const k = newKey();
  const r1 = b.post(base("p8", "familie", k, { pin: pinH("familie", "471100"), duelDate: "2020-01-01", duelScore: 50, duelMs: 1000 }));
  must(r1.ok, "Push mit altem Duell-Datum sollte trotzdem gehen");
  must(!(b.env.sheets.duel?.data || []).slice(1).length, "Duell mit altem Datum angenommen");
  b.post(base("p8", "familie", k, { duelScore: 60, duelMs: 1000 }));
  const r = b.post(base("p8", "familie", k, { duelScore: 99, duelMs: 1000 }));
  must(r.board.duel.length === 1 && r.board.duel[0].score === 60 && r.board.duel[0].pub === r1.pub, "Duell nicht genau einmal mit erstem Wert: " + JSON.stringify(r.board.duel));
  must(!b.env.sheets.duel.data.flat().some(c => U(c) === "p8"), "Profil-ID im Duell-Blatt");
});
T("B-062 Spielstand mit fremder ID oder kaputtem JSON abgelehnt", () => {
  const b = load();
  const { key: k, pub } = create(b, "p9", "familie", "471100", { state: st("p9", { m: "gut" }) });
  b.post(base("p9", "familie", k, { state: st("anderer", { m: "fremd" }) }));
  b.post(base("p9", "familie", k, { state: "{kaputt" }));
  const r = login(b, "familie", pub, "471100");
  must(String(r.state).includes("gut"), "Spielstand durch ungültigen ersetzt: " + String(r.state).slice(0, 80));
});
T("B-062 Spielstand-Stücke, die mit ' ~ = + - @ beginnen, kommen unverändert zurück", () => {
  const b = load();
  const k = newKey();
  const pad = n => "x".repeat(n);
  const s0 = JSON.stringify({ id: "pa", a: "" });
  const n = 45000 - (s0.length - 2); // danach beginnt das zweite Stück genau mit dem Apostroph
  const obj = { id: "pa", a: pad(n) + "'~-=@+abc" + pad(45000 - 9) + "~'x", b: "ende" };
  const s = JSON.stringify(obj);
  must(s[45000] === "'" && s[90000] === "~", "Testaufbau: Stücke beginnen nicht mit ' bzw. ~");
  must(b.post(base("pa", "familie", k, { pin: pinH("familie", "471100"), state: s })).ok, "Anlegen scheitert");
  const r = login(b, "familie", "pa", "471100");
  must(r.ok && r.state === s, "Spielstand nach Stückelung verändert");
});
T("Review-5 Spielstand über 450.000 Zeichen abgelehnt (BIG), nichts geschrieben", () => {
  const b = load();
  const { key } = create(b, "big", "familie", "471100", { state: st("big", { m: "klein" }) });
  const huge = JSON.stringify({ id: "big", pad: "a".repeat(450001) });
  const r = b.post(base("big", "familie", key, { state: huge, weekXP: 999 }));
  must(!r.ok && r.code === "BIG", "zu großer Spielstand: " + JSON.stringify(r).slice(0, 100));
  const r2 = login(b, "familie", "big", "471100");
  must(String(r2.state).includes("klein"), "alter Spielstand verloren");
  must(!b.get({ a: "board", g: "familie" }).board.players.some(p => p.weekXP === 999), "Kurzwerte trotz BIG geschrieben");
  const ok = JSON.stringify({ id: "big", pad: "a".repeat(400000) });
  must(b.post(base("big", "familie", key, { state: ok })).ok, "400.000 Zeichen abgelehnt");
});
T("Review-5 höchstens 30 Profile je Gruppe (FULL), bestehende pushen weiter, andere Gruppe frei", () => {
  const b = load();
  let first;
  for (let i = 0; i < 30; i++) {
    const c = create(b, "m" + i, "familie", "471100", { state: undefined });
    if (!i) first = c;
  }
  const r = b.post(base("m30", "familie", newKey(), { pin: pinH("familie", "471100") }));
  must(!r.ok && r.code === "FULL", "31. Profil angelegt: " + JSON.stringify(r).slice(0, 100));
  must(b.post(base("m0", "familie", first.key)).ok, "bestehendes Profil kann nicht mehr pushen");
  must(b.post(base("m30", "andere", newKey(), { pin: pinH("andere", "471100") })).ok, "andere Gruppe ebenfalls gesperrt");
});

/* ---------- Review Befund 5: keine Profil-ID nach außen ---------- */
T("Review-5 board enthält weder ID noch PIN noch Schlüssel noch Spielstand", () => {
  const b = load();
  const { pub } = create(b, "geheimeid", "familie", "471100", { duelScore: 40, duelMs: 5 });
  const j = JSON.stringify(b.get({ a: "board", g: "familie" }));
  const p = b.get({ a: "board", g: "familie" }).board.players[0];
  must(p && p.pub === pub && /^[0-9a-f]{16}$/.test(pub), "Kennung fehlt: " + JSON.stringify(p));
  must(!("id" in p) && !("pin" in p) && !("keys" in p) && !("state" in p), "board gibt Felder aus: " + Object.keys(p));
  must(!j.includes("geheimeid"), "Profil-ID steht im board");
});
T("Review-5 Profil einer fremden Gruppe vorab belegen: ohne ID nicht möglich", () => {
  // Die ID kennt ein Mitspieler nur noch, wenn sie ihm jemand verrät; die Kennung aus dem board nützt in anderen Gruppen nichts
  const b = load();
  const { pub } = create(b, "opf", "familie", "471100");
  const r = b.post(base(pub, "neu", newKey(), { pin: pinH("neu", "666666") }));
  must(r.ok, "Testaufbau");
  must(!login(b, "neu", "opf", "666666").ok, "Kennung als ID belegt das Profil");
});

/* ---------- 04 §11: Server-Revision (B-083) ---------- */
T("Server-Revision srvRev zählt je gespeichertem Spielstand hoch und wird zurückgegeben", () => {
  const b = load();
  const k = newKey();
  const r1 = b.post(base("pr", "familie", k, { pin: pinH("familie", "471100"), state: st("pr") }));
  const r2 = b.post(base("pr", "familie", k, { state: st("pr", { n: 2 }) }));
  must(r1.srvRev === 1 && r2.srvRev === 2, "srvRev falsch: " + JSON.stringify([r1.srvRev, r2.srvRev]));
  const r3 = login(b, "familie", "pr", "471100");
  must(r3.srvRev === 2, "login liefert srvRev nicht: " + r3.srvRev);
  const r4 = b.post(base("pr", "andere", newKey(), { pin: pinH("andere", "111111"), state: st("pr") }));
  must(r4.srvRev === 1, "srvRev über Gruppen hinweg vermischt: " + r4.srvRev);
});

/* ---------- Grundfunktionen ---------- */
T("ping, board, unbekannte Aktion, ungültiges JSON, Gruppe normalisiert", () => {
  const b = load();
  must(b.get({ a: "ping" }).ok && b.get({ a: "ping" }).api === 4, "ping");
  must(b.get({ a: "board", g: "familie" }).ok, "board");
  must(!b.post({ a: "xyz", g: "familie", id: "q", key: newKey() }).ok, "unbekannte Aktion angenommen");
  must(!b.raw("{kaputt").ok, "ungültiges JSON angenommen");
  create(b, "gn", "Meine Gruppe!", "471100");
  must(b.get({ a: "board", g: "meinegruppe" }).board.players.length === 1, "Gruppe nicht normalisiert");
});

/* ---------- B-083: Online-Spielstand ---------- */
T("B-083 veraltete Basis: nichts überschrieben, Stand vom Server kommt zurück", () => {
  const b = load();
  const a = create(b, "zwei", "familie", "123456", { state: st("zwei", { n: 1 }) });
  const k2 = newKey();
  must(login(b, "familie", "zwei", "123456", k2).srvRev === 1, "Anmelden ohne Revision");
  const p1 = b.post(base("zwei", "familie", a.key, { state: st("zwei", { n: 2 }), baseRev: 1 }));
  must(p1.ok && p1.srvRev === 2, "passende Basis abgelehnt: " + JSON.stringify(p1).slice(0, 100));
  const p2 = b.post(base("zwei", "familie", k2, { state: st("zwei", { n: 3 }), baseRev: 1, weekXP: 9999 }));
  must(!p2.ok && p2.code === "CONFLICT" && p2.srvRev === 2 && JSON.parse(p2.state).n === 2, "Konflikt nicht gemeldet: " + JSON.stringify(p2).slice(0, 100));
  must(b.get({ a: "board", g: "familie" }).board.players[0].weekXP === 120, "Rangliste trotz Konflikt geändert");
  const p3 = b.post(base("zwei", "familie", k2, { state: st("zwei", { n: 4 }), baseRev: 2 }));
  must(p3.ok && p3.srvRev === 3, "zweiter Versuch: " + JSON.stringify(p3).slice(0, 100));
  must(b.post(base("zwei", "familie", k2, { state: st("zwei", { n: 4 }), baseRev: 3 })).srvRev === 3, "unveränderter Stand bekommt neue Revision");
});
T("B-083 pull und check nur mit angemeldetem Gerät", () => {
  const b = load();
  const a = create(b, "holen", "familie", "123456", { state: st("holen", { n: 1 }) });
  const r = b.post({ a: "pull", g: "familie", id: "holen", key: a.key });
  must(r.ok && r.srvRev === 1 && JSON.parse(r.state).n === 1, "pull: " + JSON.stringify(r).slice(0, 100));
  must(b.post({ a: "check", g: "familie", id: "holen", key: a.key }).srvRev === 1, "check ohne Revision");
  const f = b.post({ a: "pull", g: "familie", id: "holen", key: newKey() });
  must(!f.ok && f.code === "AUTH" && !("state" in f), "fremdes Gerät bekommt den Stand");
  must(b.post({ a: "pull", g: "andere", id: "holen", key: a.key }).code === "AUTH", "andere Gruppe bekommt den Stand");
});
T("B-038 Gesicht in der Rangliste, nur erlaubte Zeichen", () => {
  const b = load();
  const av = JSON.stringify({ s: 1, h: 2, hc: 0, bg: "#ffcc00" });
  const a = create(b, "gesicht", "familie", "123456", { av });
  const get = () => b.get({ a: "board", g: "familie" }).board.players[0].av;
  must(get() === av, "Gesicht: " + get());
  b.post(base("gesicht", "familie", a.key, { av: "<img onerror=x>" }));
  must(get() === "", "ungültiges Gesicht gespeichert: " + get());
});

let fail = 0,
  total = 0;
console.log("Backend-Tests gegen " + path.relative(process.cwd(), file));
for (const [mname, m] of Object.entries(MODES)) {
  mode = m;
  let mf = 0;
  for (const t of tests) {
    total++;
    try {
      t.fn();
      if (mname === "google") console.log("  ok    " + t.name);
    } catch (e) {
      fail++;
      mf++;
      console.log(`  FEHLER [${mname}] ${t.name}: ${e.message}`);
    }
  }
  console.log(`  Variante ${mname}: ${tests.length - mf} von ${tests.length} grün`);
}
console.log(fail ? `FEHLER: ${fail} von ${total} Testläufen fehlgeschlagen.` : `Alle ${tests.length} Backend-Tests in ${Object.keys(MODES).length} Varianten grün.`);
process.exit(fail ? 1 : 0);
