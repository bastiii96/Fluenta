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
    TOP = 168,
    BOTTOM = 132;
  const KIC = { g: IC.book, v: IC.cards, r: IC.chat, l: IC.ear };
  const St = () => F.C.story || { acts: {}, stages: {}, people: {} };

  /* Aussehen je Akt: Meer, Strand, Gras, Klippe, Pflanzen und Bauten */
  const THEME = {
    A1: { sea: "#7ed3ea", sea2: "#5fbfe0", sand: "#f8e2ad", grass: "#93d989", grass2: "#74c46f", cliff: "#c9a56b", deco: ["palm", "house", "bush", "barrel", "palm", "house"] },
    A2: { sea: "#6fcbd8", sea2: "#4db4c9", sand: "#f6dca0", grass: "#b3db6e", grass2: "#92c251", cliff: "#bd9558", deco: ["tree", "mill", "bush", "house", "tree", "fence"] },
    B1: { sea: "#4a86bd", sea2: "#356da5", sand: "#dccfae", grass: "#76b48f", grass2: "#569b75", cliff: "#8b8378", deco: ["pine", "rock", "pine", "light", "rock", "bush"] },
    B2: { sea: "#3fa9a4", sea2: "#2b908d", sand: "#f1d5a2", grass: "#cfd77c", grass2: "#b2bd58", cliff: "#b88a5a", deco: ["crane", "store", "tree", "stall", "store", "barrel"] },
    C1: { sea: "#6a69bd", sea2: "#5452a3", sand: "#d9d0e6", grass: "#6fbba6", grass2: "#4f9f8a", cliff: "#7d7196", deco: ["ruin", "crystal", "fern", "ruin", "crystal", "tree"] }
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
      const c = ["#ff6b4a", "#5b4cf5", "#e84393"][k % 3];
      return `${shadow(19)}<path d="M-15-18h18V2h-18Z" fill="#fff6e6"/><path d="M3-18l12-4V-3L3 2Z" fill="#e6d3b3"/><path d="M-18-17-6-32 6-17Z" fill="${c}"/><path d="M-6-32 8-35l11 13L6-17Z" fill="${c}" opacity=".75"/><rect x="-9" y="-9" width="7" height="11" rx="1" fill="#8a5d36"/><rect x="7" y="-15" width="4" height="6" fill="#7ed3ea"/>`;
    },
    store: k =>
      `${shadow(22)}<path d="M-19-20H5V2h-24Z" fill="${["#c86f4a", "#6f8fb0"][k % 2]}"/><path d="M5-20l14-5V-4L5 2Z" fill="${["#a4563a", "#557593"][k % 2]}"/><path d="M-21-20-7-30 7-20Z" fill="#5a4636"/><path d="M-7-30 8-34l13 9L7-20Z" fill="#74604e"/><rect x="-13" y="-12" width="12" height="14" fill="#f3dfb8"/><path d="M-13-12-1 2M-1-12-13 2" stroke="#b58f5a" stroke-width="1.6"/>`,
    stall: () =>
      `${shadow(18)}<rect x="-14" y="-10" width="28" height="10" fill="#c98f52"/><path d="M-13-10v-14M13-10v-14" stroke="#7a5129" stroke-width="2.5"/><path d="M-18-22h36l-4-9h-28Z" fill="#fff"/><path d="M-18-22h7l2-9h-5ZM-4-22h8l-1-9h-6ZM11-22h7l-4-9H9Z" fill="#ff6b4a"/><circle cx="-7" cy="-12" r="3" fill="#ffc531"/><circle cx="0" cy="-12" r="3" fill="#ff6b4a"/><circle cx="7" cy="-12" r="3" fill="#6bc97d"/>`,
    crane: () =>
      `${shadow(14)}<path d="M-8 0-3-40M8 0 3-40M-7-10H7M-5-22H5" stroke="#e08a2e" stroke-width="3" fill="none"/><path d="M-6-40H26" stroke="#e08a2e" stroke-width="4"/><path d="M22-40v16" stroke="#444" stroke-width="1.6"/><rect x="16" y="-24" width="12" height="9" fill="#5b4cf5"/>`,
    mill: () =>
      `${shadow(14)}<path d="M-9 0-6-30H6L9 0Z" fill="#fff6e6"/><path d="M0-30H6L9 0H2Z" fill="#e6d3b3"/><path d="M-8-29 0-39 8-29Z" fill="#c8553d"/><g class="mill" style="transform-origin:0 -28px"><path d="M0-28 18-32M0-28 4-10M0-28-18-24M0-28-4-46" stroke="#8a5d36" stroke-width="2"/><path d="M4-29 18-36v6ZM1-24 8-11H2ZM-4-27-18-20v-6ZM-1-32-8-45h6Z" fill="#fff" stroke="#c9b38f" stroke-width=".8"/></g>`,
    light: () =>
      `${shadow(13)}<path d="M-9 0-5-42H5L9 0Z" fill="#fff"/><path d="M-8-9-7-19H7L8-9ZM-6-29-5.4-38H5.4L6-29Z" fill="#f0445a"/><rect x="-7" y="-52" width="14" height="11" rx="2" fill="#ffd95e"/><path d="M-9-52 0-60 9-52Z" fill="#c8303f"/><path class="beam" d="M7-48 48-60v24Z" fill="#fff3b0" opacity=".5"/>`,
    ruin: k =>
      `${shadow(18)}<path d="M-15 0v-${26 + (k % 2) * 8}h7V0ZM8 0v-${32 - (k % 2) * 8}h7V0Z" fill="#cfc6df"/><path d="M-8 0v-26h-3V0ZM15 0v-30h-3V0Z" fill="#a89cc2"/><path d="M-18-28H18v-6H-18Z" fill="#e4ddf0"/><path d="M-12-6c3-4 1-8 4-12" stroke="#4f9f8a" stroke-width="2" fill="none"/>`,
    crystal: () => `${shadow(12)}<path d="M-3 0-9-16l6-14 6 14-1 16Z" fill="#8ef0e4"/><path d="M-3 0V-30L3-16 2 0Z" fill="#4fc9c6"/><path d="M5 0 3-9l6-11 5 11-3 9Z" fill="#c1a7ff"/><path d="M8 0V-20l6 11-3 9Z" fill="#8f73e6"/>`
  };
  const cloud = (x, y, s, o) =>
    `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}" class="cloud"><ellipse cx="0" cy="0" rx="26" ry="12" fill="#fff"/><circle cx="-10" cy="-7" r="11" fill="#fff"/><circle cx="7" cy="-10" r="13" fill="#fff"/></g>`;
  const wave = (x, y) => `<path d="M${x} ${y}q6-6 12 0t12 0" stroke="#fff" stroke-width="2.4" fill="none" opacity=".45" stroke-linecap="round"/>`;

  /* Schiff wächst mit dem Niveau: Ruderboot → Jolle → Kutter → Zweimaster → Marlens Forschungsschiff */
  F.shipSvg = function (lvl, size = 90, color) {
    const c = /^#[0-9a-f]{6}$/i.test(color || "") ? color : F.S ? F.S.color : "#5b4cf5";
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
      () => `${mast(28, 18)}${mast(50, 8)}${mast(72, 18)}${sail(30, 22, 14, 40, "#e9fffb")}${sail(30, 42, 15, 60, "#e9fffb")}${sail(52, 12, 16, 34, "#fff")}${sail(52, 36, 18, 60, "#fff")}${sail(74, 22, 13, 58, "#e9fffb")}<path d="M26 24 8 60H26Z" fill="${c}" opacity=".8"/>${hull(46, 20, "#24183d", "#17b890")}<g fill="#ffd95e"><circle cx="28" cy="69" r="2.6"/><circle cx="42" cy="69" r="2.6"/><circle cx="56" cy="69" r="2.6"/><circle cx="70" cy="69" r="2.6"/></g>${flag(28, 12)}${flag(50, 2)}${flag(72, 12)}`
    ][F.clamp(lvl, 0, 4)]();
    return `<svg class="ship" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="82" rx="${34 + lvl * 3}" ry="6" fill="#fff" opacity=".55"/>${v}</svg>`;
  };
  F.SHIPS = ["Ruderboot „Möwe“", "Jolle „Möwe II“", "Kutter „Rückenwind“", "Zweimaster „Fernweh“", "Forschungsschiff „Marlen“"];
  F.RANKS = ["Neu an Bord", "Leinen los", "Seefest", "Am Ruder", "Auf der Brücke"];

  /* Bauwerk des Bosses je Akt */
  const FORT = {
    A1: `<path d="M-42 0v-34h84V0Z" fill="#fff6e6"/><path d="M-50-32 0-62 50-32Z" fill="#ff6b4a"/><path d="M-8 0v-20h16V0Z" fill="#8a5d36"/><path d="M-32-24h12v10h-12ZM20-24h12v10H20Z" fill="#7ed3ea"/>`,
    A2: `<path d="M-46 0v-30h92V0Z" fill="#c9a06a"/><path d="M-46-30v-10h12v10h10v-10h12v10h24v-10h12v10h10v-10h12v10Z" fill="#b2874f"/><path d="M-10 0v-18a10 10 0 0 1 20 0V0Z" fill="#6b4524"/>`,
    B1: `<path d="M-50 0-34-40l22-14 34 6L50 0Z" fill="#7b8794"/><path d="M-50 0-34-40l22-14L-20 0Z" fill="#99a5b1"/><path d="M-9 0v-20a9 9 0 0 1 18 0V0Z" fill="#2f3a46"/>`,
    B2: `<path d="M-50 0v-32h100V0Z" fill="#f6ead2"/><path d="M-56-30 0-58 56-30Z" fill="#17917b"/><g fill="#d9c6a0"><rect x="-42" y="-30" width="8" height="30"/><rect x="-24" y="-30" width="8" height="30"/><rect x="16" y="-30" width="8" height="30"/><rect x="34" y="-30" width="8" height="30"/></g><path d="M-9 0v-20H9V0Z" fill="#7a5129"/>`,
    C1: `<path d="M-52 0v-12h104V0Z" fill="#b8accf"/><path d="M-42-12v-14h84v14Z" fill="#cbc0df"/><path d="M-30-26v-16h60v16Z" fill="#e1d8f0"/><path d="M-10 0v-26a10 10 0 0 1 20 0V0Z" fill="#4a3f78"/><path d="M0-62l8 12-8 10-8-10Z" fill="#8ef0e4"/>`
  };

  /* Glatte geschlossene/offene Kurve durch Punkte (Catmull-Rom → Bézier) */
  function smooth(p, closed) {
    const n = p.length,
      at = i => (closed ? p[(i + n) % n] : p[F.clamp(i, 0, n - 1)]);
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const a = at(i - 1),
        b = at(i),
        c = at(i + 1),
        e = at(i + 2);
      d += `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
    }
    return d + (closed ? "Z" : "");
  }
  function coast(H, inset, r, y0, y1) {
    const L = [],
      R = [],
      n = Math.max(3, Math.round((y1 - y0) / 80));
    for (let i = 0; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / n,
        end = i === 0 || i === n ? 62 : 0;
      L.push([10 + inset + end + r() * 14, y]);
      R.push([W - 10 - inset - end - r() * 14, y]);
    }
    return smooth([[W / 2, y0 - 26 + inset * 0.6], ...R, [W / 2, y1 + 24 - inset * 0.6], ...L.reverse()], true);
  }
  const pct = (x, y, H) => `left:${((x / W) * 100).toFixed(2)}%;top:${((y / H) * 100).toFixed(2)}%`;
  const unitIcon = u => (u.kind === "r" && u.listen ? KIC.l : KIC[u.kind]);
  F.unitIcon = unitIcon;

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
    const pos = units.map((_, i) => [W / 2 + 74 * Math.sin(i * 0.95 + ph), H - BOTTOM - 28 - i * STEP]);
    const boss = [W / 2, TOP - 62],
      dock = [W / 2, H - 52];
    const seed = F.hash("coast:" + st.id);
    const y0 = 58,
      y1 = H - 74;
    let art = "";
    units.forEach((u, i) => {
      const [x, y] = pos[i],
        us = F.uState(u.key),
        op = F.unitOpen(u);
      const right = x < W / 2; // Beschriftung rechts → freie Fläche links
      const dx = right ? 44 : W - 44,
        kind = T.deco[Math.floor(r() * T.deco.length)],
        k = Math.floor(r() * 9);
      art += `<g transform="translate(${dx} ${y + 20})" class="deco ${us.st ? "" : "raw"}">${DECO[kind](k)}</g>`;
      if (us.st >= 2) art += `<g transform="translate(${right ? dx + 20 : dx - 22} ${y + 34}) scale(.6)">${DECO.bush()}</g>`;
      if (us.st >= 3) art += `<g transform="translate(${dx + 2} ${y + 40})"><circle r="3" fill="#ff8fc0"/><circle cx="8" cy="-3" r="3" fill="#ffd95e"/><circle cx="-8" cy="-2" r="3" fill="#fff"/></g>`;
      if (!op) art += cloud(dx + (right ? 6 : -6), y + 4, 1, 0.92);
    });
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
        return `<button class="mnode ${cls} ${next ? "next" : ""} ${u.optional ? "extra" : ""} ${x < W / 2 ? "lr" : "ll"}" data-u="${esc(u.key)}" style="${pct(x, y, H)}"><span class="mdot">${op ? unitIcon(u) : IC.lock}</span>${next ? `<span class="pin">${F.mascot("happy", 40)}</span>` : ""}<span class="mlab"><small>${u.optional ? "Extra · " : ""}${esc(u.kn)}${fail.includes(u.key) ? " · nochmal" : ""}</small><b>${esc(u.title)}</b>${us.st ? F.stars(us.st) : wn && seen ? `<em>${seen}/${wn.length} Wörter</em>` : ""}</span></button>`;
      })
      .join("");
    const pr = F.stageProgress(st);
    return `<div class="isle open ${won ? "won" : ""}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
        <path d="${coast(H, -5, F.rng(seed), y0, y1)}" fill="#fff" opacity=".35"/>
        <path d="${coast(H, 0, F.rng(seed), y0, y1)}" transform="translate(0 13)" fill="${T.cliff}"/>
        <path d="${coast(H, 0, F.rng(seed), y0, y1)}" fill="${T.sand}"/>
        <path d="${coast(H, 13, F.rng(seed), y0 + 12, y1 - 16)}" transform="translate(0 4)" fill="${T.grass2}"/>
        <path d="${coast(H, 13, F.rng(seed), y0 + 12, y1 - 16)}" fill="${T.grass}"/>
        <path d="${smooth([dock, ...pos, boss])}" stroke="${T.cliff}" stroke-width="17" fill="none" stroke-linecap="round" opacity=".35"/>
        <path d="${smooth([dock, ...pos, boss])}" stroke="${T.sand}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <g transform="translate(${W / 2} ${TOP - 72}) scale(1.05)">${FORT[st.lv]}${won ? `<path d="M34-34v-34" stroke="#7a5129" stroke-width="3"/><path d="M34-68l24 7-24 8Z" fill="${esc(S.color)}"/>` : ""}</g>
        ${art}
        <path d="M${W / 2 - 13} ${H - 66}h26V${H - 14}h-26Z" fill="#b98450"/><path d="M${W / 2 - 13} ${H - 54}h26m-26 11h26m-26 11h26" stroke="#8a5d36" stroke-width="2"/>
      </svg>
      <button class="mboss ${won ? "won" : ready ? "ready" : "wait"}" data-boss="${esc(st.id)}" style="${pct(boss[0], boss[1] + 8, H)}">${F.bossFace(st.id, st.lv, won ? "sad" : "grim", 66)}<span class="blab"><b>${esc(F.bossName(st))}</b><small>${won ? (S.boss[st.id] === "frei" ? "übersprungen" : "besiegt") : ready ? "bereit zum Kampf" : `Zwischenboss · ${pr.d}/${pr.n}`}</small></span></button>
      ${nodes}
      <div class="signpost" style="${pct(W / 2, H - 92, H)}"><button data-tog="${esc(st.id)}" aria-expanded="true"><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></button></div>
    </div>`;
  }
  function isleSmall(st) {
    const T = THEME[st.lv],
      unl = F.stageUnlocked(st),
      won = F.stageWon(st),
      pr = F.stageProgress(st),
      story = St().stages[st.id] || {};
    const H = 176,
      r = F.rng(F.hash("isle:" + st.id));
    const d = [];
    for (let i = 0; i < 5; i++) d.push(`<g transform="translate(${70 + i * 54} ${92 + (i % 2) * 16}) scale(.82)" class="deco ${won || i / 5 < pr.p ? "" : "raw"}">${DECO[T.deco[Math.floor(r() * T.deco.length)]](i)}</g>`);
    return `<div class="isle small ${won ? "won" : ""} ${unl ? "" : "fog"}" data-st="${esc(st.id)}" style="aspect-ratio:${W}/${H}">
      <svg class="isle-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <ellipse cx="180" cy="104" rx="158" ry="50" fill="#fff" opacity=".35"/><ellipse cx="180" cy="112" rx="150" ry="44" fill="${T.cliff}"/><ellipse cx="180" cy="101" rx="150" ry="44" fill="${T.sand}"/><ellipse cx="180" cy="97" rx="134" ry="35" fill="${T.grass}"/>${d.join("")}
      ${won ? `<path d="M180 80V36" stroke="#7a5129" stroke-width="3"/><path d="M180 36l28 8-28 9Z" fill="${esc(F.S.color)}"/>` : ""}
      ${unl ? "" : [40, 105, 175, 245, 312].map((x, i) => cloud(x, 88 + (i % 2) * 22, 1.7, 0.93)).join("")}</svg>
      <button class="isle-tag" data-tog="${esc(st.id)}" aria-expanded="false"><span class="itn">${won ? IC.ok : unl ? esc(st.id.split(".")[1]) : IC.lock}</span><span><small>Stufe ${esc(st.id)} · ${esc(st.title)}</small><b>${esc(story.island || st.title)}</b></span><em class="num">${pr.d}/${pr.n}</em></button></div>`;
  }
  function endIsle(lv) {
    const S = F.S,
      T = THEME[lv],
      won = !!S.endboss[lv],
      ready = F.endbossReady(lv),
      goal = F.LV[S.goal.level] === lv;
    return `<div class="isle end ${won ? "won" : ready ? "ready" : "wait"}" style="aspect-ratio:${W}/250">
      <svg class="isle-bg" viewBox="0 0 ${W} 250" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="180" cy="190" rx="150" ry="44" fill="#fff" opacity=".35"/><path d="M30 186C34 128 92 92 180 92s146 36 150 94c-30 44-270 44-300 0Z" fill="${T.cliff}"/><path d="M30 172C36 116 94 80 180 80s144 36 150 92c-30 42-270 42-300 0Z" fill="${T.sand}"/><path d="M48 164C56 116 104 90 180 90s124 26 132 74c-26 34-238 34-264 0Z" fill="${T.grass}"/>
      <g transform="translate(74 168)">${DECO[T.deco[0]](0)}</g><g transform="translate(276 176)">${DECO[T.deco[2]](1)}</g><g transform="translate(180 178) scale(1.9)">${FORT[lv]}</g>${goal ? `<g transform="translate(306 156)"><path d="M0 0v-60" stroke="#7a5129" stroke-width="4"/><path d="M0-60h38l-10 11 10 11H0Z" fill="#ffc531"/><path d="M0-60h13v11h13v11H13v-11H0Z" fill="#24183d" opacity=".85"/></g>` : ""}</svg>
      <button class="mboss end ${won ? "won" : ready ? "ready" : "wait"}" id="goEnd" style="left:50%;top:40%">${F.bossFace("end:" + lv, lv, won ? "sad" : "grim", 84, true)}<span class="blab"><b>${esc(F.endName(lv))}</b><small>Endboss ${lv}${goal ? " · dein Ziel" : ""}${won ? " · besiegt" : ready ? " · bereit" : ""}</small></span></button></div>`;
  }

  /* Karte eines Niveaus: unten legt man an, oben wartet der Endboss */
  F.worldMap = function (lv, openIds, nextKey) {
    const T = THEME[lv],
      li = F.LV.indexOf(lv),
      act = St().acts[lv] || {};
    const sts = F.stagesOf(lv);
    const locked = li > F.S.maxLevel;
    const cur = sts.find(s => !F.stageWon(s)) || sts[sts.length - 1];
    const sea = shipHere =>
      `<div class="sealane"><svg viewBox="0 0 360 86" preserveAspectRatio="none" aria-hidden="true">${wave(40, 24)}${wave(280, 60)}${wave(236, 18)}${wave(70, 66)}<path d="M180 0C150 30 212 52 180 86" stroke="#fff" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none" opacity=".8"/></svg>${shipHere ? `<span class="shipat">${F.shipSvg(Math.min(li, F.S.maxLevel), 92)}</span>` : ""}</div>`;
    let h = "";
    if (!locked) h += endIsle(lv);
    for (let i = sts.length - 1; i >= 0; i--) {
      const st = sts[i];
      if (!locked) h += sea(i === sts.length - 1 && F.endbossReady(lv));
      h += openIds[st.id] && F.stageUnlocked(st) ? isleOpen(st, nextKey) : isleSmall(st);
      if (!locked && st === cur && li === F.S.maxLevel && !F.endbossReady(lv)) h += `<div class="sealane low"><span class="shipat">${F.shipSvg(li, 92)}</span></div>`;
    }
    return `<div class="map act-${lv} ${locked ? "maplock" : ""}" style="--sea:${T.sea};--sea2:${T.sea2}"><div class="maphead"><span class="lbl">Akt ${li + 1} · ${lv} ${F.LVN[lv]}</span><b>${esc(act.title || lv)}</b></div>${h}</div>`;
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
      return `<g transform="translate(${x} ${y})"><ellipse cy="12" rx="72" ry="27" fill="${T.cliff}"/><ellipse cy="4" rx="72" ry="27" fill="${T.sand}"/><ellipse cy="1" rx="60" ry="20" fill="${T.grass}"/><g transform="translate(-34 4) scale(.7)">${DECO[T.deco[0]](0)}</g><g transform="translate(34 6) scale(.7)">${DECO[T.deco[3]](1)}</g><g transform="translate(0 0) scale(.5)">${FORT[lv]}</g>${lock ? cloud(-34, 0, 1.3, 0.9) + cloud(26, 6, 1.3, 0.9) + cloud(0, -16, 1.2, 0.9) : ""}${F.LV[S.goal.level] === lv ? `<path d="M56-2v-44" stroke="#7a5129" stroke-width="3"/><path d="M56-46h26l-7 8 7 8H56Z" fill="#ffc531"/>` : ""}</g>`;
    }).join("");
    const btn = F.LV.map((lv, i) => {
      const [x, y] = P[i];
      const pc = Math.round(F.levelProgress2(lv) * 100);
      return `<button class="ovl ${i > S.maxLevel ? "lock" : ""}" data-lv="${i}" style="${pct(x, y + 46, H)}"><b>${lv}</b> ${esc((St().acts[lv] || {}).title || "")}<small>${i > S.maxLevel ? "noch im Nebel" : pc + " %"}${S.goal.level === i ? " · Ziel" : ""}</small></button>`;
    }).join("");
    const [sx, sy] = P[S.maxLevel];
    return `<div class="overview" style="aspect-ratio:360/${H}"><svg viewBox="0 0 360 ${H}" aria-hidden="true"><rect width="360" height="${H}" rx="22" fill="#8fd6e8"/><path d="${smooth(P)}" stroke="#fff" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round" fill="none"/>${isles}${wave(300, 90)}${wave(30, 200)}${wave(310, 420)}${wave(24, 470)}</svg>${btn}<span class="ovship" style="${pct(sx + (S.maxLevel % 2 ? -96 : 100), sy - 6, H)}">${F.shipSvg(S.maxLevel, 70)}</span></div>`;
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
  const PEOPLE_BG = "#2d9cdb";
  function portrait(who, size) {
    const p = St().people[who];
    if (who === "ich" || !p) return F.mascot("happy", size);
    return F.face(p.av || F.avFromSeed("npc:" + who), p.color || PEOPLE_BG, p.mood || "calm", size, { shirt: p.shirt || "#24183d", hat: p.hat || 0 });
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
        `<div class="scene">${item && i === 0 ? `<div class="found">${F.itemSvg(item[0], 72)}<span><small>Fundstück</small><b>${esc(item[1])}</b><small>Neue Seite im Logbuch</small></span></div>` : ""}<div class="scene-top" style="--sea:${THEME[F.LV[F.S.maxLevel]].sea}">${F.shipSvg(F.S.maxLevel, 74)}<span class="scene-face">${portrait(c[0], 104)}</span></div><span class="lbl">${esc(name(c[0]))}</span><p class="scene-t">${esc(c[1])}</p>${c[2] ? `<p class="scene-de small mute" id="scDe" hidden>${esc(c[2])}</p><div class="row center">${F.canSpeak() ? `<button class="btn ghost" id="scSay">${IC.sound} Anhören</button>` : ""}<button class="btn ghost" id="scTr">Übersetzung</button></div>` : ""}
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
    compass: '<circle cx="32" cy="32" r="22" fill="#ffc531" stroke="#c98a00" stroke-width="3"/><circle cx="32" cy="32" r="16" fill="#fff"/><path d="M32 19l5 13-5 13-5-13Z" fill="#24183d"/><path d="M32 19l5 13H27Z" fill="#f0445a"/>',
    key: '<circle cx="22" cy="24" r="11" fill="none" stroke="#e5a800" stroke-width="6"/><path d="M30 32l22 20m-8-8 6-6m-13 0 5-5" stroke="#e5a800" stroke-width="6" stroke-linecap="round"/>',
    lamp: '<path d="M22 14h20l5 30H17Z" fill="#fff3b0" stroke="#7a5129" stroke-width="3"/><path d="M18 14h28M14 46h36M32 6v8" stroke="#7a5129" stroke-width="5" stroke-linecap="round"/><path d="M32 22c6 8 6 14 0 16-6-2-6-8 0-16Z" fill="#ff6b4a"/>',
    letter: '<rect x="8" y="16" width="48" height="34" rx="4" fill="#fff" stroke="#c9b38f" stroke-width="3"/><path d="M9 18l23 19 23-19" fill="none" stroke="#c9b38f" stroke-width="3"/><circle cx="32" cy="36" r="6" fill="#f0445a"/>',
    glass: '<path d="M10 40 40 14l12 13-30 24Z" fill="#5b4cf5"/><path d="M40 14l5-4 12 13-5 4Z" fill="#ffc531"/><path d="M10 40l12 11-6 4-10-10Z" fill="#ffc531"/>',
    shell: '<path d="M32 10c20 6 24 26 18 40H14C8 36 12 16 32 10Z" fill="#ffb9a8" stroke="#d9705a" stroke-width="2.5"/><path d="M32 12v38M32 12 20 50M32 12l12 38" stroke="#d9705a" stroke-width="2"/>',
    coin: '<circle cx="32" cy="32" r="21" fill="#ffc531" stroke="#c98a00" stroke-width="3"/><path d="M20 36c4-8 8-8 12-4s8 4 12-4" stroke="#c98a00" stroke-width="4" fill="none" stroke-linecap="round"/>',
    photo: '<rect x="12" y="10" width="40" height="44" rx="3" fill="#fff" stroke="#c9b38f" stroke-width="2.5"/><rect x="17" y="15" width="30" height="26" fill="#7ed3ea"/><path d="M17 41l10-13 8 8 5-5 7 10Z" fill="#4fae5f"/>',
    tape: '<rect x="8" y="16" width="48" height="32" rx="5" fill="#24183d"/><circle cx="23" cy="31" r="7" fill="#fff"/><circle cx="41" cy="31" r="7" fill="#fff"/><circle cx="23" cy="31" r="2.5" fill="#24183d"/><circle cx="41" cy="31" r="2.5" fill="#24183d"/><path d="M20 48l3-6h18l3 6" fill="#ffc531"/>',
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
