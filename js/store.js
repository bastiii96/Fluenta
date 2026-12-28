/* Fluenta – Profile, Spielstand, Wiederholungssystem, XP, Serie, Aufgaben, Abzeichen */
"use strict";
(function (F) {
  const KP = "fluenta.profiles",
    KC = "fluenta.current",
    KS = id => "fluenta.p." + id,
    KL = "fluenta.liga",
    KD = id => "fluenta.dev." + id; // Geräteschlüssel je Profil, nie im Spielstand oder Export (E-043)
  const ls = {
    get(k) {
      try {
        const r = localStorage.getItem(k);
        return r ? JSON.parse(r) : null;
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
        return true;
      } catch (e) {
        return false;
      }
    },
    del(k) {
      try {
        localStorage.removeItem(k);
      } catch (e) {}
    }
  };
  F.ls = ls;

  F.defState = () => ({
    v: 1,
    id: F.uid(),
    lang: "en",
    name: "",
    color: F.COLORS[0],
    created: F.today(),
    onb: false,
    goal: { level: 2, minutes: 15, date: "", rubrics: ["alltag", "reisen"] },
    self: 1,
    place: null,
    level: 0,
    maxLevel: 0,
    viewLevel: null,
    xp: { total: 0, days: {} },
    streak: { count: 0, last: "", best: 0, freezes: 0 }, // dazu ice: Schutztage, lost: gerissene Serie zum Zurückholen (F-094)
    rew: { day: "", w: {}, got: {} }, // belohnter Tag, Proviantkisten je Woche, erreichte Meilensteine (F-094)
    own: {}, // gekaufte Rahmen
    track: {}, // sichere Wörter je Woche (Montag → Zahl)
    fixes: {}, // behobene Fehler je Woche (Montag → Zahl), für den Wochenrückblick (F-095)
    plan: {}, // Lernplan { days: [0–6], time: "18:30", since, n } oder { off: 1 } (js/plan.js)
    srs: {},
    err: {},
    errFixed: 0,
    units: {},
    seenRule: {},
    records: { lessons: 0, perfect: 0, combo: 0, blitz: 0, weekBest: 0, duelBest: 0, weekWins: 0 },
    badges: {},
    league: { tier: 0, week: "", joined: "", hist: [], msg: "" },
    day: {},
    duel: {},
    time: {},
    settings: { sound: true, rate: 0.95 },
    gems: 20,
    boost: 0,
    plevel: 1,
    av: null,
    boss: {},
    endboss: {},
    bossFail: {},
    bossRe: {}, // Revanche: { h: Treffer, n: Fragen insgesamt, q: [[Aufgaben-ID, Art]], d } je Boss (U2, E-060)
    reports: [], // gemeldete Aufgaben (F-087), bleiben auf dem Gerät, bis sie geteilt werden
    area: {}, // Lernstand je Niveau und Bereich: { A1: { w: [richtig, gesamt], … } } (F-090)
    texts: {}, // eigene Texte je Insel: { "A1.1": { t, d } } (F-092)
    story: { seen: {} }, // gesehene Szenen und Logbuchseiten (js/world.js)
    open: {},
    sync: { last: 0 }, // Anmeldestand und Server-Revision liegen je Liga in fluenta.dev.<id> (F.devRec), nicht im Spielstand
    updatedAt: 0,
    rev: 0 // Revision: +1 je erfolgreichem Speichern (B-003, E-041)
  });
  function merge(st) {
    const d = F.defState();
    if (!st || typeof st !== "object") return d;
    delete st.pinHash; // bis 2.4.7 im Spielstand und in Sicherungen (B-046)
    delete st.pinSet; // bis Review Liga-Block im Spielstand, jetzt je Liga in F.devRec
    if (st.sync) delete st.sync.srvRev;
    for (const k in d) {
      if (st[k] === undefined) st[k] = d[k];
      else if (d[k] && typeof d[k] === "object" && !Array.isArray(d[k]) && typeof st[k] === "object" && st[k]) {
        for (const k2 in d[k]) if (st[k][k2] === undefined) st[k][k2] = d[k][k2];
      }
    }
    return st;
  }
  F.mergeState = merge;

  /* ---------- Profile ---------- */
  F.profiles = () => ls.get(KP) || [];
  F.currentId = () => ls.get(KC);
  F.loadProfile = function (id) {
    const st = ls.get(KS(id));
    if (!st) return null;
    F.S = merge(st);
    ls.set(KC, id);
    return F.S;
  };
  F.newProfile = function () {
    F.S = F.defState();
    return F.S;
  };
  F.registerProfile = function () {
    const list = F.profiles().filter(p => p.id !== F.S.id);
    list.push({ id: F.S.id, name: F.S.name, color: F.S.color, av: F.S.av });
    ls.set(KP, list);
    ls.set(KC, F.S.id);
    F.save(true);
  };
  F.deleteProfile = function (id) {
    ls.set(
      KP,
      F.profiles().filter(p => p.id !== id)
    );
    ls.del(KS(id));
    ls.del(KD(id));
    ls.del("fluenta.draft." + id);
    if (F.currentId() === id) ls.del(KC);
  };
  F.logout = function () {
    ls.del(KC);
    F.S = null;
  };

  /* Speichern mit Revision (B-003, E-041): Geschrieben wird nur, wenn der gespeicherte Stand noch die Revision hat,
     auf der der eigene Stand beruht. Sonst hat ein anderes Fenster (später: ein anderes Gerät) inzwischen gespeichert:
     dann nicht überschreiben, sondern den neueren Stand übernehmen. Dieselbe Regel gilt später im Server (B-083). */
  function readDisk(id) {
    let raw = null;
    try {
      raw = localStorage.getItem(KS(id));
    } catch (e) {
      return { bad: true };
    }
    if (raw == null) return { missing: true };
    try {
      const st = JSON.parse(raw);
      return st && typeof st === "object" ? { st, rev: st.rev || 0 } : { bad: true };
    } catch (e) {
      return { bad: true }; // beschädigt: eigener Stand darf ihn ersetzen
    }
  }
  function profileListExists() {
    try {
      return localStorage.getItem(KP) !== null;
    } catch (e) {
      return true;
    }
  }
  /* Gespeicherten Stand eines Profils lesen, ohne ihn zu laden (Vergleich vor dem Überschreiben, B-045) */
  F.peekState = id => readDisk(id).st || null;
  /* Mindestprüfung der Struktur eines fremden Spielstands (Sicherung, Liga). "" = in Ordnung, sonst Grund (B-045) */
  F.checkState = function (st) {
    const obj = x => x && typeof x === "object" && !Array.isArray(x);
    if (!obj(st)) return "kein Spielstand";
    if (st.id != null && (typeof st.id !== "string" || !/^[A-Za-z0-9_-]{1,40}$/.test(st.id))) return "ungültige Profil-ID";
    if (st.name != null && typeof st.name !== "string") return "ungültiger Name";
    for (const k of ["srs", "err", "units", "xp", "streak", "settings", "day", "boss", "endboss", "goal", "league", "rew", "own", "track", "fixes", "plan"])
      if (st[k] != null && !obj(st[k])) return `Feld „${k}“ hat den falschen Typ`;
    if (st.xp && st.xp.total != null && !Number.isFinite(st.xp.total)) return "XP ungültig";
    for (const k of ["level", "maxLevel"])
      if (st[k] != null && !(Number.isInteger(st[k]) && st[k] >= 0 && st[k] < F.LV.length)) return `„${k}“ ungültig`;
    if (st.srs && Object.values(st.srs).some(r => !obj(r))) return "Wiederholungsdaten beschädigt";
    return "";
  };
  /* Serie aus zwei Ständen: Vom letzten Lerntag rückwärts über die gemeinsamen Lerntage; trifft die Kette auf die Serie des
     anderen Geräts (auch über einen Tag, den dessen Serienschutz abdeckt), wird sie angehängt. Nie kürzer als bisher. */
  function joinStreak(a, b, days) {
    const [L, E] = a.last > b.last || (a.last === b.last && a.count >= b.count) ? [a, b] : [b, a];
    const r = Object.assign({}, L, { freezes: Math.max(a.freezes || 0, b.freezes || 0), ice: Object.assign({}, a.ice, b.ice) });
    if (!L.last || !E.last) return r;
    let c = 0,
      d = L.last;
    while (days[d] && d !== E.last) {
      c++;
      d = F.addDays(d, -1);
    }
    const gap = d === E.last ? 0 : F.dayDiff(E.last, d); // verpasste Tage zwischen beiden Serien
    let n = c;
    if (gap === 0) n = c + E.count;
    else if (gap > 0 && gap <= (E.freezes || 0) && c + E.count > L.count) {
      n = c + E.count;
      r.freezes = Math.min(r.freezes, E.freezes - gap);
    }
    r.count = Math.max(L.count, n);
    return r;
  }
  /* Zwei Stände desselben Profils zusammenführen (B-083): Handy und Tablet haben unabhängig weitergelernt.
     Regel: Fortschritt geht nie verloren, Einstellungen gelten vom zuletzt benutzten Gerät. Je Karte zählt der Stand
     mit mehr Antworten. Am selben Tag auf beiden Geräten gesammelte XP zählen nur einmal (der höhere Wert). */
  F.joinStates = function (a, b) {
    const copy = x => JSON.parse(JSON.stringify(x));
    const [N, O] = (a.updatedAt || 0) >= (b.updatedAt || 0) ? [merge(copy(a)), merge(copy(b))] : [merge(copy(b)), merge(copy(a))];
    const obj = x => x && typeof x === "object" && !Array.isArray(x);
    const uni = (n, o) => {
      if (n === undefined || n === null || n === "") return o;
      if (typeof n === "number" && typeof o === "number") return Math.max(n, o);
      if (typeof n === "boolean" && typeof o === "boolean") return n || o;
      if (obj(n) && obj(o)) for (const k in o) n[k] = uni(n[k], o[k]);
      return n;
    };
    const cnt = r => (r.ok || 0) + (r.ko || 0);
    for (const id in O.srs) {
      if (N.srs[id] && cnt(N.srs[id]) >= cnt(O.srs[id])) continue;
      N.srs[id] = O.srs[id];
      if (O.err[id]) N.err[id] = O.err[id]; // Fehlerheft folgt der Karte
      else delete N.err[id];
    }
    for (const id in O.err) if (!N.err[id] && !N.srs[id]) N.err[id] = O.err[id];
    let plus = 0;
    // Mehr als 400 Tage werden nicht gespeichert: Ein hier schon gelöschter alter Tag steckt bereits in der Summe
    const nd = Object.keys(N.xp.days).sort();
    const from = nd.length >= 400 ? nd[0] : "";
    for (const d in O.xp.days) {
      if (d < from) continue;
      const more = O.xp.days[d] - (N.xp.days[d] || 0);
      if (more > 0) {
        plus += more;
        N.xp.days[d] = O.xp.days[d];
      }
    }
    N.xp.total = Math.max(N.xp.total + plus, O.xp.total);
    for (const k of ["units", "records", "badges", "seenRule", "duel", "time", "story", "open", "area", "texts", "own", "track", "fixes"]) N[k] = uni(N[k], O[k]);
    for (const k of ["boss", "endboss"]) for (const id in O[k]) if (!N[k][id] || (N[k][id] === "frei" && O[k][id] !== "frei")) N[k][id] = O[k][id];
    const up = O.maxLevel > N.maxLevel && O.level === O.maxLevel;
    for (const k of ["maxLevel", "gems", "boost", "plevel", "errFixed"]) N[k] = Math.max(N[k] || 0, O[k] || 0);
    if (N.day.date && N.day.date === O.day.date) {
      const done = [...new Set([...(N.day.done || []), ...(O.day.done || [])])]; // belohnte Tagesaufgaben nicht noch einmal belohnen
      N.day = uni(N.day, O.day);
      N.day.done = done;
    }
    // Wer auf dem anderen Gerät schon ein Niveau weiter war, wird nicht zurückgestuft
    if (up) {
      N.level = O.level;
      N.viewLevel = O.viewLevel;
      N.goal.level = Math.max(N.goal.level, O.goal.level);
    }
    // Revanche: je Boss der Stand mit mehr Treffern, nach einem Sieg keiner
    for (const m of [N.bossRe, O.bossRe]) for (const k in m) if (F.addDays(m[k].d, 14) < F.today()) delete m[k]; // abgelaufen
    for (const k in O.bossRe) if (!N.bossRe[k] || O.bossRe[k].h > N.bossRe[k].h) N.bossRe[k] = O.bossRe[k];
    for (const k in O.bossFail) if (!N.bossFail[k]) N.bossFail[k] = O.bossFail[k];
    const won = k => (k.startsWith("end:") ? N.endboss[k.slice(4)] : N.boss[k]);
    for (const m of [N.bossRe, N.bossFail]) for (const k in m) if (won(k) && won(k) !== "frei") delete m[k];
    const best = Math.max(N.streak.best || 0, O.streak.best || 0);
    N.streak = joinStreak(N.streak, O.streak, N.xp.days);
    N.streak.best = Math.max(best, N.streak.count);
    if (!N.plan.time && O.plan.time && !N.plan.off) N.plan = O.plan;
    const rd = [N.rew.day || "", O.rew.day || ""].sort()[1]; // am selben Tag nicht zweimal belohnen
    N.rew = uni(N.rew, O.rew);
    N.rew.day = rd;
    const rep = new Set(N.reports.map(r => JSON.stringify(r)));
    N.reports.push(...O.reports.filter(r => !rep.has(JSON.stringify(r))));
    N.onb = N.onb || O.onb;
    if (O.created < N.created) N.created = O.created;
    return N;
  };
  /* Kurzbeschreibung für den Vergleich vor dem Überschreiben */
  F.stateSummary = st => ({
    name: String(st.name || "Ohne Namen"),
    date: st.updatedAt
      ? new Date(st.updatedAt).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })
      : "unbekannt",
    xp: (st.xp && st.xp.total) || 0,
    level: F.LV[st.level] || F.LV[0],
    at: st.updatedAt || 0
  });
  const sameRev = (d, base) => (d.bad ? true : d.missing ? base === 0 : d.rev === base);
  function onConflict(st, d) {
    if (st !== F.S) return; // Stand eines inzwischen gewechselten Profils (B-060): nur verwerfen
    if (d.missing && !profileListExists()) {
      // B-090: Der ganze Speicher ist weg (Browserdaten gelöscht, Speicher geräumt) – der Stand im Arbeitsspeicher ist
      // dann oft die letzte Kopie: behalten und neu anlegen statt verwerfen.
      st.rev = 0;
      F.registerProfile();
      F.toast && F.toast("Gespeicherte Daten fehlten. Dein Stand wurde wiederhergestellt.");
      return;
    }
    if (d.missing) {
      F.S = null;
      F.toast && F.toast("Dieses Profil wurde in einem anderen Fenster entfernt.");
    } else {
      F.S = merge(d.st);
      F.toast && F.toast("In einem anderen Fenster wurde weitergelernt. Der neuere Stand ist jetzt geladen.");
    }
    if (!F.S) {
      // Ohne Profil darf keine Runde oder kein Dialog offen bleiben, sonst greift er auf F.S zu (Review B-003, Befund 1)
      if (F.closeSession) F.closeSession();
      if (F.closeSheet) F.closeSheet();
    }
    const lesson = document.getElementById("lesson");
    if (F.render && (!F.S || !lesson || lesson.hidden)) setTimeout(() => F.render(), 0);
  }
  /* Gespeicherten Stand prüfen (App wieder sichtbar, anderes Fenster hat gespeichert). true = neu geladen */
  F.syncFromDisk = function () {
    if (!F.S) return false;
    const d = readDisk(F.S.id);
    if (sameRev(d, F.S.rev || 0)) return false;
    onConflict(F.S, d);
    return true;
  };
  /* Bewusst überschreiben (Sicherung laden, Profil von anderem Gerät): aktuelle Revision als Basis übernehmen */
  F.adoptState = function (st) {
    F.S = merge(st);
    const d = readDisk(F.S.id);
    F.S.rev = d.st ? d.rev : 0;
    return F.S;
  };

  let saveT = null;
  F.save = function (quiet, st) {
    st = st || F.S;
    if (!st) return false;
    const base = st.rev || 0;
    const d = readDisk(st.id);
    if (!sameRev(d, base)) {
      onConflict(st, d);
      return false;
    }
    // Ohne Änderung keine neue Revision, sonst gilt jedes Verlassen der App als neuer Stand (B-091)
    const bare = o => JSON.stringify(Object.assign({}, o, { rev: 0, updatedAt: 0, sync: 0 }));
    const same = !!d.st && bare(d.st) === bare(st);
    if (!same) {
      st.rev = base + 1;
      st.updatedAt = Date.now();
    }
    const quietSame = same && JSON.stringify(d.st.sync) === JSON.stringify(st.sync);
    if (!quietSame && !ls.set(KS(st.id), st)) {
      st.rev = base; // Schreiben fehlgeschlagen (Speicher voll o. Ä., B-065): Revision nicht verbrauchen
      if (!F.saveWarned && F.toast) F.toast("Achtung: Dein Fortschritt konnte nicht gespeichert werden. Ist der Speicher voll?");
      F.saveWarned = true;
      return false;
    }
    const list = F.profiles();
    const p = list.find(x => x.id === st.id);
    if (p && (p.name !== st.name || p.color !== st.color || JSON.stringify(p.av) !== JSON.stringify(st.av))) {
      p.name = st.name;
      p.color = st.color;
      p.av = st.av;
      ls.set(KP, list);
    }
    if (!quiet && st === F.S && st.onb && F.League) {
      clearTimeout(saveT);
      saveT = setTimeout(() => F.League.push(), 2500);
    }
    return true;
  };

  /* ---------- Liga-Einstellungen (pro Gerät) ---------- */
  /* Liga-Code wie der Server normalisieren (grp in Code.gs): klein, nur a–z 0–9 ä ö ü ß _ -, max. 30, leer → familie */
  F.normGroup = g =>
    String(g == null ? "" : g)
      .toLowerCase()
      .replace(/[^a-z0-9äöüß_-]/g, "")
      .slice(0, 30) || "familie";
  F.ligaCfg = function () {
    const c = window.FLUENTA_CONFIG || {};
    const o = ls.get(KL) || {};
    return { url: (o.url ?? c.ligaUrl ?? "").trim(), code: F.normGroup(o.code || c.ligaCode) };
  };
  F.setLigaCfg = (url, code) => ls.set(KL, { url: (url || "").trim(), code: F.normGroup(code) });
  /* Eine Liga = Adresse + Gruppe. Schlüssel, PIN-Prüfsumme und Anmeldestand gelten immer nur für eine Liga (Review Befund 1/3). */
  F.ligaScope = () => {
    const c = F.ligaCfg();
    return c.url ? c.url + "|" + c.code : "";
  };

  /* Gerätedaten je Profil und Liga (E-043): fluenta.dev.<id> = { "<url>|<gruppe>": { k, p, ok, pub, srv } }
     k   = Geräteschlüssel (zufällig, 128 Bit), meldet dieses Gerät bei dieser Liga an
     p   = PIN-Prüfsumme, die beim Anlegen des Profils noch übertragen werden muss (danach gelöscht)
     ok  = Server kennt Profil und Schlüssel (ersetzt das frühere S.pinSet im Spielstand)
     pub = öffentliche Kennung in der Rangliste (vom Server), srv = Server-Revision, auf der dieses Gerät aufbaut (B-083)
     sent = eigene Revision (S.rev) beim letzten vollständigen Übertragen: gleich = nichts Neues auf diesem Gerät
     Liegt nur hier, nicht im Spielstand und nicht in der Sicherungsdatei. */
  const devAll = id => {
    const o = ls.get(KD(id));
    return o && typeof o === "object" && !("k" in o) ? o : {}; // Format bis Review (ohne Liga) wird verworfen (E-042)
  };
  F.devRec = (id, scope = F.ligaScope()) => Object.assign({}, devAll(id)[scope] || {});
  F.devSet = function (id, patch, scope = F.ligaScope()) {
    if (!scope) return {};
    const all = devAll(id);
    const r = Object.assign({}, all[scope] || {}, patch);
    for (const k in r) if (r[k] === undefined || r[k] === "" || r[k] === false) delete r[k];
    if (Object.keys(r).length) all[scope] = r;
    else delete all[scope];
    if (Object.keys(all).length) ls.set(KD(id), all);
    else ls.del(KD(id));
    return r;
  };
  F.newDevKey = function () {
    const b = new Uint8Array(16);
    crypto.getRandomValues(b);
    return Array.from(b, x => x.toString(16).padStart(2, "0")).join("");
  };
  F.devKey = function (id, scope = F.ligaScope()) {
    const r = F.devRec(id, scope);
    if (/^[0-9a-f]{32}$/.test(r.k || "")) return r.k;
    return F.devSet(id, { k: F.newDevKey() }, scope).k;
  };
  F.setPendingPin = (id, ph) => F.devSet(id, { p: ph || undefined });
  F.dropDevice = id => ls.del(KD(id));

  /* PIN-Prüfsumme der App (kein Klartext; reicht für Familie/Freunde, kein Bankschutz). Wird nur an die Liga gesendet,
     nie gespeichert. Enthält Liga-Adresse und Gruppe: eine andere Liga bekommt nie eine Prüfsumme, die hier gilt.
     Ohne crypto.subtle (nur ohne sichere Verbindung) keine Liga – der frühere Ersatz-Hash war zu schwach. */
  F.PIN_RE = /^\d{6}$/;
  F.pinHash = async function (pin) {
    const c = F.ligaCfg();
    if (!(window.crypto && crypto.subtle)) throw new Error("Liga in diesem Browser nicht möglich (keine sichere Verbindung).");
    const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("fluenta:" + c.url + "|" + c.code + ":" + pin));
    return Array.from(new Uint8Array(h))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  };

  /* ---------- Wiederholung (Leitner-Stufen) ---------- */
  const INT = [0, 1, 3, 7, 16, 35, 75];
  F.isDue = id => {
    const r = F.S.srs[id];
    return r && r.d <= F.today();
  };
  /* Eine Stufe höher geht es nur, wenn die Karte neu oder fällig ist (E-049): Mehrmals richtig am selben Tag oder
     vor der Fälligkeit zählt als Übung, verlängert den Abstand aber nicht. sure = neu und ohne Hilfe selbst
     geschrieben: gilt als vorhandenes Wissen und steigt gleich auf Stufe 3 (nächste Prüfung in 7 Tagen). */
  F.grade = function (id, ok, sure) {
    const S = F.S;
    const t = F.today();
    const isNew = !S.srs[id];
    const r = S.srs[id] || { s: 0, d: t, ok: 0, ko: 0 };
    if (!ok) {
      r.s = 1;
      r.ko++;
      r.d = F.addDays(t, INT[1]);
    } else {
      r.ok++;
      if (isNew || (r.d <= t && r.l !== t)) {
        r.s = isNew && sure ? 3 : Math.min(6, r.s + 1);
        r.d = F.addDays(t, INT[r.s]);
      }
    }
    r.l = t;
    S.srs[id] = r;
    if (ok && S.err[id]) {
      S.err[id].fix = (S.err[id].fix || 0) + 1;
      if (S.err[id].fix >= 2) {
        delete S.err[id];
        S.errFixed++;
        const mon = F.weekOf(new Date()).mon;
        S.fixes[mon] = (S.fixes[mon] || 0) + 1;
      }
    }
  };
  F.noteError = function (id, ans) {
    const S = F.S;
    const e = S.err[id] || { n: 0 };
    e.n++;
    e.at = F.today();
    e.ans = String(ans ?? "").slice(0, 140);
    e.fix = 0;
    S.err[id] = e;
    const ks = Object.keys(S.err);
    if (ks.length > 200) {
      ks.sort((a, b) => (S.err[a].at || "").localeCompare(S.err[b].at || ""));
      delete S.err[ks[0]];
    }
  };
  F.dueList = function (exclude = new Set()) {
    return Object.keys(F.S.srs)
      .filter(id => F.isDue(id) && !exclude.has(id) && F.find(id))
      .sort((a, b) => F.S.srs[a].d.localeCompare(F.S.srs[b].d))
      .map(F.find);
  };
  /* „Gelernt“ heißt: an mindestens drei verschiedenen Tagen mit wachsendem Abstand richtig – oder schon beim ersten
     Mal frei geschrieben. Nach einem Fehler beginnt die Zählung neu (B-101). */
  F.isLearned = id => ((F.S.srs[id] || {}).s || 0) >= 3;
  F.learnedCount = () => F.C.v.filter(v => F.isLearned(v.id)).length;
  F.seenCount = () => F.C.v.filter(v => F.S.srs[v.id]).length;

  /* ---------- XP, Tagesziel, Serie ---------- */
  F.goalXP = () => F.S.goal.minutes * 30; // ca. 30 XP pro Lernminute (eine Lektion von 5 Min bringt 150–250 XP)
  F.minToday = () => Math.floor((F.S.time[F.today()] || 0) / 60);
  F.dayDone = () => F.minToday() >= F.S.goal.minutes;
  /* Ab so vielen fälligen Karten kommt die Wiederholung vor neuem Stoff (E-049) */
  F.REV_FIRST = 8;
  /* Wiederholung hat Vorrang, aber höchstens zwei Runden am Stück, dann kommt Neues (B-116) */
  F.REV_ROW = 2;
  F.reviewFirst = () => F.dueList().length >= F.REV_FIRST && (F.dayRec().revRow || 0) < F.REV_ROW;
  F.xpToday = () => F.S.xp.days[F.today()] || 0;
  F.weekXP = (wk = F.weekOf(new Date())) => wk.days.reduce((s, d) => s + (F.S.xp.days[d] || 0), 0);
  F.dayRec = function () {
    const t = F.today();
    if (F.S.day.date !== t)
      F.S.day = {
        date: t,
        lessons: 0,
        comboMax: 0,
        reviewOk: 0,
        blitz: 0,
        perfect: 0,
        listenOk: 0,
        newWords: 0,
        done: []
      };
    return F.S.day;
  };
  F.streakNow = function () {
    const st = F.S.streak;
    if (!st.last) return 0;
    const g = F.dayDiff(st.last, F.today());
    if (g <= 1) return st.count;
    if (g - 1 <= st.freezes) return st.count;
    return 0;
  };
  /* Rückweg nach einer Pause (F-094): drei Lerntage am Stück, dann zählt die alte Serie wieder mit. Höchstens 7 Tage Pause,
     14 Tage Zeit dafür und einmal je 30 Tage, sonst beginnt die Serie neu. Kostet nichts und lässt sich nicht kaufen. */
  const BACK = 3,
    BACK_PAUSE = 7,
    BACK_TIME = 14,
    BACK_EVERY = 30;
  const lostOpen = st => !!st.lost && F.dayDiff(st.lost.d, F.today()) <= BACK_TIME;
  // Lässt sich eine heute abgerissene Serie noch zurückholen?
  const canBack = st => !!st.last && st.count >= BACK && F.dayDiff(st.last, F.today()) - 1 <= BACK_PAUSE && !(st.backAt && F.dayDiff(st.backAt, F.today()) < BACK_EVERY);
  F.streakBack = function () {
    const st = F.S.streak,
      now = F.streakNow(),
      open = lostOpen(st) ? st.lost.n : 0;
    if (now) return open ? { n: open, left: Math.max(1, BACK - now) } : null;
    const n = Math.max(open, canBack(st) ? st.count : 0);
    return n ? { n, left: BACK } : null;
  };
  let news = []; // Meldungen zur Serie, erscheinen im Block zum Lerntag statt als eigenes Fenster
  function touchStreak() {
    const st = F.S.streak,
      t = F.today();
    if (st.last === t) return;
    let was = st.count; // für den Serienschutz: Vielfaches von 7 überschritten?
    const g = st.last ? F.dayDiff(st.last, t) : 99;
    if (g === 1) st.count++;
    else if (g > 1 && g - 1 <= st.freezes) {
      st.ice = st.ice || {};
      for (let i = 1; i < g; i++) st.ice[F.addDays(st.last, i)] = 1;
      st.freezes -= g - 1;
      st.count++;
      news.push(`Serienschutz eingesetzt: ${g > 2 ? "Zwei verpasste Tage sind" : "Ein verpasster Tag ist"} abgefangen.`);
    } else {
      // Serie gerissen: merken, damit sie sich durch Lernen zurückholen lässt. Eine noch offene längere bleibt vorgemerkt.
      if (canBack(st) && !(lostOpen(st) && st.lost.n > st.count)) st.lost = { n: st.count, d: t };
      st.count = 1;
      was = 0;
    }
    st.last = t;
    if (st.lost && !lostOpen(st)) delete st.lost;
    if (st.lost && st.count >= BACK) {
      st.count += st.lost.n;
      F.streakGot = st.lost.n;
      st.backAt = t;
      delete st.lost;
    }
    st.best = Math.max(st.best, st.count);
    if (Math.floor(st.count / 7) > Math.floor(was / 7) && st.freezes < 2) {
      st.freezes++;
      news.push("Serienschutz verdient: Der nächste verpasste Tag wird abgefangen.");
    }
  }
  F.addXP = function (n) {
    if (n <= 0) return;
    const S = F.S;
    S.xp.total += n;
    const t = F.today();
    S.xp.days[t] = (S.xp.days[t] || 0) + n;
    touchStreak();
    const ks = Object.keys(S.xp.days);
    if (ks.length > 400) {
      ks.sort();
      delete S.xp.days[ks[0]];
    }
  };

  /* ---------- Lerntage und ihre Belohnungen (F-094) ----------
     Ein Lerntag zählt ab einer fertigen Runde, nie nach Minuten: Belohnt wird, dass man kommt, nicht langes Spielen. */
  F.WEEK_BOX = 5; // Lerntage je Woche für die Proviantkiste, zwei verpasste Tage sind eingeplant
  const BOX_GEMS = 40;
  F.MILES = [
    [3, 20],
    [7, 40],
    [14, 60],
    [30, 100],
    [60, 150],
    [100, 250]
  ];
  const dayGems = n => (n >= 7 ? 10 : n >= 3 ? 8 : 5);
  F.learnDay = function (d) {
    const S = F.S;
    if (S.xp.days[d] > 0) return true;
    // XP je Tag reichen 400 Tage zurück, davor zählt die Lernzeit
    const ks = Object.keys(S.xp.days);
    return ks.length >= 400 && d < ks.sort()[0] && S.time[d] > 0;
  };
  F.learnDays = () => [...new Set([...Object.keys(F.S.xp.days), ...Object.keys(F.S.time)])].filter(F.learnDay);
  F.weekDays = (d = new Date()) => F.weekOf(d).days.filter(F.learnDay).length;
  F.boxes = () => Object.keys(F.S.rew.w || {}).length;
  /* Freigeschaltet? need = besiegte Bosse, day = längste Serie, box = Proviantkisten, price = im Shop gekauft */
  F.gearOpen = function (x, own) {
    const S = F.S;
    if (x.need) return Object.values(S.boss || {}).filter(v => v && v !== "frei").length >= x.need;
    if (x.day) return S.streak.best >= x.day;
    if (x.box) return F.boxes() >= x.box;
    if (x.price) return !!S.own[own];
    return true;
  };
  /* Was es für eine bestimmte Serie oder Kistenzahl anzuziehen gibt: { k: Feld in av, i, n } */
  F.gearFor = function (key, n) {
    for (const [k, list, art] of [["ht", F.HATS, ""], ["r", F.FRAMES, "Rahmen "]]) {
      const i = list.findIndex(x => x[key] === n);
      if (i >= 0) return { k, i, n: art + list[i].n };
    }
    return null;
  };
  /* Nach einer fertigen Runde: erste Runde des Tages belohnen. null = heute schon belohnt */
  F.checkDay = function () {
    const S = F.S,
      t = F.today(),
      back = F.streakGot || 0,
      say = news;
    F.streakGot = 0;
    news = [];
    S.track[F.weekOf(new Date()).mon] = F.learnedCount();
    const tk = Object.keys(S.track).sort();
    while (tk.length > 60) delete S.track[tk.shift()];
    const fk = Object.keys(S.fixes).sort();
    while (fk.length > 60) delete S.fixes[fk.shift()];
    if (!F.learnDay(t) || S.rew.day >= t) return null;
    S.rew.day = t;
    const wk = F.weekOf(new Date()).id,
      out = { n: S.streak.count, gems: dayGems(S.streak.count), back, say, box: 0, gear: [] };
    if (F.weekDays() >= F.WEEK_BOX && !S.rew.w[wk]) {
      S.rew.w[wk] = 1;
      out.box = BOX_GEMS;
      const g = F.gearFor("box", F.boxes());
      if (g) out.gear.push(Object.assign(g, { why: `${F.boxes()} Proviantkisten` }));
    }
    let extra = 0;
    for (const [n, gems] of F.MILES)
      if (S.streak.best >= n && !S.rew.got[n]) {
        S.rew.got[n] = t;
        extra += gems;
        out.gear.push(Object.assign(F.gearFor("day", n), { why: `${n} Tage in Folge`, gems }));
      }
    F.addGems(out.gems + out.box + extra);
    return out;
  };

  /* ---------- Spielerlevel ---------- */
  F.xpForLevel = L => 50 * L * (L - 1); // L1: 0, L2: 100, L3: 300, L4: 600 ...
  F.playerLevel = (xp = F.S.xp.total) => {
    let L = 1;
    while (F.xpForLevel(L + 1) <= xp) L++;
    return L;
  };
  F.levelProgress = function () {
    const L = F.playerLevel();
    const a = F.xpForLevel(L),
      b = F.xpForLevel(L + 1);
    return { L, cur: F.S.xp.total - a, need: b - a, p: Math.round(((F.S.xp.total - a) / (b - a)) * 100) };
  };
  /* ---------- Kristalle & Shop ---------- */
  F.addGems = function (n) {
    if (n > 0) F.S.gems = (F.S.gems || 0) + n;
  };
  F.boostActive = () => (F.S.boost || 0) > Date.now();
  F.SHOP = [
    {
      id: "freeze",
      n: "Serienschutz",
      d: "Fängt einen verpassten Tag ab (max. 2).",
      price: 50,
      ok: S => S.streak.freezes < 2,
      buy: S => {
        S.streak.freezes++;
      }
    },
    // Rahmen: nur Aussehen. Doppel-XP gibt es nicht mehr, es belohnte langes Spielen und verzerrte die Liga (E-067).
    ...F.FRAMES.flatMap((x, i) =>
      x.price
        ? {
            id: "r" + i,
            frame: i,
            n: "Rahmen " + x.n,
            d: "Ziert dein Gesicht, auch in der Liga.",
            price: x.price,
            ok: S => !S.own["r" + i],
            buy: S => {
              S.own["r" + i] = 1;
              S.av = Object.assign({}, S.av, { r: i });
            }
          }
        : []
    )
  ];
  F.buy = function (id) {
    const it = F.SHOP.find(x => x.id === id);
    const S = F.S;
    if (!it || !it.ok(S)) return "Gerade nicht möglich";
    if ((S.gems || 0) < it.price) return "Zu wenige Kristalle";
    S.gems -= it.price;
    it.buy(S);
    F.save();
    return "";
  };

  /* ---------- Tagesaufgaben ---------- */
  const QUESTS = [
    { id: "xp", t: () => `${F.goalXP()} XP sammeln`, goal: () => F.goalXP(), v: () => F.xpToday() },
    { id: "lessons", t: () => "2 Lektionen abschließen", goal: () => 2, v: d => d.lessons },
    { id: "combo", t: () => "8 richtige in Folge", goal: () => 8, v: d => d.comboMax },
    { id: "review", t: () => "10 Wiederholungen richtig", goal: () => 10, v: d => d.reviewOk },
    { id: "blitz", t: () => "Eine Blitzrunde spielen", goal: () => 1, v: d => d.blitz },
    { id: "perfect", t: () => "Eine Lektion ohne Fehler", goal: () => 1, v: d => d.perfect },
    { id: "listen", t: () => "5 Höraufgaben richtig", goal: () => 5, v: d => d.listenOk },
    { id: "new", t: () => "8 neue Wörter lernen", goal: () => 8, v: d => d.newWords }
  ];
  F.questsToday = function () {
    const r = F.rng(F.hash("q" + F.today() + F.S.id));
    const rest = F.shuffle(
      QUESTS.slice(1).filter(q => q.id !== "listen" || F.canSpeak()),
      r
    ).slice(0, 2);
    return [QUESTS[0], ...rest];
  };
  F.checkQuests = function () {
    const d = F.dayRec();
    const got = [];
    for (const q of F.questsToday()) {
      if (!d.done.includes(q.id) && q.v(d) >= q.goal()) {
        d.done.push(q.id);
        F.S.xp.total += 15;
        F.S.xp.days[F.today()] = (F.S.xp.days[F.today()] || 0) + 15;
        F.addGems(10);
        got.push(q);
      }
    }
    return got;
  };

  /* ---------- Abzeichen ---------- */
  F.BADGES = [
    ["first", "1", "Erste Lektion", "Eine Lektion abgeschlossen", S => S.records.lessons >= 1],
    ["s3", "3", "Dranbleiber", "3 Tage Serie", S => S.streak.best >= 3],
    ["s7", "7", "Wochenwerk", "7 Tage Serie", S => S.streak.best >= 7],
    ["s30", "30", "Monatswerk", "30 Tage Serie", S => S.streak.best >= 30],
    ["s100", "100", "Unaufhaltsam", "100 Tage Serie", S => S.streak.best >= 100],
    ["xp1k", "1k", "Tausender", "1.000 XP", S => S.xp.total >= 1000],
    ["xp10k", "10k", "Schwergewicht", "10.000 XP", S => S.xp.total >= 10000],
    ["perfect", "0F", "Null Fehler", "Lektion ohne Fehler", S => S.records.perfect >= 1],
    ["combo15", "x15", "Kettenreaktion", "15 richtige in Folge", S => S.records.combo >= 15],
    ["blitz20", "20", "Blitzmerker", "20 Treffer in der Blitzrunde", S => S.records.blitz >= 20],
    ["w100", "W1", "Wortschatz 100", "100 Wörter sicher", () => F.learnedCount() >= 100],
    ["w500", "W5", "Wortschatz 500", "500 Wörter sicher", () => F.learnedCount() >= 500],
    ["fix10", "F10", "Fehlerjäger", "10 Fehler ausgebügelt", S => S.errFixed >= 10],
    ["lvup", "UP", "Aufsteiger", "Endboss besiegt", S => !!S.badges.lvupDone],
    [
      "boss1",
      "B",
      "Bossbezwinger",
      "Ersten Stufen-Boss besiegt",
      S => Object.values(S.boss || {}).some(v => v && v !== "frei")
    ],
    [
      "boss5",
      "B5",
      "Bossjäger",
      "5 Stufen-Bosse besiegt",
      S => Object.values(S.boss || {}).filter(v => v && v !== "frei").length >= 5
    ],
    ["c1", "C1", "Meisterklasse", "C1-Endboss besiegt", S => !!(S.endboss || {}).C1 && S.endboss.C1 !== "frei"],
    ["promo", "LG", "Ligaaufstieg", "In eine höhere Liga aufgestiegen", S => !!S.badges.promoDone],
    ["win", "W", "Wochensieger", "Platz 1 in der Wochenliga", S => S.records.weekWins >= 1],
    ["duel", "D", "Duellant", "Tagesduell mit 100 Punkten", S => S.records.duelBest >= 100],
    ["early", "6h", "Frühaufsteher", "Lektion vor 7 Uhr", S => !!S.badges.earlyDone],
    ["night", "22h", "Nachteule", "Lektion nach 22 Uhr", S => !!S.badges.nightDone]
  ];
  F.checkBadges = function () {
    const got = [];
    for (const [id, , n, , f] of F.BADGES)
      if (!F.S.badges[id] && f(F.S)) {
        F.S.badges[id] = F.today();
        got.push(n);
      }
    return got;
  };

  /* ---------- Lernstand je Bereich (F-090) ----------
     Gezählt wird der erste Versuch, neue Wörter nicht. Ab 60 Antworten zählen ältere nur noch halb, damit der Wert den
     heutigen Stand zeigt. Sprechen: nur die Zahl der Sätze, weil die App Aussprache nicht prüfen kann. */
  F.AREAS = [
    ["w", "Wortschatz"],
    ["g", "Grammatik"],
    ["h", "Hören"],
    ["l", "Lesen"],
    ["s", "Schreiben"],
    ["p", "Sprechen"]
  ];
  F.areaOf = function (q) {
    if (q.type === "speak") return "p";
    if (q.type === "vlisten" || q.type === "dict") return "h";
    if (q.type === "rd") return (F.C.rb[q.it.read] || {}).listen && !q.showText ? "h" : "l";
    if (q.type === "dlg") return "l";
    if (["t", "sw", "ew"].includes(q.type)) return "s";
    if (q.type === "pairs" || q.type === "write") return null;
    return q.it.kind === "v" ? "w" : "g";
  };
  F.countArea = function (q, ok) {
    const k = F.areaOf(q);
    if (!k) return null;
    const lv = q.it.lv || F.LV[F.S.maxLevel];
    const a = (F.S.area[lv] = F.S.area[lv] || {});
    const r = a[k] || [0, 0];
    if (k !== "p" && r[1] >= 60) a[k] = [r[0] / 2, r[1] / 2];
    else a[k] = r.slice();
    a[k][0] += ok ? 1 : 0;
    a[k][1]++;
    return a[k];
  };
  F.areaState = lv =>
    F.AREAS.map(([k, n]) => {
      const r = (F.S.area[lv] || {})[k] || [0, 0];
      const p = r[1] >= 10 ? Math.round((r[0] / r[1]) * 100) : null;
      return { k, n, p, c: Math.round(r[1]), word: p === null ? "" : p >= 80 ? "sitzt" : p >= 60 ? "fast sicher" : "hier üben" };
    });

  /* ---------- Lernpfad: Freischaltung und nächster Schritt ----------
     Niveau L freigeschaltet, wenn L <= maxLevel. Darunter liegende Niveaus sind komplett offen.
     Im aktuellen Niveau öffnet der Boss einer Stufe die nächste Stufe, der Endboss das nächste Niveau. */
  const lvIdx = lv => F.LV.indexOf(lv);
  F.uState = key => F.S.units[key] || { st: 0 };
  F.stageWon = st => !!F.S.boss[st.id];
  F.stageUnlocked = function (st) {
    const li = lvIdx(st.lv);
    if (li < F.S.maxLevel) return true;
    if (li > F.S.maxLevel) return false;
    const list = F.stagesOf(st.lv);
    const j = list.indexOf(st);
    return j <= 0 || F.stageWon(list[j - 1]) || !!F.S.open[st.id];
  };
  F.unitOpen = function (u) {
    const st = F.stageById(u.stage);
    if (!st || !F.stageUnlocked(st)) return false;
    if (u.optional || F.stageWon(st) || lvIdx(st.lv) < F.S.maxLevel || F.uState(u.key).open) return true;
    const i = st.units.indexOf(u);
    return i <= 0 || F.unitPassed(st.units[i - 1]);
  };
  /* Festsitzen (E-064): Nach zwei Runden unter 70 % kommt eine Hilfsrunde, danach wird die Einheit zurückgestellt.
     Der Weg geht weiter, die Einheit kommt nach 1, 3, 7, dann alle 14 Tage wieder, bis der Stern da ist. */
  /* Entwürfe beim freien Schreiben: nur auf dem Gerät, bei jedem Tastendruck gesichert (F-092) */
  const KW = id => "fluenta.draft." + (id || F.S.id);
  F.draft = st => (ls.get(KW()) || {})[st] || "";
  F.setDraft = function (st, t) {
    const d = ls.get(KW()) || {};
    if (t.trim()) d[st] = t;
    else delete d[st];
    if (Object.keys(d).length) ls.set(KW(), d);
    else ls.del(KW());
  };
  F.unitHelp = key => F.uState(key).st < 1 && (F.uState(key).miss || 0) >= 2;
  F.unitParked = key => F.uState(key).st < 1 && !!F.uState(key).park;
  F.unitPassed = u => F.uState(u.key).st >= 1 || F.unitParked(u.key);
  F.unitMissed = function (u) {
    u.miss = (u.miss || 0) + 1;
    if (u.miss >= 3) u.park = F.addDays(F.today(), [1, 3, 7, 14][Math.min(u.miss - 3, 3)]);
  };
  F.stageProgress = st => {
    const n = st.units.length;
    const d = st.units.filter(u => F.uState(u.key).st >= 1).length;
    return { n, d, p: n ? d / n : 1 };
  };
  F.bossReady = st => F.stageUnlocked(st) && st.units.every(F.unitPassed);
  F.endbossReady = lv => lvIdx(lv) === F.S.maxLevel && F.stagesOf(lv).every(F.stageWon);
  F.levelDone = lv => lvIdx(lv) < F.S.maxLevel || !!F.S.endboss[lv];
  F.levelProgress2 = function (lv) {
    if (F.levelDone(lv) && lvIdx(lv) < F.S.maxLevel) return 1;
    const sts = F.stagesOf(lv);
    let tot = 0,
      got = 0;
    for (const st of sts) {
      tot += st.units.length + 2;
      got += F.stageProgress(st).d + (F.stageWon(st) ? 2 : 0);
    }
    return tot ? got / tot : 0;
  };
  /* Nächster sinnvoller Schritt im aktuellen Niveau */
  /* Nach verlorenem Boss: höchstens drei schwächste Einheiten, die vor der Revanche dran sind (B-115) */
  F.bossWeak = key => (F.S.bossFail[key] || []).map(k => F.C.units[k]).filter(Boolean).slice(0, 3);
  F.nextStep = function () {
    const lv = F.LV[F.S.maxLevel];
    // Zurückgestellte Einheit ist wieder dran, auch aus früheren Inseln und Niveaus
    for (const key in F.S.units) {
      const u = F.C.units[key],
        st = u && F.stageById(u.stage);
      if (st && F.unitParked(key) && F.S.units[key].park <= F.today() && F.stageUnlocked(st)) return { kind: "unit", unit: u, stage: st, again: true };
    }
    for (const st of F.stagesOf(lv)) {
      if (!F.stageUnlocked(st)) break;
      if (F.stageWon(st)) continue;
      const u = st.units.find(x => F.unitOpen(x) && !F.unitPassed(x));
      if (u) return { kind: "unit", unit: u, stage: st };
      const weak = F.bossWeak(st.id);
      if (weak.length && F.bossReady(st)) return { kind: "unit", unit: weak[0], stage: st, rematch: { kind: "boss", stage: st }, left: weak.length };
      if (F.bossReady(st)) return { kind: "boss", stage: st };
    }
    if (F.endbossReady(lv) && !F.S.endboss[lv]) {
      const weak = F.bossWeak("end:" + lv);
      return weak.length ? { kind: "unit", unit: weak[0], stage: F.stageById(weak[0].stage), rematch: { kind: "endboss", lv }, left: weak.length } : { kind: "endboss", lv };
    }
    // Alles geschafft: schwächste Einheit vertiefen
    const all = F.stagesOf(lv)
      .flatMap(st => st.units)
      .filter(F.unitOpen);
    const weak = all.slice().sort((a, b) => F.uState(a.key).st - F.uState(b.key).st)[0];
    return weak ? { kind: "unit", unit: weak, stage: F.stageById(weak.stage), deepen: true } : null;
  };
  /* Ältere Spielstände übernehmen: Bosse unterhalb des aktuellen Niveaus gelten als besiegt */
  F.migrate = function () {
    const S = F.S;
    if (!S.boss || typeof S.boss !== "object") S.boss = {};
    if (!S.endboss || typeof S.endboss !== "object") S.endboss = {};
    for (let li = 0; li < S.maxLevel; li++) {
      const lv = F.LV[li];
      if (!S.endboss[lv]) S.endboss[lv] = "frei";
      for (const st of F.stagesOf(lv)) if (!S.boss[st.id]) S.boss[st.id] = "frei";
    }
    if (!F.avValid(S.av)) S.av = F.avFromSeed(S.id);
  };

  /* ---------- Sprachausgabe (Browser, kostenlos, meist offline) ---------- */
  F.canSpeak = () => "speechSynthesis" in window;
  let voice = null;
  function pickVoice() {
    try {
      const sp = (F.L && F.L.speech) || "en-GB";
      const base = sp.split("-")[0];
      const reg = new RegExp("^" + base + "[-_]", "i");
      const full = new RegExp(sp.replace("-", "[-_]"), "i");
      const vs = speechSynthesis.getVoices().filter(v => reg.test(v.lang));
      voice =
        vs.find(v => full.test(v.lang) && /natural|premium|enhanced|google/i.test(v.name)) ||
        vs.find(v => full.test(v.lang)) ||
        vs[0] ||
        null;
    } catch (e) {}
  }
  F.pickVoice = pickVoice;
  if (F.canSpeak()) {
    pickVoice();
    try {
      speechSynthesis.onvoiceschanged = pickVoice;
    } catch (e) {}
  }
  /* Längeren Text satzweise vorlesen: iOS und Android brechen lange Ausgaben ab. Ein neuer Aufruf stoppt den alten. */
  let longRun = 0;
  F.sentences = t => String(t).match(/[^.!?…]+[.!?…]+["'”’)]*\s*|[^.!?…]+$/g) || [];
  /* Text in Sprechstücke zerlegen. „Name: …“ am Zeilenanfang wird nicht mitgelesen, jede Person klingt etwas anders. */
  F.speechParts = function (text) {
    const who = [];
    const out = [];
    for (const line of String(text).split("\n")) {
      const m = line.match(/^([A-Z][A-Za-z.]*(?: [A-Z][a-z]+)?): /);
      if (m && !who.includes(m[1])) who.push(m[1]);
      for (const x of F.sentences(m ? line.slice(m[0].length) : line))
        if (x.trim()) out.push({ t: x.trim(), pitch: m ? [1, 0.75, 1.3][who.indexOf(m[1]) % 3] : 1 });
    }
    return out;
  };
  F.speakLong = async function (t, rate, onSent, from = 0) {
    const run = ++longRun;
    const list = F.speechParts(t);
    for (let i = from; i < list.length; i++) {
      if (run !== longRun) return false;
      onSent && onSent(i, list.length);
      await F.speak(list[i].t, rate, list[i].pitch);
    }
    return run === longRun;
  };
  F.stopSpeak = function () {
    longRun++;
    try {
      speechSynthesis.cancel();
    } catch (e) {}
  };
  F.speak = function (t, rate, part) {
    if (!part) longRun++; // part = Tonhöhe innerhalb von speakLong
    t = String(t || "")
      .replace(/___/g, "blank")
      .slice(0, 500);
    if (!t || !F.canSpeak()) return Promise.resolve();
    return new Promise(res => {
      try {
        const u = new SpeechSynthesisUtterance(t);
        u.lang = voice ? voice.lang : F.L ? F.L.speech : "en-GB";
        if (voice) u.voice = voice;
        u.rate = rate || (F.S ? F.S.settings.rate : 0.95);
        if (part) u.pitch = part;
        u.onend = res;
        u.onerror = res;
        speechSynthesis.cancel();
        speechSynthesis.speak(u);
        setTimeout(res, Math.max(9000, t.length * 130)); // manche Geräte melden das Ende nie
      } catch (e) {
        res();
      }
    });
  };
  /* Aufnahme nur zum eigenen Vergleich: bleibt im Arbeitsspeicher, wird nie gesendet oder gespeichert (E-051) */
  F.canRecord = () => !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

})(window.F);
