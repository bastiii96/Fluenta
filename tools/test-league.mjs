/* Fluenta – App-Logik der Liga (js/store.js + js/league.js) gegen den Code.gs-Nachbau, ohne Browser und ohne Server.
   Lädt die echten App-Dateien mit einer kleinen Attrappe für document/localStorage in Node und leitet fetch direkt
   auf backend/Code.gs im Nachbau (tools/gas-mock.mjs) um. Ergänzt den Rauchtest-Pfad „Liga Ende-zu-Ende“
   (der zusätzlich die Oberfläche im echten Chrome prüft), ersetzt ihn aber nicht.
   Aufruf: node tools/test-league.mjs   ·   Exit-Code 1 bei Fehlern. */
import vm from "node:vm";
import path from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadBackend, MODES } from "./gas-mock.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, "..");
const URL_A = "https://script.google.com/macros/s/ligaA/exec";
const URL_B = "https://script.google.com/macros/s/ligaB/exec";

/* Ein „Gerät“: eigener localStorage, eigene App-Instanz, gemeinsame Server */
function device(servers) {
  const store = new Map();
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
    clear: () => store.clear(),
    key: i => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    }
  };
  const el = () => ({ hidden: true, inert: false, classList: { add() {}, remove() {} }, appendChild() {}, remove() {}, focus() {} });
  const document = { getElementById: el, querySelector: () => null, querySelectorAll: () => [], createElement: el, body: el(), addEventListener() {} };
  const net = { offline: false, delay: null, log: [] };
  async function fetch(url, o) {
    url = String(url);
    if (net.offline) throw new TypeError("Failed to fetch");
    if (net.delay) await net.delay();
    const base = url.split("?")[0];
    const b = servers[base];
    if (!b) throw new TypeError("unbekannter Server " + base);
    let res;
    if (o && o.method === "POST") {
      net.log.push(JSON.parse(o.body));
      res = b.raw(o.body);
    } else res = b.get(Object.fromEntries(new URL(url).searchParams));
    return { text: async () => JSON.stringify(res) };
  }
  const ctx = vm.createContext({
    FLUENTA_CONFIG: {}, addEventListener() {}, document, localStorage, fetch, navigator: { onLine: true },
    location: { href: "http://x/index.html", hash: "", pathname: "/index.html", search: "" },
    crypto: globalThis.crypto, TextEncoder, URL, URLSearchParams, AbortController, setTimeout, clearTimeout, console,
    btoa: s => Buffer.from(s, "binary").toString("base64"), atob: s => Buffer.from(s, "base64").toString("binary"),
    escape, unescape, Blob: class {}, history: { replaceState() {} }
  });
  vm.runInContext("var window = globalThis, self = globalThis; window.F = {};", ctx); // Kontext = window wie im Browser
  for (const f of ["js/version.js", "js/util.js", "js/content.js", "js/store.js", "js/league.js"])
    vm.runInContext(readFileSync(path.join(root, f), "utf8"), ctx, { filename: f });
  const win = ctx;
  const F = win.F;
  F.render = () => {};
  F.toasts = [];
  F.toast = m => F.toasts.push(m);
  return { F, ls: localStorage, net };
}
/* neues Profil auf einem Gerät anlegen und aktiv machen */
function profile(d, name) {
  const F = d.F;
  F.newProfile();
  F.S.name = name;
  F.S.onb = true;
  F.registerProfile();
  F.save(true);
  return F.S;
}
const dev = (d, id) => JSON.parse(d.ls.getItem("fluenta.dev." + id) || "{}");

const tests = [];
const T = (name, fn) => tests.push({ name, fn });
const must = (c, m) => {
  if (!c) throw new Error(m);
};
let srv;
const freshServers = mode => (srv = { [URL_A]: loadBackend(path.join(root, "backend", "Code.gs"), mode), [URL_B]: loadBackend(path.join(root, "backend", "Code.gs"), mode) });
const boardA = g => srv[URL_A].get({ a: "board", g }).board;

T("B-049 ohne PIN: Status pin, nichts übertragen (nur check ohne Spielstand)", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "familie");
  profile(d, "Ana");
  await d.F.League.refresh();
  must(d.F.League.status === "pin", "Status " + d.F.League.status);
  must(!boardA("familie").players.length, "Profil ohne PIN angelegt");
  must(!d.net.log.some(x => "state" in x), "Spielstand ohne PIN gesendet: " + JSON.stringify(d.net.log.map(x => x.a)));
});

T("PIN offline vorgemerkt, danach angelegt; nur Schlüssel im Push, kein Geheimnis im Spielstand", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "familie");
  const S = profile(d, "Ana");
  const ph = await d.F.pinHash("246800");
  d.net.offline = true;
  let m = "";
  try {
    await d.F.League.setPin(ph);
  } catch (e) {
    m = e.soft ? e.message : "hart: " + e.message;
  }
  d.net.offline = false;
  must(/sobald/.test(m) && d.F.devRec(S.id).p === ph && !d.F.devRec(S.id).ok, "offline: " + m);
  await d.F.League.setPin(ph);
  const r = d.F.devRec(S.id);
  must(r.ok && !r.p && /^[0-9a-f]{16}$/.test(r.pub) && r.srv >= 1, "nach Anlegen: " + JSON.stringify(r));
  must(d.F.League.status === "ok", "Status " + d.F.League.status);
  d.net.log.length = 0;
  await d.F.League.push(true);
  const last = d.net.log.at(-1);
  must(last && /^[0-9a-f]{32}$/.test(last.key) && !("pin" in last), "Push: " + JSON.stringify(last && Object.keys(last)));
  const sj = JSON.stringify(d.F.S) + last.state;
  must(!sj.includes(r.k) && !sj.includes(ph) && !/pinSet|pinHash/.test(sj), "Geheimnis im Spielstand");
});

T("Review-1 Gruppenwechsel A → B → A: alte Gruppe bleibt angemeldet, neue PIN gilt wirklich", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "eins");
  const S = profile(d, "Ana");
  await d.F.League.setPin(await d.F.pinHash("111111"));
  d.F.setLigaCfg(URL_A, "zwei");
  await d.F.League.refresh();
  must(d.F.League.status === "pin", "Gruppe zwei: Status " + d.F.League.status);
  await d.F.League.setPin(await d.F.pinHash("222222"));
  d.F.setLigaCfg(URL_A, "eins");
  await d.F.League.refresh();
  must(d.F.League.status === "ok" && (await d.F.League.push(true)), "zurück in Gruppe eins nicht verbunden: " + d.F.League.status);
  // Anmeldestand geht verloren (z. B. alter Stand), Schlüssel bleibt: neue PIN festlegen → muss wirklich gelten
  d.F.devSet(S.id, { ok: false });
  await d.F.League.setPin(await d.F.pinHash("333333"));
  const B = srv[URL_A];
  const pin = async p => (await d.F.pinHash(p));
  must(B.post({ a: "login", g: "eins", id: S.id, pin: await pin("333333"), key: d.F.newDevKey() }).ok, "neue PIN gilt nicht (still verworfen)");
  must(!B.post({ a: "login", g: "eins", id: S.id, pin: await pin("111111"), key: d.F.newDevKey() }).ok, "alte PIN gilt noch");
});

T("Review-3 Schlüssel und PIN-Prüfsumme gelten nur in einer Liga", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "familie");
  const S = profile(d, "Ana");
  const phA = await d.F.pinHash("123456");
  await d.F.League.setPin(phA);
  const kA = d.F.devRec(S.id).k;
  d.F.setLigaCfg(URL_B, "familie"); // fremde Liga (z. B. über einen Einladungslink)
  d.net.log.length = 0;
  await d.F.League.refresh();
  const phB = await d.F.pinHash("123456");
  await d.F.League.setPin(phB);
  must(phA !== phB, "gleiche PIN-Prüfsumme in zwei Ligen");
  must(!d.net.log.some(x => x.key === kA || x.pin === phA), "Liga B hat Schlüssel oder Prüfsumme von Liga A bekommen");
  // Replay in Liga A mit dem, was Liga B gesehen hat
  const seen = d.net.log.find(x => x.pin);
  must(!srv[URL_A].post({ a: "login", g: "familie", id: S.id, pin: seen.pin, key: d.F.newDevKey() }).ok, "Prüfsumme aus Liga B öffnet Liga A");
  must(!srv[URL_A].post(Object.assign({}, seen, { pin: undefined })).ok, "Schlüssel aus Liga B öffnet Liga A");
});

T("Sicherung auf neuem Gerät: Status anmelden ohne Senden, falsche PIN abgelehnt, richtige verbindet", async () => {
  const d1 = device(srv);
  d1.F.setLigaCfg(URL_A, "familie");
  const S = profile(d1, "Ana");
  await d1.F.League.setPin(await d1.F.pinHash("135790"));
  const d2 = device(srv);
  d2.F.setLigaCfg(URL_A, "familie");
  d2.F.S = d2.F.adoptState(JSON.parse(JSON.stringify(S)));
  d2.F.registerProfile();
  await d2.F.League.push(true);
  must(d2.F.League.status === "anmelden", "Status " + d2.F.League.status);
  must(!d2.net.log.some(x => "state" in x), "Spielstand ohne Anmeldung gesendet");
  let thrown = false;
  try {
    await d2.F.League.connect(await d2.F.pinHash("000000"));
  } catch (e) {
    thrown = e.code === "AUTH";
  }
  must(thrown && !d2.F.devRec(S.id).ok, "falsche PIN akzeptiert oder Anmeldestand gesetzt");
  await d2.F.League.connect(await d2.F.pinHash("135790"));
  must(d2.F.League.status === "ok" && d2.F.devRec(S.id).ok, "Anmelden mit PIN: " + d2.F.League.status);
  must(await d1.F.League.push(true), "Gerät 1 nach Anmeldung von Gerät 2 ausgesperrt");
});

T("Profil laden über Kennung: Fehlschlag hinterlässt nichts, Erfolg liefert ID und Spielstand", async () => {
  const d1 = device(srv);
  d1.F.setLigaCfg(URL_A, "familie");
  const S = profile(d1, "Ana");
  await d1.F.League.setPin(await d1.F.pinHash("975310"));
  const d2 = device(srv);
  d2.F.setLigaCfg(URL_A, "familie");
  await d2.F.League.refresh();
  const p = d2.F.League.board().players[0];
  must(p && p.pub && !("id" in p), "Rangliste ohne Kennung oder mit ID: " + JSON.stringify(p));
  try {
    await d2.F.League.login({ pub: p.pub }, await d2.F.pinHash("111111"));
  } catch (e) {}
  must(!d2.ls.getItem("fluenta.dev." + S.id), "Fehlschlag hinterlässt Gerätedaten");
  const got = await d2.F.League.login({ pub: p.pub }, await d2.F.pinHash("975310"));
  must(got.id === S.id && got.state && got.state.id === S.id, "Laden liefert nicht ID/Spielstand");
  must(!d2.ls.getItem("fluenta.dev." + S.id), "Gerätedaten vor der Übernahme gespeichert (Abbrechen ließe sie liegen)");
  d2.F.adoptState(got.state);
  d2.F.League.remember(got);
  d2.F.registerProfile();
  must(await d2.F.League.push(true), "übernommenes Profil kann nicht pushen");
});

T("Tabelle und Duell: eigene Zeile über die Kennung erkannt, nicht doppelt", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "familie");
  const S = profile(d, "Ana");
  S.duel[d.F.today()] = { score: 50, ms: 1000 };
  await d.F.League.setPin(await d.F.pinHash("123123"));
  await d.F.League.push(true);
  const rows = d.F.League.standings(d.F.weekOf(new Date()), false);
  must(rows.filter(r => r.me).length === 1 && !rows.some(r => r.real && r.name === "Ana"), "eigene Zeile doppelt in der Tabelle");
  const du = d.F.League.duelBoard();
  must(du.filter(r => r.name === "Ana").length === 1, "eigenes Duell doppelt: " + JSON.stringify(du.map(r => r.name)));
});

T("Review-6 Push während laufendem Push (Profilwechsel) wird nachgeholt, Status nur fürs aktive Profil", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "familie");
  const A = profile(d, "Ana");
  await d.F.League.setPin(await d.F.pinHash("111111"));
  let release;
  d.net.delay = () => new Promise(r => (release = r));
  const pA = d.F.League.push(true);
  await new Promise(r => setTimeout(r, 0));
  const B = profile(d, "Ben");
  d.F.setPendingPin(B.id, await d.F.pinHash("222222"));
  const blocked = await d.F.League.push(true);
  must(!blocked, "zweiter Push lief parallel");
  d.net.delay = null;
  release();
  await pA;
  for (let i = 0; i < 20 && !d.F.devRec(B.id).ok; i++) await new Promise(r => setTimeout(r, 5));
  must(d.F.devRec(B.id).ok, "Push für Profil B wurde nicht nachgeholt");
  must(boardA("familie").players.length === 2, "B nicht auf dem Server");
  const q = JSON.parse(d.ls.getItem("fluenta.queue") || "{}");
  must(!q[B.id], "B bleibt in der Warteschlange");
  must(JSON.parse(d.ls.getItem("fluenta.p." + A.id)).sync.last > 0, "sync.last fehlt in A");
});

T("B-057 PIN ändern ohne Netz: Fehler, nichts lokal geändert; mit Netz gilt sie, Gerät 2 läuft weiter", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, "familie");
  const S = profile(d, "Ana");
  await d.F.League.setPin(await d.F.pinHash("111111"));
  const before = JSON.stringify(d.F.S) + d.ls.getItem("fluenta.dev." + S.id);
  d.net.offline = true;
  let thrown = false;
  try {
    await d.F.League.setPin(await d.F.pinHash("999999"));
  } catch (e) {
    thrown = true;
  }
  d.net.offline = false;
  must(thrown && JSON.stringify(d.F.S) + d.ls.getItem("fluenta.dev." + S.id) === before, "PIN-Änderung offline verändert lokal etwas");
  const d2 = device(srv);
  d2.F.setLigaCfg(URL_A, "familie");
  d2.F.League.remember(await d2.F.League.login({ id: S.id }, await d2.F.pinHash("111111")));
  await d.F.League.setPin(await d.F.pinHash("444444"));
  d2.F.S = d2.F.adoptState(JSON.parse(JSON.stringify(S)));
  must(await d2.F.League.push(true), "Gerät 2 nach PIN-Änderung ausgesperrt");
});

T("Liga-Code wie der Server normalisiert, Einladung ebenso", async () => {
  const d = device(srv);
  d.F.setLigaCfg(URL_A, " Meine Gruppe! ");
  must(d.F.ligaCfg().code === "meinegruppe", "Code: " + d.F.ligaCfg().code);
  d.F.setLigaCfg(URL_A, "!!!");
  must(d.F.ligaCfg().code === "familie", "leerer Code: " + d.F.ligaCfg().code);
});

let fail = 0,
  total = 0;
console.log("Liga-App-Tests (store.js + league.js gegen den Code.gs-Nachbau)");
for (const [mname, m] of Object.entries({ google: MODES.google, alle: MODES.alle })) {
  let mf = 0;
  for (const t of tests) {
    freshServers(m);
    total++;
    try {
      await t.fn();
      if (mname === "google") console.log("  ok    " + t.name);
    } catch (e) {
      fail++;
      mf++;
      console.log(`  FEHLER [${mname}] ${t.name}: ${e.message}`);
    }
  }
  console.log(`  Variante ${mname}: ${tests.length - mf} von ${tests.length} grün`);
}
console.log(fail ? `FEHLER: ${fail} von ${total} Testläufen fehlgeschlagen.` : `Alle ${tests.length} Liga-App-Tests in 2 Varianten grün.`);
process.exit(fail ? 1 : 0);
