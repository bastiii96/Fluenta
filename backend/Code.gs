/**
 * Fluenta – Liga-Server (Google Apps Script)
 * @OnlyCurrentDoc  (Google fragt dann nur nach Zugriff auf diese eine Tabelle, nicht auf alle)
 * ------------------------------------------------------------
 * Einrichtung (einmalig, ca. 15 Minuten):
 *  1. Neue Google-Tabelle anlegen (z. B. "Fluenta Liga").
 *  2. Erweiterungen > Apps Script. Den gesamten Inhalt dieser Datei einfügen, speichern.
 *  3. Bereitstellen > Neue Bereitstellung > Typ "Web-App".
 *     Ausführen als: "Ich"   ·   Zugriff: "Jeder"
 *  4. Zugriff erlauben (Google-Konto wählen, "Erweitert" > "Zu ... wechseln (unsicher)" > Zulassen).
 *  5. Die Web-App-URL (endet auf /exec) NICHT ins Repo schreiben (E-019), sondern per Einladungslink
 *     aus der App verteilen oder in der App unter Profil > Liga einfügen.
 *  6. Live-Prüfung vor dem ersten Mitspieler: docs/09-Testplan.md, Abschnitt "Liga live prüfen" (B-050).
 *
 * Die Tabelle bekommt automatisch drei Blätter: players, duel, states (alles als Text formatiert).
 * Du siehst dort alle Spielstände. PINs und Geräteschlüssel stehen dort nur als Prüfsumme mit
 * geheimem Server-Salz (Skript-Eigenschaft "salt", wird beim ersten Aufruf erzeugt – nicht löschen,
 * sonst passen alle PINs und Geräte nicht mehr). Löschen einer Zeile = Spieler entfernen.
 * Bei Code-Änderungen: Bereitstellen > Bereitstellungen verwalten > Bearbeiten > Version "Neu".
 *
 * Sicherheitsmodell (Liga-Block S6, E-043, docs/04 Abschnitt 8/9):
 *  - Profil = (ID, Gruppe). Spielstand und PIN hängen immer an beiden (B-052).
 *  - Die Rangliste (board) zeigt keine Profil-ID, nur eine öffentliche Kennung "pub" (HMAC aus ID und Gruppe).
 *  - Jedes Gerät hat einen zufälligen Geräteschlüssel je Liga; push und setpin nur mit gültigem Schlüssel.
 *  - Die PIN dient nur zum Anlegen und zum Anmelden eines neuen Geräts (login), mit Sperre nach
 *    5 Fehlversuchen für 15 Minuten (dauerhaft in der Tabelle gezählt). Ohne PIN entsteht kein Profil (B-049).
 *    Eine PIN beim push für ein schon bestehendes Profil wird abgelehnt (EXISTS), nie still ignoriert.
 *  - Höchstens 30 Profile je Gruppe, Spielstand höchstens 450.000 Zeichen.
 *  - srvRev: Revision des Spielstands auf dem Server (04 §11). push nennt mit baseRev die Revision, auf der das Gerät
 *    aufbaut. Hat inzwischen ein anderes Gerät gespeichert, wird nichts geschrieben: Antwort CONFLICT mit dem
 *    Stand vom Server, die App führt beide zusammen und sendet erneut (B-083).
 *  - Textzellen werden mit Apostroph geschrieben und beim Lesen ohne Apostroph verglichen. So stimmt es,
 *    egal ob Google den Apostroph in Textzellen entfernt oder stehen lässt (nicht live geprüft, B-050).
 */

const P_HEAD = ["id", "group", "pub", "lang", "name", "color", "lvl", "tier", "pin", "keys", "fails", "lockUntil", "week", "weekXP", "totalXP", "streak", "goal", "updated", "av"];
const D_HEAD = ["group", "date", "pub", "lang", "name", "color", "score", "ms"];
const S_HEAD = ["id", "group", "updated", "srvRev"]; // danach der Spielstand in Stücken
const P = {}; P_HEAD.forEach((h, i) => (P[h] = i)); // Spaltenindex (0-basiert) je Name
const COLS = 45; // so viele Spalten werden je Blatt als Text formatiert
const CHUNK = 45000, MAX_CHUNKS = 10; // Google: max. 50.000 Zeichen je Zelle; 10 Stücke = 450.000 Zeichen
const MAX_KEYS = 5, FAIL_MAX = 5, LOCK_MS = 15 * 60 * 1000, GROUP_MAX = 30;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/, KEY_RE = /^[0-9a-f]{32,64}$/, PIN_RE = /^[0-9a-z]{8,80}$/, PUB_RE = /^[0-9a-f]{16}$/;

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail(code, error) { return out({ ok: false, code: code, error: error }); }
function sheet(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    // neue Blätter haben nur 26 Spalten: erst ergänzen, dann formatieren (ein Bereich darüber hinaus wirft einen Fehler)
    const mc = sh.getMaxColumns(); if (mc < COLS) sh.insertColumnsAfter(mc, COLS - mc);
    sh.getRange(1, 1, sh.getMaxRows(), COLS).setNumberFormat("@");
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold"); sh.setFrozenRows(1);
  }
  return sh;
}
function rows(sh) { const n = sh.getLastRow(); if (n < 2) return []; return sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues(); }

/* Lesen: führenden Apostroph entfernen (falls Google ihn in Textzellen stehen lässt) */
const U = v => { const s = v == null ? "" : String(v); return s.charAt(0) === "'" ? s.slice(1) : s; };
/* Schreiben: Apostroph = als Text speichern (keine Formel, keine Umwandlung) */
const T = v => "'" + v;
const str = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, "").replace(/^'+/, "").slice(0, n || 60);
const num = v => { const x = Number(U(v)); return isFinite(x) ? x : 0; };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(num(v))));
const pick = (v, re, dflt) => (re.test(String(v == null ? "" : v)) ? String(v) : dflt);
/* Gruppe normalisieren – gleiche Regel wie F.normGroup in der App */
const grp = g => String(g == null ? "" : g).toLowerCase().replace(/[^a-z0-9äöüß_-]/g, "").slice(0, 30) || "familie";
const berlin = d => Utilities.formatDate(d, "Europe/Berlin", "yyyy-MM-dd");

/* Zeile (1-basiert) eines Profils in einer Gruppe, gesucht über Spalte col (0 = id, 2 = pub); liest nur 3 Spalten.
   Liefert zusätzlich, wie viele Profile die Gruppe hat (Grenze GROUP_MAX). */
function scan(sh, g, col, val) {
  const n = sh.getLastRow(); const res = { row: -1, count: 0 }; if (n < 2) return res;
  const v = sh.getRange(2, 1, n - 1, 3).getValues();
  for (let i = 0; i < v.length; i++) {
    if (U(v[i][1]) !== g) continue;
    res.count++;
    if (res.row < 0 && U(v[i][col]) === val) res.row = i + 2;
  }
  return res;
}

/* Prüfsumme mit geheimem Server-Salz: in der Tabelle steht nie der Wert, den die App sendet (B-046) */
let SALT = ""; // je Ausführung einmal lesen (Kontingent Properties: 50.000 Zugriffe/Tag bei privaten Konten)
function salt() {
  if (SALT) return SALT;
  const pr = PropertiesService.getScriptProperties();
  let s = pr.getProperty("salt");
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); pr.setProperty("salt", s); }
  return (SALT = s);
}
function mac(kind, v) {
  return Utilities.computeHmacSha256Signature(kind + ":" + v, salt()).map(b => ((b + 256) % 256).toString(16).padStart(2, "0")).join("");
}
const pinMac = (id, pin) => mac("p", id + ":" + pin); // je Profil verschieden, auch bei gleicher PIN
const pubOf = (id, g) => mac("pub", id + ":" + g).slice(0, 16);
function parseKeys(v) { try { const a = JSON.parse(U(v) || "[]"); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }

function board(g, d) {
  const ps = rows(sheet("players", P_HEAD)).filter(r => U(r[P.group]) === g).map(r => ({
    pub: U(r[P.pub]), lang: U(r[P.lang]), name: U(r[P.name]), color: U(r[P.color]), lvl: U(r[P.lvl]), tier: num(r[P.tier]),
    week: U(r[P.week]), weekXP: num(r[P.weekXP]), totalXP: num(r[P.totalXP]), streak: num(r[P.streak]), goal: num(r[P.goal]), updated: num(r[P.updated]), av: U(r[P.av])
  }));
  const day = d || berlin(new Date());
  const du = rows(sheet("duel", D_HEAD)).filter(r => U(r[0]) === g && U(r[1]) === day)
    .map(r => ({ date: U(r[1]), pub: U(r[2]), lang: U(r[3]), name: U(r[4]), color: U(r[5]), score: num(r[6]), ms: num(r[7]) }));
  return { players: ps, duel: du };
}

function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.a === "ping") return out({ ok: true, app: "fluenta", api: 4 });
    if (p.a === "board") return out({ ok: true, board: board(grp(p.g), pick(p.d, /^\d{4}-\d{2}-\d{2}$/, "")) });
    return fail("BAD", "unbekannte Aktion");
  } catch (err) { return fail("ERR", String(err)); }
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return fail("BAD", "ungültige Daten"); }
  if (!b || typeof b !== "object") return fail("BAD", "ungültige Daten");
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const g = grp(b.g);
    const key = String(b.key == null ? "" : b.key);
    if (!KEY_RE.test(key)) return fail("BAD", "Geräteschlüssel fehlt");
    const ps = sheet("players", P_HEAD);

    if (b.a === "login") {
      // Neues Gerät anmelden – über die ID (eigenes Profil, z. B. nach Sicherung) oder die öffentliche Kennung aus der Rangliste
      const byPub = b.pub != null && b.pub !== "";
      const val = String(byPub ? b.pub : b.id == null ? "" : b.id);
      if (!(byPub ? PUB_RE : ID_RE).test(val)) return fail("BAD", "Profil ungültig");
      const r = scan(ps, g, byPub ? P.pub : P.id, val).row;
      if (r < 0) return fail("AUTH", "Profil nicht gefunden");
      const cur = ps.getRange(r, 1, 1, P_HEAD.length).getValues()[0];
      const id = U(cur[P.id]); const now = Date.now();
      if (!U(cur[P.pin])) return fail("AUTH", "Profil nicht gefunden");
      if (num(cur[P.lockUntil]) > now) return fail("LOCKED", "Zu viele Fehlversuche. Bitte 15 Minuten warten.");
      if (!PIN_RE.test(String(b.pin || "")) || pinMac(id, b.pin) !== U(cur[P.pin])) {
        // dauerhaft zählen (Tabelle), nicht im Cache: Google darf Cache-Einträge jederzeit verdrängen
        const n = num(cur[P.fails]) + 1;
        const locked = n >= FAIL_MAX;
        ps.getRange(r, P.fails + 1, 1, 2).setValues([[locked ? 0 : n, locked ? now + LOCK_MS : 0]]);
        return fail(locked ? "LOCKED" : "AUTH", "PIN falsch");
      }
      const keys = parseKeys(cur[P.keys]); const km = mac("k", key);
      if (keys.indexOf(km) < 0) { keys.push(km); while (keys.length > MAX_KEYS) keys.shift(); }
      ps.getRange(r, P.keys + 1, 1, 3).setValues([[T(JSON.stringify(keys)), 0, 0]]); // Schlüssel, Fehlversuche, Sperre
      const s = readState(id, g);
      return out({ ok: true, id: id, pub: U(cur[P.pub]), state: s.state, srvRev: s.rev });
    }

    const id = String(b.id == null ? "" : b.id);
    if (!ID_RE.test(id)) return fail("BAD", "id ungültig");
    const sc = scan(ps, g, P.id, id); const r = sc.row;
    const cur = r > 0 ? ps.getRange(r, 1, 1, P_HEAD.length).getValues()[0] : null;
    const keys = cur ? parseKeys(cur[P.keys]) : [];
    const hasKey = keys.indexOf(mac("k", key)) >= 0;

    if (b.a === "check") {
      // Ohne Daten fragen: Kennt die Liga dieses Profil, und ist dieses Gerät angemeldet?
      if (!cur) return fail("NEED_PIN", "Profil in dieser Liga unbekannt");
      if (!hasKey) return fail("AUTH", "Gerät nicht angemeldet");
      return out({ ok: true, pub: U(cur[P.pub]), srvRev: stateRev(id, g) });
    }
    if (b.a === "pull") {
      // Stand für ein angemeldetes Gerät (Weiterlernen auf dem zweiten Gerät)
      if (!cur || !hasKey) return fail("AUTH", "Gerät nicht angemeldet");
      const s = readState(id, g);
      return out({ ok: true, state: s.state, srvRev: s.rev });
    }
    if (b.a === "setpin") {
      if (!cur || !hasKey) return fail("AUTH", "Gerät nicht angemeldet");
      if (!PIN_RE.test(String(b.newpin || ""))) return fail("BAD", "neue PIN ungültig");
      ps.getRange(r, P.pin + 1).setValue(T(pinMac(id, b.newpin)));
      return out({ ok: true, pub: U(cur[P.pub]) });
    }
    if (b.a === "push") {
      let pin, ks, pub, fails = 0, lockUntil = 0;
      if (!cur) {
        // Neues Profil nur mit PIN (B-049) und nur, solange die Gruppe nicht voll ist
        if (!PIN_RE.test(String(b.pin || ""))) return fail("NEED_PIN", "PIN fehlt");
        if (sc.count >= GROUP_MAX) return fail("FULL", "Diese Liga ist voll (" + GROUP_MAX + " Profile).");
        pin = pinMac(id, b.pin); ks = [mac("k", key)]; pub = pubOf(id, g);
      } else {
        if (!hasKey) return fail("AUTH", "Gerät nicht angemeldet");
        // PIN ändern geht nur über setpin; eine PIN beim push für ein bestehendes Profil wird nicht still verworfen
        if (b.pin != null && b.pin !== "") return fail("EXISTS", "Profil gibt es schon, PIN mit setpin ändern");
        pin = U(cur[P.pin]); ks = keys; pub = U(cur[P.pub]) || pubOf(id, g);
        fails = num(cur[P.fails]); lockUntil = num(cur[P.lockUntil]);
      }
      // Spielstand vorab prüfen: zu groß → ablehnen, bevor etwas geschrieben wird
      const s = cleanState(b.state, id);
      if (s === null) return fail("BIG", "Spielstand zu groß");
      // Konflikt: ein anderes Gerät hat seitdem gespeichert → nichts überschreiben, Stand vom Server zurückgeben
      let old = null;
      if (s && cur) old = readState(id, g);
      if (old && Number.isInteger(b.baseRev)) {
        if (old.state && old.rev !== b.baseRev)
          return out({ ok: false, code: "CONFLICT", error: "Auf einem anderen Gerät wurde weitergelernt", state: old.state, srvRev: old.rev });
      }
      // Werte prüfen (B-062): Formate per Regex, Zahlen mit Grenzen, alle Texte mit Apostroph
      const lang = pick(b.lang, /^[a-z]{2,3}$/, "en"), name = str(b.name, 20), color = pick(b.color, /^#[0-9a-fA-F]{6}$/, "");
      const row = [];
      row[P.id] = T(id); row[P.group] = T(g); row[P.pub] = T(pub); row[P.lang] = T(lang); row[P.name] = T(name); row[P.color] = T(color);
      row[P.lvl] = T(pick(b.lvl, /^([A-Z]{2,3} )?(A1|A2|B1|B2|C1)$/, "")); row[P.tier] = clamp(b.tier, 0, 6);
      row[P.pin] = T(pin); row[P.keys] = T(JSON.stringify(ks)); row[P.fails] = fails; row[P.lockUntil] = lockUntil;
      row[P.week] = T(pick(b.week, /^\d{4}-W\d{2}$/, "")); row[P.weekXP] = clamp(b.weekXP, 0, 100000); row[P.totalXP] = clamp(b.totalXP, 0, 1e8);
      row[P.streak] = clamp(b.streak, 0, 10000); row[P.goal] = clamp(b.goal, 0, 10000); row[P.updated] = Date.now();
      row[P.av] = T(pick(b.av, /^[\w{}":,#.-]{0,200}$/, ""));
      if (r > 0) ps.getRange(r, 1, 1, row.length).setValues([row]); else ps.appendRow(row);
      // Tagesduell: nur der erste Versuch zählt; Datum heute ±1 Tag (Zeitzonen), Punkte 0–100
      const day = pick(b.duelDate, /^\d{4}-\d{2}-\d{2}$/, ""); const now = Date.now();
      const okDay = day && [now - 864e5, now, now + 864e5].some(t => berlin(new Date(t)) === day);
      const dsc = Number(b.duelScore);
      if (okDay && Number.isInteger(dsc) && dsc >= 0 && dsc <= 100) {
        const ds = sheet("duel", D_HEAD); const n = ds.getLastRow();
        const dr = n < 2 ? [] : ds.getRange(2, 1, n - 1, 3).getValues(); // nur Gruppe, Tag, Kennung
        if (!dr.some(x => U(x[0]) === g && U(x[1]) === day && U(x[2]) === pub))
          ds.appendRow([T(g), T(day), T(pub), T(lang), T(name), T(color), dsc, clamp(b.duelMs, 0, 3600000)]);
      }
      let srvRev;
      if (s) srvRev = old && old.state === s ? old.rev : writeState(id, g, s); // unverändert: keine neue Revision
      return out({ ok: true, pub: pub, board: board(g, day), srvRev: srvRev });
    }
    return fail("BAD", "unbekannte Aktion");
  } catch (err) {
    return fail("ERR", String(err));
  } finally { try { lock.releaseLock(); } catch (e) {} }
}

/* Spielstand prüfen: JSON-Objekt mit derselben ID, ohne PIN-Prüfsumme der App.
   "" = nicht speichern (fehlt/ungültig), null = zu groß (Fehler BIG) */
function cleanState(s, id) {
  if (typeof s !== "string" || !s) return "";
  if (s.length > CHUNK * MAX_CHUNKS) return null;
  let o; try { o = JSON.parse(s); } catch (e) { return ""; }
  if (!o || typeof o !== "object" || Array.isArray(o) || o.id !== id) return "";
  if ("pinHash" in o || "pinSet" in o) { delete o.pinHash; delete o.pinSet; s = JSON.stringify(o); }
  return s;
}
/* Jedes Stück beginnt mit "~" (nach dem Apostroph): beim Lesen ist dann eindeutig, welches Zeichen entfernt werden darf */
function writeState(id, g, s) {
  const sh = sheet("states", S_HEAD);
  const r = scan(sh, g, 0, id).row;
  const rev = (r > 0 ? num(sh.getRange(r, 4).getValue()) : 0) + 1;
  const parts = []; for (let i = 0; i < s.length; i += CHUNK) parts.push(s.slice(i, i + CHUNK));
  const row = [T(id), T(g), Date.now(), rev].concat(parts.map(p => T("~" + p)));
  if (r < 0) { sh.appendRow(row); return rev; }
  const width = Math.max(sh.getLastColumn(), row.length);
  while (row.length < width) row.push("");
  sh.getRange(r, 1, 1, row.length).setValues([row]);
  return rev;
}
function stateRev(id, g) {
  const sh = sheet("states", S_HEAD); const r = scan(sh, g, 0, id).row;
  return r < 0 ? 0 : num(sh.getRange(r, 4).getValue());
}
function readState(id, g) {
  const sh = sheet("states", S_HEAD); const r = scan(sh, g, 0, id).row;
  if (r < 0) return { state: "", rev: 0 };
  const v = sh.getRange(r, 1, 1, sh.getLastColumn()).getValues()[0];
  const parts = v.slice(4).map(U).filter(x => x !== "");
  if (parts.some(x => x.charAt(0) !== "~")) return { state: "", rev: num(v[3]) }; // unbekanntes Format: lieber nichts als Kaputtes
  return { state: parts.map(x => x.slice(1)).join(""), rev: num(v[3]) };
}

/* Hilfsfunktion: alte Duell-Einträge (> 60 Tage) löschen. Optional als Zeit-Trigger einrichten. */
function cleanup() {
  const ds = sheet("duel", D_HEAD); const dr = rows(ds); const lim = berlin(new Date(Date.now() - 60 * 864e5));
  for (let i = dr.length - 1; i >= 0; i--) if (U(dr[i][1]) < lim) ds.deleteRow(i + 2);
}
