/* Fluenta – Spielwelt zeichnen: Inseln, Bauwerke, Natur, Meer, Schiffe, Spielfelder und Symbole im Comicstil (E-057).
   Baut auf js/art.js auf. Alles eigener SVG-Code, offline und ohne fremde Dateien. */
"use strict";
(function (F) {
  const { K, p, ln, sh, hi, el, at, vol, ground, blobs, uid } = F.art;
  F.INK = K;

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
  /* Umriss für kleine Inseln: dieselbe Insel, von oben gesehen und klein */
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
  /* ---------- Landmasse: Brandung, Sockel, Oberfläche, Lichtkante ---------- */
  F.land = (d, o) => {
    const id = "la" + uid();
    const surf = o.water
      ? `<g transform="translate(0 7)"><path d="${d}" fill="${o.water[0]}" stroke="${o.water[0]}" stroke-width="58" stroke-linejoin="round" opacity=".35"/><path d="${d}" fill="${o.water[1]}" stroke="${o.water[1]}" stroke-width="36" stroke-linejoin="round" opacity=".5"/><path d="${d}" stroke="#fff" fill="none" stroke-width="25" stroke-linejoin="round" opacity=".95"/><path d="${d}" stroke="${o.water[1]}" fill="none" stroke-width="18" stroke-linejoin="round"/></g>`
      : "";
    const [top, light, side, line] = o.c,
      h = o.h || 14;
    return `${surf}<path d="${d}" fill="${side}" stroke="${line}" stroke-width="3" transform="translate(0 ${h})"/><path d="${d}" fill="${F.shade(side, 0.22)}" transform="translate(0 ${(h * 0.45).toFixed(1)})"/><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${top}"/><g clip-path="url(#${id})">${o.inner || ""}<path d="${d}" fill="none" stroke="${light}" stroke-width="9" transform="translate(2 3)" opacity=".8"/></g><path d="${d}" fill="none" stroke="${line}" stroke-width="2.6"/>`;
  };

  /* ---------- Natur (Ursprung = Fußpunkt) ---------- */
  const LEAF = "M0 0C10-17 34-20 52 2C48 4 47 3 43 1C43 6 41 8 38 9C37 5 35 3 32 2C31 7 29 9 26 10C25 5 23 3 19 2C17 6 15 7 12 8C11 5 8 2 0 0Z";
  const crown = (r, w = 2.6) => vol(r.d, r.c, sh(r.s, 0.25), hi(r.h, 0.35), w);
  const N = {
    palm: k => {
      const leaf = (r, s, c, f = 1) => `<g transform="translate(17 -78) scale(${f} 1) rotate(${r}) scale(${s})">${p(LEAF, c, K, 2.6)}${ln("M4-2C16-9 32-10 44-2", F.shade(c, 0.35), 2)}</g>`;
      return `<g transform="scale(${k % 2 ? -1 : 1} 1)">${ground(24)}${vol("M-8 0C-7-30-1-56 11-79L21-76C11-52 8-28 9 0Z", "#c67a3a", sh("M2 0C2-30 8-56 18-79H30V0Z", 0.28))}${[14, 28, 42, 56].map(y => ln(`M${-7 + y * 0.12} ${-y}q8 4 ${15 - y * 0.05}-1`, "#7a3f18", 2)).join("")}${leaf(20, 0.95, "#1f8f4a", -1)}${leaf(-28, 0.85, "#1f8f4a")}${leaf(-14, 1, "#2fae4e", -1)}${leaf(12, 1, "#2fae4e")}${leaf(52, 0.8, "#46c655")}${leaf(56, 0.8, "#46c655", -1)}<circle cx="12" cy="-73" r="6" fill="#8a4a20" stroke="${K}" stroke-width="2.200"/><circle cx="23" cy="-72" r="6" fill="#a55d2a" stroke="${K}" stroke-width="2.200"/></g>`;
    },
    tree: k => `${ground(22)}${vol("M-6 0Q-4-14-6-26H6Q4-14 7 0Z", "#8a4a20", sh("M1-28H9V2H1Z", 0.25))}${blobs([[-15, -34, 14], [14, -34, 14], [0, -50, 17], [0, -32, 13]], ["#3fae3f", "#5cbf3a"][k % 2])}`,
    apple: () => N.tree(1) + [[-14, -36], [10, -30], [3, -54], [18, -44], [-6, -46]].map(([x, y]) => p(el(x, y, 4.6), "#ff4f3c", K, 1.8)).join(""),
    pine: () => `${ground(18)}${p("M-5 0V-12H5V0Z", "#7a3f18")}${crown({ d: "M-24-8L0-44L24-8Q0 0-24-8Z", c: "#1f7a5a", s: "M4-46V0H30Z", h: "M-16-14L-2-38L-6-14Z" })}${crown({ d: "M-19-30L0-64L19-30Q0-22-19-30Z", c: "#2a9468", s: "M3-66V-20H26Z", h: "M-12-34L-1-58L-4-34Z" })}${crown({ d: "M-13-50L0-80L13-50Q0-44-13-50Z", c: "#38ad7a", s: "M2-82V-42H20Z", h: "M-8-54L-1-72L-2-54Z" })}`,
    bush: () => `${ground(24)}${blobs([[-15, -9, 11], [14, -9, 11], [0, -17, 13]], "#3fae3f", 2.4)}${p("M-27 0H27Q27-6 18-6H-18Q-27-6-27 0Z", "#2f8f34", "none")}${ln("M-27-1H27", K, 2.6)}`,
    rock: () => `${ground(26)}${vol("M-26 0L-20-20L-6-34L8-26L22-14L28 0Z", "url(#gRock)", sh("M-6-34L2-16L-2 0H30V-34Z", 0.28), hi("M-6-34L-20-19L-22-6L-12-20Z", 0.5))}`,
    stump: () => `${ground(16)}${vol("M-12 0Q-9-6-10-14H10Q9-6 13 0Z", "#9a5a2c", sh("M2-16H14V2H2Z"))}${p(el(0, -14, 10, 4.5), "#e3b078", K, 2.2)}${ln("M-4-14a4 1.700 0 1 0 8 0", "#a8702f", 1.4)}`,
    fern: () => `${ground(18)}${[-62, -30, 0, 30, 62].map((r, i) => `<g transform="rotate(${r})">${p("M0 0Q-9-18 0-38Q9-18 0 0Z", i % 2 ? "#2fb59a" : "#1f8f86", K, 2.4)}</g>`).join("")}${p(el(0, -40, 6), "#ff7ae0", K, 2.2)}`,
    crystal: () => `${ground(20)}${vol("M-10 0L-16-24L-6-44L4-24L0 0Z", "#6ff0ea", sh("M-6-44L-4 0H8V-44Z", 0.2), hi("M-6-44L-14-24L-10-10Z", 0.6))}${vol("M4 0L2-16L12-32L20-16L16 0Z", "#b38bff", sh("M12-32V0H24V-32Z", 0.2), hi("M12-32L4-16L7-6Z", 0.55))}`,
    ruin: k => `${ground(24)}${vol(`M-20 0V-${34 + (k % 2) * 12}L-12-${40 + (k % 2) * 12}L-6-${32 + (k % 2) * 12}V0Z`, "#cbbfe6", sh("M-12-60V0H-4V-60Z"))}${vol("M6 0V-22L14-28L22-20V0Z", "#cbbfe6", sh("M15-30V0H24V-30Z"))}${ln("M-20-14H-6M-20-26H-10M6-11H22", "#7c6fa8", 2)}${p("M-24 0Q-20-10-14 0Z", "#2fb59a", K, 2)}`,
    barrel: () => `${ground(15)}${vol("M-12-30Q-18-15-12 0Q0 5 12 0Q18-15 12-30Z", "#c4743a", sh("M3-32V6H20V-32Z", 0.25), hi("M-10-28Q-14-15-10-2L-6-1Q-10-15-6-28Z", 0.35))}${ln("M-14-22Q0-17 14-22M-14-8Q0-3 14-8", "#5a5570", 3.4)}${p(el(0, -30, 12, 4.5), "#e39a58", K, 2.2)}`,
    house: k => at(0, 0, 0.62, hut(0, 56, 38, ["#ffe2ac", "#ffd0a0", "#fff0d0"][k % 3], ["#e8472e", "#2f8fd0", "#f2a01e"][k % 3])),
    crate: () => `${ground(18)}${vol("M-16-26H16V0H-16Z", "#d08a4a", sh("M4-28V2H18V-28Z"))}${ln("M-16-26L16 0M16-26L-16 0M-16-19H16M-16-7H16", "#7a3f18", 2.4)}`,
    chest: () => `${ground(26)}${vol("M-23-20Q-26-40 0-42Q26-40 23-20Z", "#9a5324", sh("M8-44V-18H28V-44Z", 0.25), hi("M-18-22Q-18-36-4-38Q-14-32-13-22Z", 0.3))}${p("M-20-20Q0-30 20-20Z", "#ffd12e")}<g fill="#fff3a0" stroke="${K}" stroke-width="1.400"><circle cx="-8" cy="-22" r="3.500"/><circle cx="3" cy="-24" r="3.500"/><circle cx="11" cy="-21" r="3"/></g>${vol("M-24-20H24L21 0H-21Z", "#b8662e", sh("M-24-6H24V2H-24Z", 0.2))}${p("M-16-20h6v20h-6ZM10-20h6v20h-6Z", "#ffc524", K, 2)}${p("M-5-23H5V-11Q0-6-5-11Z", "#ffe45c", K, 2.2)}`,
    cloud: (o = 1) => `<g opacity="${o}"><path d="M-46 8C-62 6-60-14-44-14C-44-34-14-40-6-24C6-36 32-28 28-12C46-14 52 6 36 8Z" fill="#fff"/><path d="M-46 8C-58 6-58-4-50-8C-44 2-20 2-8-4C4 4 30 2 42-6C48 0 44 8 36 8Z" fill="#b9d6ec"/></g>`,
    gull: () => `${p("M-20-6Q-10-16 0-4Q10-16 22-8Q12-8 6 3Q0 9-6 3Q-10-6-20-6Z", "#fff", K, 2.2)}${p("M-1 5l1 6 4-5Z", "#ffb02e", K, 1.6)}`,
    mountain: () =>
      `${ground(74, 14)}${vol("M8 0L22-62L36-88L50-70L62-40L76 0Z", "url(#gRock)", sh("M36-88L44-50L38-26L50 0H80V-90Z", 0.3), hi("M36-88L24-58L18-30L28-52Z", 0.5))}${vol("M-78 0L-66-44L-50-58L-38-100L-20-122L-4-96L8-60L24-40L34 0Z", "url(#gRock)", sh("M-20-122L-12-84L-22-58L-8-30L-14 0H40V-122Z", 0.27), hi("M-20-122L-38-96L-48-58L-34-78Z", 0.55))}${p("M-20-122L-38-100L-31-94L-25-102L-18-92L-11-100L-4-94Z", "#fff", K, 2.4)}`,
    volcano: () =>
      `${ground(78, 15)}<g opacity=".8"><path d="M-14-112C-34-118-30-142-10-138C-6-160 26-156 22-136C38-132 34-114 16-112Z" fill="#5a4a66"/></g>${vol("M-80 0C-56-28-40-70-26-104Q0-112 26-104C40-70 56-28 80 0Z", "#8a4236", sh("M8-108L18-60L6-30L20 0H84V-108Z", 0.3), hi("M-26-102C-38-70-50-40-66-14C-46-36-34-70-20-100Z", 0.25))}${p("M-26-104Q0-114 26-104L20-80Q14-60 8-78Q2-40-8-74Q-14-62-19-86Z", "#ff8a1e", K, 2.4)}${p("M-18-102Q0-108 18-102L10-88Q2-70-6-90Z", "#ffe45c", "none")}`
  };
  F.nature = N;

  /* ---------- Bausteine für Gebäude ---------- */
  const win = (x, y, w = 9, h = 11, c = "#ffe45c") => p(`M${x} ${y}h${w}v${h}h-${w}Z`, c, K, 2) + ln(`M${x + w / 2} ${y}v${h}`, K, 1.5);
  const door = (x, w = 13, h = 20, c = "#2f8f8a") => p(`M${x - w / 2} 0V-${h - 5}Q${x}-${h + 5} ${x + w / 2}-${h - 5}V0Z`, c) + `<circle cx="${x + w / 4}" cy="-${h * 0.42}" r="1.500" fill="#ffd12e"/>`;
  function hut(x, w, h, wall, roof, o = {}) {
    const a = x - w / 2,
      b = x + w / 2,
      rh = o.rh || w * 0.5;
    return `${o.g === 0 ? "" : at(x, 0, 1, ground(w * 0.62, 7))}${vol(`M${a}-${h}H${b}V0H${a}Z`, wall, sh(`M${x + w * 0.12}-${h}H${b + 2}V2H${x + w * 0.12}Z`, 0.14) + `<path d="M${a} ${-h * 0.35}H${b}M${a} ${-h * 0.68}H${b}" stroke="${F.shade(wall, -0.18)}" stroke-width="1.600"/>`)}${o.in || door(x) + win(x - w * 0.36, -h * 0.72) + win(x + w * 0.2, -h * 0.72)}${vol(`M${a - 7}-${h - 4}L${x - w * 0.12}-${h + rh}H${x + w * 0.12}L${b + 7}-${h - 4}Q${x}-${h - 9} ${a - 7}-${h - 4}Z`, roof, sh(`M${x + w * 0.12}-${h + rh}L${x + 4}-${h - 10}H${b + 10}Z`, 0.22) + `<path d="M${a} ${-(h + rh * 0.25)}H${b}M${a} ${-(h + rh * 0.58)}H${b}" stroke="${F.shade(roof, -0.25)}" stroke-width="2"/>`, hi(`M${a}-${h}L${x - w * 0.12}-${h + rh}h5L${a + 12}-${h}Z`, 0.35))}`;
  }
  const tower = (x, w, h, c, roof, o = {}) =>
    `${vol(`M${x - w / 2} 0L${x - w * 0.42}-${h}H${x + w * 0.42}L${x + w / 2} 0Z`, c, (o.band || "") + sh(`M${x + w * 0.08}-${h}H${x + w}V2H${x + w * 0.08}Z`), hi(`M${x - w * 0.4} -2L${x - w * 0.34}-${h}h${w * 0.12}L${x - w * 0.22} -2Z`, 0.35))}${o.in || ""}${roof ? vol(`M${x - w * 0.58}-${h}L${x}-${h + w * 0.95}L${x + w * 0.58}-${h}Q${x}-${h - 6} ${x - w * 0.58}-${h}Z`, roof, sh(`M${x}-${h + w}V-${h - 8}H${x + w}Z`), hi(`M${x - w * 0.4}-${h + 2}L${x - 2}-${h + w * 0.8}L${x - w * 0.14}-${h + 2}Z`, 0.35)) : ""}`;
  const battle = (x, w, h, c = "#b9b4d6") => {
    const a = x - w / 2,
      q = w / 5;
    return `${vol(`M${a} 0V-${h}h${q}v5h${q}v-5h${q}v5h${q}v-5h${q}V0Z`, c, sh(`M${x + w * 0.1}-${h + 2}H${x + w}V2H${x + w * 0.1}Z`) + ln(`M${a} ${-h * 0.3}h${w}M${a} ${-h * 0.6}h${w}`, F.shade(c, -0.2), 1.6), hi(`M${a + 2} -2V-${h - 3}h4V-2Z`, 0.5))}`;
  };
  const flag = (x, y, c = "#ff4f3c", s = 1) => ln(`M${x} ${y}v-${24 * s}`, K, 3) + p(`M${x} ${y - 24 * s}q${9 * s}-4 ${17 * s} 1q-3 6 0 ${11 * s}q-${9 * s} -4-${17 * s} 0Z`, c, K, 2.2);
  const awning = (x, y, w, h, c) => {
    const n = 5,
      q = w / n;
    return Array.from({ length: n }, (_, i) => p(`M${x + i * q} ${y}h${q}l0 ${h}q${-q / 2} 6 ${-q} 0Z`, i % 2 ? "#fff" : c, K, 2)).join("");
  };
  const pillar = (x, h) => vol(`M${x - 4}-6V-${h}h8V-6Z`, "#fff6e2", sh(`M${x + 1}-${h}h4V-4h-4Z`, 0.2), "", 2.2);

  /* ---------- Bauwerke: auf jeder Insel eins, das zu ihrem Namen passt (Fußpunkt Mitte, ca. 120 × 90) ---------- */
  const LM = {
    "A1.1": () => hut(-34, 44, 34, "#ffe2ac", "#e8472e") + hut(12, 40, 46, "#ffd0a0", "#2f8fd0") + ln("M48 0V-66M46-62L74-46M48-44H64M70-48v16", K, 7) + ln("M48 0V-66M46-62L74-46M48-44H64", "#c97b3c", 3) + p("M62-32h16v13H62Z", "#ffc524"),
    "A1.2": () =>
      `${ground(62, 13)}${vol("M-46-56H46V2H-46Z", "#ffcf87", sh("M14-60V6H50V-60Z", 0.16) + `<path d="M-50-38H50M-50-18H50" stroke="#c98540" stroke-width="2"/>`)}${p("M8 2V-32Q19-42 30-32V2Z", "#2f8f8a")}${p("M-36-36H-4V-14H-36Z", "#7fe3f2")}${ln("M-20-36V-14", K, 2.2)}${awning(-46, -54, 52, 16, "#ff4f3c")}${vol("M-60-50Q-48-84-22-96H24Q50-84 60-50Q48-44 40-52Q28-44 20-52Q8-44 0-52Q-10-44-20-52Q-32-44-40-52Q-50-44-60-50Z", "#ffb52e", sh("M10-98Q30-74 26-40H70V-98Z", 0.2) + ln("M-34-84L-42-56M-14-92L-18-58M6-92L6-58M24-90L32-58", "#b8701a", 2.2), hi("M-50-58Q-40-80-20-90Q-30-76-36-58Z", 0.45))}${p("M-24-96Q0-108 26-96Q0-88-24-96Z", "#d98a1e")}<g transform="translate(0 -112)">${ln("M0 0V14", K, 5)}${vol("M-17-6Q-17-22 0-22Q17-22 17-6Q17 6 0 6Q-17 6-17-6Z", "#ff5a7a", sh("M4-24V8H20V-24Z", 0.2), hi("M-12-6Q-12-17-2-18Q-8-12-8-4Z", 0.6))}${p("M16-10L28-19L27-13L18 0Z", "#ff5a7a", K, 2.3)}${ln("M-16-14Q-30-14-27-4Q-24 2-15-1", K, 6)}${ln("M-16-14Q-30-14-27-4Q-24 2-15-1", "#ff5a7a", 2.5)}${p("M-9-21Q0-29 9-21Z", "#ffd12e", K, 2.2)}</g>`,
    "A1.3": () => ground(66, 10) + vol("M-62 0V-10H62V0Z", "#b9b4d6", sh("M10-12H64V2H10Z")) + vol("M-48-10V-20H48V-10Z", "#cbc6e4", sh("M8-22H50V-8H8Z")) + at(-24, -20, 0.8, vol("M-22-26H22V0H-22Z", "#c4743a", sh("M4-28H24V2H4Z")) + awning(-28, -48, 56, 16, "#ff4f3c") + [-12, 0, 12].map((x, i) => p(el(x, -28, 6), ["#ffc524", "#ff5a3c", "#5fce2e"][i], K, 2)).join("")) + at(26, -20, 0.8, vol("M-22-26H22V0H-22Z", "#c4743a", sh("M4-28H24V2H4Z")) + awning(-28, -48, 56, 16, "#2f8fd0") + [-12, 0, 12].map((x, i) => p(el(x, -28, 6), ["#ff7ab0", "#ffc524", "#8f4fc9"][i], K, 2)).join("")) + flag(0, -56, "#ffc524"),
    "A1.4": () => lighthouse("#e8372c"),
    "A1.5": () => hut(-26, 42, 30, "#fff0d0", "#2fae8e") + at(34, 0, 1, ln("M0 0L6-52", K, 5) + vol("M-24-46Q-8-74 10-70Q32-66 34-38Q4-54-24-46Z", "#ff5a3c", `<path d="M-6-52Q-2-68 10-70Q12-60 12-49ZM24-44Q22-60 10-70Q32-66 36-36Z" fill="#fff"/>`)) + at(18, 6, 0.9, vol("M-26-10Q0-18 26-10Q20 4 0 4Q-20 4-26-10Z", "#2f8fd0", sh("M-26-2H26V6H-26Z"))),
    "A1.6": () => ground(66, 10) + p("M-28-44H28V0H-28Z", "#7a3f18") + ln("M-16-44V0M-4-44V0M8-44V0M20-44V0M-28-22H28", K, 3) + vol("M-30-56H30V-40Q0-54-30-40Z", "#cbc6e4", sh("M4-58H32V-38H4Z")) + battle(-42, 32, 66) + battle(42, 32, 66) + win(-46, -46, 8, 13) + win(38, -46, 8, 13) + flag(-42, -64, "#ff4f3c") + flag(42, -64, "#ff4f3c"),
    "A2.1": () => at(-14, 0, 1.5, N.rock()) + at(36, 0, 1, N.rock()) + hut(8, 28, 20, "#ffe2ac", "#e8472e", { in: door(8, 10, 15) }) + at(-24, -58, 0.8, N.gull()) + at(26, -66, 0.8, N.gull()) + at(-56, -40, 0.6, N.gull()),
    "A2.2": () => [-42, 0, 42].map((x, i) => at(x, i === 1 ? -6 : 0, 0.95, N.apple())).join("") + at(22, 4, 0.7, N.crate()) + p(el(18, -17, 4) + el(26, -18, 4), "#ff4f3c", K, 1.8),
    "A2.3": () => [[-40, 26, 32], [-2, 34, 48]].map(([x, w, h]) => vol(`M${x - w} 0Q${x - w * 0.4}-${h * 0.6} ${x}-${h}Q${x + w * 0.4}-${h * 0.6} ${x + w} 0Z`, "#fff", sh(`M${x}-${h}L${x + 6} 0H${x + w + 4}V-${h}Z`, 0.16))).join("") + hut(44, 34, 26, "#c98a50", "#6b4a8f", { in: door(44, 12, 18, "#7a3f18") }) + ln("M-8-44L10-66", K, 5) + p("M4-60L14-52L22-68L12-74Z", "#b9c4d6"),
    "A2.4": () => ground(40, 9) + tower(0, 50, 62, "#fff0d0", "#e8472e", { in: door(0, 14, 22) + win(-5, -44) }) + `<g class="mill" style="transform-origin:0 -66px">${[0, 90, 180, 270].map(r => `<g transform="rotate(${r + 20} 0 -66)">${ln("M0-66V-112", K, 5)}${vol("M2-74H18V-112H2Z", "#fff6e2", ln("M2-84H18M2-94H18M2-104H18M10-74V-112", "#c98540", 1.6), "", 2.4)}</g>`).join("")}</g>${p(el(0, -66, 6), "#ffc524")}`,
    "A2.5": () => [-40, 0, 40].map((x, i) => at(x, i === 1 ? 6 : -4, 1, ground(20) + vol("M-18 0Q-26-30 0-44Q26-30 18 0Z", "#ffb52e", sh("M4-46V2H28V-46Z") + ln("M-24-10Q0-4 24-10M-24-22Q0-16 24-22M-20-33Q0-28 20-33", "#b8701a", 2.4), hi("M-14-6Q-18-26-4-36Q-10-22-8-6Z")) + p(el(0, -7, 5), K, "none"))).join("") + [[-20, -52], [22, -58], [4, -66]].map(([x, y]) => at(x, y, 1, p(el(-3, -5, 4) + el(4, -5, 4), "#dff6ff", K, 1.4) + p(el(0, 0, 6, 4), "#ffd12e", K, 1.8) + ln("M-2-4V4M2-4V4", K, 1.6))).join(""),
    "A2.6": () => hut(-30, 40, 32, "#ffd0a0", "#7a3fb0") + hut(28, 36, 26, "#ffe2ac", "#2f8fd0") + ln("M-58-34Q-28-76 0-70Q30-64 58-30", K, 2.6) + [[-44, -54, "#ff4f3c"], [-20, -70, "#ffc524"], [4, -70, "#5fce2e"], [28, -60, "#ff7ab0"], [48, -42, "#25b7ff"]].map(([x, y, c]) => p(`M${x - 6} ${y + 3}h12q4 8 0 15h-12q-4-7 0-15Z`, c, K, 2.2) + hi(`M${x - 4} ${y + 6}h3v9h-3Z`, 0.6)).join(""),
    "B1.1": () => hut(-22, 48, 32, "#d9dcec", "#4a6a9a") + ln("M32 0V-84", K, 8) + ln("M32 0V-84", "#b9c4d6", 3.6) + ln("M16-62H48", K, 3) + p(el(16, -62, 6), "#ff4f3c") + p(el(48, -62, 6), "#ffc524") + p("M32-84q12-6 24 2l-3 9q-11-7-21-2Z", "#ff8a1e") + p("M-52-78L-38-78L-44-64H-34L-54-42L-48-60H-58Z", "#ffe45c"),
    "B1.2": () => hut(-36, 42, 34, "#fff0d0", "#16827a") + at(30, 4, 1, vol("M-34-16H36L28 6H-26Z", "#e8372c", sh("M4-18H38V8H4Z"), hi("M-32-15H34V-11H-30Z", 0.4)) + vol("M-24-34H24V-16H-24Z", "#fff", sh("M4-36H26V-14H4Z")) + [-18, -5, 8].map(x => win(x, -30, 8, 8, "#7fe3f2")).join("") + vol("M2-54H16V-34H2Z", "#33415f", `<path d="M0-48H18V-42H0Z" fill="#ff5a3c"/>`)),
    "B1.3": () => ground(66, 10) + vol("M-36-40L0-32L36-40V0H-36Z", "#8a4a20", sh("M0-42H38V2H0Z")) + ln("M0-32V0M-36-24L0-16L36-24M-24-38V0M-12-35V0M12-35V0M24-38V0", K, 2.4) + battle(-48, 28, 54) + battle(48, 28, 54) + at(-48, -60, 0.7, p(el(0, 0, 14), "none", "#ffc524", 5) + ln("M0-14V14M-14 0H14", "#ffc524", 4)),
    "B1.4": () => wreck(),
    "B1.5": () => hut(34, 36, 26, "#fff0d0", "#2fa84f", { in: door(34, 12, 18) }) + ln("M-32 0L-14-84L4 0M-28-20H0M-24-40H-4M-20-60H-8M-28-20L-4-40L-20-60M0-20L-24-40L-8-60", K, 6) + ln("M-32 0L-14-84L4 0M-28-20H0M-24-40H-4M-20-60H-8M-28-20L-4-40L-20-60M0-20L-24-40L-8-60", "#ff5a3c", 2.6) + p(el(-14, -88, 6), "#ffe45c") + ln("M-28-100a19 19 0 0 0 0 22M0-100a19 19 0 0 1 0 22M-38-107a32 32 0 0 0 0 36M10-107a32 32 0 0 1 0 36", "#fff", 3.4),
    "B1.6": () => ground(66, 11) + vol("M-64 0L-52-34L-26-52L6-46L36-58L56-26L64 0Z", "url(#gRock)", sh("M6-60L16-30L8 0H70V-60Z", 0.28), hi("M-26-52L-50-33L-56-10L-38-36Z", 0.45)) + ln("M4-46V-88", K, 7) + ln("M4-46V-88", "#c97b3c", 3) + p("M-20-86H24L34-78L24-70H-20Z", "#ffe2ac") + p("M-18-66H22V-54H-18L-26-60Z", "#ffe2ac") + at(-30, -66, 0.8, N.gull()),
    "B2.1": () => crane(-26) + [[-6, 0, "#e8372c"], [22, 0, "#2f8fd0"], [8, -17, "#ffb01e"], [50, 0, "#2fa84f"]].map(([x, y, c]) => vol(`M${x} ${y - 17}h27v17h-27Z`, c, sh(`M${x + 15} ${y - 18}h14v19h-14Z`) + ln([5, 10, 15, 20].map(q => `M${x + q} ${y - 14}v11`).join(""), F.shade(c, -0.25), 1.8))).join(""),
    "B2.2": () => ground(68, 10) + vol("M-60 0V-7H60V0Z", "#cbc6e4", sh("M6-8H62V2H6Z")) + p("M-50-7V-42H50V-7Z", "#b98a70") + door(0, 18, 30, "#7a3f18") + [-44, -26, 26, 44].map(x => pillar(x, 42)).join("") + vol("M-60-42L0-74L60-42Z", "#fff6e2", sh("M0-76L10-40H66Z"), "") + p(el(0, -54, 7), "#ffc524") + flag(0, -72, "#e8372c"),
    "B2.3": () => ln("M-64-16H64M-64-16Q0-86 64-16M-42-16V-36M-21-16V-49M0-16V-52M21-16V-49M42-16V-36", K, 8) + ln("M-64-16H64M-64-16Q0-86 64-16M-42-16V-36M-21-16V-49M0-16V-52M21-16V-49M42-16V-36", "#ff5a3c", 3.6) + battle(-56, 20, 26) + battle(56, 20, 26) + at(-4, -20, 1, vol("M-18-14H16V0H-18Z", "#ffc524", sh("M4-15H18V1H4Z")) + win(-13, -11, 9, 6, "#7fe3f2") + win(2, -11, 9, 6, "#7fe3f2") + p(el(-10, 1, 4) + el(9, 1, 4), K, "none")),
    "B2.4": () => ground(62, 10) + vol("M34 0V-78H50V0Z", "#c2563c", `<path d="M30-78H54V-68H30Z" fill="#fff"/>` + sh("M43-80H52V2H43Z")) + `<g opacity=".8" fill="#fff"><circle cx="46" cy="-90" r="8"/><circle cx="56" cy="-100" r="10"/></g>` + vol("M-52 0V-40L-36-54V-40L-20-54V-40L-4-54V-40L12-54V-40H26V0Z", "#c2563c", sh("M2-56H28V2H2Z") + ln("M-52-13H28M-52-27H28", "#8a2f20", 1.6)) + [-44, -26, 6].map(x => win(x, -34, 11, 12)).join("") + door(-6, 14, 22, "#33415f") + p("M-52 4h26v-8h-26Z", "#fff", K, 2),
    "B2.5": () => ground(48, 10) + vol("M-36 0V-30H36V0Z", "#fff0d0", sh("M6-32H38V2H6Z")) + door(0, 14, 22, "#2b3a8f") + win(-28, -23) + win(19, -23) + vol("M-34-28Q-34-72 0-72Q34-72 34-28Z", "#6a8fd8", sh("M8-74H38V-26H8Z"), hi("M-26-34Q-24-60-6-64Q-16-50-16-34Z")) + p("M-2-72Q8-72 14-68L20-30H6Z", "#16264a") + `<g transform="translate(10 -56) rotate(-34)">${vol("M-6-7H32V7H-6Z", "#ffc524", sh("M-6 1H34V9H-6Z"))}${p("M30-9H38V9H30Z", "#ff8a1e")}</g>` + p("M-36-30H36V-24H-36Z", "#33415f") + at(-48, -76, 0.7, star(1)) + at(48, -88, 0.5, star(1)),
    "B2.6": () => ground(64, 10) + vol("M-34-46Q0-68 34-46V0H-34Z", "#33415f") + ln("M-24-50V0M-12-55V0M0-57V0M12-55V0M24-50V0M-34-26H34", "#b9c4d6", 3) + p(el(0, -30, 9), "#ffc524") + tower(-46, 28, 56, "#fff0d0", "#4a4458", { in: win(-50, -40) }) + tower(46, 28, 56, "#fff0d0", "#4a4458", { in: win(42, -40) }),
    "C1.1": () => [[-44, 40, 15], [-14, 70, 18], [20, 54, 16], [48, 32, 13]].map(([x, h, w]) => vol(`M${x - w} 0L${x - w + 5}-${h - 8}Q${x}-${h + 8} ${x + w - 4}-${h - 6}L${x + w} 0Z`, "#a7a0d0", sh(`M${x + 2}-${h + 8}H${x + w + 4}V2H${x}Z`), hi(`M${x - w + 4} -4L${x - w + 8}-${h - 10}h4L${x - w + 9} -4Z`, 0.45))).join("") + ln("M-20-44q6-8 12 0t-6 14M16-34h10M21-34v12", "#6ff0ea", 3) + at(-34, 2, 0.6, N.cloud(0.9)) + at(34, 4, 0.7, N.cloud(0.85)),
    "C1.2": () => ground(66, 11) + vol("M-64 0Q-62-60-10-68Q58-66 64 0Z", "#8a80c0", sh("M8-70H70V2H20Z", 0.28), hi("M-54-10Q-46-50-14-58Q-36-40-40-10Z", 0.35)) + p("M-28 0Q-28-40 2-42Q30-40 30 0Z", "#1c1238") + ln("M-12-6a15 15 0 0 1 28 0M-18-14a22 22 0 0 1 40 0", "#6ff0ea", 3.4) + at(-46, 2, 0.6, N.crystal()) + at(48, 2, 0.6, N.crystal()),
    "C1.3": () => ground(66, 10) + vol("M-60 0V-8H60V0Z", "#cbc6e4") + vol("M-52-8V-56H52V-8Z", "#8a4a20", sh("M8-58H54V-6H8Z")) + [0, 1].map(j => p(`M-44 ${-12 - j * 22}H44V${-10 - j * 22}H-44Z`, "#5a2b12", K, 1.4) + [-42, -34, -26, -18, -10, 8, 16, 24, 32].map((x, i) => p(`M${x} ${-12 - j * 22}v-${14 + ((i * 3 + j) % 4)}h7v${14 + ((i * 3 + j) % 4)}Z`, ["#ff4f3c", "#2f8fd0", "#5fce2e", "#ffc524", "#d6348a"][(i + j * 2) % 5], K, 1.6)).join("")).join("") + vol("M-62-56L0-86L62-56Z", "#7a5fc0", sh("M0-88L12-54H68Z"), hi("M-46-58L-6-80L-24-58Z", 0.3)) + p(el(0, -66, 6), "#ffe45c"),
    "C1.4": () => ground(60, 10) + vol("M-52 0V-34Q-50-76 0-76Q50-76 52-34V0Z", "#bff5ea", sh("M10-78H56V2H10Z", 0.1)) + at(-24, 0, 0.6, N.fern()) + at(22, 0, 0.6, N.tree(1)) + at(0, 0, 0.5, N.fern()) + ln("M-52-30H52M-26-70V0M0-76V0M26-70V0M-52 0H52", K, 2.6) + hi("M-44-8V-34Q-42-54-28-62V-8Z", 0.35),
    "C1.5": () => lighthouse("#4a3f8a", "#ff8a1e"),
    "C1.6": () => ground(68, 11) + vol("M-64 0V-9H64V0Z", "#a7a0d0") + vol("M-54-9V-19H54V-9Z", "#bdb6e0") + vol("M-44-19V-29H44V-19Z", "#a7a0d0") + vol("M-32-29V-60H32V-29Z", "#cbbfe6", sh("M4-62H34V-27H4Z")) + p("M-10-29V-48Q0-60 10-48V-29Z", "#1c1238") + hi("M-6-29V-46Q0-54 6-46V-29Z", 0.3) + vol("M-42-60L0-88L42-60Z", "#7a5fc0", sh("M0-90L10-58H48Z")) + p("M-9-70Q0-80 9-70Q0-62-9-70Z", "#6ff0ea", K, 2.2) + p(el(0, -70, 3), K, "none"),
    "end:A1": () => ground(74, 12) + battle(-46, 40, 44, "#ffd9a0") + battle(46, 40, 44, "#ffd9a0") + tower(0, 46, 78, "#fff0d0", "#e8472e", { in: door(0, 18, 28, "#7a3f18") }) + p(el(0, -58, 12), "#fff") + ln("M0-66V-58L6-54", K, 3) + win(-54, -30) + win(44, -30) + flag(-46, -42, "#2f8fd0") + flag(46, -42, "#2f8fd0"),
    "end:A2": () => ground(70, 11) + vol("M-58 0V-76H-10V0Z", "#5b6478", sh("M-30-78H-8V2H-30Z")) + vol("M-10 0V-54H58V0Z", "#737d94", sh("M26-56H60V2H26Z")) + [-50, -36, -22].flatMap(x => [-66, -48, -30].map(y => win(x, y, 9, 10))).join("") + [2, 20, 38].map(x => win(x, -30, 11, 12)).join("") + vol("M-6-54H54V-72H-6Z", "#1c2333") + `<text x="24" y="-59" text-anchor="middle" font-size="10" font-weight="900" fill="#ffc524">GREYWATER</text>` + door(24, 14, 15, "#1c2333"),
    "end:B1": () => at(0, 6, 1.35, ship(3, "#2a2440", "#5a1f2c")),
    "end:B2": () => ground(74, 12) + vol("M-66 0V-8H66V0Z", "#cbc6e4") + p("M-56-8V-42H56V-8Z", "#c9a07a") + [-50, -32, 32, 50].map(x => pillar(x, 42)).join("") + door(0, 20, 32, "#1f5a4a") + vol("M-64-42H64L52-54H-52Z", "#fff6e2", sh("M6-56H66V-40H6Z")) + vol("M-32-54Q-30-94 0-96Q30-94 32-54Z", "#2fa88a", sh("M6-98H36V-52H6Z"), hi("M-24-58Q-22-82-6-88Q-14-74-14-58Z")) + flag(0, -94, "#ffc524"),
    "end:C1": () => at(0, 0, 0.95, N.volcano()) + vol("M-34 0V-34H34V0Z", "#2a2440", sh("M4-36H36V2H4Z")) + battle(-30, 20, 50, "#4a4070") + battle(30, 20, 50, "#4a4070") + p("M-9 0V-18Q0-28 9-18V0Z", "#ff8a1e") + win(-34, -34, 8, 10, "#ff8a1e") + win(26, -34, 8, 10, "#ff8a1e")
  };
  function lighthouse(c, light = "#ffe45c") {
    return `${ground(44, 10)}${vol("M-38 2L-32-14L-16-24L14-22L30-12L38 2Q0 10-38 2Z", "url(#gRock)", sh("M4-26L12-8L6 12H40V-26Z", 0.28), hi("M-32-12L-18-24L-24-4Z", 0.5))}<path class="beam" d="M10-112L84-134V-92Z" fill="${light}" opacity=".5"/><path class="beam" d="M-10-112L-84-134V-92Z" fill="${light}" opacity=".5"/>${vol("M-17-16L-11-100H11L17-16Q0-8-17-16Z", "#fff6e2", `<path d="M-20-40Q0-32 20-40V-62Q0-54-20-62Z" fill="${c}"/><path d="M-20-78Q0-71 20-78V-98Q0-92-20-98Z" fill="${c}"/>` + sh("M5-114V0H22V-114Z", 0.24), hi("M-12-16L-8-100H-4L-6-14Z", 0.6))}${p("M-10-104V-122H10V-104Z", light)}${vol("M-16-104H16V-97H-16Z", "#8a4a20")}${vol("M-14-122Q0-144 14-122Z", c, sh("M4-150V-118H16V-150Z"))}${p("M-6-13V-25Q0-33 6-25V-13Z", "#8a4a20", K, 2.2)}`;
  }
  function wreck() {
    return `${ground(60, 10)}<g transform="rotate(-14)">${ln("M-14-20V-84M22-18V-62", K, 8)}${ln("M-14-20V-84M22-18V-62", "#9a6a40", 3.6)}${vol("M-14-80Q14-70 24-76L18-56L8-60L2-46L-14-50Z", "#e9dcc0", sh("M4-82H30V-44H4Z", 0.18))}${vol("M-58-30L-36-24Q0-18 36-26L58-38L50 4Q0 18-44 4Z", "#8a5a34", ln("M-58-14Q0-2 56-18M-52-2Q0 10 52-6", "#5a3418", 2.4) + sh("M-60 0H60V20H-60Z", 0.2))}${p("M4-14L22-18L26-2L10 2Z", "#2a1638")}</g>${at(48, 6, 0.6, N.rock())}`;
  }
  function crane(x) {
    const d = `M${x - 16} 0L${x - 6}-80M${x + 14} 0L${x + 4}-80M${x - 22}-76H${x + 58}M${x - 1}-96L${x + 54}-76M${x - 1}-96L${x - 20}-76M${x - 13}-26H${x + 11}M${x - 10}-52H${x + 7}M${x - 13}-26L${x + 7}-52`;
    return ln(d, K, 7) + ln(d, "#ffb01e", 3) + ln(`M${x + 44}-76V-52`, K, 2.4) + p(`M${x + 32}-52h25v14h-25Z`, "#d6348a");
  }
  F.landmark = id => `<g class="lm">${(LM[id] || LM["A1.1"])()}</g>`;

  /* ---------- Schiffe: wachsen mit dem Niveau ---------- */
  function ship(lvl, c, hullC) {
    const mast = (x, t) => ln(`M${x}-20V${t}`, K, 8) + ln(`M${x}-20V${t}`, "#b0652f", 3.6);
    const sail = (x, t, w, b, col = "#fff3d6") =>
      vol(`M${x - w} ${t}Q${x} ${t + 7} ${x + w} ${t}Q${x + w + 9} ${(t + b) / 2} ${x + w - 1} ${b}Q${x} ${b + 9} ${x - w + 1} ${b}Q${x - w + 8} ${(t + b) / 2} ${x - w} ${t}Z`, col, `<path d="M${x - w - 6} ${t + (b - t) * 0.36}Q${x} ${t + (b - t) * 0.36 + 9} ${x + w + 12} ${t + (b - t) * 0.36}V${t + (b - t) * 0.68}Q${x} ${t + (b - t) * 0.68 + 9} ${x - w - 6} ${t + (b - t) * 0.68}Z" fill="${c}"/>` + sh(`M${x + w * 0.4} ${t - 4}H${x + w + 14}V${b + 12}H${x + w * 0.4}Z`, 0.15));
    const pen = (x, y) => p(`M${x} ${y}L${x + 22} ${y + 6}L${x} ${y + 13}Z`, "#ffd12e", K, 2.2);
    const hull = (w, col, ports = 0) =>
      vol(`M${-w}-34L${-w * 0.66}-30Q0-22 ${w * 0.62}-32L${w}-46L${w * 0.88}-8Q${w * 0.78} 8 ${w * 0.53} 8H${-w * 0.56}Q${-w * 0.84} 6 ${-w}-34Z`, col, ln(`M${-w}-14Q0-2 ${w}-18M${-w}-2Q0 8 ${w}-6`, F.shade(col, -0.3), 2.4) + sh(`M${-w} 0Q0 14 ${w}-4V12H${-w}Z`, 0.28), `<path d="M${-w}-34L${-w * 0.66}-30Q0-22 ${w * 0.62}-32L${w}-46V-39L${w * 0.62}-25Q0-15 ${-w * 0.66}-23L${-w}-27Z" fill="#ffd12e"/>`) +
      Array.from({ length: ports }, (_, i) => `<circle cx="${((i - (ports - 1) / 2) * w * 0.42).toFixed(1)}" cy="-8" r="4.800" fill="#ffe45c" stroke="${K}" stroke-width="2.200"/>`).join("");
    const foam = w => `<ellipse cx="0" cy="6" rx="${w + 4}" ry="12" fill="#fff" opacity=".85"/><ellipse cx="0" cy="6" rx="${w - 4}" ry="8" fill="#3fc4dc"/>`;
    const H = hullC || ["#c97b3c", "#e8e0d0", "#d2452c", "#8a4a20", "#1f5a8a"][lvl];
    return [
      () => foam(44) + mast(-2, -78) + sail(0, -72, 18, -34) + hull(42, H) + ln("M-20-22L-46 6M20-22L46 6", K, 6) + ln("M-20-22L-46 6M20-22L46 6", "#e3b078", 2.6),
      () => foam(48) + mast(-4, -98) + vol("M0-94Q34-66 38-34Q16-28 0-34Z", "#fff3d6", sh("M20-96H42V-28H20Z", 0.14) + `<path d="M0-66Q24-60 36-52V-40Q18-46 0-50Z" fill="${c}"/>`) + vol("M-10-86L-40-34Q-24-30-10-34Z", c, sh("M-18-88V-28H-8V-88Z")) + pen(-4, -112) + hull(46, H),
      () => foam(54) + mast(-6, -104) + sail(-6, -96, 26, -48) + pen(-6, -118) + vol("M18-52H42V-30H18Z", "#fff", sh("M30-54H44V-28H30Z")) + p("M22-46H34V-37H22Z", "#7fe3f2", K, 2.2) + hull(52, H, 3),
      () => foam(64) + mast(-22, -118) + mast(20, -100) + sail(-22, -104, 28, -58) + sail(22, -90, 20, -52) + pen(-22, -132) + pen(20, -112) + hull(62, H, 3),
      () => foam(74) + mast(-38, -104) + mast(0, -128) + mast(38, -100) + sail(-38, -94, 17, -54, "#e9fffb") + sail(0, -118, 23, -82) + sail(0, -76, 26, -46) + sail(40, -90, 17, -52, "#e9fffb") + pen(-38, -117) + pen(0, -142) + pen(38, -113) + hull(72, H, 4)
    ][F.clamp(lvl, 0, 4)]();
  }
  F.shipG = ship;
  F.shipSvg = function (lvl, size = 90, color) {
    const c = /^#[0-9a-f]{6}$/i.test(color || "") ? color : F.S ? F.S.color : "#ff5a3c";
    return `<svg class="ship" width="${size}" height="${size}" viewBox="-80 -146 160 168" aria-hidden="true">${ship(lvl, c)}</svg>`;
  };

  /* ---------- Meer: Tiere und Treibgut ---------- */
  const tentacle = (x, s, f) =>
    `<g transform="translate(${x} 0) scale(${s * f} ${s})">${vol("M-9 2C-12-20-16-36-4-48C8-60 24-50 20-38C17-29 6-31 8-38C1-34 4-14 10 2Z", "#e8406a", sh("M2 2C-2-20 0-34 8-40C20-30 30-50 10-56H40V2Z", 0.25), hi("M-7-6C-10-24-10-36 0-44C-6-34-6-22-3-6Z", 0.4))}<g fill="#ffd0c8" stroke="${K}" stroke-width="1.300"><circle cx="3" cy="-6" r="2.800"/><circle cx="0" cy="-15" r="2.600"/><circle cx="0" cy="-24" r="2.400"/></g><ellipse cx="0" cy="3" rx="15" ry="4" fill="#fff" opacity=".9"/></g>`;
  const foamAt = r => `<ellipse cx="0" cy="3" rx="${r}" ry="${r * 0.2}" fill="#fff" opacity=".85"/>`;
  F.sea = {
    kraken: () => tentacle(-24, 0.8, -1) + tentacle(26, 0.72, 1) + tentacle(0, 1.08, 1),
    whale: () => vol("M-40 2Q-42-28-8-30Q26-30 34-8Q44-10 46-26Q38-28 36-38Q48-36 52-30Q58-38 68-38Q66-26 56-24Q56 0 34 4Z", "#3b6fb8", sh("M-42-6H60V6H-42Z", 0.18), hi("M-30-14Q-24-25-8-26Q-20-20-22-10Z", 0.4)) + `<circle cx="-24" cy="-10" r="2.600" fill="${K}"/>` + ln("M-38-3Q-28 1-18-3", K, 2) + ln("M-8-32V-42M-8-42Q-18-54-22-42M-8-42Q2-54 6-42", "#fff", 4) + foamAt(48),
    fin: () => vol("M-14 2Q-6-28 14-30Q8-12 16 2Z", "#6d7f9a", sh("M4-32V4H20V-32Z")) + foamAt(24),
    bottle: () => `<g transform="rotate(28)">${vol("M-9 4V-18Q-9-24-4-27V-36H4V-27Q9-24 9-18V4Z", "#8fe07a", `<path d="M-4-2V-16H5V-2Z" fill="#ffe9b0"/>` + sh("M3-38H12V6H3Z", 0.16))}${p("M-5-42H5V-35H-5Z", "#c97b3c", K, 2)}</g>${foamAt(18)}`,
    wreck: () => at(0, 0, 0.7, wreck()) + foamAt(46),
    rocks: () => at(-12, 0, 0.7, N.rock().replace(/<ellipse[^>]*>/, "")) + at(14, 2, 0.5, N.rock().replace(/<ellipse[^>]*>/, "")) + foamAt(32),
    islet: () => F.land("M-30-2Q-26-14 0-14Q28-14 30-2Q26 10 0 10Q-28 10-30-2Z", { c: ["#ffcf5a", "#fff0a0", "#a8591a", "#8a4312"], water: ["#8ff2e4", "#5fdcd8"], h: 7 }) + at(-2, -4, 0.6, N.palm(0))
  };

  /* ---------- Symbole: Stern, Kristall, Flamme und Spielfelder ---------- */
  const STAR = "M0-12L3.700-4.200L12-3.300L5.800 2.500L7.500 11L0 6.800L-7.500 11L-5.800 2.500L-12-3.300L-3.700-4.200Z";
  function star(on) {
    return on ? vol(STAR, "url(#gGold)", "", hi("M0-12L-3.700-4.200L-10-3L0 0Z", 0.6), 2.4) : p(STAR, "#8f7d86", K, 2.4);
  }
  const SYM = {
    star: () => star(1),
    gem: () => `${vol("M-11-4L-6-11H6L11-4L0 12Z", "#25b7ff", sh("M3-4L0 12L11-4Z", 0.25), hi("M-11-4L-6-11H-1L-4-4Z", 0.7), 2.4)}${ln("M-11-4H11M-4-4L0 11L4-4", K, 1.4)}`,
    flame: () => vol("M0-14C2-7 11-4 9 5C8 11 4 13 0 13C-6 13-10 9-9 3C-8-2-4-2-4-7C-2-6-1-9 0-14Z", "#ff6a1f", "", `<path d="M0 0C3 3 5 5 3 9C1 12-3 11-4 8C-4 5 0 4 0 0Z" fill="#ffe45c"/>`, 2.4),
    ice: () => vol("M0-14C2-7 11-4 9 5C8 11 4 13 0 13C-6 13-10 9-9 3C-8-2-4-2-4-7C-2-6-1-9 0-14Z", "#a99fb4", "", `<path d="M0 0C3 3 5 5 3 9C1 12-3 11-4 8C-4 5 0 4 0 0Z" fill="#dcd6e4"/>`, 2.4),
    W: () => p("M-13-9Q-6-13 0-8Q6-13 13-9V8Q6 4 0 9Q-6 4-13 8Z", "#fff", K, 2.2) + ln("M0-8V9M-9-4l5 0M-9 1l5 0M4-4h5M4 1h5", K, 1.7),
    G: () => p("M-13-1H-3V10H-13Z", "#ff8a6a", K, 2.2) + p("M-1-1H9V10H-1Z", "#7fd8ff", K, 2.2) + p("M-7-13H3V-2H-7Z", "#ffe45c", K, 2.2) + p("M7-12l5 5-5 4Z", "#fff", K, 2),
    L: () => p("M-10-12H8Q12-12 12-8V12H-6Q-10 12-10 8Z", "#fff", K, 2.2) + ln("M-5-6H7M-5-1H7M-5 4H3", K, 1.9),
    H: () => p("M-5-12C6-14 11-5 7 2C4 7 3 12-3 11C-7 10-7 5-4 3C-8-1-10-10-5-12Z", "#ffc9a0", K, 2.2) + ln("M-3-6Q3-7 2-1", K, 2) + ln("M12-8Q16-1 12 6", "#fff", 2.6),
    lock: () => `${ln("M-6-2V-7Q-6-13 0-13Q6-13 6-7V-2", K, 6.5)}${ln("M-6-2V-7Q-6-13 0-13Q6-13 6-7V-2", "#e9e4ee", 2.6)}${p("M-10-3H10V11H-10Z", "#e9e4ee", K, 2.2)}<circle cx="0" cy="3" r="2.200" fill="${K}"/>`,
    R: () => ln("M10-5A11 11 0 1 0 10 5", K, 7) + ln("M10-5A11 11 0 1 0 10 5", "#5fce2e", 3.4) + p("M14-13L13 0L3-6Z", "#5fce2e", K, 2.2),
    F: () => p("M-10-12H10V12H-10Z", "#ff5a3c", K, 2.2) + p("M-6-8H8V9H-6Z", "#fff", K, 1.8) + ln("M-3-3L4 4M4-3L-3 4", "#e8372c", 2.8),
    Z: () => p(el(0, 1, 11), "#fff", K, 2.4) + ln("M0-5V1L5 4", K, 2.4) + p("M-4-15H4V-10H-4Z", "#ff5a3c", K, 2),
    D: () => p("M-13-11H6V3H-4L-9 8V3H-13Z", "#fff", K, 2.2) + p("M-2-3H13V9H10V14L4 9H-2Z", "#ffe45c", K, 2.2),
    K: () => p("M-12-8H4V11H-12Z", "#7fd8ff", K, 2.2) + p("M-5-12H12V7H-5Z", "#fff", K, 2.2) + ln("M0-3H7M0 1H5", K, 1.9),
    S: () => vol(el(0, -5, 6, 9), "#ff5a3c", hi(el(-2, -8, 2, 3), 0.6), "", 2.2) + ln("M-10-3Q-10 8 0 8Q10 8 10-3M0 8V13M-6 13H6", K, 2.6),
    T: () => p("M-9-12H9L6 4Q0 9-6 4Z", "#ffc524", K, 2.2) + ln("M-8-8H-13Q-13 0-6 1M8-8H13Q13 0 6 1", K, 2.4) + p("M-7 13V9H7V13Z", "#8a4a20", K, 2.2) + ln("M0 7V9", K, 3),
    mug: () => p("M-10-7H6V11Q-2 14-10 11Z", "#ffb01e", K, 2.2) + ln("M6-3H11V6H6", K, 2.6) + blobs([[-7, -9, 4], [-1, -11, 4.5], [4, -8, 3.5]], "#fff", 2),
    map: () => p("M-13-9L-5-12L5-8L13-11V9L5 12L-5 8L-13 11Z", "#ffe9b0", K, 2.2) + ln("M-9 5Q-3-6 2 1T9-5", "#e8372c", 2.4),
    book: () => p("M-11-12H8V11H-11Z", "#c8302a", K, 2.2) + p("M8-12H12V11H8Z", "#fff6e2", K, 2) + p(el(-1, -1, 4.500), "#ffd12e", K, 2)
  };
  F.sym = (k, s = 28, cls = "") => `<svg class="sym ${cls}" width="${s}" height="${s}" viewBox="-17 -17 34 34" aria-hidden="true">${(SYM[k] || SYM.star)()}</svg>`;
  F.symG = k => (SYM[k] || SYM.star)();
  // Kristall, Flamme und Stern überall im selben Comicstil
  F.IC.gem = F.sym("gem");
  F.IC.fire = F.sym("flame");
  F.IC.star = F.sym("star");
  F.IC.lock = F.sym("lock");
  F.flag = F.sym; // Kürzel wie bisher: W Wortschatz, G Grammatik, L Lesen, H Hören …
  F.unitFlag = u => (u.kind === "g" ? "G" : u.kind === "v" ? "W" : u.listen ? "H" : "L");
  /* Spielfeld auf der Karte: dicker runder Knopf, der auf dem Boden liegt */
  F.mapNode = (k, state, stars) => {
    const C = { done: ["#ffc81f", "#b96a08", "#fff3a0"], part: ["#ffc81f", "#b96a08", "#fff3a0"], open: ["#3fc95a", "#1a7434", "#c9ff9a"], locked: ["#9d95b0", "#5c5270", "#cfc9dd"] }[state];
    return `<svg class="field" viewBox="-36 -26 72 66" aria-hidden="true"><ellipse cx="3" cy="13" rx="31" ry="13" fill="#2a1020" opacity=".3"/>${p("M-27-2V7A27 19 0 0 0 27 7V-2Z", C[1], K, 2.8)}${p(el(0, -2, 27, 19), C[0], K, 2.8)}<ellipse cx="0" cy="-2" rx="20" ry="13" fill="${C[1]}" opacity=".35"/><path d="M-22-6A23 15 0 0 1 8-16A25 17 0 0 0-22-6Z" fill="${C[2]}" opacity=".95"/><g transform="translate(0 -4)">${SYM[state === "locked" ? "lock" : k]()}</g>${stars ? [[-17, 19, 0.8], [0, 24, 0.95], [17, 19, 0.8]].map(([x, y, s], i) => at(x, y, s, star(stars > i))).join("") : ""}</svg>`;
  };
  /* Wimpel der Liga */
  F.pennant = (c, s = 74) => `<svg class="burgee" width="${s}" height="${s}" viewBox="0 0 74 74" aria-hidden="true">${ln("M12 70V6", K, 8)}${ln("M12 70V6", "#c97b3c", 3.6)}${vol("M14 10Q36 4 68 26Q38 34 14 50Z", c, sh("M14 34Q40 28 70 24V54H14Z", 0.2), hi("M16 14Q34 10 52 20Q34 18 16 24Z", 0.45))}${at(31, 29, 0.85, star(1))}${p(el(12, 6, 5), "#ffd12e", K, 2.2)}</svg>`;
})(window.F);
