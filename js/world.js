/* Fluenta – Spielwelt: Levelmap mit Inseln, Schiff, Story-Szenen, Logbuch.
   Spielschicht über der Lernlogik (E-038, E-044): Sie liest nur Lernfortschritt (Sterne, Bosse, Niveau) und
   schreibt ausschließlich S.story. Die Lernlogik (session.js, store.js) weiß nichts von Inseln.
   Alle Grafiken sind eigener SVG-Code, offline und ohne fremde Dateien. */
"use strict";
(function (F) {
  const esc = F.esc,
    IC = F.IC;
  const W = 360; // Zeichenbreite einer Insel, skaliert mit der Kartenbreite
  const STEP = 88,
    TOP = 214,
    BOTTOM = 132;
  const St = () => F.C.story || { acts: {}, stages: {}, people: {} };

  /* Aussehen je Akt: Meer, Strand, Gras, Klippe, Pflanzen und Bauten */
  const THEME = {
    A1: { sea: "#d9e9ee", sh: ["#c3dfe9", "#a9d2e2", "#8cc2d8"], land: "#f3dc9c", hill: "#dfc477", green: "#bcd09a", deco: ["palm", "house", "bush", "barrel", "palm", "house"] },
    A2: { sea: "#d8ebe5", sh: ["#c0e0d8", "#a3d3c8", "#84c3b7"], land: "#eddf9d", hill: "#d3c474", green: "#b5cf8c", deco: ["tree", "bush", "house", "tree", "fence", "bush"] },
    B1: { sea: "#c6d4dc", sh: ["#aec5d2", "#94b3c5", "#789fb6"], land: "#dfd3ae", hill: "#c2b486", green: "#a3b796", deco: ["pine", "rock", "pine", "rock", "bush", "pine"] },
    B2: { sea: "#dce9da", sh: ["#c2ddca", "#a5cfb9", "#87bda6"], land: "#f4d594", hill: "#dcb76b", green: "#c5cc85", deco: ["store", "tree", "stall", "store", "barrel", "house"] },
    C1: { sea: "#d5d3e2", sh: ["#bfbdd6", "#a5a5c8", "#8b8db8"], land: "#e2dbb9", hill: "#c3ba8c", green: "#a9c0a4", deco: ["ruin", "crystal", "fern", "ruin", "crystal", "tree"] }
  };

  /* ---------- kleine Zeichnungen (Ursprung = Fußpunkt) ---------- */
  const shadow = r => `<ellipse cx="3" cy="1" rx="${r}" ry="${r * 0.32}" fill="#1d3b2a" opacity=".18"/>`;
  const DECO = {
    palm: () =>
      `${shadow(13)}<path d="M-2 0C0-14 1-24 6-36l4 1C6-24 4-12 4 0Z" fill="#a8763e"/><g fill="#3fa65a"><path d="M8-36c-10-8-20-6-24 3 8-4 16-4 24-3Z"/><path d="M8-36c10-9 20-6 23 4-8-5-15-5-23-4Z"/><path d="M8-37C2-48-8-49-15-43c9 0 16 2 23 6Z" fill="#56bd70"/><path d="M8-37c6-11 16-11 22-4-9-1-15 0-22 4Z" fill="#56bd70"/></g><circle cx="6" cy="-34" r="2.6" fill="#7a5129"/><circle cx="11" cy="-33" r="2.6" fill="#8c6035"/>`,
    tree: () =>
      `${shadow(14)}<rect x="-3" y="-16" width="6" height="16" rx="2" fill="#8a5d36"/><circle cx="0" cy="-26" r="15" fill="#4caf62"/><circle cx="-5" cy="-31" r="9" fill="#6bc97d"/><circle cx="7" cy="-22" r="2.4" fill="#ff6b4a"/><circle cx="-7" cy="-20" r="2.4" fill="#ff6b4a"/><circle cx="3" cy="-34" r="2.4" fill="#ff6b4a"/>`,
    pine: () =>
      `${shadow(12)}<rect x="-2.5" y="-9" width="5" height="9" fill="#6f4d31"/><path d="M0-48-12-26h24Z" fill="#3c8a66"/><path d="M0-38-15-8h30Z" fill="#2f7656"/><path d="M0-48-12-26H0Z" fill="#54a77f"/>`,
    fern: () =>
      `${shadow(12)}<g stroke="#2f8f77" stroke-width="4" fill="none" stroke-linecap="round"><path d="M0 0C-2-12-10-18-18-18"/><path d="M0 0C0-14 0-20 3-28"/><path d="M0 0C3-12 12-16 18-15"/></g><circle cx="3" cy="-29" r="5" fill="#f59ad0"/><circle cx="3" cy="-29" r="2" fill="#ffe08a"/>`,
    bush: () =>
      `${shadow(13)}<circle cx="-7" cy="-7" r="8" fill="#4fae5f"/><circle cx="7" cy="-7" r="8" fill="#4fae5f"/><circle cx="0" cy="-11" r="9" fill="#68c678"/><circle cx="-4" cy="-10" r="2" fill="#fff"/><circle cx="6" cy="-7" r="2" fill="#fff"/>`,
    rock: () => `${shadow(15)}<path d="M-15 0-9-15 2-20l10 9 4 11Z" fill="#8f97a3"/><path d="M-15 0-9-15 2-20-2 0Z" fill="#b4bbc5"/>`,
    barrel: () =>
      `${shadow(9)}<rect x="-7" y="-17" width="14" height="17" rx="4" fill="#b1763d"/><path d="M-7-12H7M-7-5H7" stroke="#6b4524" stroke-width="2"/><ellipse cx="0" cy="-17" rx="6" ry="2.4" fill="#d79a5a"/>`,
    fence: () =>
      `<g fill="#d8b078"><rect x="-18" y="-14" width="4" height="14" rx="1"/><rect x="-6" y="-14" width="4" height="14" rx="1"/><rect x="6" y="-14" width="4" height="14" rx="1"/><rect x="-20" y="-11" width="34" height="3"/><rect x="-20" y="-5" width="34" height="3"/></g>`,
    house: k => {
      const c = ["#c8321f", "#1c4f8c", "#d69a00"][k % 3];
      return `${shadow(19)}<path d="M-15-18h18V2h-18Z" fill="#fff6e6"/><path d="M3-18l12-4V-3L3 2Z" fill="#e6d3b3"/><path d="M-18-17-6-32 6-17Z" fill="${c}"/><path d="M-6-32 8-35l11 13L6-17Z" fill="${c}" opacity=".75"/><rect x="-9" y="-9" width="7" height="11" rx="1" fill="#8a5d36"/><rect x="7" y="-15" width="4" height="6" fill="#7ed3ea"/>`;
    },
    store: k =>
      `${shadow(22)}<path d="M-19-20H5V2h-24Z" fill="${["#c86f4a", "#6f8fb0"][k % 2]}"/><path d="M5-20l14-5V-4L5 2Z" fill="${["#a4563a", "#557593"][k % 2]}"/><path d="M-21-20-7-30 7-20Z" fill="#5a4636"/><path d="M-7-30 8-34l13 9L7-20Z" fill="#74604e"/><rect x="-13" y="-12" width="12" height="14" fill="#f3dfb8"/><path d="M-13-12-1 2M-1-12-13 2" stroke="#b58f5a" stroke-width="1.6"/>`,
    stall: () =>
      `${shadow(18)}<rect x="-14" y="-10" width="28" height="10" fill="#c98f52"/><path d="M-13-10v-14M13-10v-14" stroke="#7a5129" stroke-width="2.5"/><path d="M-18-22h36l-4-9h-28Z" fill="#fff"/><path d="M-18-22h7l2-9h-5ZM-4-22h8l-1-9h-6ZM11-22h7l-4-9H9Z" fill="#ff6b4a"/><circle cx="-7" cy="-12" r="3" fill="#ffc531"/><circle cx="0" cy="-12" r="3" fill="#ff6b4a"/><circle cx="7" cy="-12" r="3" fill="#6bc97d"/>`,
    ruin: k =>
      `${shadow(18)}<path d="M-15 0v-${26 + (k % 2) * 8}h7V0ZM8 0v-${32 - (k % 2) * 8}h7V0Z" fill="#cfc6df"/><path d="M-8 0v-26h-3V0ZM15 0v-30h-3V0Z" fill="#a89cc2"/><path d="M-18-28H18v-6H-18Z" fill="#e4ddf0"/><path d="M-12-6c3-4 1-8 4-12" stroke="#4f9f8a" stroke-width="2" fill="none"/>`,
    crystal: () => `${shadow(12)}<path d="M-3 0-9-16l6-14 6 14-1 16Z" fill="#8ef0e4"/><path d="M-3 0V-30L3-16 2 0Z" fill="#4fc9c6"/><path d="M5 0 3-9l6-11 5 11-3 9Z" fill="#c1a7ff"/><path d="M8 0V-20l6 11-3 9Z" fill="#8f73e6"/>`
  };
  const wave = (x, y) => `<path d="M${x} ${y}q5-5 10 0t10 0" stroke="${F.INK}" stroke-width="1.2" fill="none" opacity=".35" stroke-linecap="round"/>`;
  /* Tiefenangaben wie auf echten Seekarten */
  const sound = (x, y, n) => `<text x="${x}" y="${y}" class="sounding">${n}</text>`;
  const compass = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})" stroke="#a3195b" fill="none" stroke-width="1.4"><circle r="34"/><circle r="28" stroke-dasharray="1.500 5.830"/><circle r="10"/><path d="M0-42 6-6 0 0-6-6Z" fill="#a3195b"/><path d="M0 42 6 6 0 0-6 6ZM42 0 6 6 0 0 6-6ZM-42 0-6 6 0 0-6-6Z" fill="#fff"/></g>`;

  /* Schiff wächst mit dem Niveau: Ruderboot → Jolle → Kutter → Zweimaster → Marlens Forschungsschiff */
  F.shipSvg = function (lvl, size = 90, color) {
    const c = /^#[0-9a-f]{6}$/i.test(color || "") ? color : F.S ? F.S.color : "#1c4f8c";
    const flag = (x, y) => `<path d="M${x} ${y}l14 4-14 5Z" fill="${c}"/>`;
    const hull = (w, h, col, dk) =>
      `<path d="M${50 - w} ${78 - h}H${50 + w}L${50 + w - 12} 80H${50 - w + 10}Z" fill="${col}"/><path d="M${50 - w} ${78 - h}H${50 + w}l-3 5H${50 - w + 2}Z" fill="${dk}"/>`;
    const sail = (x, top, w, bot, col = "#fff") => `<path d="M${x} ${top}Q${x + w + 6} ${(top + bot) / 2} ${x} ${bot}Z" fill="${col}" stroke="#d9cbb5" stroke-width="1"/>`;
    const mast = (x, top) => `<path d="M${x} 70V${top}" stroke="#7a5129" stroke-width="3" stroke-linecap="round"/>`;
    const v = [
      () => `${hull(26, 12, "#c98f52", "#a26d38")}<path d="M34 66 20 84M64 66 80 84" stroke="#7a5129" stroke-width="3" stroke-linecap="round"/>${mast(50, 46)}${flag(50, 46)}`,
      () => `${mast(48, 20)}${sail(50, 24, 22, 60)}<path d="M46 28 28 60H46Z" fill="${c}" opacity=".85"/>${hull(30, 14, "#fff", c)}${flag(48, 14)}`,
      () => `${mast(50, 14)}${sail(52, 18, 26, 58)}<path d="M48 22 22 60H48Z" fill="#ffe9c7"/><rect x="28" y="54" width="16" height="12" rx="2" fill="#fff6e6"/><circle cx="36" cy="60" r="3" fill="#7ed3ea"/>${hull(36, 16, "#c8553d", "#fff")}${flag(50, 8)}`,
      () => `${mast(36, 16)}${mast(64, 22)}${sail(38, 20, 16, 40)}${sail(38, 42, 18, 60)}${sail(66, 26, 16, 58)}<path d="M34 22 14 60H34Z" fill="#fff3d6"/>${hull(42, 18, "#5a4636", "#ffc531")}<g fill="#ffc531"><circle cx="34" cy="70" r="2.4"/><circle cx="50" cy="70" r="2.4"/><circle cx="66" cy="70" r="2.4"/></g>${flag(36, 10)}${flag(64, 16)}`,
      () => `${mast(28, 18)}${mast(50, 8)}${mast(72, 18)}${sail(30, 22, 14, 40, "#e9fffb")}${sail(30, 42, 15, 60, "#e9fffb")}${sail(52, 12, 16, 34, "#fff")}${sail(52, 36, 18, 60, "#fff")}${sail(74, 22, 13, 58, "#e9fffb")}<path d="M26 24 8 60H26Z" fill="${c}" opacity=".8"/>${hull(46, 20, "#14283a", "#17b890")}<g fill="#ffd95e"><circle cx="28" cy="69" r="2.6"/><circle cx="42" cy="69" r="2.6"/><circle cx="56" cy="69" r="2.6"/><circle cx="70" cy="69" r="2.6"/></g>${flag(28, 12)}${flag(50, 2)}${flag(72, 12)}`
    ][F.clamp(lvl, 0, 4)]();
    return `<svg class="ship" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="82" rx="${34 + lvl * 3}" ry="6" fill="#fff" opacity=".55"/>${v}</svg>`;
  };
  F.SHIPS = ["Ruderboot „Möwe“", "Jolle „Möwe II“", "Kutter „Rückenwind“", "Zweimaster „Fernweh“", "Forschungsschiff „Marlen“"];
  F.RANKS = ["Neu an Bord", "Leinen los", "Seefest", "Am Ruder", "Auf der Brücke"];

  const pct = (x, y, H) => `left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%`;
  const smooth = F.smooth;

  /* ---------- Eine Insel (Stufe) ---------- */
  function isleOpen(st, nextKey) {
    const S = F.S,
      T = THEME[st.lv],
      story = St().stages[st.id] || {};
    const units = st.units.concat(st.extra.filter(u => F.hasRub(u.rub)));
    const n = units.length,
      H = TOP + n * STEP + BOTTOM;
    const r = F.rng(F.hash("isle:" + st.id));
    const ph = r() * 6;
    const y0 = 66,
      y1 = H - 84;
    const shape = F.isleShape(st.id, y0, y1);
    const pos = units.map((_, i) => {
      const y = H - BOTTOM - 28 - i * STEP;
      return [shape.mid(y) + Math.max(0, shape.half(y) - 62) * 0.75 * Math.sin(i * 1.25 + ph), y];
    });
    const by = TOP - 62,
      boss = [shape.mid(by), by],
      dock = [shape.mid(H - 96), H - 52];
    let art = "";
    units.forEach((u, i) => {
      const [x, y] = pos[i],
        us = F.uState(u.key);
      const m = shape.mid(y),
        hf = shape.half(y);
      const right = x < W / 2; // Beschriftung rechts → freie Fläche links
      const dx = right ? Math.max(m - hf + 26, 26) : Math.min(m + hf - 26, W - 26),
        kind = T.deco[Math.floor(r() * T.deco.length)],
        k = Math.floor(r() * 9);
      if (Math.abs(dx - x) > 44) art += `<g transform="translate(${dx.toFixed(1)} ${y + 16}) scale(.86)" class="deco ${us.st ? "" : "raw"}">${DECO[kind](k)}</g>`;
      if (us.st >= 2) art += `<g transform="translate(${(x + (right ? -34 : 34)).toFixed(1)} ${y + 40}) scale(.5)" class="deco">${DECO.bush()}</g>`;
    });
    // Zusätze im Wasser oder auf dem Land
    const [xk, xx, xy] = shape.x || [],
      ey = y0 + (y1 - y0) * (xy || 0);
    const water = xk === "isl" ? F.islet(xx, ey, 1.25, T.land) + F.islet(xx + 6, ey + 34, 0.6, T.land) : xk === "reef" ? F.reef(xx, ey) : "";
    const lake = xk === "lake" ? `<path d="${smooth([[xx - 24, ey], [xx - 8, ey - 13], [xx + 18, ey - 9], [xx + 26, ey + 6], [xx + 2, ey + 14], [xx - 18, ey + 11]], true)}" fill="${T.sh[1]}" stroke="${F.INK}" stroke-width="1.3"/>` : "";
    const depth = [];
    for (let y = 40; y < H - 40; y += 74) depth.push(sound(r() < 0.5 ? 4 + r() * 8 : W - 20 + r() * 8, y + r() * 30, 3 + Math.floor(r() * 38)));
    // Höhenlinien und grünes Land dort, wo schon gelernt wurde
    const doneY = pos.filter((_, i) => F.uState(units[i].key).st).map(q => q[1]);
    const greenTop = doneY.length ? Math.min(...doneY) - 40 : null;
    const hill = pos
      .filter((_, i) => i % 3 === 1)
      .map(([, y]) => {
        const m = shape.mid(y - 30),
          h = Math.max(24, shape.half(y - 30) - 34);
        return [0, 9, 18].map(q => `<ellipse cx="${m.toFixed(1)}" cy="${(y - 34).toFixed(1)}" rx="${(h - q * 1.6).toFixed(1)}" ry="${27 - q}" fill="none" stroke="${T.hill}" stroke-width="1.6" transform="rotate(${(ph * 10 - 30).toFixed(0)} ${m.toFixed(1)} ${y - 34})"/>`).join("");
      })
      .join("");
    const fail = S.bossFail[st.id] || [];
    const won = F.stageWon(st),
      ready = F.bossReady(st);
    const nodes = units
      .map((u, i) => {
        const [x, y] = pos[i],
          us = F.uState(u.key),
          op = F.unitOpen(u);
        const cls = !op ? "locked" : us.st >= 3 ? "done" : us.st ? "part" : "open";
        const wn = u.kind === "v" ? F.wordsOfUnit(u) : null;
        const seen = wn ? wn.filter(w => S.srs[w.id]).length : 0;
        const next = u.key === nextKey;
        return `<button class="mnode ${cls} ${next ? "next" : ""} ${u.optional ? "extra" : ""} ${x < W / 2 ? "lr" : "ll"}" data-u="${esc(u.key)}" style="${pct(x, y, H)};--room:${(((x < W / 2 ? W - x : x) / W) * 100).toFixed(1)}cqw"><span class="mdot">${F.mastFlag(F.unitFlag(u), us.st, op)}</span>${next ? `<span class="pin">${F.mascot("happy", 38)}</span>` : ""}<span class="mlab"><small>${u.optional ? "Extra · " : ""}${esc(u.kn)}${fail.includes(u.key) ? " · nochmal" : ""}</small><b>${esc(u.title)}</b>${us.st ? F.stars(us.st) : wn && seen ? `<em>${seen}/${wn.length} Wörter</em>` : ""}</span></button>`;
      })
      .join("");
    const pr = F.stageProgress(st);
    return `<div class="isle open ${won ? "won" : ""}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        ${depth.join("")}${T.sh.map((c, i) => `<path d="${shape.d()}" fill="${c}" stroke="${c}" stroke-width="${[62, 38, 17][i]}" stroke-linejoin="round"/>`).join("")}${water}
        <path d="${shape.d()}" fill="${T.land}"/>
        ${greenTop === null ? "" : `<clipPath id="gr-${st.id.replace(".", "")}"><path d="M0 ${greenTop.toFixed(0)}Q90 ${(greenTop - 22).toFixed(0)} 180 ${greenTop.toFixed(0)}T360 ${greenTop.toFixed(0)}V${H}H0Z"/></clipPath><path d="${shape.d(9)}" fill="${T.green}" clip-path="url(#gr-${st.id.replace(".", "")})"/>`}
        ${hill}${lake}
        <path d="${shape.d()}" fill="none" stroke="${F.INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="${smooth([dock, ...pos, boss])}" stroke="${T.land}" stroke-width="7" fill="none" opacity=".8"/>
        <path d="${smooth([dock, ...pos, boss])}" stroke="#a3195b" stroke-width="2.6" stroke-dasharray="9 6" fill="none"/>
        <g transform="translate(${shape.mid(104).toFixed(1)} 112) scale(1.2)">${F.landmark(st.id)}${won ? `<path d="M58 0v-62" stroke="${F.INK}" stroke-width="2.5"/><path d="M58-62l24 8-24 8Z" fill="${esc(S.color)}" stroke="${F.INK}" stroke-width="1.4"/>` : ""}</g>
        ${art}
        <g stroke="${F.INK}" stroke-width="1.5"><path d="M${dock[0] - 11} ${H - 78}h22V${H - 16}h-22Z" fill="#c79a63"/><path d="M${dock[0] - 11} ${H - 62}h22m-22 12h22m-22 12h22m-22 12h22"/></g>
      </svg>
      <button class="mboss ${won ? "won" : ready ? "ready" : "wait"}" data-boss="${esc(st.id)}" style="${pct(boss[0], boss[1] + 8, H)}">${F.bossFace(st.id, st.lv, won ? "sad" : "grim", 66)}<span class="blab"><b>${esc(F.bossName(st))}</b><small>${won ? (S.boss[st.id] === "frei" ? "übersprungen" : "besiegt") : ready ? "bereit zum Kampf" : `Zwischenboss · ${pr.d}/${pr.n}`}</small></span></button>
      ${nodes}
      <div class="signpost" style="${pct(F.clamp(dock[0], 130, W - 130), H - 92, H)}"><button data-tog="${esc(st.id)}" aria-expanded="true"><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></button></div>
    </div>`;
  }
  function isleSmall(st) {
    const T = THEME[st.lv],
      unl = F.stageUnlocked(st),
      won = F.stageWon(st),
      pr = F.stageProgress(st),
      story = St().stages[st.id] || {};
    const H = 176,
      r = F.rng(F.hash("isle:" + st.id)),
      side = r() < 0.5 ? 104 : 256;
    const d = [];
    for (let i = 0; i < 3; i++) d.push(`<g transform="translate(${side < 180 ? 206 + i * 38 : 76 + i * 38} ${100 + (i % 2) * 14}) scale(.68)" class="deco ${won || i / 3 < pr.p ? "" : "raw"}">${DECO[T.deco[Math.floor(r() * T.deco.length)]](i)}</g>`);
    const blob = F.isleBlob(st.id, 180, 98, 148, 50);
    return `<div class="isle small ${won ? "won" : ""} ${unl ? "" : "fog"}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      ${sound(12, 40, 4 + Math.floor(r() * 30))}${sound(334, 150, 4 + Math.floor(r() * 30))}
      ${unl ? T.sh.map((c, i) => `<path d="${blob}" fill="${c}" stroke="${c}" stroke-width="${[44, 26, 11][i]}" stroke-linejoin="round"/>`).join("") + `<path d="${blob}" fill="${won ? T.green : T.land}" stroke="${F.INK}" stroke-width="2"/>${d.join("")}<g transform="translate(${side} 112) scale(.84)">${F.landmark(st.id)}</g>` : `<path d="${blob}" fill="${T.sea}" stroke="${F.INK}" stroke-width="1.6" stroke-dasharray="3 6" stroke-linecap="round" opacity=".6"/><text x="180" y="96" class="unsurveyed">nicht vermessen</text>`}
      ${won ? `<path d="M${side + 52} 112V52" stroke="${F.INK}" stroke-width="2.4"/><path d="M${side + 52} 52l26 8-26 9Z" fill="${esc(F.S.color)}" stroke="${F.INK}" stroke-width="1.4"/>` : ""}</svg>
      <button class="isle-tag" data-tog="${esc(st.id)}" aria-expanded="false"><span class="itn">${won ? IC.ok : unl ? esc(st.id.split(".")[1]) : IC.lock}</span><span><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></span><em class="num">${pr.d}/${pr.n}</em></button></div>`;
  }
  function endIsle(lv) {
    const S = F.S,
      T = THEME[lv],
      won = !!S.endboss[lv],
      ready = F.endbossReady(lv),
      goal = F.LV[S.goal.level] === lv;
    const blob = F.isleBlob(lv + ".6", 180, 158, 150, 58);
    return `<div class="isle end ${won ? "won" : ready ? "ready" : "wait"}" style="aspect-ratio:${W}/250">
      <svg class="isle-bg" viewBox="0 0 ${W} 250" preserveAspectRatio="none" aria-hidden="true">${compass(48, 50, 0.72)}${sound(318, 44, 47)}${sound(20, 226, 23)}
      ${T.sh.map((c, i) => `<path d="${blob}" fill="${c}" stroke="${c}" stroke-width="${[56, 34, 15][i]}" stroke-linejoin="round"/>`).join("")}<path d="${blob}" fill="${won ? T.green : T.land}" stroke="${F.INK}" stroke-width="2.2"/>
      <g transform="translate(70 172) scale(.8)" class="deco ${won ? "" : "raw"}">${DECO[T.deco[0]](0)}</g><g transform="translate(290 176) scale(.8)" class="deco ${won ? "" : "raw"}">${DECO[T.deco[2]](1)}</g><g transform="translate(180 184) scale(1.55)">${F.landmark("end:" + lv)}</g>${goal ? `<g transform="translate(316 150)" stroke="${F.INK}" stroke-width="1.5"><path d="M0 8v-68" stroke-width="3"/><path d="M0-60h38v24H0Z" fill="#fff"/><path d="M0-60h9.500v12H0ZM19-60h9.500v12H19ZM9.500-48H19v12H9.500ZM28.500-48H38v12h-9.500Z" fill="${F.INK}"/></g>` : ""}</svg>
      <button class="mboss end ${won ? "won" : ready ? "ready" : "wait"}" id="goEnd" style="left:50%;top:40%">${F.bossFace("end:" + lv, lv, won ? "sad" : "grim", 84, true)}<span class="blab"><b>${esc(F.endName(lv))}</b><small>Endboss ${lv}${goal ? " · dein Ziel" : ""}${won ? " · besiegt" : ready ? " · bereit" : ""}</small></span></button></div>`;
  }

  /* Stimmung des Akts für alle Bildschirme (css/look.css, body[data-act]) */
  F.setAct = lv => {
    document.body.dataset.act = lv || F.LV[F.S ? F.S.maxLevel : 0];
  };
  /* Karte eines Niveaus: unten legt man an, oben wartet der Endboss */
  F.worldMap = function (lv, openIds, nextKey) {
    const T = THEME[lv],
      li = F.LV.indexOf(lv),
      act = St().acts[lv] || {};
    const sts = F.stagesOf(lv);
    const locked = li > F.S.maxLevel;
    const cur = sts.find(s => !F.stageWon(s)) || sts[sts.length - 1];
    const sea = shipHere =>
      `<div class="sealane"><svg viewBox="0 0 360 86" preserveAspectRatio="none" aria-hidden="true">${wave(40, 24)}${wave(280, 60)}${wave(236, 18)}${wave(70, 66)}<path d="M180 0C150 30 212 52 180 86" stroke="#a3195b" stroke-width="2.6" stroke-dasharray="9 6" fill="none"/></svg>${shipHere ? `<span class="shipat">${F.shipSvg(Math.min(li, F.S.maxLevel), 92)}</span>` : ""}</div>`;
    let h = "";
    if (!locked) h += endIsle(lv);
    for (let i = sts.length - 1; i >= 0; i--) {
      const st = sts[i];
      if (!locked) h += sea(i === sts.length - 1 && F.endbossReady(lv));
      h += openIds[st.id] && F.stageUnlocked(st) ? isleOpen(st, nextKey) : isleSmall(st);
      if (!locked && st === cur && li === F.S.maxLevel && !F.endbossReady(lv)) h += `<div class="sealane low"><span class="shipat">${F.shipSvg(li, 92)}</span></div>`;
    }
    return `<div class="map act-${lv} ${locked ? "maplock" : ""}" style="--sea:${T.sea}"><div class="maphead"><span class="lbl">Akt ${li + 1} · ${lv} ${F.LVN[lv]}</span><b>${esc(act.title || lv)}</b></div>${h}</div>`;
  };

  /* Seekarte: alle fünf Akte auf einen Blick */
  F.worldOverview = function () {
    const S = F.S;
    const H = 660;
    const P = F.LV.map((_, i) => [i % 2 ? 250 : 110, H - 90 - i * 124]);
    const isles = F.LV.map((lv, i) => {
      const T = THEME[lv],
        [x, y] = P[i],
        lock = i > S.maxLevel;
      const blob = F.isleBlob(lv + ".1", 0, 0, 74, 30);
      return `<g transform="translate(${x} ${y})">${lock ? `<path d="${blob}" fill="#d9e9ee" stroke="${F.INK}" stroke-width="1.5" stroke-dasharray="3 6" stroke-linecap="round" opacity=".65"/><text y="2" class="unsurveyed">nicht vermessen</text>` : `${T.sh.map((c, j) => `<path d="${blob}" fill="${c}" stroke="${c}" stroke-width="${[34, 20, 9][j]}"/>`).join("")}<path d="${blob}" fill="${F.levelDone(lv) ? T.green : T.land}" stroke="${F.INK}" stroke-width="1.8"/><g transform="translate(0 12) scale(.62)">${F.landmark("end:" + lv)}</g>`}${F.LV[S.goal.level] === lv ? `<g transform="translate(60 0)" stroke="${F.INK}" stroke-width="1.4"><path d="M0 4v-48" stroke-width="2.4"/><path d="M0-44h26v16H0Z" fill="#fff"/><path d="M0-44h6.500v8H0ZM13-44h6.500v8H13ZM6.500-36H13v8H6.500ZM19.500-36H26v8h-6.500Z" fill="${F.INK}"/></g>` : ""}</g>`;
    }).join("");
    const btn = F.LV.map((lv, i) => {
      const [x, y] = P[i];
      const pc = Math.round(F.levelProgress2(lv) * 100);
      return `<button class="ovl ${i > S.maxLevel ? "lock" : ""}" data-lv="${i}" style="${pct(x, y + 46, H)}"><b>${lv}</b> ${esc((St().acts[lv] || {}).title || "")}<small>${i > S.maxLevel ? "gesperrt" : pc + " %"}${S.goal.level === i ? " · Ziel" : ""}</small></button>`;
    }).join("");
    const [sx, sy] = P[S.maxLevel];
    return `<div class="overview" style="aspect-ratio:360/${H}"><svg viewBox="0 0 360 ${H}" aria-hidden="true"><rect width="360" height="${H}" fill="#d9e9ee"/><path d="M0 132H360M0 264H360M0 396H360M0 528H360M90 0V${H}M180 0V${H}M270 0V${H}" stroke="${F.INK}" stroke-width=".8" opacity=".18"/>${compass(312, 60, 0.8)}${sound(40, 90, 61)}${sound(170, 200, 34)}${sound(322, 330, 18)}${sound(36, 420, 27)}${sound(190, 610, 9)}<path d="${smooth(P)}" stroke="#a3195b" stroke-width="2.6" stroke-dasharray="9 6" fill="none"/>${isles}${wave(300, 90)}${wave(30, 200)}${wave(310, 420)}${wave(24, 470)}</svg>${btn}<span class="ovship" style="${pct(sx + (S.maxLevel % 2 ? -96 : 100), sy - 6, H)}">${F.shipSvg(S.maxLevel, 70)}</span></div>`;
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
  const PEOPLE_BG = "#1c4f8c";
  function portrait(who, size) {
    const p = St().people[who];
    if (who === "ich" || !p) return F.mascot("happy", size);
    return F.face(p.av || F.avFromSeed("npc:" + who), p.color || PEOPLE_BG, p.mood || "calm", size, { shirt: p.shirt || "#14283a", hat: p.hat || 0 });
  }
  F.storyPortrait = portrait;
  /* Szene zeigen: kurze Karten, jederzeit überspringbar. Danach done(). */
  F.playScene = function (key, cards, done, item) {
    let i = 0,
      ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      mark(key);
      F.closeSheet();
      done && done();
    };
    const name = who => (who === "ich" ? F.S.name : (St().people[who] || {}).name || "");
    const show = () => {
      const c = cards[i],
        last = i >= cards.length - 1;
      F.sheet(
        `<div class="scene">${item && i === 0 ? `<div class="found">${F.itemSvg(item[0], 72)}<span><small>Fundstück</small><b>${esc(item[1])}</b><small>Neue Seite im Logbuch</small></span></div>` : ""}<div class="scene-top" style="--sea:${THEME[F.LV[F.S.maxLevel]].sh[1]}">${F.shipSvg(F.S.maxLevel, 74)}<span class="scene-face">${portrait(c[0], 104)}</span></div><span class="lbl">${esc(name(c[0]))}</span><p class="scene-t">${esc(c[1])}</p>${c[2] ? `<p class="scene-de small mute" id="scDe" hidden>${esc(c[2])}</p><div class="row center">${F.canSpeak() ? `<button class="btn ghost" id="scSay">${IC.sound} Anhören</button>` : ""}<button class="btn ghost" id="scTr">Übersetzung</button></div>` : ""}
        <button class="btn primary wide" id="scNext">${last ? "Los geht's" : "Weiter"} ${IC.arrow}</button>${last ? "" : '<button class="link wide" id="scSkip">Überspringen</button>'}</div>`,
        el => {
          el.querySelector("#scNext").onclick = () => {
            if (last) end();
            else {
              i++;
              show();
            }
          };
          const say = el.querySelector("#scSay"),
            tr = el.querySelector("#scTr");
          if (say) say.onclick = () => F.speakLong(c[1]);
          if (tr)
            tr.onclick = () => {
              el.querySelector("#scDe").hidden = false;
              tr.hidden = true;
            };
          const s = el.querySelector("#scSkip");
          if (s) s.onclick = end;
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
      const goal = F.LV.indexOf(win.level) >= win.goal && !seen("goal:" + win.level);
      const fin = () => (goal && A.goal ? F.playScene("goal:" + win.level, A.goal, done) : done());
      if (a && a.outro && !seen("out:" + win.level)) return F.playScene("out:" + win.level, a.outro, fin);
      return fin();
    }
    done();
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
  const ITEM = {
    map: '<path d="M10 16l14-5 16 5 14-5v37l-14 5-16-5-14 5Z" fill="#f8e2ad" stroke="#a67c3d" stroke-width="2"/><path d="M24 11v37M40 16v37" stroke="#d9b978" stroke-width="2"/><path d="M15 40c8-12 14 4 20-8s10-4 13-10" stroke="#f0445a" stroke-width="2.5" stroke-dasharray="4 3" fill="none"/>',
    compass: '<circle cx="32" cy="32" r="22" fill="#ffc531" stroke="#c98a00" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="#fff"/><path d="M32 19l5 13-5 13-5-13Z" fill="#14283a"/><path d="M32 19l5 13H27Z" fill="#f0445a"/>',
    key: '<circle cx="22" cy="24" r="11" fill="none" stroke="#e5a800" stroke-width="6"/><path d="M30 32l22 20m-8-8 6-6m-13 0 5-5" stroke="#e5a800" stroke-width="6" stroke-linecap="round"/>',
    lamp: '<path d="M22 14h20l5 30H17Z" fill="#fff3b0" stroke="#7a5129" stroke-width="3"/><path d="M18 14h28M14 46h36M32 6v8" stroke="#7a5129" stroke-width="5" stroke-linecap="round"/><path d="M32 22c6 8 6 14 0 16-6-2-6-8 0-16Z" fill="#ff6b4a"/>',
    letter: '<rect x="8" y="16" width="48" height="34" rx="4" fill="#fff" stroke="#c9b38f" stroke-width="3"/><path d="M9 18l23 19 23-19" fill="none" stroke="#c9b38f" stroke-width="3"/><circle cx="32" cy="36" r="6" fill="#f0445a"/>',
    glass: '<path d="M10 40 40 14l12 13-30 24Z" fill="#1c4f8c"/><path d="M40 14l5-4 12 13-5 4Z" fill="#ffc531"/><path d="M10 40l12 11-6 4-10-10Z" fill="#ffc531"/>',
    shell: '<path d="M32 10c20 6 24 26 18 40H14C8 36 12 16 32 10Z" fill="#ffb9a8" stroke="#d9705a" stroke-width="2.5"/><path d="M32 12v38M32 12 20 50M32 12l12 38" stroke="#d9705a" stroke-width="2"/>',
    coin: '<circle cx="32" cy="32" r="21" fill="#ffc531" stroke="#c98a00" stroke-width="3"/><path d="M20 36c4-8 8-8 12-4s8 4 12-4" stroke="#c98a00" stroke-width="4" fill="none" stroke-linecap="round"/>',
    photo: '<rect x="12" y="10" width="40" height="44" rx="3" fill="#fff" stroke="#c9b38f" stroke-width="2.5"/><rect x="17" y="15" width="30" height="26" fill="#7ed3ea"/><path d="M17 41l10-13 8 8 5-5 7 10Z" fill="#4fae5f"/>',
    tape: '<rect x="8" y="16" width="48" height="32" rx="5" fill="#14283a"/><circle cx="23" cy="31" r="7" fill="#fff"/><circle cx="41" cy="31" r="7" fill="#fff"/><circle cx="23" cy="31" r="2.5" fill="#14283a"/><circle cx="41" cy="31" r="2.5" fill="#14283a"/><path d="M20 48l3-6h18l3 6" fill="#ffc531"/>',
    seal: '<path d="M22 36l-6 20 10-5 6 7 6-7 10 5-6-20Z" fill="#c8303f"/><circle cx="32" cy="26" r="17" fill="#f0445a"/><path d="M32 16l3 7 7 .6-5.4 4.6 1.8 7L32 31.5l-6.4 3.7 1.8-7L22 23.6l7-.6Z" fill="#fff"/>',
    crystal: '<path d="M32 6l14 18-14 34-14-34Z" fill="#8ef0e4" stroke="#2f9f9b" stroke-width="2.5"/><path d="M18 24h28M32 6v52" stroke="#2f9f9b" stroke-width="2"/>'
  };
  F.itemSvg = (k, s = 56) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${ITEM[k] || ITEM.map}</svg>`;
  F.logbookSheet = function () {
    const items = F.storyItems(),
      pages = F.logPages();
    const open = pages.filter(p => p.open);
    F.sheet(
      `<div class="spread"><h2>Marlens Logbuch</h2><button class="x-btn" data-close aria-label="Schließen">${IC.x}</button></div>
      <p class="small mute">${open.length} von ${pages.length} Seiten gefunden. Marlen schrieb auf Englisch: Lies oder hör zuerst und schau erst danach auf die Übersetzung.</p>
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
      }</div>`,
      el => {
        el.querySelectorAll("details[data-log]").forEach(d => (d.ontoggle = () => d.open && !seen(d.dataset.log) && mark(d.dataset.log)));
        el.querySelectorAll("[data-tr]").forEach(b => (b.onclick = () => (b.closest("details").querySelector(".log-de").hidden = false)));
        el.querySelectorAll("[data-play]").forEach(b => (b.onclick = () => F.speakLong(pages.find(p => p.key === b.dataset.play).en)));
      }
    );
  };
})(window.F);
