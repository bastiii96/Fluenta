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

  const kBoard = code => "fluenta.board." + code;
  const kQueue = "fluenta.queue";

  const L = (F.League = {
    status: "aus", // aus | ok | offline | fehler
    lastError: "",
    board() {
      return F.ls.get(kBoard(F.ligaCfg().code)) || { at: 0, players: [], duel: [] };
    },
    enabled() {
      return !!F.ligaCfg().url;
    }
  });

  async function call(payload, method = "POST") {
    const cfg = F.ligaCfg();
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
      if (!j.ok) throw new Error(j.error || "Fehler vom Server");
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
      av: JSON.stringify(S.av || {}),
      lvl: (F.L.code !== "en" ? F.L.code.toUpperCase() + " " : "") + (F.LV[S.level] || "A1"),
      tier: S.league.tier,
      week: wk.id,
      weekXP: F.weekXP(wk),
      totalXP: S.xp.total,
      streak: F.streakNow(),
      goal: F.goalXP(),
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

  let pushing = false,
    lastPush = 0;
  L.push = async function (force) {
    const S = F.S; // Profil beim Start festhalten: nach dem await kann ein anderes aktiv sein (B-060)
    if (!S || !S.onb || !L.enabled()) return false;
    if (pushing) return false;
    if (!force && Date.now() - lastPush < 45000) {
      clearTimeout(L._t);
      L._t = setTimeout(() => L.push(true), 46000 - (Date.now() - lastPush));
      return false;
    }
    pushing = true;
    lastPush = Date.now();
    const cfg = F.ligaCfg();
    const payload = Object.assign({ a: "push", g: cfg.code, pin: S.pinHash, state: JSON.stringify(S) }, summary());
    try {
      const j = await call(payload);
      L.status = "ok";
      L.lastError = "";
      S.sync.last = Date.now();
      F.save(true, S);
      if (j.board) storeBoard(j.board);
      qSet(S.id, false);
      return true;
    } catch (e) {
      L.status = navigator.onLine === false ? "offline" : "fehler";
      L.lastError = String(e.message || e);
      qSet(S.id, true);
      return false;
    } finally {
      pushing = false;
    }
  };

  function storeBoard(b) {
    const cfg = F.ligaCfg();
    F.ls.set(kBoard(cfg.code), {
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
    const wk = F.weekOf(new Date());
    try {
      const j = await call({ a: "board", g: cfg.code, w: wk.id, d: F.today() }, "GET");
      storeBoard(j.board || j);
      L.status = "ok";
      L.lastError = "";
      if (qPending()) L.push(true);
      return true;
    } catch (e) {
      L.status = navigator.onLine === false ? "offline" : "fehler";
      L.lastError = String(e.message || e);
      return false;
    }
  };
  L.pull = async function (id, pinHash) {
    const cfg = F.ligaCfg();
    const j = await call({ a: "pull", g: cfg.code, id, pin: pinHash });
    if (!j.state) throw new Error("Kein Spielstand gefunden");
    return JSON.parse(j.state);
  };
  L.test = async function (url) {
    const res = await fetch(url + (url.includes("?") ? "&" : "?") + "a=ping", { redirect: "follow" });
    const j = JSON.parse(await res.text());
    if (!j.ok) throw new Error(j.error || "kein ok");
    return j;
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
    const me = F.weekXP(wk);
    const rows = [{ id: S.id, name: S.name || "Du", color: S.color, av: S.av, xp: me, me: true, lvl: F.LV[S.level] }];
    for (const p of board.players || []) {
      if (!p || p.id === S.id) continue;
      rows.push({
        id: p.id,
        name: p.name || "?",
        color: p.color,
        av: F.parseAv(p.av) || p.id,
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
    F.save();
  };

  /* Tagesduell-Rangliste */
  L.duelBoard = function () {
    const S = F.S;
    const d = F.today();
    const rows = [];
    const mine = S.duel[d];
    if (mine) rows.push({ name: S.name, color: S.color, av: S.av, score: mine.score, ms: mine.ms, me: true });
    for (const p of L.board().duel || []) {
      if (p.id === S.id || p.date !== d || p.score < 0 || (p.lang || "en") !== F.L.code) continue;
      rows.push({ name: p.name, color: p.color, av: F.parseAv(p.av) || p.id, score: +p.score, ms: +p.ms });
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
  L.readInvite = function () {
    const m = location.hash.match(/#join=([A-Za-z0-9+/=]+)/);
    if (!m) return null;
    try {
      const o = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      if (o && typeof o.u === "string" && /^https:\/\/script\.google(usercontent)?\.com\//.test(o.u)) return o;
    } catch (e) {}
    return null;
  };
})(window.F);
