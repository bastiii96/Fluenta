/**
 * Fluenta – Liga-Server (Google Apps Script)
 * ------------------------------------------------------------
 * Einrichtung (einmalig, ca. 15 Minuten):
 *  1. Neue Google-Tabelle anlegen (z. B. "Fluenta Liga").
 *  2. Erweiterungen > Apps Script. Den gesamten Inhalt dieser Datei einfügen, speichern.
 *  3. Bereitstellen > Neue Bereitstellung > Typ "Web-App".
 *     Ausführen als: "Ich"   ·   Zugriff: "Jeder"
 *  4. Zugriff erlauben (Google-Konto wählen, "Erweitert" > "Zu ... wechseln (unsicher)" > Zulassen).
 *  5. Die Web-App-URL (endet auf /exec) kopieren und in config.js bei ligaUrl eintragen
 *     oder in der App unter Profil > Liga einfügen.
 *
 * Die Tabelle bekommt automatisch drei Blätter: players, duel, states (alles als Text formatiert,
 * damit Google Datumsangaben und PIN-Prüfsummen nicht umwandelt).
 * Du siehst dort jederzeit alle Spielstände. Löschen einer Zeile = Spieler entfernen.
 * Bei Code-Änderungen: Bereitstellen > Bereitstellungen verwalten > Bearbeiten > Version "Neu".
 */

const P_HEAD = ["id", "group", "lang", "name", "color", "lvl", "tier", "pin", "week", "weekXP", "totalXP", "streak", "goal", "updated"];
const D_HEAD = ["group", "date", "id", "lang", "name", "color", "score", "ms"];
const S_HEAD = ["id", "group", "updated"];
const CHUNK = 45000, MAX_CHUNKS = 40;

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet(name, head) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.getRange(1, 1, sh.getMaxRows(), Math.max(sh.getMaxColumns(), 45)).setNumberFormat("@"); sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight("bold"); sh.setFrozenRows(1); }
  return sh;
}
function rows(sh) { const n = sh.getLastRow(); if (n < 2) return []; return sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues(); }
const str = (v, n) => String(v == null ? "" : v).slice(0, n || 60);
const num = v => { const x = Number(v); return isFinite(x) ? x : 0; };
const grp = g => str(g, 30).toLowerCase().replace(/[^a-z0-9äöüß_-]/g, "") || "familie";

function board(g, d) {
  const ps = rows(sheet("players", P_HEAD)).filter(r => r[1] === g).map(r => ({
    id: r[0], lang: r[2], name: r[3], color: r[4], lvl: r[5], tier: r[6], week: r[8], weekXP: r[9], totalXP: r[10], streak: r[11], goal: r[12], updated: r[13]
  }));
  const day = d || Utilities.formatDate(new Date(), "Europe/Berlin", "yyyy-MM-dd");
  const du = rows(sheet("duel", D_HEAD)).filter(r => r[0] === g && String(r[1]) === day).map(r => ({ date: String(r[1]), id: r[2], lang: r[3], name: r[4], color: r[5], score: r[6], ms: r[7] }));
  return { players: ps, duel: du };
}

function doGet(e) {
  const p = e.parameter || {};
  try {
    if (p.a === "ping") return out({ ok: true, app: "fluenta" });
    if (p.a === "board") return out({ ok: true, board: board(grp(p.g), str(p.d, 10)) });
    return out({ ok: false, error: "unbekannte Aktion" });
  } catch (err) { return out({ ok: false, error: String(err) }); }
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return out({ ok: false, error: "ungültige Daten" }); }
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const g = grp(b.g); const id = str(b.id, 40);
    if (!id) return out({ ok: false, error: "id fehlt" });
    const ps = sheet("players", P_HEAD); const all = rows(ps);
    const idx = all.findIndex(r => r[0] === id && r[1] === g);
    const storedPin = idx >= 0 ? String(all[idx][7] || "") : "";

    if (b.a === "pull") {
      if (idx < 0) return out({ ok: false, error: "Profil nicht gefunden" });
      if (storedPin && storedPin !== str(b.pin, 80)) return out({ ok: false, error: "PIN falsch" });
      return out({ ok: true, state: readState(id) });
    }
    if (b.a === "setpin") {
      if (idx < 0) return out({ ok: true });
      if (storedPin && storedPin !== str(b.pin, 80)) return out({ ok: false, error: "alte PIN falsch" });
      ps.getRange(idx + 2, 8).setValue("'" + str(b.newpin, 80));
      return out({ ok: true });
    }
    if (b.a === "push") {
      if (storedPin && storedPin !== str(b.pin, 80)) return out({ ok: false, error: "PIN falsch" });
      const T = v => "'" + v; // Apostroph = als Text speichern
      const row = [T(id), g, str(b.lang, 5), T(str(b.name, 20)), str(b.color, 9), str(b.lvl, 8), num(b.tier), T(storedPin || str(b.pin, 80)),
        T(str(b.week, 10)), num(b.weekXP), num(b.totalXP), num(b.streak), num(b.goal), Date.now()];
      if (idx >= 0) ps.getRange(idx + 2, 1, 1, row.length).setValues([row]); else ps.appendRow(row);
      // Tagesduell: nur der erste Versuch zählt
      if (num(b.duelScore) >= 0 && b.duelScore !== undefined && b.duelScore !== -1) {
        const ds = sheet("duel", D_HEAD); const dr = rows(ds); const day = str(b.duelDate, 10);
        if (!dr.some(r => r[0] === g && String(r[1]) === day && r[2] === id)) ds.appendRow([g, "'" + day, "'" + id, str(b.lang, 5), "'" + str(b.name, 20), str(b.color, 9), num(b.duelScore), num(b.duelMs)]);
      }
      if (typeof b.state === "string" && b.state.length < CHUNK * MAX_CHUNKS) writeState(id, g, b.state);
      return out({ ok: true, board: board(g, str(b.duelDate, 10)) });
    }
    return out({ ok: false, error: "unbekannte Aktion" });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  } finally { try { lock.releaseLock(); } catch (e) {} }
}

function writeState(id, g, s) {
  const sh = sheet("states", S_HEAD); const all = rows(sh);
  const parts = []; for (let i = 0; i < s.length; i += CHUNK) parts.push(s.slice(i, i + CHUNK));
  const row = ["'" + id, g, Date.now()].concat(parts.map(p => /^[=+\-@]/.test(p) ? "'" + p : p));
  let r = all.findIndex(x => x[0] === id) + 2;
  if (r < 2) { sh.appendRow(row); return; }
  const width = Math.max(sh.getLastColumn(), row.length);
  while (row.length < width) row.push("");
  sh.getRange(r, 1, 1, row.length).setValues([row]);
}
function readState(id) {
  const sh = sheet("states", S_HEAD); const all = rows(sh); const r = all.find(x => x[0] === id);
  if (!r) return "";
  return r.slice(3).filter(x => x !== "").join("");
}

/* Hilfsfunktion: alte Duell-Einträge (> 60 Tage) löschen. Optional als Zeit-Trigger einrichten. */
function cleanup() {
  const ds = sheet("duel", D_HEAD); const dr = rows(ds); const lim = new Date(Date.now() - 60 * 864e5);
  for (let i = dr.length - 1; i >= 0; i--) if (new Date(dr[i][1]) < lim) ds.deleteRow(i + 2);
}
