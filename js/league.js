/* Fluenta – Wochenliga mit echten Mitspielern (Google-Tabelle) und Bots als Auffüller */
"use strict";
(function (F) {
  F.TIERS = [
    ["Bronze", "#c0793f"],
    ["Silber", "#8a9bb0"],
    ["Gold", "#e0a100"],
    ["Saphir", "#2d6cdf"],
    ["Rubin", "#d63a5a"],
    ["Smaragd", "#14a37f"],
    ["Diamant", "#6a4cf5"]
  ];
  const TIERF = [0.75, 0.85, 0.95, 1.05, 1.15, 1.25, 1.35]; // mittlere Stärke der Bots je Liga
  const TABLE = 10,
    UP = 3,
    DOWN = 3;
  const BOTN = [
    "Lena",
    "Jonas",
    "Mia",
    "Paul",
    "Emma",
    "Ben",
    "Sofia",
    "Noah",
    "Lea",
    "Finn",
    "Hannah",
    "Luis",
    "Clara",
    "Tom",
    "Marie",
    "Elias",
    "Anna",
    "Max",
    "Ida",
    "Leon",
    "Nora",
    "Felix",
    "Lina",
    "Jan",
    "Olivia",
    "Henry",
    "Grace",
    "Oscar"
  ];

  const kBoard = scope => "fluenta.board." + F.hash(scope).toString(36); // je Liga (Adresse + Gruppe)
  const kQueue = "fluenta.queue";

  const L = (F.League = {
    status: "aus", // aus | ok | offline | fehler | pin (PIN festlegen nötig) | anmelden (Gerät mit PIN anmelden)
    lastError: "",
    lastCode: "", // Fehler-Code der letzten Antwort (NEED_PIN | AUTH | EXISTS | FULL | BIG | LOCKED | BAD | ERR)
    board() {
      return F.ls.get(kBoard(F.ligaScope())) || { at: 0, players: [], duel: [] };
    },
    enabled() {
      return !!F.ligaCfg().url;
    },
    /* öffentliche Kennung des aktiven Profils in dieser Liga (für „das bin ich“ in Tabelle und Duell) */
    myPub() {
      return F.S ? F.devRec(F.S.id).pub || "" : "";
    }
  });

  /* Aufruf an die Liga. cfg wird beim Start festgehalten: ändert sich die Liga während der Antwort,
     geht nichts an die neue Adresse. */
  async function call(payload, method = "POST", cfg = F.ligaCfg()) {
    if (!cfg.url) throw new Error("keine Liga-Adresse");
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const to = setTimeout(() => ctl && ctl.abort(), 15000);
    try {
      let res;
      if (method === "GET") {
        const q = new URLSearchParams(payload).toString();
        res = await fetch(cfg.url + (cfg.url.includes("?") ? "&" : "?") + q, {
          signal: ctl && ctl.signal,
          redirect: "follow"
        });
      } else {
        // text/plain vermeidet CORS-Preflight; Apps Script liest e.postData.contents
        res = await fetch(cfg.url, {
          method: "POST",
          body: JSON.stringify(payload),
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          signal: ctl && ctl.signal,
          redirect: "follow"
        });
      }
      const txt = await res.text();
      let j;
      try {
        j = JSON.parse(txt);
      } catch (e) {
        throw new Error('Antwort ist kein JSON. Ist die Web-App für "Jeder" freigegeben?');
      }
      if (!j.ok) {
        const err = new Error(j.error || "Fehler vom Server");
        err.code = j.code || ""; // NEED_PIN | AUTH | EXISTS | FULL | BIG | LOCKED | CONFLICT | BAD | ERR (Code.gs)
        err.data = j; // bei CONFLICT: Stand vom Server
        throw err;
      }
      return j;
    } finally {
      clearTimeout(to);
    }
  }
  L.call = call;

  function summary() {
    const S = F.S;
    const wk = F.weekOf(new Date());
    return {
      id: S.id,
      lang: S.lang || "en",
      name: S.name,
      color: S.color,
      lvl: (F.L.code !== "en" ? F.L.code.toUpperCase() + " " : "") + (F.LV[S.level] || "A1"),
      tier: S.league.tier,
      week: wk.id,
      weekXP: F.weekXP(wk),
      totalXP: S.xp.total,
      streak: F.streakNow(),
      goal: F.goalXP(),
      av: S.av ? JSON.stringify(S.av) : "",
      duelDate: F.today(),
      duelScore: (S.duel[F.today()] || {}).score ?? -1,
      duelMs: (S.duel[F.today()] || {}).ms ?? 0
    };
  }

  /* Warteschlange „Push nachholen“ je Profil (B-060). Altes Format { id, at } wird übernommen. */
  function qGet() {
    const q = F.ls.get(kQueue);
    if (!q || typeof q !== "object") return {};
    return q.id ? { [q.id]: q.at || 1 } : q;
  }
  function qSet(id, on) {
    const q = qGet();
    if (on) q[id] = Date.now();
    else delete q[id];
    if (Object.keys(q).length) F.ls.set(kQueue, q);
    else F.ls.del(kQueue);
  }
  const qPending = () => !!(F.S && qGet()[F.S.id]);

  /* Während einer Lektion oder eines offenen Fensters wird kein fremder Stand übernommen, das holt L.resume nach */
  const busy = () => !document.getElementById("lesson").hidden || !document.getElementById("sheet").hidden;
  /* Stand vom Server übernehmen (B-083). Hat dieses Gerät nichts Neues, gilt er ganz, sonst werden beide zusammengeführt.
     Liefert true, wenn es danach noch etwas zu übertragen gibt. */
  function take(json, srvRev, scope) {
    const st = JSON.parse(json);
    const bad = F.checkState(st) || (st.id !== F.S.id ? "falsches Profil" : "");
    if (bad) throw new Error("Spielstand vom Server beschädigt (" + bad + ")");
    F.save(true);
    const clean = F.devRec(F.S.id, scope).sent === F.S.rev;
    F.adoptState(clean ? st : F.joinStates(st, F.S));
    F.S.sync.last = Date.now();
    F.save(true);
    F.devSet(F.S.id, { srv: srvRev, sent: clean ? F.S.rev : undefined }, scope);
    F.toast("Fortschritt von deinem anderen Gerät übernommen.");
    F.migrate && F.C && F.C.topics && F.C.topics.length && F.migrate();
    F.render && F.render();
    return !clean;
  }
  L.wait = false; // Abgleich steht noch aus
  /* Nach einer Lektion: aufgeschobenen Abgleich nachholen */
  L.resume = function () {
    if (!L.wait || busy()) return;
    L.wait = false;
    L.push(true);
  };
  /* Hat ein anderes Gerät weitergelernt? Beim Start und beim Zurückkehren in die App. */
  let lastSync = 0;
  L.sync = async function (force) {
    const S = F.S;
    if (!S || !S.onb || !L.enabled() || pushing || !F.devRec(S.id).ok) return false;
    if (!force && Date.now() - lastSync < 60000) return false;
    lastSync = Date.now();
    const cfg = F.ligaCfg(),
      scope = F.ligaScope(),
      key = F.devKey(S.id, scope);
    try {
      const c = await call({ a: "check", g: cfg.code, id: S.id, key }, "POST", cfg);
      if (!c.srvRev || c.srvRev === F.devRec(S.id, scope).srv) return false;
      if (busy()) {
        L.wait = true;
        return false;
      }
      const j = await call({ a: "pull", g: cfg.code, id: S.id, key }, "POST", cfg);
      if (S !== F.S || F.ligaScope() !== scope || !j.state) return false;
      if (busy()) {
        L.wait = true;
        return false;
      }
      if (take(j.state, j.srvRev, scope)) await L.push(true);
      return true;
    } catch (e) {
      if (e.code === "AUTH" || e.code === "NEED_PIN") await L.push(true); // setzt Status und Meldung
      return false;
    }
  };

  let pushing = false,
    again = false,
    lastPush = 0;
  /* Push mit Geräteschlüssel (E-043). Ohne PIN in der Liga wird kein Spielstand übertragen (B-049):
     Kennt dieses Gerät seinen Anmeldestand für diese Liga nicht, fragt es zuerst ohne Daten nach ("check").
     Status "pin" = PIN festlegen, "anmelden" = Profil gibt es schon, dieses Gerät mit PIN anmelden. */
  L.push = async function (force) {
    let S = F.S; // Profil und Liga beim Start festhalten: nach dem await kann beides anders sein (B-060)
    if (!S || !S.onb || !L.enabled()) return false;
    if (pushing) {
      // läuft schon (evtl. für ein anderes Profil): vormerken und danach nachholen, nicht verwerfen
      qSet(S.id, true);
      again = true;
      return false;
    }
    if (!force && Date.now() - lastPush < 45000) {
      clearTimeout(L._t);
      L._t = setTimeout(() => L.push(true), 46000 - (Date.now() - lastPush));
      return false;
    }
    const cfg = F.ligaCfg();
    const scope = F.ligaScope();
    const active = () => S === F.S && F.ligaScope() === scope;
    const setStatus = (st, err, code) => {
      if (!active()) return;
      L.status = st;
      L.lastError = err || "";
      L.lastCode = code || "";
    };
    pushing = true;
    lastPush = Date.now();
    let rec = F.devRec(S.id, scope);
    const key = F.devKey(S.id, scope);
    try {
      if (!rec.ok && !rec.p) {
        const c = await call({ a: "check", g: cfg.code, id: S.id, key }, "POST", cfg);
        rec = F.devSet(S.id, { ok: true, pub: c.pub }, scope);
      }
      // ohne Zeitpunkt der letzten Übertragung: gleicher Stand = gleiche Server-Revision
      const stand = () => JSON.stringify(Object.assign({}, S, { sync: { last: 0 } }));
      const pack = () => Object.assign({ a: "push", g: cfg.code, key, state: stand(), baseRev: rec.srv || 0 }, summary());
      let payload = pack();
      if (rec.p && !rec.ok) payload.pin = rec.p; // nur beim Anlegen des Profils in der Liga
      let j;
      /* Übertragen; bei CONFLICT beide Stände zusammenführen und noch einmal (höchstens dreimal) */
      const send = async () => {
        for (let n = 0; ; n++) {
          try {
            return await call(payload, "POST", cfg);
          } catch (e) {
            if (e.code !== "CONFLICT" || !active() || n > 2) throw e;
            if (busy()) {
              L.wait = true;
              throw e;
            }
            const more = take(e.data.state, e.data.srvRev, scope);
            S = F.S;
            rec = F.devRec(S.id, scope);
            if (!more) return { ok: true, srvRev: rec.srv, pub: rec.pub };
            payload = pack();
          }
        }
      };
      try {
        j = await send();
      } catch (e) {
        if (e.code !== "EXISTS" || !payload.pin) throw e;
        // Profil gibt es schon und dieses Gerät ist angemeldet (z. B. nach Gruppenwechsel): die neue PIN gilt wirklich
        await call({ a: "setpin", g: cfg.code, id: S.id, key, newpin: payload.pin }, "POST", cfg);
        delete payload.pin;
        j = await send();
      }
      const whole = stand() === payload.state; // während der Antwort nichts Neues dazugekommen?
      F.devSet(S.id, { ok: true, p: undefined, pub: j.pub || rec.pub, srv: Number.isInteger(j.srvRev) ? j.srvRev : rec.srv }, scope);
      setStatus("ok");
      S.sync.last = Date.now();
      if (F.save(true, S) && whole) F.devSet(S.id, { sent: S.rev }, scope);
      if (j.board) storeBoard(j.board, scope);
      qSet(S.id, false);
      return true;
    } catch (e) {
      const msg = String(e.message || e);
      if (e.code === "NEED_PIN") {
        // Liga kennt das Profil nicht (neue Liga oder Gruppe): erst PIN festlegen, kein Dauer-Wiederholen
        F.devSet(S.id, { ok: false }, scope);
        setStatus("pin", msg, e.code);
        qSet(S.id, false);
      } else if (e.code === "AUTH") {
        // Profil gibt es, dieses Gerät ist nicht (mehr) angemeldet. Eine vorgemerkte PIN gilt hier nicht.
        F.devSet(S.id, { ok: false, p: undefined }, scope);
        setStatus("anmelden", msg, e.code);
        if (rec.ok && active()) F.toast("Dieses Gerät ist bei der Liga nicht mehr angemeldet. Bitte im Profil mit PIN anmelden.");
        qSet(S.id, false);
      } else if (e.code === "FULL" || e.code === "BIG" || e.code === "BAD") {
        setStatus("fehler", msg, e.code); // Wiederholen hilft nicht
        qSet(S.id, false);
      } else if (e.code === "CONFLICT") {
        qSet(S.id, true); // Lektion läuft: L.resume führt danach zusammen
      } else {
        setStatus(navigator.onLine === false ? "offline" : "fehler", msg, e.code);
        qSet(S.id, true);
      }
      return false;
    } finally {
      pushing = false;
      if (again) {
        again = false;
        setTimeout(() => qPending() && L.push(true), 0);
      }
    }
  };
  /* PIN festlegen oder ändern. Erfolg erst nach Antwort des Servers; vorher ändert sich lokal nichts (B-057). */
  L.setPin = async function (ph) {
    const S = F.S;
    if (!S || !L.enabled()) throw new Error("keine Liga");
    const soft = m => Object.assign(new Error(m), { soft: true }); // Meldung so anzeigen
    if (F.devRec(S.id).ok) {
      try {
        await call({ a: "setpin", g: F.ligaCfg().code, id: S.id, key: F.devKey(S.id), newpin: ph });
      } catch (e) {
        if (e.code !== "AUTH") throw e;
        F.devSet(S.id, { ok: false });
        L.status = "anmelden";
        throw soft("Dieses Gerät ist bei der Liga nicht mehr angemeldet. Bitte mit der bisherigen PIN anmelden.");
      }
      return true;
    }
    // Profil in dieser Liga anlegen: PIN merken, bis der Server sie angenommen hat
    F.setPendingPin(S.id, ph);
    if (await L.push(true)) return true;
    if (L.status === "anmelden") {
      // Profil gibt es in dieser Liga schon, dieses Gerät kennt sie nicht: dann gilt die dort festgelegte PIN
      F.setPendingPin(S.id, "");
      throw soft("Dieses Profil ist in der Liga schon angelegt. Bitte mit der dort festgelegten PIN anmelden.");
    }
    if (L.lastCode === "FULL" || L.lastCode === "BIG") throw soft(L.lastError);
    throw soft("Liga gerade nicht erreichbar. Die PIN wird übertragen, sobald die Liga erreichbar ist.");
  };
  /* Bei der Liga mit PIN anmelden – who = { pub } (aus der Rangliste) oder { id } (eigenes Profil).
     Erzeugt einen neuen Geräteschlüssel, speichert aber nichts: das macht der Aufrufer erst, wenn das Profil
     wirklich übernommen wird (L.remember). So bleibt bei Fehler oder Abbruch nichts liegen. */
  L.login = async function (who, ph) {
    const key = F.newDevKey();
    const j = await call(Object.assign({ a: "login", g: F.ligaCfg().code, pin: ph, key }, who));
    return { id: j.id, pub: j.pub, key, state: j.state ? JSON.parse(j.state) : null, srvRev: j.srvRev || 0 };
  };
  L.remember = got => F.devSet(got.id, { k: got.key, ok: true, p: undefined, pub: got.pub, srv: got.srvRev, sent: undefined });
  /* Dieses Gerät für das aktive Profil anmelden (z. B. nach dem Laden einer Sicherung) und danach übertragen.
     Liegt auf dem Server ein Stand, werden beide zusammengeführt (B-083). */
  L.connect = async function (ph) {
    const S = F.S;
    const got = await L.login({ id: S.id }, ph);
    L.remember(got);
    L.status = "ok";
    if (got.state && S === F.S && !F.checkState(got.state)) {
      F.adoptState(F.joinStates(got.state, S));
      F.save(true);
    }
    return L.push(true);
  };

  function storeBoard(b, scope = F.ligaScope()) {
    F.ls.set(kBoard(scope), {
      at: Date.now(),
      players: Array.isArray(b.players) ? b.players : [],
      duel: Array.isArray(b.duel) ? b.duel : []
    });
  }
  L.refresh = async function () {
    if (!L.enabled()) {
      L.status = "aus";
      return false;
    }
    const cfg = F.ligaCfg();
    const scope = F.ligaScope();
    const wk = F.weekOf(new Date());
    try {
      const j = await call({ a: "board", g: cfg.code, w: wk.id, d: F.today() }, "GET", cfg);
      storeBoard(j.board || j, scope);
      L.lastError = "";
      const S = F.S;
      if (S && S.onb && !F.devRec(S.id, scope).ok) await L.push(true); // klärt den Status (pin/anmelden) ohne Daten zu senden
      else {
        L.status = "ok";
        if (!(await L.sync(true)) && qPending()) L.push(true);
      }
      return true;
    } catch (e) {
      L.status = navigator.onLine === false ? "offline" : "fehler";
      L.lastError = String(e.message || e);
      return false;
    }
  };
  L.test = async function (url) {
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const to = setTimeout(() => ctl && ctl.abort(), 15000);
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "a=ping", { redirect: "follow", signal: ctl && ctl.signal });
      const j = JSON.parse(await res.text());
      if (!j.ok) throw new Error(j.error || "kein ok");
      return j;
    } finally {
      clearTimeout(to);
    }
  };
  window.addEventListener("online", () => {
    if (qPending()) L.push(true);
  });

  /* ---------- Bots ---------- */
  function botsFor(seedKey, n, taken) {
    const r = F.rng(F.hash(seedKey));
    const used = new Set((taken || []).map(x => String(x).toLowerCase()));
    return F.shuffle(BOTN, r)
      .filter(x => !used.has(x.toLowerCase()))
      .slice(0, n)
      .map((name, i) => ({
        name,
        act: 0.7 + r() * 0.6,
        seed: F.hash(seedKey + name + i),
        color: F.COLORS[(i + 3) % F.COLORS.length]
      }));
  }
  /* Bot-XP eines Tages = eigene XP an diesem Tag × Tagesform des Bots.
     Lernst du nicht, lernen die Bots auch nicht. Höhere Ligen = stärkere Bots. */
  function botDay(b, di, tier, myXP) {
    if (!myXP) return 0;
    const r = F.rng(b.seed + di * 7919);
    const form = TIERF[tier] * b.act * (0.6 + r() * 0.8);
    return Math.max(0, Math.round((myXP * form) / 5) * 5);
  }

  /* Tabelle der Woche: echte Spieler der Gruppe + eigene Werte + Bots bis 10 Plätze */
  L.standings = function (wk, final) {
    const S = F.S;
    const cfg = F.ligaCfg();
    const tier = S.league.tier;
    const board = L.board();
    const pub = L.myPub();
    const me = F.weekXP(wk);
    const rows = [{ id: S.id, name: S.name || "Du", color: S.color, av: S.av, xp: me, me: true, lvl: F.LV[S.level] }];
    for (const p of board.players || []) {
      if (!p || (pub && p.pub === pub)) continue;
      rows.push({
        id: p.pub,
        name: p.name || "?",
        color: p.color,
        av: F.parseAv(p.av) || p.pub,
        xp: p.week === wk.id ? +p.weekXP || 0 : 0,
        real: true,
        lvl: p.lvl,
        streak: p.streak,
        stale: Date.now() - (+p.updated || 0) > 864e5 * 3
      });
    }
    const nBots = Math.max(0, TABLE - rows.length);
    if (nBots) {
      for (const b of botsFor(
        cfg.code + ":" + wk.id + ":" + tier,
        nBots,
        rows.map(x => x.name)
      )) {
        let x = 0;
        wk.days.forEach((d, i) => {
          x += botDay(b, i, tier, S.xp.days[d] || 0);
        });
        rows.push({ name: b.name, color: b.color, xp: x, bot: true });
      }
    }
    rows.sort((a, b) => b.xp - a.xp || (a.me ? -1 : b.me ? 1 : 0));
    return rows;
  };
  L.ZONES = { UP, DOWN, TABLE };

  /* Wochenwechsel: Auf-/Abstieg berechnen */
  L.rollover = function () {
    const S = F.S;
    const wk = F.weekOf(new Date());
    if (!S.league.week) {
      S.league.week = wk.id;
      S.league.joinWeek = wk.id;
      S.league.joined = F.today();
      return;
    }
    if (S.league.week === wk.id) return;
    const old = F.weekById(S.league.week);
    const rows = L.standings(old, true);
    const rank = rows.findIndex(r => r.me) + 1;
    const myxp = rows[rank - 1].xp;
    const t0 = S.league.tier;
    let msg;
    if (myxp > 0 && rank === 1) {
      S.records.weekWins++;
      F.addGems(20);
    }
    if (myxp > 0 && rank <= UP && t0 < F.TIERS.length - 1) {
      S.league.tier++;
      S.badges.promoDone = F.today();
      F.addGems(30);
      msg = `+30 Kristalle! Aufgestiegen in die Liga ${F.TIERS[S.league.tier][0]}! Platz ${rank} mit ${myxp} XP.`;
    } else if (rank > rows.length - DOWN && t0 > 0) {
      S.league.tier--;
      msg = `Abgestiegen in die Liga ${F.TIERS[S.league.tier][0]} (Platz ${rank}). Diese Woche holst du es zurück.`;
    } else msg = `Letzte Woche: Platz ${rank} von ${rows.length} mit ${myxp} XP. Du bleibst in ${F.TIERS[t0][0]}.`;
    S.records.weekBest = Math.max(S.records.weekBest, myxp);
    S.league.hist.unshift({ week: old.id, tier: t0, rank, xp: myxp });
    S.league.hist = S.league.hist.slice(0, 20);
    S.league.week = wk.id;
    S.league.msg = msg;
    S.league.rev = old.id; // Woche für den Rückblick auf der Startseite (F-095)
    F.save();
  };

  /* Tagesduell-Rangliste */
  L.duelBoard = function () {
    const S = F.S;
    const d = F.today();
    const rows = [];
    const mine = S.duel[d];
    const pub = L.myPub();
    if (mine) rows.push({ name: S.name, color: S.color, av: S.av, score: mine.score, ms: mine.ms, me: true });
    for (const p of L.board().duel || []) {
      if ((pub && p.pub === pub) || p.date !== d || p.score < 0 || (p.lang || "en") !== F.L.code) continue;
      rows.push({ name: p.name, color: p.color, av: F.parseAv(p.av) || p.pub, score: +p.score, ms: +p.ms });
    }
    // Bots, solange wenige echte Mitspieler da sind
    const reals = rows.filter(r => !r.me).length;
    if (reals < 3) {
      const r = F.rng(F.hash("duelbots:" + d + ":" + F.ligaCfg().code));
      F.shuffle(BOTN, r)
        .filter(n => !rows.some(x => String(x.name).toLowerCase() === n.toLowerCase()))
        .slice(0, 4 - reals)
        .forEach((n, i) =>
          rows.push({
            name: n,
            color: F.COLORS[(i + 2) % F.COLORS.length],
            score: Math.round((40 + r() * 55) / 3) * 3 + (r() < 0.3 ? 2 : 0),
            ms: Math.round(55000 + r() * 120000),
            bot: true
          })
        );
    }
    rows.sort((a, b) => b.score - a.score || a.ms - b.ms);
    return rows;
  };

  /* Einladungslink: enthält Liga-Adresse und Code */
  L.inviteLink = function () {
    const cfg = F.ligaCfg();
    const base = location.href.split("#")[0];
    const payload = btoa(unescape(encodeURIComponent(JSON.stringify({ u: cfg.url, g: cfg.code }))));
    return base + "#join=" + payload;
  };
  /* Nur echte Web-App-Adressen (/macros/s/<ID>/exec). Eine fremde Adresse dieser Form ist trotzdem möglich,
     deshalb übernimmt die App eine Einladung erst nach Rückfrage (B-053, F.handleInvite). */
  L.URL_RE = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
  L.readInvite = function (text = location.hash) {
    const m = String(text).match(/#join=([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (o && typeof o.u === "string" && L.URL_RE.test(o.u))
        return { u: o.u, g: F.normGroup(o.g) };
    } catch (e) {}
    return null;
  };
})(window.F);
