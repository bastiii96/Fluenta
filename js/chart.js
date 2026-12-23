/* Fluenta – Zeichenwerkstatt: Signalflaggen, Inselformen und Bauwerke im Stil einer Seekarte.
   Alles eigener SVG-Code. Farben wie auf Admiralitätskarten: Land sandgelb, Flachwasser blau, Notizen magenta. */
"use strict";
(function (F) {
  const INK = "#14283a";
  F.INK = INK;

  /* ---------- Signalflaggen (Internationales Flaggenalphabet, 40 × 30) ----------
     Sie ersetzen Symbole: W = Wortschatz, G = Grammatik, L = Lesen, H = Hören … und F = Fluenta. */
  const R = "#c8321f",
    B = "#1c4f8c",
    Y = "#f2b705",
    N = "#fff",
    K = "#14283a";
  const r = (x, y, w, h, c) => `<path d="M${x} ${y}h${w}v${h}h-${w}Z" fill="${c}"/>`;
  const full = c => r(0, 0, 40, 30, c);
  const FLAGS = {
    A: () => `<path d="M0 0h18v30H0Z" fill="${N}"/><path d="M18 0h22l-9 15 9 15H18Z" fill="${B}"/>`,
    B: () => `<path d="M0 0h40l-9 15 9 15H0Z" fill="${R}"/>`,
    C: () => full(B) + r(0, 6, 40, 18, N) + r(0, 12, 40, 6, R),
    D: () => full(Y) + r(0, 7.5, 40, 15, B),
    E: () => full(R) + r(0, 0, 40, 15, B),
    F: () => full(N) + `<path d="M20 1 39 15 20 29 1 15Z" fill="${R}"/>`,
    G: () => full(Y) + r(6.7, 0, 6.7, 30, B) + r(20, 0, 6.7, 30, B) + r(33.4, 0, 6.6, 30, B),
    H: () => full(R) + r(0, 0, 20, 30, N),
    K: () => full(B) + r(0, 0, 20, 30, Y),
    L: () => full(Y) + r(20, 0, 20, 15, K) + r(0, 15, 20, 15, K),
    P: () => full(B) + r(12, 9, 16, 12, N),
    R: () => full(R) + r(0, 11, 40, 8, Y) + r(16, 0, 8, 30, Y),
    S: () => full(N) + r(11, 8, 18, 14, B),
    T: () => full(N) + r(0, 0, 13.3, 30, R) + r(26.7, 0, 13.3, 30, B),
    U: () => full(N) + r(0, 0, 20, 15, R) + r(20, 15, 20, 15, R),
    V: () => full(N) + `<path d="M0 0h7l13 10L33 0h7v5L27 15l13 10v5h-7L20 20 7 30H0v-5l13-10L0 5Z" fill="${R}"/>`,
    W: () => full(B) + r(7, 5.5, 26, 19, N) + r(14, 11, 12, 8, R),
    X: () => full(N) + r(0, 11, 40, 8, B) + r(16, 0, 8, 30, B),
    Z: () => `<path d="M0 0 20 15 0 30Z" fill="${K}"/><path d="M0 0h40L20 15Z" fill="${Y}"/><path d="M40 0v30L20 15Z" fill="${B}"/><path d="M0 30h40L20 15Z" fill="${R}"/>`
  };
  F.flag = (k, w = 40, cls = "") =>
    `<svg class="flag ${cls}" width="${w}" height="${w * 0.75}" viewBox="-1 -1 42 32" aria-hidden="true">${(FLAGS[k] || FLAGS.F)()}<path d="${k === "A" || k === "B" ? "M0 0h40l-9 15 9 15H0Z" : "M0 0h40v30H0Z"}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  /* Flagge am Mast für Einheiten: gehisst, sobald sie offen ist; Sterne ziehen sie höher */
  F.unitFlag = u => (u.kind === "g" ? "G" : u.kind === "v" ? "W" : u.listen ? "H" : "L");
  F.mastFlag = (k, st, open) => {
    const y = open ? 4 + (3 - Math.min(3, st)) * 5 : 0;
    return `<svg class="mast" viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="15" cy="55" rx="11" ry="3.6" fill="${INK}" opacity=".22"/><path d="M15 55V3" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="15" cy="3" r="2.6" fill="${Y}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="15" cy="54" rx="7" ry="3" fill="${open ? "#fff" : "#d5dbdc"}" stroke="${INK}" stroke-width="1.6"/>${open ? `<g class="cloth" transform="translate(16 ${y})">${(FLAGS[k] || FLAGS.F)()}<path d="M0 0h40v30H0Z" fill="none" stroke="${INK}" stroke-width="1.6"/></g>` : `<path d="M15 45c5 1 6 3 5 7" stroke="${INK}" stroke-width="2" fill="none"/>`}</svg>`;
  };

  /* ---------- Kurven ---------- */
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
  F.smooth = smooth;

  /* ---------- Inselformen ----------
     Abstand der Küste vom linken und rechten Rand (Karte 360 breit) von oben nach unten, neun Stützstellen.
     Jede Insel hat ihre eigene Form; der Weg folgt der Landmitte. x = Zusätze: Lagune, Vorinseln, Riff. */
  const SHAPE = {
    "A1.1": { l: [70, 22, 14, 40, 78, 60, 24, 30, 90], r: [90, 60, 30, 18, 16, 24, 50, 66, 80], x: ["isl", 26, 0.47] },
    "A1.2": { l: [100, 58, 30, 16, 14, 26, 44, 40, 96], r: [60, 20, 26, 62, 92, 70, 28, 18, 84], x: ["isl", 332, 0.43] },
    "A1.3": { l: [80, 30, 48, 20, 46, 16, 42, 20, 80], r: [80, 44, 18, 48, 20, 46, 16, 40, 90], x: ["reef", 340, 0.32] },
    "A1.4": { l: [120, 92, 60, 30, 16, 18, 30, 50, 110], r: [110, 70, 40, 22, 28, 56, 82, 60, 90], x: ["reef", 330, 0.74] },
    "A1.5": { l: [60, 16, 14, 34, 84, 100, 72, 22, 70], r: [100, 70, 46, 22, 14, 16, 24, 40, 100], x: ["isl", 40, 0.62] },
    "A1.6": { l: [90, 40, 16, 30, 70, 66, 26, 14, 80], r: [90, 40, 16, 30, 70, 66, 26, 14, 80], x: ["lake", 180, 0.3] },
    "A2.1": { l: [120, 84, 34, 18, 44, 74, 62, 24, 90], r: [70, 24, 20, 58, 72, 34, 16, 34, 110], x: ["isl", 330, 0.42] },
    "A2.2": { l: [76, 24, 14, 14, 20, 26, 16, 20, 84], r: [84, 28, 20, 14, 20, 16, 14, 26, 84], x: ["lake", 268, 0.45] },
    "A2.3": { l: [60, 18, 40, 86, 96, 64, 26, 16, 70], r: [110, 74, 36, 16, 14, 26, 58, 74, 110], x: ["reef", 34, 0.45] },
    "A2.4": { l: [110, 62, 28, 14, 18, 40, 70, 78, 120], r: [80, 34, 14, 24, 52, 66, 40, 16, 70], x: ["isl", 336, 0.56] },
    "A2.5": { l: [96, 50, 22, 18, 40, 22, 18, 50, 110], r: [96, 50, 22, 18, 40, 22, 18, 50, 110], x: ["lake", 100, 0.36] },
    "A2.6": { l: [64, 20, 16, 50, 98, 92, 40, 16, 74], r: [84, 40, 20, 16, 20, 30, 24, 40, 96], x: ["isl", 44, 0.55] },
    "B1.1": { l: [130, 100, 70, 44, 20, 16, 30, 26, 80], r: [70, 26, 16, 32, 66, 88, 70, 40, 100], x: ["reef", 326, 0.62] },
    "B1.2": { l: [70, 24, 30, 74, 60, 18, 16, 46, 110], r: [110, 78, 34, 18, 30, 72, 80, 36, 80], x: ["isl", 332, 0.7] },
    "B1.3": { l: [60, 14, 22, 70, 104, 84, 28, 14, 66], r: [60, 14, 22, 70, 104, 84, 28, 14, 66], x: ["reef", 36, 0.5] },
    "B1.4": { l: [100, 60, 80, 40, 72, 30, 64, 26, 100], r: [80, 50, 24, 60, 26, 70, 30, 60, 90], x: ["reef", 332, 0.34] },
    "B1.5": { l: [120, 70, 26, 14, 24, 62, 88, 60, 100], r: [90, 60, 44, 40, 24, 14, 16, 30, 90], x: ["isl", 34, 0.76] },
    "B1.6": { l: [150, 130, 96, 60, 34, 18, 14, 24, 84], r: [120, 84, 52, 30, 18, 20, 38, 60, 100], x: ["reef", 52, 0.22] },
    "B2.1": { l: [56, 14, 14, 14, 56, 56, 14, 14, 70], r: [90, 50, 18, 30, 16, 14, 34, 20, 76], x: ["isl", 28, 0.5] },
    "B2.2": { l: [110, 60, 28, 16, 14, 16, 28, 60, 120], r: [110, 60, 28, 16, 14, 16, 28, 60, 120], x: ["lake", 262, 0.42] },
    "B2.3": { l: [60, 16, 34, 92, 40, 14, 36, 86, 100], r: [110, 70, 24, 14, 42, 94, 50, 16, 60], x: ["reef", 338, 0.58] },
    "B2.4": { l: [70, 40, 40, 16, 16, 40, 40, 16, 70], r: [70, 16, 16, 44, 44, 16, 16, 44, 90], x: ["isl", 336, 0.36] },
    "B2.5": { l: [130, 96, 56, 22, 14, 20, 44, 30, 90], r: [130, 90, 60, 40, 34, 20, 14, 26, 90], x: ["lake", 110, 0.55] },
    "B2.6": { l: [80, 26, 18, 18, 60, 80, 60, 20, 80], r: [80, 26, 60, 80, 60, 18, 18, 26, 80], x: ["reef", 30, 0.55] },
    "C1.1": { l: [90, 70, 36, 60, 24, 58, 20, 54, 110], r: [100, 40, 66, 24, 58, 20, 60, 30, 90], x: ["reef", 336, 0.45] },
    "C1.2": { l: [60, 18, 14, 44, 90, 60, 16, 26, 96], r: [96, 56, 80, 50, 16, 14, 48, 70, 100], x: ["lake", 246, 0.62] },
    "C1.3": { l: [100, 34, 20, 34, 20, 34, 20, 34, 100], r: [100, 34, 20, 34, 20, 34, 20, 34, 100], x: ["isl", 332, 0.5] },
    "C1.4": { l: [120, 74, 30, 14, 30, 60, 40, 18, 80], r: [70, 20, 14, 36, 74, 50, 18, 30, 100], x: ["lake", 96, 0.3] },
    "C1.5": { l: [150, 126, 104, 74, 40, 20, 26, 54, 110], r: [140, 110, 70, 34, 16, 22, 50, 70, 110], x: ["reef", 54, 0.3] },
    "C1.6": { l: [70, 22, 50, 84, 70, 34, 14, 24, 90], r: [70, 22, 14, 34, 60, 84, 62, 24, 90], x: ["lake", 236, 0.28] }
  };
  /* Küste einer Insel: {d(inset), mid(y), half(y), extra} für Kartenhöhe H zwischen y0 und y1 */
  F.isleShape = function (id, y0, y1) {
    const o = SHAPE[id] || SHAPE["A1.1"],
      // Buchten kräftig ausformen, aber immer genug Land für den Weg lassen
      f = o.l.map((l, i) => Math.min(1.45, 196 / Math.max(1, l + o.r[i]))),
      s = { l: o.l.map((v, i) => 6 + v * f[i]), r: o.r.map((v, i) => 6 + v * f[i]), x: o.x },
      W = 360,
      rnd = F.rng(F.hash("kueste:" + id));
    const n = 8,
      ys = i => y0 + ((y1 - y0) * i) / n;
    const at = (a, y) => {
      const t = F.clamp((y - y0) / (y1 - y0), 0, 1) * n,
        i = Math.min(n - 1, Math.floor(t)),
        k = t - i;
      const u = k * k * (3 - 2 * k);
      return a[i] * (1 - u) + a[i + 1] * u;
    };
    // kleine Buchten zwischen den Stützstellen, damit die Küste gezeichnet statt gerechnet wirkt
    const steps = Math.max(n * 2, Math.round((y1 - y0) / 26));
    const jl = [],
      jr = [];
    for (let i = 0; i <= steps; i++) {
      jl.push((rnd() - 0.5) * 13);
      jr.push((rnd() - 0.5) * 13);
    }
    const d = (inset = 0) => {
      const L = [],
        Rr = [];
      for (let i = 0; i <= steps; i++) {
        const y = y0 + inset + ((y1 - y0 - 2 * inset) * i) / steps;
        L.push([at(s.l, y) + inset + jl[i], y]);
        Rr.push([W - at(s.r, y) - inset + jr[i], y]);
      }
      const tl = L[0],
        tr = Rr[0],
        bl = L[steps],
        br = Rr[steps];
      return smooth([[(tl[0] * 2 + tr[0]) / 3, y0 - 13 + inset], [(tl[0] + tr[0] * 2) / 3, y0 - 17 + inset], ...Rr, [(bl[0] + br[0] * 2) / 3, y1 + 15 - inset], [(bl[0] * 2 + br[0]) / 3, y1 + 11 - inset], ...L.reverse()], true);
    };
    return { d, ys, mid: y => (at(s.l, y) + W - at(s.r, y)) / 2, half: y => (W - at(s.r, y) - at(s.l, y)) / 2, x: s.x };
  };
  /* Umriss in der Übersicht: dieselbe Insel, von oben gesehen und klein */
  F.isleBlob = function (id, cx, cy, rx, ry, inset = 0) {
    const s = SHAPE[id] || SHAPE["A1.1"],
      p = [];
    const all = [...s.l, ...s.r.slice().reverse()];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.3,
        k = 1.14 - all[i] / 260;
      p.push([cx + Math.cos(a) * (rx * k - inset), cy + Math.sin(a) * (ry * k - inset * 0.7)]);
    }
    return smooth(p, true);
  };
  F.islet = (x, y, s, land) =>
    `<path d="${smooth([[x - 13 * s, y], [x - 6 * s, y - 9 * s], [x + 5 * s, y - 7 * s], [x + 13 * s, y + 2 * s], [x + 4 * s, y + 9 * s], [x - 8 * s, y + 7 * s]], true)}" fill="${land}" stroke="${INK}" stroke-width="1.4"/>`;
  F.reef = (x, y) =>
    `<g stroke="${INK}" stroke-width="1.5" stroke-linecap="round">${[[0, 0], [12, 7], [-10, 9], [3, 18], [14, 22], [-7, 24]].map(([a, b]) => `<path d="M${x + a - 3} ${y + b}h6M${x + a} ${y + b - 3}v6"/>`).join("")}</g><path d="${smooth([[x - 20, y + 8], [x - 4, y - 11], [x + 20, y - 2], [x + 25, y + 22], [x + 4, y + 34], [x - 17, y + 28]], true)}" fill="none" stroke="${INK}" stroke-width="1.2" stroke-dasharray="1.5 4" stroke-linecap="round"/>`;

  /* ---------- Bauwerke: auf jeder Insel eins, das zu ihrem Namen passt (Fußpunkt in der Mitte, ca. 110 × 80) ---------- */
  const W1 = "#fbfaf4",
    W2 = "#dfe3dc",
    RD = "#c8321f",
    RD2 = "#9e2414",
    BR = "#8d6239",
    BR2 = "#66431f",
    ST = "#a9b3b8",
    ST2 = "#7f8c94",
    GR = "#3f7d5a",
    BL = "#2c669f";
  const p = (d, f, o = "") => `<path d="${d}" fill="${f}" ${o}/>`;
  const win = (...a) => a.map(([x, y, w = 6, h = 8]) => p(`M${x} ${y}h${w}v${h}h-${w}Z`, "#f2c94c")).join("");
  const line = (d, w = 2, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const tower = (h, w, w2) => p(`M${-w} 0 ${-w2} ${-h}H${w2}L${w} 0Z`, W1);
  const LM = {
    "A1.1": () => p("M-52 0v-26h40V0Z", W1) + p("M-57-25-32-44-7-25Z", RD) + p("M-12 0v-40h30V0Z", W2) + p("M-16-39 3-56 22-39Z", BL) + win([-44, -18], [-28, -18], [0, -30]) + line("M36 0v-60M36-56l26 18M36-40h20", 3) + p("M50-38h12v10H50Z", BR),
    "A1.2": () => p("M-40 0v-34h72V0Z", W1) + p("M-46-33h84l-8-14h-68Z", BL) + p("M-46-33h12l2-14h-6ZM-22-33h12v-14h-11ZM2-33h12l-2-14H2ZM26-33h12l-8-14h-6Z", W1) + p("M-6 0v-20H8V0Z", BR) + win([-32, -24, 18, 14], [16, -24, 10, 14]) + line("M46 0v-34M40-34h12M44-44c4-4-2-6 2-10", 2),
    "A1.3": () => p("M-56 0v-8h112v8Z", ST) + p("M-44-8v-8h88v8Z", W2) + p("M-32-16v-8h64v8Z", ST) + p("M-24-24v-18h48v18Z", BR) + p("M-30-42h60l-7-13h-46Z", RD) + p("M-14-42h9v-13h-8ZM6-42h9l-2-13H6Z", W1) + `<circle cx="-12" cy="-29" r="4" fill="#f2b705"/><circle cx="0" cy="-29" r="4" fill="${RD}"/><circle cx="12" cy="-29" r="4" fill="${GR}"/>`,
    "A1.4": () => p("M-46 0-30-14h56L46 0Z", ST) + `<g transform="translate(0 -13)">${tower(50, 13, 8)}${p("M-12-12-10.5-24h21L12-12Z", RD)}${p("M-9-36-8.2-46H8.2L9-36Z", RD)}${p("M-9-50h18v-12H-9Z", "#f2c94c")}${p("M-12-62 0-74 12-62Z", INK)}${line("M-13-50h26", 3)}</g>`,
    "A1.5": () => p("M-44 0v-22h34V0Z", W1) + p("M-48-21-27-40-6-21Z", GR) + p("M-32 0v-14h9V0Z", BR) + p("M6-6h48l-9 12H16Z", RD) + line("M28-6v-34", 2.5) + p("M30-38c14 8 16 18 14 28H30Z", W1) + line("M-56 4c6-4 10 0 16-2", 1.5),
    "A1.6": () => p("M-50 0v-46h24V0ZM26 0v-46h24V0Z", ST) + p("M-54-46h32v-9h-7v5h-6v-5h-6v5h-6v-5h-7ZM22-46h32v-9h-7v5h-6v-5h-6v5h-6v-5h-7Z", ST2) + p("M-26-34h52v-9h-52Z", W2) + line("M-20-34v16M-10-34v16M0-34v16M10-34v16M20-34v16M-26-24h52", 2) + win([-41, -34], [35, -34]),
    "A2.1": () => p("M-50 0-34-30-14-44 2-34 18-48 40-22 50 0Z", ST) + p("M-34-30-14-44-20 0h-30Z", W2) + line("M-22-52q5-6 9 0q5-6 9 0M12-58q5-6 9 0q5-6 9 0M-46-44q4-5 7 0q4-5 7 0", 2) + p("M-8 0v-14H8V0Z", BR) + p("M-12-13 0-23 12-13Z", RD),
    "A2.2": () => [-40, 0, 40].map(x => line(`M${x} 0v-14`, 4, BR2) + `<circle cx="${x}" cy="-28" r="17" fill="${GR}"/><circle cx="${x - 7}" cy="-32" r="3.4" fill="${RD}"/><circle cx="${x + 6}" cy="-24" r="3.4" fill="${RD}"/><circle cx="${x + 3}" cy="-38" r="3.4" fill="${RD}"/>`).join("") + p("M-24 0v-9h12v9ZM14 0v-9h12v9Z", BR),
    "A2.3": () => p("M-54 0-34-30-14 0Z", W1) + p("M-20 0 6-42 32 0Z", W1) + p("M6-42 32 0H12Z", W2) + p("M-34-30-14 0h-14Z", W2) + p("M28 0v-24h26V0Z", BR) + p("M24-23 41-38 58-23Z", BR2),
    "A2.4": () => p("M-16 0-11-46h22L16 0Z", W1) + p("M-14-45 0-62 14-45Z", RD) + p("M-5 0v-15H5V0Z", BR) + `<g class="mill" style="transform-origin:0 -44px">${line("M0-44 30-60M0-44 16-14M0-44-30-28M0-44-16-74", 2.5, BR2)}${p("M6-51 30-64v9L9-43ZM5-37 20-15l-8 4L0-34ZM-6-37-30-24v-9l21-12ZM-5-51-20-73l8-4L0-54Z", W1)}</g>`,
    "A2.5": () => [-36, 0, 36].map((x, i) => p(`M${x - 13} 0c-4-10 0-${28 + i * 3} 13-${30 + i * 3}s17 20 13 ${30 + i * 3}Z`, "#e2a72e") + line(`M${x - 13}-9h26M${x - 11}-18h22`, 1.6) + `<ellipse cx="${x}" cy="-5" rx="4" ry="3.4" fill="${INK}"/>`).join("") + line("M-18-40q4-5 7 0M20-46q4-5 7 0M4-50q4-5 7 0", 1.8),
    "A2.6": () => line("M-50 0v-46M50 0v-46M-50-44Q0-20 50-44", 2.5) + [[-32, -36], [-11, -31], [11, -31], [32, -36]].map(([x, y], i) => p(`M${x - 6} ${y + 4}h12l-2 14h-8Z`, ["#f2c94c", RD, BL, "#f2c94c"][i]) + line(`M${x} ${y - 1}v5`, 2)).join("") + p("M-16 0v-10h32V0Z", BR),
    "B1.1": () => p("M-26 0v-28h40V0Z", W1) + p("M-31-27h50l-8-10h-34Z", ST2) + win([-18, -20], [-2, -20]) + line("M32 0v-66M22-54h20M32-66l14 7-14 7", 3) + `<circle cx="22" cy="-54" r="4" fill="${RD}"/><circle cx="42" cy="-54" r="4" fill="${INK}"/>` + line("M-52-44l9 10h-8l8 11", 3, "#f2b705"),
    "B1.2": () => p("M-54 0v-24h36V0Z", W1) + p("M-58-23h44l-8-14h-28Z", BL) + win([-46, -17], [-32, -17]) + p("M-8-4h66l-8 14H4Z", RD) + p("M4-4v-14h40v14Z", W1) + win([9, -14, 6, 6], [20, -14, 6, 6], [31, -14, 6, 6]) + p("M26-18v-14h9v14Z", INK),
    "B1.3": () => p("M-54 0v-44h18V0ZM36 0v-44h18V0Z", ST) + p("M-36 0v-32L0-26 36-32V0Z", BR) + line("M0-26V0M-36-16 0-10 36-16M-54-44h18M36-44h18", 2.5) + p("M-58-44h26v-8h-26ZM32-44h26v-8H32Z", ST2) + line("M-45-52v-14h12", 3),
    "B1.4": () => p("M-54-4c10 8 90 8 104-8l-8-14-90 6Z", BR) + line("M-36-20-22-64M4-24 18-58M-30-40l26 6M-46-14l84-6", 3.2, BR2) + p("M-22-62c10 2 16 12 14 24l-20-4Z", W2) + p("M22 2l10-16 12 6 8 12Z", ST),
    "B1.5": () => line("M0 0-12 0 0-70 12 0H0M-9-18H9M-7-32H7M-4-46H4M-9-18 7-32-4-46M9-18-7-32 4-46", 2.4) + line("M-12-76a17 17 0 0 0 0 20M12-76a17 17 0 0 1 0 20M-20-82a28 28 0 0 0 0 32M20-82a28 28 0 0 1 0 32", 2.4, "#a3195b") + p("M20 0v-20h32V0Z", W1) + p("M16-19 36-32 56-19Z", RD) + win([30, -14]),
    "B1.6": () => p("M-54 0-40-30-8-42 30-34 52 0Z", ST) + p("M-54 0-40-30-8-42-18 0Z", W2) + line("M8-38v-34M-3-61h22", 5) + line("M34-52q5-6 9 0q5-6 9 0", 2),
    "B2.1": () => line("M-44 0v-58h64M-44-58 20-46M-44-40h-10v14M10-56v20", 4, "#d68a1c") + p("M2-36h16v11H2Z", BL) + p("M-24 0v-14h22V0Z", RD) + p("M0 0v-14h22V0Z", GR) + p("M-14-14v-13H8v13Z", BL) + p("M28 0v-34h26V0Z", W1) + win([33, -28], [43, -28], [33, -14], [43, -14]),
    "B2.2": () => p("M-54 0v-6h108v6Z", ST) + p("M-46-6v-26h92v26Z", W2) + [-40, -24, -8, 8, 24].map(x => p(`M${x} -6v-26h8v26Z`, W1)).join("") + p("M-52-32 0-54 52-32Z", W1) + `<circle cx="0" cy="-41" r="5" fill="#f2b705"/>` + line("M0-54v-16", 2.5) + p("M0-70h16l-5 5 5 5H0Z", RD),
    "B2.3": () => line("M-56-14H56M-56-14Q0-74 56-14M-36-14v-16M-18-14v-27M0-14v-31M18-14v-27M36-14v-16", 3.4, ST2) + p("M-58 0v-20h12V0ZM46 0v-20h12V0Z", ST) + line("M-56-14H56", 5) + p("M-12-14v-10H6v10Z", RD) + `<circle cx="-7" cy="-13" r="3" fill="${INK}"/><circle cx="2" cy="-13" r="3" fill="${INK}"/>`,
    "B2.4": () => p("M-48 0v-36h62V0Z", "#b5513a") + p("M-48-36l15-12v12l16-12v12l16-12v12l15-12v12Z", ST2) + win([-40, -27, 9, 9], [-24, -27, 9, 9], [-8, -27, 9, 9]) + p("M22 0v-62h11V0Z", "#b5513a") + p("M-34 0v-12h24V0Z", W1) + line("M-31-8h18M-31-4h12", 1.4) + line("M28-68c6-5-2-8 6-13", 3, ST2),
    "B2.5": () => p("M-32 0v-24h64V0Z", W1) + p("M-28-24a28 28 0 0 1 56 0Z", ST) + p("M-2-52 6-51 14-24H4Z", INK) + line("M5-44 26-64", 6) + line("M-34-24h68", 3) + p("M-7 0v-14H7V0Z", BR) + line("M-46-58h6M-43-61v6M44-46h6M47-49v6M-24-70h5M-21.500-72.500v5", 1.8),
    "B2.6": () => p("M-52 0v-42h18V0ZM34 0v-42h18V0Z", W1) + p("M-56-42h26l-13-12ZM30-42h26l-13-12Z", INK) + line("M-34-30Q0-46 34-30M-34-2h68M-26 0v-32M-17 0v-34M-8 0v-37M8 0v-37M17 0v-34M26 0v-32", 2.6) + `<circle cx="0" cy="-20" r="8" fill="#f2b705"/>`,
    "C1.1": () => [[-40, 30, 13], [-14, 52, 16], [16, 40, 14], [40, 24, 11]].map(([x, h, w]) => p(`M${x - w} 0 ${x - w + 5}-${h}l${w - 2}-6 ${w - 3} 9 3 ${h - 3}Z`, ST)).join("") + line("M-56-10q14-7 28 0t28 0 28 0 26 0M-50-22q12-6 24 0t24 0 24 0", 3, "#fff"),
    "C1.2": () => p("M-54 0c0-36 22-56 54-56S54-36 54 0Z", ST2) + p("M-54 0c0-36 22-56 40-55-10 14-16 34-16 55Z", ST) + p("M-20 0c0-22 8-32 20-32S20-22 20 0Z", INK) + line("M-8-8a10 10 0 0 1 16 0M-13-14a17 17 0 0 1 26 0", 2.2, "#f2c94c"),
    "C1.3": () => p("M-54 0v-7h108v7Z", ST) + p("M-48-7v-38h96v38Z", W2) + p("M-42-7v-38h7v38ZM35-7v-38h7v38Z", W1) + [0, 1].map(j => [-30, -23, -16, -9, -2, 5, 12, 19].map((x, i) => p(`M${x} ${-10 - j * 17}v-${11 + ((i + j) % 3)}h6v${11 + ((i + j) % 3)}Z`, [RD, BL, GR, "#d68a1c"][(i + j * 2) % 4])).join("")).join("") + p("M-54-45h108l-10-10h-88Z", ST2),
    "C1.4": () => p("M-50 0v-28Q-50-62 0-62T50-28V0Z", "#cfe9e2") + line("M-50 0v-28Q-50-62 0-62T50-28V0M-25 0v-54M0 0v-62M25 0v-54M-50-22H50", 2.2) + line("M-12 0c0-14-6-18-12-22M12 0c0-18 6-20 12-28", 2.6, GR) + `<circle cx="-25" cy="-25" r="6" fill="#a3195b"/><circle cx="25" cy="-31" r="6" fill="#f2b705"/>`,
    "C1.5": () => p("M-50 0-34-18h62L50 0Z", ST2) + `<g transform="translate(0 -16)">${tower(48, 13, 9)}${p("M-11-14-9.500-30H9.500L11-14Z", INK)}${line("M-7-6 0-14-3-22", 1.6)}${p("M-9-48H9v-11H-9Z", "#e8732a")}${line("M-13-48h26", 3)}${p("M-11-59 0-70 11-59Z", INK)}</g>`,
    "C1.6": () => p("M-54 0v-8H54v8Z", ST) + p("M-44-8v-10h88v10Z", W2) + p("M-34-18v-10h68v10Z", ST) + p("M-24-28v-22h48v22Z", W1) + p("M-30-50 0-68 30-50Z", ST2) + p("M-8-8v-28a8 8 0 0 1 16 0v28Z", INK) + `<circle cx="0" cy="-57" r="4" fill="#a3195b"/>`,
    "end:A1": () => p("M-52 0v-34h104V0Z", W1) + p("M-58-33h116l-12-17h-92Z", BL) + p("M-15-50v-22h30v22Z", W1) + p("M-19-72 0-86 19-72Z", RD) + `<circle cx="0" cy="-61" r="7" fill="${W2}" stroke="${INK}" stroke-width="2"/>` + line("M0-65v4h3", 1.8) + win([-42, -25], [-26, -25], [20, -25], [36, -25]) + p("M-8 0v-20H8V0Z", BR),
    "end:A2": () => p("M-52 0v-52h46V0Z", ST2) + p("M-6 0v-38h58V0Z", ST) + win([-45, -44], [-33, -44], [-21, -44], [-45, -30], [-33, -30], [-21, -30], [4, -28], [20, -28], [36, -28]) + p("M-4-38v-9h54v9Z", INK) + line("M4-42.500h38", 2.4, "#fff") + p("M-34 0v-14h12V0Z", INK),
    "end:B1": () => p("M-58-10h112l-14 18h-80Z", INK) + p("M-30-10v-14h50v14Z", ST) + p("M-14-24v-16h22v16Z", W2) + p("M14-24v-26h12v26Z", ST2) + line("M-40-10v-44M-40-50l-14 38", 2.4) + win([-10, -36, 5, 6], [0, -36, 5, 6]) + line("M21-56c7-5-2-9 7-14", 3.4, ST2),
    "end:B2": () => p("M-56 0v-6H56v6Z", ST) + p("M-48-6v-30h96v30Z", W1) + p("M-54-36h108l-12-12h-84Z", GR) + p("M-20-48a20 18 0 0 1 40 0Z", GR) + [-42, -26, 18, 34].map(x => p(`M${x} -6v-30h8v30Z`, W2)).join("") + p("M-10-6v-22H10v22Z", BR),
    "end:C1": () => p("M-60-6H60L44 12h-88Z", W1) + p("M-36-6v-16h70v16Z", W2) + p("M-20-22v-12h42v12Z", W1) + win([-29, -17, 8, 6], [-15, -17, 8, 6], [-1, -17, 8, 6], [13, -17, 8, 6]) + line("M4-34v-24M4-54h20", 2.6) + p("M-60-6H60l-3 5H-57Z", ST2)
  };
  F.landmark = id => `<g class="lm" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round">${(LM[id] || LM["A1.1"])()}</g>`;
})(window.F);
