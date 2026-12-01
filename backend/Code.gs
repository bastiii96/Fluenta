/**
 * Fluenta – Liga-Server (Google Apps Script)
 * ------------------------------------------------------------
 * Einrichtung (einmalig, ca. 15 Minuten):
 *  1. Neue Google-Tabelle anlegen (z. B. "Fluenta Liga").
 *  2. Erweiterungen > Apps Script. Den gesamten Inhalt dieser Datei einfügen, speichern.
 *  3. Bereitstellen > Neue Bereitstellung > Typ "Web-App".
 *     Ausführen als: "Ich"   ·   Zugriff: "Jeder"
 *  4. Zugriff erlauben (Google-Konto wählen, "Erweitert" > "Zu ... wechseln (unsicher)" > Zulassen).
 *  5. Die Web-App-URL (endet auf /exec) NICHT ins Repo schreiben (E-019), sondern per Einladungslink
 *     aus der App verteilen oder in der App unter Profil > Liga einfügen.
 *
 * Die Tabelle bekommt automatisch drei Blätter: players, duel, states (alles als Text formatiert).
 * Du siehst dort alle Spielstände. PINs und Geräteschlüssel stehen dort nur als Prüfsumme mit
 * geheimem Server-Salz (Skript-Eigenschaft "salt", wird beim ersten Aufruf erzeugt – nicht löschen,
 * sonst passen alle PINs und Geräte nicht mehr). Löschen einer Zeile = Spieler entfernen.
 * Bei Code-Änderungen: Bereitstellen > Bereitstellungen verwalten > Bearbeiten > Version "Neu".
 *
 * Sicherheitsmodell (Liga-Block S6, E-043, docs/04 Abschnitt 8/9):
 *  - Profil = (ID, Gruppe). Spielstand und PIN hängen immer an beiden (B-052).
 *  - Jedes Gerät hat einen zufälligen Geräteschlüssel; push und setpin nur mit gültigem Schlüssel.
 *  - Die PIN dient nur zum Anlegen und zum Anmelden eines neuen Geräts (login), mit Sperre nach
 *    5 Fehlversuchen für 15 Minuten. Ohne PIN entsteht kein Profil (B-049, B-046).
 *  - srvRev: Revision des Spielstands auf dem Server (04 §11). Wird gezählt und zurückgegeben,
 *    aber noch nicht geprüft (Prüfung kommt mit dem Online-Spielstand B-083).
 */

const P_HEAD = ["id", "group", "lang", "name", "color", "lvl", "tier", "pin", "keys", "week", "weekXP", "totalXP", "streak", "goal", "updated"];
const D_HEAD = ["group", "date", "id", "lang", "name", "color", "score", "ms"];
const S_HEAD = ["id", "group", "updated", "srvRev"]; // danach der Spielstand in Stücken
const CHUNK = 45000, MAX_CHUNKS = 40; // Google: max. 50.000 Zeichen je Zelle
const MAX_KEYS = 5, FAIL_MAX = 5, LOCK_SEC = 900;
const ID_RE = /^[A-Za-z0-9_-]{1,40}$/, KEY_RE = /^[0-9a-f]{32,64}$/, PIN_RE = /^[0-9a-z]{8,80}$/;

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function fail(code, error) { return out({ ok: false, code: code, error: error }); }
function sheet(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, sh.getMaxRows(), Math.max(sh.getMaxColumns(), 45)).setNumberFormat("@"); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold"); sh.setFrozenRows(1); }
  return sh;
}
function rows(sh) { const n = sh.getLastRow(); if (n < 2) return []; return sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues(); }
/* Zeile (1-basiert) eines Profils; liest nur die Spalten ID und Gruppe, nicht die Spielstände */
function findRow(sh, id, g) {
  const n = sh.getLastRow(); if (n < 2) return -1;
  const v = sh.getRange(2, 1, n - 1, 2).getValues();
  for (let i = 0; i < v.length; i++) if (String(v[i][0]) === id && String(v[i][1]) === g) return i + 2;
  return -1;
}
const str = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f]/g, "").slice(0, n || 60);
const num = v => { const x = Number(v); return isFinite(x) ? x : 0; };
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, Math.round(num(v))));
const T = v => "'" + v; // Apostroph = als Text speichern (keine Formel, keine Umwandlung)
const pick = (v, re, dflt) => (re.test(String(v == null ? "" : v)) ? String(v) : dflt);
const grp = g => str(g, 30).toLowerCase().replace(/[^a-z0-9äöüß_-]/g, "") || "familie";
const berlin = d => Utilities.formatDate(d, "Europe/Berlin", "yyyy-MM-dd");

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
function parseKeys(v) { try { const a = JSON.parse(String(v || "[]")); return Array.isArray(a) ? a.map(String) : []; } catch (e) { return []; } }

function board(g, d) {
  const ps = rows(sheet("players", P_HEAD)).filter(r => String(r[1]) === g).map(r => ({
    id: r[0], lang: r[2], name: r[3], color: r[4], lvl: r[5], tier: r[6], week: r[9], weekXP: r[10], totalXP: r[11], streak: r[12], goal: r[13], updated: r[14]
  }));
  const day = d || berlin(new Date());
  const du = rows(sheet("duel", D_HEAD)).filter(r => String(r[0]) === g && String(r[1]) === day).map(r => ({ date: String(r[1]), id: r[2], lang: r[3], name: r[4], color: r[5], score: r[6], ms: r[7] }));
  return { players: ps, duel: du };
}

function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.a === "ping") return out({ ok: true, app: "fluenta", api: 2 });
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
    const g = grp(b.g); const id = String(b.id == null ? "" : b.id);
    if (!ID_RE.test(id)) return fail("BAD", "id ungültig");
    const key = String(b.key == null ? "" : b.key);
    if (!KEY_RE.test(key)) return fail("BAD", "Geräteschlüssel fehlt");
    const ps = sheet("players", P_HEAD);
    const r = findRow(ps, id, g);
    const cur = r > 0 ? ps.getRange(r, 1, 1, P_HEAD.length).getValues()[0] : null;
    const keys = cur ? parseKeys(cur[8]) : [];
    const hasKey = keys.indexOf(mac("k", key)) >= 0;

    if (b.a === "login") {
      // Neues Gerät anmelden: PIN prüfen (mit Sperre), Schlüssel aufnehmen, Spielstand liefern
      if (!cur || !cur[7]) return fail("AUTH", "Profil nicht gefunden");
      const cache = CacheService.getScriptCache(); const ck = "fail:" + g + ":" + id;
      const n = num(cache.get(ck));
      if (n >= FAIL_MAX) return fail("LOCKED", "Zu viele Fehlversuche. Bitte 15 Minuten warten.");
      if (!PIN_RE.test(String(b.pin || "")) || mac("p", b.pin) !== String(cur[7])) {
        cache.put(ck, String(n + 1), LOCK_SEC);
        return fail(n + 1 >= FAIL_MAX ? "LOCKED" : "AUTH", "PIN falsch");
      }
      cache.remove(ck);
      if (!hasKey) { keys.push(mac("k", key)); while (keys.length > MAX_KEYS) keys.shift(); ps.getRange(r, 9).setValue(T(JSON.stringify(keys))); }
      const s = readState(id, g);
      return out({ ok: true, state: s.state, srvRev: s.rev });
    }
    if (b.a === "setpin") {
      if (!cur || !hasKey) return fail("AUTH", "Gerät nicht angemeldet");
      if (!PIN_RE.test(String(b.newpin || ""))) return fail("BAD", "neue PIN ungültig");
      ps.getRange(r, 8).setValue(T(mac("p", b.newpin)));
      return out({ ok: true });
    }
    if (b.a === "push") {
      let pin, ks;
      if (!cur) {
        // Neues Profil nur mit PIN (B-049)
        if (!PIN_RE.test(String(b.pin || ""))) return fail("NEED_PIN", "PIN fehlt");
        pin = mac("p", b.pin); ks = [mac("k", key)];
      } else {
        if (!hasKey) return fail("AUTH", "Gerät nicht angemeldet");
        pin = String(cur[7]); ks = keys;
      }
      // Werte prüfen (B-062): Formate per Regex, Zahlen mit Grenzen, alle Texte mit Apostroph
      const row = [T(id), T(g), T(pick(b.lang, /^[a-z]{2,3}$/, "en")), T(str(b.name, 20)), T(pick(b.color, /^#[0-9a-fA-F]{6}$/, "")),
        T(pick(b.lvl, /^([A-Z]{2,3} )?(A1|A2|B1|B2|C1)$/, "")), clamp(b.tier, 0, 6), T(pin), T(JSON.stringify(ks)),
        T(pick(b.week, /^\d{4}-W\d{2}$/, "")), clamp(b.weekXP, 0, 100000), clamp(b.totalXP, 0, 1e8), clamp(b.streak, 0, 10000),
        clamp(b.goal, 0, 10000), Date.now()];
      if (r > 0) ps.getRange(r, 1, 1, row.length).setValues([row]); else ps.appendRow(row);
      // Tagesduell: nur der erste Versuch zählt; Datum heute ±1 Tag (Zeitzonen), Punkte 0–100
      const day = pick(b.duelDate, /^\d{4}-\d{2}-\d{2}$/, ""); const now = Date.now();
      const okDay = day && [now - 864e5, now, now + 864e5].some(t => berlin(new Date(t)) === day);
      const sc = Number(b.duelScore);
      if (okDay && Number.isInteger(sc) && sc >= 0 && sc <= 100) {
        const ds = sheet("duel", D_HEAD); const dr = rows(ds);
        if (!dr.some(x => String(x[0]) === g && String(x[1]) === day && String(x[2]) === id))
          ds.appendRow([T(g), T(day), T(id), T(pick(b.lang, /^[a-z]{2,3}$/, "en")), T(str(b.name, 20)), T(pick(b.color, /^#[0-9a-fA-F]{6}$/, "")), sc, clamp(b.duelMs, 0, 3600000)]);
      }
      let srvRev;
      const s = cleanState(b.state, id);
      if (s) srvRev = writeState(id, g, s);
      return out({ ok: true, board: board(g, day), srvRev: srvRev });
    }
    return fail("BAD", "unbekannte Aktion");
  } catch (err) {
    return fail("ERR", String(err));
  } finally { try { lock.releaseLock(); } catch (e) {} }
}

/* Spielstand prüfen: JSON-Objekt mit derselben ID, ohne PIN-Prüfsumme der App. "" = nicht speichern */
function cleanState(s, id) {
  if (typeof s !== "string" || !s || s.length > CHUNK * MAX_CHUNKS) return "";
  let o; try { o = JSON.parse(s); } catch (e) { return ""; }
  if (!o || typeof o !== "object" || Array.isArray(o) || o.id !== id) return "";
  if ("pinHash" in o) { delete o.pinHash; s = JSON.stringify(o); }
  return s.length > CHUNK * MAX_CHUNKS ? "" : s;
}
function writeState(id, g, s) {
  const sh = sheet("states", S_HEAD);
  const r = findRow(sh, id, g);
  const rev = (r > 0 ? num(sh.getRange(r, 4).getValue()) : 0) + 1;
  const parts = []; for (let i = 0; i < s.length; i += CHUNK) parts.push(s.slice(i, i + CHUNK));
  // jedes Stück mit Apostroph: sonst würde Google ein führendes ' entfernen oder = + - @ als Formel lesen
  const row = [T(id), T(g), Date.now(), rev].concat(parts.map(T));
  if (r < 0) { sh.appendRow(row); return rev; }
  const width = Math.max(sh.getLastColumn(), row.length);
  while (row.length < width) row.push("");
  sh.getRange(r, 1, 1, row.length).setValues([row]);
  return rev;
}
function readState(id, g) {
  const sh = sheet("states", S_HEAD); const r = findRow(sh, id, g);
  if (r < 0) return { state: "", rev: 0 };
  const v = sh.getRange(r, 1, 1, sh.getLastColumn()).getValues()[0];
  return { state: v.slice(4).filter(x => x !== "").join(""), rev: num(v[3]) };
}

/* Hilfsfunktion: alte Duell-Einträge (> 60 Tage) löschen. Optional als Zeit-Trigger einrichten. */
function cleanup() {
  const ds = sheet("duel", D_HEAD); const dr = rows(ds); const lim = new Date(Date.now() - 60 * 864e5);
  for (let i = dr.length - 1; i >= 0; i--) if (new Date(dr[i][1]) < lim) ds.deleteRow(i + 2);
}
