/* Fluenta – Spielwelt: Levelmap mit Inseln, Schiff, Story-Szenen, Logbuch.
   Spielschicht über der Lernlogik (E-038, E-044): Sie liest nur Lernfortschritt (Sterne, Bosse, Niveau) und
   schreibt ausschließlich S.story. Die Lernlogik (session.js, store.js) weiß nichts von Inseln.
   Zeichnungen: js/art.js (Figuren) und js/chart.js (Welt). */
"use strict";
(function (F) {
  const esc = F.esc,
    IC = F.IC;
  const { K, at, p, ln } = F.art;
  const W = 360; // Zeichenbreite einer Insel, skaliert mit der Kartenbreite
  const St = () => F.C.story || { acts: {}, stages: {}, people: {} };

  /* Stimmung je Akt: Land und Gras als [Fläche, Lichtkante, Sockel, Kontur], Brandung, Pflanzen, Meerbewohner.
     Die Farbe des Meeres steht in css/look.css (.act-…). */
  const THEME = {
    A1: { land: ["#ffcb52", "#fff0a0", "#a8591a", "#8a4312"], grass: ["#79cf3f", "#d3f770", "#23742f", "#1d5a2a"], deco: ["palm", "house", "bush", "barrel", "palm", "house"], sea: ["kraken", "boat", "islet", "kraken", "rocks"] },
    A2: { land: ["#f7d77a", "#fff6c0", "#8f6a2a", "#6b4a1a"], grass: ["#5fbf4a", "#c4f07a", "#1f6b3a", "#184f2c"], deco: ["apple", "tree", "house", "bush", "tree", "crate"], sea: ["boat", "islet", "rocks", "boat", "kraken"] },
    B1: { land: ["#c9b48a", "#ece0bc", "#5f4a3a", "#44332a"], grass: ["#6f9f5f", "#b6d894", "#2f553f", "#243f30"], deco: ["pine", "rock", "pine", "stump", "bush", "pine"], sea: ["wreck", "rocks", "kraken", "boat", "rocks"] },
    B2: { land: ["#f2a95a", "#ffe0a0", "#9a4a2a", "#7a3420"], grass: ["#b5b544", "#ecec8a", "#6a6a22", "#4f4f1a"], deco: ["house", "autumn", "crate", "house", "autumn", "palm"], sea: ["islet", "boat", "rocks", "boat", "islet"] },
    C1: { land: ["#9a86c8", "#d9ccf5", "#3d2f6b", "#2a1f4f"], grass: ["#3fa898", "#94f0dc", "#1c5a63", "#143f4a"], deco: ["crystal", "fern", "ruin", "crystal", "fern", "tree"], sea: ["kraken", "rocks", "wreck", "kraken", "rocks"] }
  };
  F.actTheme = lv => THEME[lv] || THEME.A1;
  const N = F.nature;
  const wave = (x, y) => `<path class="wave" d="M${x} ${y}q7-7 14 0t14 0" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`;
  F.wave = wave;
  F.SHIPS = ["Ruderboot „Möwe“", "Jolle „Möwe II“", "Kutter „Rückenwind“", "Zweimaster „Fernweh“", "Forschungsschiff „Marlen“"];
  F.RANKS = ["Neu an Bord", "Leinen los", "Seefest", "Am Ruder", "Auf der Brücke"];

  const pct = (x, y, H) => `left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%`;
  /* ---------- Karte: Inselgrund als fertige Grafik, Stationen und Wege darüber (E-063) ---------- */
  /* Kachelmaße aus der Zeichenwerkstatt: Höhe, Ufer oben, Ufer unten */
  const TILE = { t2: { H: 356, top: 52, bot: 290 }, t3: { H: 448, top: 52, bot: 382 }, b: { H: 236, top: 76, bot: 174 }, e: { H: 330, top: 108, bot: 260 } };
  const LAP = 44; // so weit greifen die Kacheln einer Stufe ineinander (nur Wasser)
  const NODE = i => (i % 2 ? 250 : 112);
  const route = ([x0, y0], [x1, y1]) => {
    const d = (y0 - y1) / 2;
    return `M${x0} ${y0.toFixed(1)}C${x0} ${(y0 - d).toFixed(1)} ${x1} ${(y1 + d).toFixed(1)} ${x1} ${y1.toFixed(1)}`;
  };
  const trail = (a, b, done) => `<path d="${route(a, b)}" fill="none" stroke="${done ? "#e8871a" : "#b98246"}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 13.500"/>`;
  const seaway = (a, b) => {
    const d = route(a, b);
    return `<path d="${d}" fill="none" stroke="#0a3f74" stroke-width="8" stroke-linecap="round" stroke-dasharray="0 15" transform="translate(0 2.5)" opacity=".4"/><path d="${d}" fill="none" stroke="#fffbe8" stroke-width="7.5" stroke-linecap="round" stroke-dasharray="0 15"/>`;
  };
  /* Lektionen auf Inseln verteilen: Dreier, am Ende notfalls ein oder zwei Zweier */
  const groups = n => {
    const g = [];
    while (n > 0) {
      const k = n === 4 || n === 2 ? 2 : Math.min(3, n);
      g.push(k);
      n -= k;
    }
    return g;
  };
  const bossPlate = (name, small) => `<span class="blab"><small>${esc(small)}</small><b>${esc(name)}</b></span>`;
  const banner = (x, y) => at(x, y, 1, `<path d="M0 0V-50" stroke="#6b3f1e" stroke-width="4" stroke-linecap="round"/><path d="M1-50q14-6 29 1q-5 9 0 18q-15-6-29-1Z" fill="${esc(F.S.color)}" stroke="#fff8e6" stroke-width="1.500"/>`);

  /* ---------- Eigene Inseln: eine große, fertig gerechnete Szene je Stufe (E-067) ----------
     nodes: Stationen von unten nach oben, boss: Platz vor dem Bauwerk, who: Leute, die dort leben [Figur, x, y, Größe].
     Quelle und Maße: Zeichenwerkstatt inseln/quelle. Stimmt die Zahl der Lektionen nicht, gilt die alte Darstellung. */
  const ISLES = {
    "A1.1": { pic: "i-alba", H: 1400, nodes: [[112, 1195], [250, 1110], [112, 1022], [250, 932], [116, 838], [186, 734], [146, 632], [192, 548], [108, 462], [212, 388]], boss: [142, 284], who: [["tomas", 126, 1108, 0.46]] }
  };
  function isleArt(st, nextKey, units, I) {
    const S = F.S,
      story = St().stages[st.id] || {},
      won = F.stageWon(st),
      ready = F.bossReady(st),
      pr = F.stageProgress(st),
      fail = S.bossFail[st.id] || [],
      nr = F.C.stages ? F.C.stages.findIndex(s => s.id === st.id) + 1 : 1;
    let flags = "";
    const nodes = units
      .map((u, k) => {
        const [x, y] = I.nodes[k],
          us = F.uState(u.key),
          next = u.key === nextKey,
          cls = !F.unitOpen(u) ? "locked" : us.st >= 3 ? "done" : us.st ? "part" : "open";
        return `<button class="mnode ${cls} ${next ? "next" : ""} ${x < W / 2 ? "lr" : "ll"}" data-u="${esc(u.key)}" style="${pct(x, y, I.H)}"><span class="mdot">${F.mapNode(F.unitFlag(u), next ? "next" : cls, us.st)}</span>${next ? `<span class="pin">${F.hero("happy", 116)}</span>` : ""}<span class="mlab"><b>${esc(u.title)}</b><small>${esc(u.kn)}${cls !== "locked" && fail.includes(u.key) ? " · nochmal" : F.unitParked(u.key) ? " · kommt wieder" : ""}</small>${us.st ? `<span class="sr">${us.st} von 3 Sternen</span>` : ""}</span></button>`;
      })
      .join("");
    if (won) flags += banner(I.boss[0] - 62, I.boss[1] + 6);
    const who = (I.who || []).map(([k, x, y, s]) => at(x, y, s, F.castG(k, "happy"))).join("");
    return `<div class="isle open art ${won ? "won" : ""}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${I.H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${I.H}" preserveAspectRatio="none" aria-hidden="true">${F.ground(I.pic, I.H, false)}${who}${flags}</svg>
      <button class="mboss ${won ? "won" : ready ? "ready" : "wait"}" data-boss="${esc(st.id)}" style="${pct(I.boss[0], I.boss[1], I.H)}">${F.castFigure(st.id, won ? "calm" : "grim", 128)}${bossPlate(F.bossName(st), won ? "Hinweis gefunden" : ready ? "bereit zum Kampf" : `Hinweis ${nr} · ${pr.d}/${pr.n}`)}</button>
      ${nodes}
      <div class="signpost" style="${pct(180, I.H - 24, I.H)}"><button data-tog="${esc(st.id)}" aria-expanded="true"><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></button></div>
    </div>`;
  }

  /* ---------- Eine Stufe: mehrere Inseln und oben der Boss ---------- */
  function isleOpen(st, nextKey) {
    const art = ISLES[st.id],
      all = st.units.concat(st.extra.filter(u => F.hasRub(u.rub)));
    if (art && art.nodes.length === all.length) return isleArt(st, nextKey, all, art);
    const S = F.S,
      T = THEME[st.lv],
      story = St().stages[st.id] || {},
      lv = st.lv.toLowerCase();
    const units = st.units.concat(st.extra.filter(u => F.hasRub(u.rub)));
    const gs = groups(units.length),
      r = F.rng(F.hash("isle:" + st.id));
    // von unten nach oben stapeln, danach auf die Gesamthöhe umrechnen
    let H = TILE.b.H - LAP + 34;
    for (const k of gs) H += TILE["t" + k].H - LAP;
    let y = H - 34,
      i = 0,
      lands = "",
      paths = "",
      deco = "",
      water = "";
    const pos = [];
    let from = null;
    gs.forEach((k, gi) => {
      const t = TILE["t" + k],
        y0 = y - t.H,
        first = i,
        mirror = first % 2 === 1;
      const p = Array.from({ length: k }, (_, j) => [NODE(first + j), y0 + t.H - 122 - 92 * j]);
      const sgn = mirror ? -1 : 1;
      lands = F.ground(`${lv}-t${k}${(gi + F.hash(st.id)) % 2 ? "b" : "a"}`, t.H, mirror, y0) + lands;
      const inn = [p[0][0] + 6 * sgn, y0 + t.bot - 4];
      if (from) paths += seaway(from, inn);
      paths += trail(inn, p[0], F.uState(units[first].key).st);
      for (let j = 1; j < k; j++) paths += trail(p[j - 1], p[j], F.uState(units[first + j].key).st);
      const lastX = p[k - 1][0],
        out = [lastX + (lastX < 180 ? 14 : -14), y0 + t.top + 8];
      paths += trail(p[k - 1], out, first + k < units.length && F.uState(units[first + k].key).st);
      from = [out[0], out[1] - 14];
      // Freier Platz außen neben der zweiten Station: ein Haus, ein Baum, beim ersten Mal das Wahrzeichen des Orts
      const free = 312,
        fx = (first + 1) % 2 ? free : 360 - free,
        fy = p[1] ? p[1][1] + 38 : p[0][1] - 40;
      deco += at(fx, fy.toFixed(1), 1, gi === 0 ? `<g transform="translate(${fx > 180 ? -4 : 4} 0) scale(.84)">${F.landmark(st.id, 1)}</g>` : `<g transform="scale(1.12)">${N[T.deco[Math.floor(r() * T.deco.length)]](Math.floor(r() * 9))}</g>`);
      // Im Wasser zwischen den Inseln, auf der Seite ohne Weg
      const sx = out[0] < 180 ? 322 : 38;
      water += at(sx, y0 + 26, gi % 2 ? 0.8 : 0.95, F.sea[T.sea[Math.floor(r() * T.sea.length)]]());
      p.forEach((q, j) => {
        pos.push(q);
        if (F.uState(units[first + j].key).st >= 3) deco += at(q[0] + (q[0] < 180 ? -42 : 42), q[1] + 34, 0.62, N.chest());
      });
      i += k;
      y = y0 + LAP;
    });
    // Bossinsel
    const by = y - TILE.b.H,
      won = F.stageWon(st),
      ready = F.bossReady(st),
      pr = F.stageProgress(st),
      fail = S.bossFail[st.id] || [];
    lands = F.ground(`${lv}-b`, TILE.b.H, false, by) + lands;
    if (from) paths += seaway(from, [180, by + TILE.b.bot + 12]);
    deco = at(112, by + 146, 0.92, F.landmark(st.id)) + (won ? banner(282, by + 150) : "") + deco;
    const nodes = units
      .map((u, k) => {
        const [x, ny] = pos[k],
          us = F.uState(u.key),
          op = F.unitOpen(u);
        const cls = !op ? "locked" : us.st >= 3 ? "done" : us.st ? "part" : "open";
        const wn = u.kind === "v" ? F.wordsOfUnit(u) : null;
        const seenN = wn ? wn.filter(w => S.srs[w.id]).length : 0;
        const next = u.key === nextKey;
        return `<button class="mnode ${cls} ${next ? "next" : ""} ${u.optional ? "extra" : ""} ${x < W / 2 ? "lr" : "ll"}" data-u="${esc(u.key)}" style="${pct(x, ny, H)};--room:${(((x < W / 2 ? W - x : x) / W) * 100).toFixed(1)}cqw"><span class="mdot">${F.mapNode(F.unitFlag(u), next ? "next" : cls, us.st)}</span>${next ? `<span class="pin">${F.hero("happy", 122)}</span>` : ""}<span class="mlab"><small>${u.optional ? "Extra · " : ""}${esc(u.kn)}${cls !== "locked" && fail.includes(u.key) ? " · nochmal" : F.unitParked(u.key) ? " · kommt wieder" : ""}</small><b>${esc(u.title)}</b>${!us.st && wn && seenN ? `<em>${seenN}/${wn.length} Wörter</em>` : ""}${us.st ? `<span class="sr">${us.st} von 3 Sternen</span>` : ""}</span></button>`;
      })
      .join("");
    return `<div class="isle open ${won ? "won" : ""}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${lands}${water}${paths}${deco}</svg>
      <button class="mboss ${won ? "won" : ready ? "ready" : "wait"}" data-boss="${esc(st.id)}" style="${pct(206, by + 156, H)}">${F.castFigure(st.id, won ? "calm" : "grim", 136)}${bossPlate(F.bossName(st), won ? (S.boss[st.id] === "frei" ? "übersprungen" : "besiegt") : ready ? "bereit zum Kampf" : `Zwischenboss · ${pr.d}/${pr.n}`)}</button>
      ${nodes}
      <div class="signpost" style="${pct(180, H - 30, H)}"><button data-tog="${esc(st.id)}" aria-expanded="true"><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></button></div>
    </div>`;
  }
  const fogbank = r => [[62, 128, 1.1], [186, 146, 1.3], [302, 130, 1.15]].map(([x, y, s]) => `<g class="drift" style="animation-delay:-${(r() * 9).toFixed(1)}s">${at(x, y, s, N.cloud(0.82))}</g>`).join("");
  function isleSmall(st) {
    const unl = F.stageUnlocked(st),
      won = F.stageWon(st),
      pr = F.stageProgress(st),
      story = St().stages[st.id] || {};
    const H = 226,
      r = F.rng(F.hash("isle:" + st.id));
    return `<div class="isle small ${won ? "won" : ""} ${unl ? "" : "fog"}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${F.ground(st.lv.toLowerCase() + "-b", TILE.b.H, F.hash(st.id) % 2)}${at(134, 142, 0.98, F.landmark(st.id))}${won ? banner(276, 146) : ""}${unl ? "" : fogbank(r)}</svg>
      <span class="who-there ${unl ? "" : "dark"}" style="${pct(222, 152, H)}">${F.castFigure(st.id, "calm", 104)}</span>
      <button class="isle-tag" data-tog="${esc(st.id)}" aria-expanded="false"><span class="itn">${won ? IC.ok : unl ? esc(st.id.split(".")[1]) : IC.lock}</span><span><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></span><em class="num">${pr.d}/${pr.n}</em></button></div>`;
  }
  const goalFlag = (x, y, s = 1) => at(x, y, s, `<path d="M0 6V-62" stroke="#6b3f1e" stroke-width="4.500" stroke-linecap="round"/><path d="M1-60h38v24H1Z" fill="#fff"/><path d="M1-60h9.500v12H1ZM20-60h9.500v12H20ZM10.500-48H20v12H10.500ZM29.500-48H39v12h-9.500Z" fill="#3a2414"/>`);
  function endIsle(lv) {
    const S = F.S,
      won = !!S.endboss[lv],
      ready = F.endbossReady(lv),
      goal = F.LV[S.goal.level] === lv;
    const H = 330;
    return `<div class="isle end ${won ? "won" : ready ? "ready" : "wait"}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${F.ground(lv.toLowerCase() + "-e", TILE.e.H, false)}${at(108, 214, 1.18, F.landmark("end:" + lv))}${goal ? goalFlag(306, 216) : ""}</svg>
      <button class="mboss end ${won ? "won" : ready ? "ready" : "wait"}" id="goEnd" style="${pct(214, 236, H)}">${F.castFigure("end:" + lv, won ? "calm" : "grim", 176)}${bossPlate(F.endName(lv), `Endboss ${lv}${goal ? " · dein Ziel" : ""}${won ? " · besiegt" : ready ? " · bereit" : ""}`)}</button></div>`;
  }

  /* Stimmung des Akts für alle Bildschirme (css/look.css, body[data-act]) */
  F.setAct = lv => {
    document.body.dataset.act = lv || F.LV[F.S ? F.S.maxLevel : 0];
  };
  /* Karte eines Niveaus: unten legt man an, oben wartet der Endboss */
  F.worldMap = function (lv, openIds, nextKey) {
    const li = F.LV.indexOf(lv),
      T = THEME[lv],
      act = St().acts[lv] || {};
    const sts = F.stagesOf(lv);
    const locked = li > F.S.maxLevel;
    const cur = sts.find(s => !F.stageWon(s)) || sts[sts.length - 1];
    let k = 0;
    // Seeweg zwischen zwei Stufen; das Schiff liegt vor der Insel, auf der man gerade lernt
    const sea = (topX, shipHere) => {
      const l = k++ % 2;
      const a = shipHere ? "" : at(l ? 52 : 312, 60, 0.86, F.sea[T.sea[k % T.sea.length]]());
      return `<div class="sealane ${shipHere ? "low" : ""}"><svg viewBox="0 0 360 60" aria-hidden="true">${seaway([180, 122], [topX, -46])}${a}</svg>${shipHere ? `<span class="shipat">${F.shipSvg(Math.min(li, F.S.maxLevel), 118)}</span>` : ""}</div>`;
    };
    const isOpen = st => openIds[st.id] && F.stageUnlocked(st);
    let h = "";
    if (!locked) h += endIsle(lv);
    for (let i = sts.length - 1; i >= 0; i--) {
      const st = sts[i],
        up = sts[i + 1];
      if (!locked) h += sea(up && isOpen(up) ? 118 : 180, i === sts.length - 1 && F.endbossReady(lv));
      h += isOpen(st) ? isleOpen(st, nextKey) : isleSmall(st);
      if (!locked && st === cur && li === F.S.maxLevel && !F.endbossReady(lv)) h += `<div class="sealane low"><span class="shipat">${F.shipSvg(li, 118)}</span></div>`;
    }
    return `<div class="map act-${lv} ${locked ? "maplock" : ""}"><div class="maphead"><span class="lbl">Akt ${li + 1} · ${lv} ${F.LVN[lv]}</span><b>${esc(act.title || lv)}</b></div>${h}</div>`;
  };

  /* Seekarte: alle fünf Akte auf einen Blick */
  F.worldOverview = function () {
    const S = F.S;
    const H = 860;
    const P = F.LV.map((_, i) => [i % 2 ? 236 : 124, H - 118 - i * 158]);
    const isles = F.LV.map((lv, i) => {
      const [x, y] = P[i],
        lock = i > S.maxLevel;
      const fog = lock ? [[-52, 2, 0.9], [8, -20, 1.05], [58, 6, 0.85]].map(([a, b, s]) => at(a, b, s, N.cloud(0.9))).join("") : "";
      return at(x, y, 1, `<g transform="scale(.62) translate(-180 -184)">${F.ground(lv.toLowerCase() + "-e", TILE.e.H, i % 2)}${at(136, 206, 1.1, F.landmark("end:" + lv))}${at(222, 226, 0.62, F.castG("end:" + lv, "calm")).replace(/translate\(0 164\)/, "translate(0 0)")}</g>${fog}${F.LV[S.goal.level] === lv ? goalFlag(78, 16, 0.8) : ""}`);
    });
    const btn = F.LV.map((lv, i) => {
      const [x, y] = P[i];
      const pc = Math.round(F.levelProgress2(lv) * 100);
      return `<button class="ovl ${i > S.maxLevel ? "lock" : ""}" data-lv="${i}" style="${pct(x, y + 62, H)}"><b>${lv}</b> ${esc((St().acts[lv] || {}).title || "")}<small>${i > S.maxLevel ? "gesperrt" : pc + " %"}${S.goal.level === i ? " · Ziel" : ""}</small></button>`;
    }).join("");
    const [, sy] = P[S.maxLevel];
    const lanes = P.slice(1).map((q, i) => seaway([P[i][0], P[i][1] - 40], [q[0], q[1] + 54])).join("");
    return `<div class="overview" style="aspect-ratio:360/${H}"><svg viewBox="0 0 360 ${H}" aria-hidden="true">${lanes}${isles.reverse().join("")}${at(314, 760, 0.7, F.sea.kraken())}${at(40, 420, 0.7, F.sea.rocks())}</svg>${btn}<span class="ovship" style="${pct(S.maxLevel % 2 ? 52 : 308, sy + 26, H)}">${F.shipSvg(S.maxLevel, 86)}</span></div>`;
  };

  /* ================= Story ================= */
  F.storyState = function () {
    const S = F.S;
    if (!S.story || typeof S.story !== "object") S.story = { seen: {} };
    if (!S.story.seen) S.story.seen = {};
    return S.story;
  };
  const seen = k => !!F.storyState().seen[k];
  const mark = k => {
    F.storyState().seen[k] = F.today();
    F.save(true);
  };
  const portrait = (who, size, mood) => (who === "ich" ? F.mascot("happy", size) : F.castFace(who, "#25a5e8", mood || "happy", size));
  F.storyPortrait = portrait;

  /* ---------- Kulissen: derselbe Ort in Szene, Lektion und Kampf ---------- */
  const AIR = {
    A1: { sky: ["#2fa9f5", "#c4f2ff"], sea: ["#1fb6d8", "#a9f7ea"], sun: "#fff3a0" },
    A2: { sky: ["#3fc2b4", "#e4fbd0"], sea: ["#16a08c", "#a9f5d0"], sun: "#fffbd0" },
    B1: { sky: ["#465b82", "#b4c8d8"], sea: ["#355f86", "#a8c8dc"], rain: 1 },
    B2: { sky: ["#f0764a", "#ffe39a"], sea: ["#3f86a0", "#ffd9a0"], sun: "#fff0b0" },
    C1: { sky: ["#2a1c5e", "#8a6fd0"], sea: ["#352f8a", "#7ff0ea"], moon: 1 }
  };
  const lvOf = place => (F.LV.includes(place.slice(-2)) ? place.slice(-2) : place.slice(0, 2));
  F.sceneBg = function (place, landmark = 0.92, lx = 0) {
    const lv = lvOf(place),
      A = AIR[lv] || AIR.A1,
      T = F.actTheme(lv),
      g = "sb" + F.art.uid();
    const r = F.rng(F.hash("bg:" + place));
    const dots = A.moon ? Array.from({ length: 26 }, () => `<circle cx="${(-160 + r() * 720).toFixed(0)}" cy="${(-90 + r() * 150).toFixed(0)}" r="${(0.8 + r() * 1.4).toFixed(1)}" fill="#fff" opacity=".8"/>`).join("") : "";
    const rain = A.rain ? `<path d="${Array.from({ length: 34 }, () => `M${(-160 + r() * 720).toFixed(0)} ${(-80 + r() * 190).toFixed(0)}l-5 15`).join("")}" stroke="#e4f0ff" stroke-width="2" opacity=".4" stroke-linecap="round"/>` : "";
    const orb = A.sun ? `<circle cx="96" cy="24" r="34" fill="#fff" opacity=".22"/><circle cx="96" cy="24" r="22" fill="${A.sun}"/>` : A.moon ? `<circle cx="96" cy="20" r="30" fill="#fff" opacity=".14"/><path d="M104 2a20 20 0 1 0 10 30A17 17 0 0 1 104 2Z" fill="#fff6d0"/>` : "";
    const c = A.rain ? 0.55 : A.moon ? 0.35 : 0.95;
    return `<svg class="scbg" viewBox="0 0 390 150" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${A.sky[0]}"/><stop offset="1" stop-color="${A.sky[1]}"/></linearGradient>
      <path d="M-600-300H1000V90H-600Z" fill="${A.sky[0]}"/><path d="M-600-70H1000V90H-600Z" fill="url(#${g})"/>${dots}${orb}<g class="drift">${at(30, 34, 0.8, N.cloud(c))}</g><g class="drift" style="animation-delay:-6s">${at(330, 14, 0.7, N.cloud(c))}${at(-90, 20, 0.8, N.cloud(c))}${at(480, 30, 0.9, N.cloud(c))}</g>
      <path d="M-600 84H1000V170H-600Z" fill="${A.sea[0]}"/><path d="M-600 84H1000v5H-600Z" fill="${A.sea[1]}" opacity=".8"/>${wave(20, 104)}${wave(150, 98)}${wave(-110, 108)}${wave(440, 104)}
      <path d="M-600 170V136Q-260 118-40 128Q120 104 400 112Q640 118 1000 134V170Z" fill="${T.grass[0]}"/><path d="M-600 139Q-260 121-40 131Q120 107 400 115Q640 121 1000 137" fill="none" stroke="${T.grass[1]}" stroke-width="4"/>
      <path d="M-600 170V152Q100 130 1000 150V170Z" fill="${T.land[0]}"/><path d="M-600 152Q100 130 1000 150" fill="none" stroke="${T.land[1]}" stroke-width="3"/>
      ${landmark ? at(lx || (place.startsWith("end:") ? 214 : 232), 126, landmark, F.landmark(place)) : ""}${at(360, 134, 0.62, N[T.deco[0]](1))}${at(-60, 140, 0.8, N[T.deco[1]](0))}${at(470, 140, 0.8, N[T.deco[4]](2))}${rain}</svg>`;
  };
  /* Ort der laufenden Lektion: Insel der gestarteten Einheit, sonst die Insel, auf der man gerade ist */
  F.lessonPlace = null;
  F.placeNow = function () {
    const p = F.lessonPlace;
    F.lessonPlace = null;
    if (p) return p;
    const lv = F.LV[F.S.maxLevel || 0],
      sts = F.stagesOf(lv);
    const st = sts.find(s => !F.stageWon(s)) || sts[sts.length - 1];
    return st ? st.id : lv + ".1";
  };
  let FOE = "";
  /* Kopf jeder Lektion: links die eigene Figur, rechts Gegner oder Gesprächspartner */
  F.lessonScene = function (place, bossHtml) {
    FOE = bossHtml ? place : "";
    return `<div class="ls-scene" id="lsScene" aria-hidden="${bossHtml ? "false" : "true"}">${F.sceneBg(place, bossHtml ? 0.92 : 0.72)}<span class="actor me" id="scMe">${F.hero("calm", 150)}</span><span class="actor you" id="scYou">${FOE ? F.castFigure(FOE, "grim", 170) : ""}</span><span id="scFx"></span>${bossHtml}</div>`;
  };
  F.sceneAsk = function (q) {
    const me = F.$("#scMe"),
      you = F.$("#scYou");
    if (!me) return;
    F.$("#lesson").classList.toggle("typing", !!F.$("#ans"));
    F.kbd(false);
    me.className = "actor me";
    me.innerHTML = F.hero("calm", 150);
    F.$("#scFx").innerHTML = "";
    if (FOE) return;
    // Dialog: Wer spricht, steht auch da
    const m = q.type === "dlg" && /^([^:]{1,28}): /.exec(q.it.c);
    you.className = "actor you";
    you.innerHTML = q.type === "dlg" ? F.castFigure("npc:" + (m ? m[1] : q.it.id), "happy", 150) : "";
  };
  /* Bildschirmtastatur: Solange geschrieben wird, weicht die Bühne, und die Lektion füllt nur die sichtbare Fläche.
     Zurück erst nach dem Prüfen, damit beim Antippen eines Knopfs nichts verrutscht. */
  F.kbd = function (on) {
    const L = F.$("#lesson");
    L.classList.toggle("kbd", on);
    if (!on) L.style.height = L.style.top = L.style.bottom = "";
    else fitKbd();
  };
  function fitKbd() {
    const L = F.$("#lesson"),
      vv = window.visualViewport;
    if (!vv || !L.classList.contains("kbd")) return;
    const open = window.innerHeight - vv.height > 120 && vv.scale < 1.05;
    L.style.height = open ? vv.height + "px" : "";
    L.style.top = open ? vv.offsetTop + "px" : "";
    L.style.bottom = open ? "auto" : "";
    const a = F.$("#ans");
    if (a) a.scrollIntoView({ block: "nearest" });
  }
  F.$("#lesson").addEventListener("focusin", e => e.target.id === "ans" && matchMedia("(pointer: coarse)").matches && F.kbd(true));
  if (window.visualViewport) ["resize", "scroll"].forEach(ev => window.visualViewport.addEventListener(ev, fitKbd));
  const BURST = "M50 2L60 14L76 5L77 21L97 20L87 32L99 42L84 47L92 62L74 60L70 74L56 64L44 76L38 63L20 70L22 55L3 54L15 42L2 30L20 27L16 11L33 17Z";
  let cheer = 0;
  F.sceneReact = function (kind, xp) {
    const me = F.$("#scMe"),
      you = F.$("#scYou"),
      fx = F.$("#scFx");
    if (!me) return;
    F.kbd(false);
    const txt = kind === "ok" ? (FOE ? "Treffer!" : xp ? `+${xp} XP` : "Sitzt.") : kind === "neu" ? "Neu" : FOE ? "Pariert!" : "Daneben";
    // Jubel wechselt ab, damit dieselbe Reaktion nicht jedes Mal gleich aussieht
    me.innerHTML = F.hero(kind === "ok" ? "happy" : kind === "neu" ? "wow" : "think", 150, kind === "ok" ? ["wave", "fist", "point"][cheer++ % 3] : "");
    me.className = "actor me " + (kind === "ok" ? "jump" : kind === "no" ? "duck" : "");
    if (FOE) {
      you.innerHTML = F.castFigure(FOE, kind === "ok" ? "wow" : "happy", 170);
      you.className = "actor you " + (kind === "ok" ? "hitby" : "jump");
    }
    // Boss spricht: bei halber Kraft und beim letzten Treffer
    const said = FOE && kind === "ok" && bossSays();
    if (said) {
      fx.innerHTML = `<span class="bsay" lang="en">${esc(said)}</span>`;
      return;
    }
    fx.innerHTML = `<span class="burst ${kind} ${FOE && kind === "ok" ? "onfoe" : ""}"><svg viewBox="0 0 100 78" aria-hidden="true"><path d="${BURST}" fill="${kind === "ok" ? "#ffd12e" : kind === "neu" ? "#8fe4ff" : "#d9d2e6"}" stroke="${K}" stroke-width="3.500" stroke-linejoin="round"/></svg><b>${esc(txt)}</b></span>`;
  };

  const voice = key => ((key.startsWith("end:") ? St().acts[key.slice(4)] : St().stages[key]) || {}).say || [];
  /* Begrüßung zur Revanche, wenn Treffer aus dem letzten Kampf weiterzählen (E-060) */
  F.bossAgain = key => voice(key)[2] || "";
  function bossSays() {
    const s = F.session && F.session();
    if (!s || !s.boss) return "";
    const hits = s.log.filter(x => x.ok).length;
    return hits === s.boss.need ? voice(FOE)[1] || "" : hits === Math.ceil(s.boss.need / 2) ? voice(FOE)[0] || "" : "";
  }

  /* Platzhalter {A1.2|a|b}: Text je nachdem, was man auf dieser Insel geantwortet hat */
  const fill = t => String(t).replace(/\{([\w.]+)\|([^|}]*)\|([^}]*)\}/g, (_, id, a, b) => ((F.storyState().pick || {})[id] ? b : a));
  /* Szene zeigen: kurze Karten, jederzeit überspringbar. Danach done(). */
  F.playScene = function (key, cards, done, item) {
    let i = 0,
      ended = false;
    const id = key.split(":")[1] || "";
    const place = /\./.test(id) ? id : F.LV.includes(id) ? (key.startsWith("act:") ? id + ".1" : "end:" + id) : "A1.1";
    const end = () => {
      if (ended) return;
      ended = true;
      mark(key);
      F.closeSheet();
      done && done();
    };
    const name = who => (who === "ich" ? F.S.name : (St().people[who] || {}).name || "");
    const list = cards.map((c, n) => ({ c, pic: F.pictureFor(key, n) }));
    // Missverstanden (fünftes Feld einer Antwort): Das Gegenüber reagiert, dann wählt man noch einmal, jetzt mit Übersetzung
    const missed = new Set();
    const show = () => {
      const { c, pic } = list[i],
        replies = Array.isArray(c[3]) ? c[3] : null,
        last = i >= list.length - 1,
        // Beim Antworten bleibt das Gegenüber im Bild
        who = replies && i ? list[i - 1].c[0] : c[0];
      const top = pic || `${F.sceneBg(place, 1.3, 118)}<span class="actor you">${who === "ich" ? F.hero("happy", 330) : F.castFigure(who, who === "crane" && !/^(out:C1|epi|goal)/.test(key) ? "grim" : replies || i % 2 ? "calm" : "happy", 330)}</span>${key.startsWith("arr:") ? `<span class="scship">${F.shipSvg(F.S.maxLevel, 84)}</span>` : ""}`;
      const text = replies
        ? `<div class="talk ask"><span class="who">${esc(F.S.name)}</span><p class="scene-t">${esc(c[1])}</p><p class="small mute">${esc(c[2] || "")}</p></div><div class="replies">${replies
            .map((r, n) => [F.hash(key + r[0]), missed.has(n) ? "" : `<button class="btn ghost reply" data-r="${n}"><span lang="en">${esc(r[0])}</span>${missed.size ? `<small>${esc(r[1])}</small>` : ""}</button>`])
            .sort((a, b) => a[0] - b[0])
            .map(x => x[1])
            .join("")}</div>${missed.size ? "" : `<button class="link" id="scHelp">Übersetzung zeigen</button>`}`
        : `<div class="talk ${pic ? "onpic" : ""}"><span class="who">${esc(name(c[0]))}</span><p class="scene-t"${c[2] ? ' lang="en"' : ""}>${esc(fill(c[1]))}</p>${c[2] ? `<p class="scene-de small mute" id="scDe" hidden>${esc(fill(c[2]))}</p>` : ""}</div><div class="scene-act">${c[2] ? `${F.canSpeak() ? `<button class="btn ghost" id="scSay" aria-label="Anhören">${IC.sound}</button>` : ""}<button class="btn ghost" id="scTr" aria-label="Übersetzung zeigen">Deutsch</button>` : ""}<button class="btn primary" id="scNext">${last ? (item ? "Eingepackt" : "Los geht's") : "Weiter"} ${IC.arrow}</button></div>`;
      F.sheet(
        `<div class="scene"><div class="scene-top ${pic ? "haspic" : "close"}">${top}${item && i === 0 ? `<div class="found">${F.itemSvg(item[0], 48)}<span><small>Fundstück</small><b>${esc(item[1])}</b></span></div>` : ""}${last ? "" : '<button class="sc-skip" id="scSkip" aria-label="Szene überspringen"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/></svg></button>'}</div>${text}</div>`,
        el => {
          if (item && i === 0 && F.sfx) F.sfx("find");
          const on = (id, f) => {
            const b = el.querySelector(id);
            if (b) b.onclick = f;
          };
          on("#scNext", () => {
            if (last) return end();
            i++;
            show();
          });
          on("#scSay", () => F.speakLong(fill(c[1])));
          on("#scTr", () => {
            el.querySelector("#scDe").hidden = false;
            el.querySelector("#scTr").disabled = true;
          });
          on("#scSkip", end);
          on("#scHelp", () => {
            el.querySelectorAll("[data-r]").forEach(b => b.insertAdjacentHTML("beforeend", `<small>${esc(replies[+b.dataset.r][1])}</small>`));
            el.querySelector("#scHelp").remove();
          });
          el.querySelectorAll("[data-r]").forEach(
            b =>
              (b.onclick = () => {
                const n = +b.dataset.r,
                  st = F.storyState();
                if (replies[n][4]) {
                  missed.add(n);
                  list.splice(i + 1, 0, { c: [who, replies[n][2], replies[n][3]], pic }, { c, pic });
                  i++;
                  show();
                  return;
                }
                (st.pick = st.pick || {})[id || key] = n;
                // Reaktion des Gegenübers als eigene Karte einschieben
                list.splice(i + 1, 0, { c: [who, replies[n][2], replies[n][3]], pic });
                i++;
                show();
              })
          );
        }
      );
    };
    show();
  };
  /* Offene Szene vor dem nächsten Schritt? Sonst direkt weiter (Story hält nie auf). */
  F.beforeStep = function (st, go) {
    const A = St();
    if (A.prologue && !seen("pro")) return F.playScene("pro", A.prologue, () => F.beforeStep(st, go));
    const act = st && A.acts[st.lv],
      sg = st && A.stages[st.id];
    if (act && act.intro && !seen("act:" + st.lv)) return F.playScene("act:" + st.lv, act.intro, () => F.beforeStep(st, go));
    if (sg && sg.arrive && !seen("arr:" + st.id)) return F.playScene("arr:" + st.id, sg.arrive, go);
    if (sg && sg.mid && !seen("mid:" + st.id) && F.stageProgress(st).p >= 0.5) return F.playScene("mid:" + st.id, sg.mid, go);
    go();
  };
  /* Nach einem Sieg: Fundstück und Schlussszene. win = {stage} oder {level} */
  F.afterWin = function (win, done) {
    const A = St();
    if (win.stage) {
      const s = A.stages[win.stage];
      if (s && s.win && !seen("win:" + win.stage)) return F.playScene("win:" + win.stage, s.win, done, s.item);
    }
    if (win.level) {
      const a = A.acts[win.level];
      const lastAct = win.level === F.LV[F.LV.length - 1];
      if (lastAct && A.epilogue) {
        const epi = () => (seen("epi") ? done() : F.playScene("epi", A.epilogue, () => F.lastPage(done)));
        return a && a.outro && !seen("out:" + win.level) ? F.playScene("out:" + win.level, a.outro, epi) : epi();
      }
      const goal = F.LV.indexOf(win.level) >= win.goal && !seen("goal:" + win.level);
      const fin = () => (goal && A.goal ? F.playScene("goal:" + win.level, A.goal, done) : done());
      if (a && a.outro && !seen("out:" + win.level)) return F.playScene("out:" + win.level, a.outro, fin);
      return fin();
    }
    done();
  };

  /* Die letzte Seite gehört der Spielfigur: freier Text, keine Bewertung, jederzeit änderbar */
  F.lastPage = function (done) {
    const st = F.storyState();
    let out = false;
    const fin = () => {
      if (out) return;
      out = true;
      F.closeSheet();
      done && done();
    };
    F.sheet(
      `<div class="scene"><div class="scene-top haspic short">${F.picture("seite")}</div><h2 class="center">Deine Seite</h2><label class="small mute" for="lpText">Ein Satz genügt, am besten auf Englisch. Niemand korrigiert ihn.</label><textarea id="lpText" class="lastpage" lang="en" maxlength="600" rows="4" placeholder="To whoever finds this logbook: …">${esc(st.page || "")}</textarea><button class="btn primary wide" id="lpSave">Ins Logbuch schreiben</button><button class="link wide" id="lpLater">Später</button></div>`,
      el => {
        el.querySelector("#lpSave").onclick = () => {
          st.page = el.querySelector("#lpText").value.trim().slice(0, 600);
          F.save(true);
          fin();
        };
        el.querySelector("#lpLater").onclick = fin;
      }
    );
  };
  /* Alle schon gesehenen Szenen, damit man sie nachlesen kann */
  F.seenScenes = function () {
    const A = St(),
      out = [];
    const add = (key, label, cards, item) => cards && seen(key) && out.push({ key, label, cards, item });
    add("pro", "Prolog", A.prologue);
    for (const lv of F.LV) {
      const a = A.acts[lv];
      if (!a) continue;
      add("act:" + lv, `${lv} · ${a.title}, Aufbruch`, a.intro);
      for (const st of F.stagesOf(lv)) {
        const s = A.stages[st.id];
        if (!s) continue;
        add("arr:" + st.id, `${s.island}, Ankunft`, s.arrive);
        add("mid:" + st.id, `${s.island}, Gespräch mit ${(s.boss || [""])[0]}`, s.mid);
        add("win:" + st.id, `${s.island}, Fundstück`, s.win, s.item);
      }
      add("out:" + lv, `${lv} · ${a.title}, Abschluss`, a.outro);
    }
    add("epi", "Epilog", A.epilogue);
    return out;
  };

  /* ---------- Logbuch und Fundstücke ---------- */
  F.storyItems = () => F.C.stages.filter(st => F.stageWon(st) && (St().stages[st.id] || {}).item).map(st => ({ st, icon: St().stages[st.id].item[0], name: St().stages[st.id].item[1] }));
  /* Seite 1 ab halber Stufe, Seite 2 nach dem Boss */
  F.logPages = function () {
    const out = [];
    for (const st of F.C.stages) {
      const s = St().stages[st.id];
      if (!s || !s.log) continue;
      s.log.forEach((p, i) => out.push({ st, i, key: "log:" + st.id + ":" + i, open: F.stageWon(st) || (F.stageUnlocked(st) && i === 0 && F.stageProgress(st).p >= 0.5), en: p[0], de: p[1] }));
    }
    return out;
  };
  F.newLogPages = () => F.logPages().filter(p => p.open && !seen(p.key) && F.S.boss[p.st.id] !== "frei").length;
  const { vol, sh, hi, el } = F.art;
  const ITEM = {
    map: () => vol("M8 17L22 11L41 17L56 11V46L41 53L22 47L8 53Z", "#ffe9b0", sh("M22 10L41 17V54L22 47Z", 0.12)) + ln("M15 42C22 26 32 44 38 32S46 28 48 24", "#e8372c", 3.4) + ln("M44 17l7 7m0-7l-7 7", "#e8372c", 3.4),
    compass: () => vol(el(32, 33, 23), "url(#gGold)", sh("M36 8H60V60H30Q58 40 36 8Z", 0.18)) + p(el(32, 33, 16), "#fff", K, 2.4) + p("M32 20L38 33L32 46L26 33Z", "#33415f", K, 1.6) + p("M32 20L38 33H26Z", "#ff4f3c", K, 1.6) + p("M27 6H37V11H27Z", "#ffd12e"),
    key: () => ln("M30 32L52 54M44 46L51 39M37 39L43 33", K, 11) + p(el(21, 23, 14), "url(#gGold)") + p(el(21, 23, 6), "#fff", K, 2.4) + ln("M30 32L52 54M44 46L51 39M37 39L43 33", "#ffc524", 5.5),
    lamp: () => ln("M22 14Q32-2 42 14", K, 3.6) + vol("M19 16H45L50 48H14Z", "#fff3a0", `<path d="M32 22C41 32 40 44 32 46C24 44 23 32 32 22Z" fill="#ff8a1e"/>`) + p("M16 11H48V18H16ZM11 47H53V56H11Z", "#33415f"),
    letter: () => vol("M7 16H57V50H7Z", "#fff6e2", sh("M7 40H57V52H7Z", 0.1)) + ln("M8 18L32 37L56 18", K, 2.6) + p(el(32, 37, 7), "#e8372c"),
    glass: () => `<g transform="rotate(-36 32 32)">${vol("M4 25H28V39H4Z", "#8a4a20", sh("M4 33H28V40H4Z"))}${vol("M28 22H50V42H28Z", "url(#gGold)", sh("M28 34H50V44H28Z"))}${p("M50 18H58V46H50Z", "#ffd12e")}</g>`,
    shell: () => vol("M32 8C54 14 60 38 52 52H12C4 38 10 14 32 8Z", "#ffa48a", sh("M36 8H62V54H42Q52 30 36 8Z", 0.18), hi("M14 34Q16 20 26 14Q20 26 20 40Z", 0.45)) + ln("M32 10V50M32 12L19 50M32 12L45 50", K, 2.2),
    coin: () => vol(el(32, 34, 23, 22), "url(#gGold)", sh("M36 10H60V60H30Q58 40 36 10Z", 0.18), hi("M14 30Q18 18 30 15Q20 24 20 38Z", 0.6)) + ln("M20 38Q26 28 32 34T44 32", K, 3.6),
    photo: () => `<g transform="rotate(-6 32 32)">${vol("M11 8H53V56H11Z", "#fff6e2")}${vol("M16 13H48V42H16Z", "#7fd8ff", `<path d="M10 44L26 28L36 38L42 32L54 46Z" fill="#5fbf4a"/>`)}</g>`,
    tape: () => vol("M6 15H58V50H6Z", "#33415f", sh("M6 40H58V52H6Z", 0.25)) + p("M12 20H52V38H12Z", "#ffb01e", K, 2.2) + p(el(23, 29, 6) + el(41, 29, 6), "#fff", K, 2.2) + p("M19 50L23 43H41L45 50Z", "#8a93a8", K, 2.2),
    seal: () => p("M22 36L14 58L25 53L32 60L39 53L50 58L42 36Z", "#b3264a") + vol(el(32, 26, 19), "#ff4f3c", sh("M36 6H56V48H30Q54 30 36 6Z", 0.2), hi(el(24, 18, 6, 4), 0.5)) + at(32, 27, 0.75, F.symG("star")),
    crystal: () => vol("M32 4L48 24L32 60L16 24Z", "#5fe0d8", sh("M32 4L48 24L32 60Z", 0.18), hi("M30 10L20 24L28 26Z", 0.7)) + ln("M16 24H48", K, 2.2)
  };
  F.itemSvg = (k, s = 56) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${(ITEM[k] || ITEM.map)()}</svg>`;
  /* Logbuch als eigener Bereich im Menü (E-063) */
  F.openLogbook = () => F.setTab("logbuch");
  F.viewLogbook = function (el) {
    const items = F.storyItems(),
      pages = F.logPages();
    const open = pages.filter(p => p.open);
    const recap = F.LV.filter(lv => F.S.endboss[lv] && (St().recap || {})[lv]),
      scenes = F.seenScenes(),
      mine = !!F.S.endboss[F.LV[F.LV.length - 1]];
    el.innerHTML = `<h1>Marlens Logbuch</h1><section class="card logbook">
      <div class="spread"><b>Gefundene Seiten</b><b>${open.length} / ${pages.length}</b></div><div class="bar"><i style="width:${pages.length ? Math.round((open.length / pages.length) * 100) : 0}%"></i></div>
      <p class="small mute">Marlen schrieb auf Englisch: Lies oder hör zuerst und schau erst danach auf die Übersetzung.</p>
      ${mine ? `<div class="mypage"><b>Die letzte Seite</b><p lang="en">${esc(F.storyState().page || "Noch leer.")}</p><button class="btn ghost" id="lbPage">${F.storyState().page ? "Ändern" : "Schreiben"}</button></div>` : ""}
      ${recap.length ? `<details class="logpage recap"><summary><b>Was bisher geschah</b><small>${recap.length === 1 ? "1 Akt" : recap.length + " Akte"}</small></summary>${recap.map(lv => `<p><b>${esc((St().acts[lv] || {}).title || lv)}.</b> ${esc(St().recap[lv])}</p>`).join("")}</details>` : ""}
      ${scenes.length ? `<details class="logpage"><summary><b>Szenen noch einmal ansehen</b><small>${scenes.length}</small></summary><div class="replay">${scenes.map((x, i) => `<button class="link" data-scene="${i}">${esc(x.label)}</button>`).join("")}</div></details>` : ""}
      ${items.length ? `<div class="items">${items.map(i => `<div class="item"><span>${F.itemSvg(i.icon, 48)}</span><small>${esc(i.name)}</small></div>`).join("")}</div>` : ""}
      <div class="logpages">${
        open
          .slice()
          .reverse()
          .map(
            p =>
              `<details class="logpage" data-log="${esc(p.key)}"><summary>${seen(p.key) ? "" : '<em class="newdot">neu</em>'}<b>${esc((St().stages[p.st.id] || {}).island || p.st.id)}</b><small>Stufe ${esc(p.st.id)} · Seite ${p.i + 1}</small></summary><p class="log-en">${esc(p.en)}</p><div class="row">${F.canSpeak() ? `<button class="btn ghost" data-play="${esc(p.key)}">${IC.sound} Anhören</button>` : ""}<button class="btn ghost" data-tr>Übersetzung</button></div><p class="log-de small mute" hidden>${esc(p.de)}</p></details>`
          )
          .join("") || '<div class="card flat"><p>Die erste Seite findest du auf halbem Weg über die Insel.</p></div>'
      }</div></section>`;
    el.querySelectorAll("details[data-log]").forEach(d => (d.ontoggle = () => {
      if (!d.open || seen(d.dataset.log)) return;
      mark(d.dataset.log);
      d.querySelector(".newdot")?.remove();
      if (!F.newLogPages()) document.querySelector('[data-tab="logbuch"] .tdot')?.remove();
    }));
    el.querySelectorAll("[data-scene]").forEach(b => {
      const x = scenes[+b.dataset.scene];
      b.onclick = () => F.playScene(x.key, x.cards, F.openLogbook, x.item);
    });
    const lb = el.querySelector("#lbPage");
    if (lb) lb.onclick = () => F.lastPage(F.openLogbook);
    el.querySelectorAll("[data-tr]").forEach(b => (b.onclick = () => (b.closest("details").querySelector(".log-de").hidden = false)));
    el.querySelectorAll("[data-play]").forEach(b => (b.onclick = () => F.speakLong(pages.find(p => p.key === b.dataset.play).en)));
  };
})(window.F);
