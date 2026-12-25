/* Fluenta – 3D-Modelle: Inseln, Natur, Bauwerke, Schiffe, Fundstücke (E-062). Alles eigene Formen aus js/gl.js.
   Maße in Metern, Ursprung = Fußpunkt, Vorderseite zeigt nach +z, Schiffe fahren nach +x. Figuren: js/people3d.js. */
"use strict";
(function (F) {
  const { M4, V, G, Mesh } = F.gl;
  const tf = M4.tf,
    PI = Math.PI;
  const W = (F.world3d = {});
  const shade = F.shade;
  const lerp = (a, b, k) => a + (b - a) * k;
  const sst = (a, b, x) => {
    const t = F.clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  W.lerp = lerp;
  W.sst = sst;
  const WOOD = "#b86f36",
    WOOD2 = "#a35d2a",
    DARK = "#6b3a1c",
    GOLD = "#ffc524",
    CREAM = "#fff0d0",
    GLASS = "#ffe27a",
    IRON = "#4a4f68",
    STONE = "#aaa4c8",
    RED = "#e8472e";

  /* ================= Stimmung je Akt: gleiche Farben wie die 2D-Kulissen ================= */
  const c3 = F.gl.rgb;
  W.ENV = {
    A1: { sun: [-0.55, 0.62, 0.56], orbDir: [-0.5, 0.34, -0.8], sky: ["#1e97ee", "#a5e6ff"], fog: "#d6f6ff", orb: "#fff6b8", sea: ["#0f86c4", "#1fb4d8", "#6fe6dc"], lit: [1.02, 0.985, 0.92], dark: [0.6, 0.55, 0.78], swell: 0.3, range: [70, 230] },
    A2: { sun: [-0.6, 0.6, 0.53], orbDir: [0.55, 0.3, -0.8], sky: ["#25b0a6", "#c2f3d2"], fog: "#e6fbdc", orb: "#fffbd0", sea: ["#0f8a86", "#1fae9c", "#8cf0c8"], lit: [1.01, 1.0, 0.9], dark: [0.56, 0.58, 0.74], swell: 0.28, range: [70, 230] },
    B1: { sun: [-0.5, 0.7, 0.5], orbDir: [-0.4, 0.3, -0.85], sky: ["#33456b", "#8fa8c0"], fog: "#a9bfd0", orb: "#d8e4ea", sea: ["#24486e", "#35668f", "#7fb0c8"], lit: [0.97, 0.99, 1.03], dark: [0.52, 0.54, 0.76], swell: 0.62, range: [45, 170], rain: 1 },
    B2: { sun: [-0.72, 0.42, 0.55], orbDir: [0.35, 0.13, -0.93], sky: ["#e0603f", "#ffc878"], fog: "#ffe2a4", orb: "#fff3bf", sea: ["#2a6f92", "#4a93a6", "#ffcf98"], lit: [1.05, 0.94, 0.8], dark: [0.62, 0.48, 0.68], swell: 0.26, range: [60, 210] },
    C1: { sun: [-0.5, 0.62, 0.6], orbDir: [0.35, 0.36, -0.86], sky: ["#1b1250", "#6a4fc0"], fog: "#9a80dc", orb: "#fff6d8", sea: ["#231d6e", "#3a3a9c", "#5fd0dc"], lit: [0.93, 0.93, 1.14], dark: [0.42, 0.4, 0.72], swell: 0.3, range: [50, 180], night: 1 }
  };
  for (const e of Object.values(W.ENV)) {
    e.sky = e.sky.map(c3);
    e.sea = e.sea.map(c3);
    e.fog = c3(e.fog);
    e.orb = c3(e.orb);
    e.foam = e.night ? [0.86, 0.9, 1] : e.rain ? [0.93, 0.96, 1] : [1, 1, 1];
    e.key = e.sun;
    e.sun = e.orbDir;
  }

  /* ================= Bausteine ================= */
  const ext = (poly, d, b = 0) => {
    // Umriss [x, y] in die Tiefe gezogen, Vorderseite +z
    const g = G.prism(poly.map(p => [p[0], -p[1]]), d, b);
    g.v = g.v.map(p => [p[0], -p[2], p[1] - d / 2]);
    return g;
  };
  W.ext = ext;
  const win = (k, x, y, z, w = 0.42, h = 0.56, ry = 0, c = GLASS) =>
    k.at(tf(x, y, z, ry), k => {
      k.box(w + 0.16, h + 0.16, 0.1, DARK, 0, -h / 2 - 0.08, 0, 0, { b: 0.03 });
      k.box(w, h, 0.06, c, 0, -h / 2, 0.045, 0, { b: 0.01, glow: 1, line: 0 });
      k.box(0.05, h, 0.05, DARK, 0, -h / 2, 0.075, 0, { b: 0, line: 0 });
      k.box(w, 0.05, 0.05, DARK, 0, -0.02, 0.075, 0, { b: 0, line: 0 });
      k.box(w + 0.26, 0.08, 0.2, WOOD, 0, -h / 2 - 0.13, 0.05, 0, { b: 0.02 });
    });
  const door = (k, x, z, w = 0.72, h = 1.25, c = "#2f8f8a", ry = 0) =>
    k.at(tf(x, 0, z, ry), k => {
      const a = w / 2,
        arch = (r, hh) => [...Array(9)].map((_, i) => [Math.cos((i / 8) * PI) * r, hh - r * 0.7 + Math.sin((i / 8) * PI) * r * 0.7]);
      k.add(ext([[-a - 0.1, 0], [a + 0.1, 0], ...arch(a + 0.1, h + 0.1)], 0.14, 0.02), DARK);
      k.add(ext([[-a, 0.02], [a, 0.02], ...arch(a, h)], 0.1, 0.02), c, { m: tf(0, 0, 0.05), line: 0.5 });
      for (const q of [-0.17, 0.17]) k.box(0.03, h * 0.72, 0.03, shade(c, -0.3), q * w * 1.05, 0.08, 0.1, 0, { b: 0, line: 0 });
      k.ball(0.05, GOLD, a * 0.62, h * 0.46, 0.13, { seg: 8 });
      k.box(w + 0.4, 0.1, 0.42, STONE, 0, 0, 0.22, 0, { b: 0.03 });
    });
  /* Satteldach mit gestuften Schindelreihen, First entlang x */
  const gable = (k, w, d, rh, c, y, over = 0.28, rows = 4) => {
    const L = Math.hypot(d / 2, rh),
      a = Math.atan2(rh, d / 2),
      n = Math.max(3, Math.round(w / 0.62));
    k.add(ext([[-d / 2, 0], [d / 2, 0], [0, rh]], w - 0.12, 0), CREAM, { m: tf(0, y, 0, PI / 2), line: 0.6 });
    for (const s of [1, -1])
      k.at(tf(0, y + rh, 0, s > 0 ? 0 : PI, 1, a), k => {
        const T = (L + over) / rows;
        for (let j = rows - 1; j >= 0; j--)
          for (let i = 0; i < n; i++) {
            const ww = (w + over * 1.6) / n,
              t = ((i * 7 + j * 5 + (s > 0 ? 0 : 3)) % 5) / 5;
            k.box(ww - 0.02, 0.09, T + 0.12, shade(c, -0.1 + t * 0.16), -((w + over * 1.6) / 2) + ww * (i + 0.5), 0.02 + (j === 0 ? 0 : 0) + (j % 2) * 0.012, T * (j + 0.5), 0, { b: 0, rx: 0.07, line: j === rows - 1 || i === 0 || i === n - 1 ? 1 : 0.45 });
          }
      });
    k.box(w + over * 1.9, 0.16, 0.26, shade(c, -0.24), 0, y + rh - 0.01, 0, 0, { b: 0.05 });
  };
  const hut = (k, w, h, d, wall, roof, o = {}) => {
    k.box(w + 0.16, 0.22, d + 0.16, STONE, 0, 0, 0, 0, { b: 0.06 });
    k.box(w, h, d, wall, 0, 0.1, 0, 0, { b: 0.03 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(0.17, h + 0.04, 0.17, WOOD2, (x * w) / 2, 0.1, (z * d) / 2, 0, { b: 0.03 });
    k.box(w + 0.1, 0.13, 0.13, WOOD2, 0, h - 0.02, d / 2, 0, { b: 0.02, line: 0.6 });
    door(k, o.dx ?? -w * 0.2, d / 2 + 0.02, 0.66, Math.min(1.25, h * 0.78), o.door);
    win(k, w * 0.25, h * 0.6, d / 2 + 0.03);
    win(k, w / 2 + 0.03, h * 0.6, 0, 0.42, 0.56, PI / 2);
    gable(k, w + 0.12, d + 0.12, o.rh || d * 0.52, roof, h + 0.08);
    if (o.chim !== 0) {
      k.box(0.36, 0.95, 0.36, "#b98a7a", w * 0.27, h + (o.rh || d * 0.52) * 0.45, -d * 0.18, 0, { b: 0.04 });
      k.box(0.46, 0.13, 0.46, "#8f6458", w * 0.27, h + (o.rh || d * 0.52) * 0.45 + 0.9, -d * 0.18, 0, { b: 0.03 });
    }
  };
  /* Rundturm: Farbringe, Gesims, Kegeldach */
  const tower = (k, r, h, c, roof, o = {}) => {
    k.cyl(r * 1.16, r * 1.1, 0.3, STONE, 0, 0, 0, { seg: 18 });
    const n = 14,
      top = o.top || r * 0.82;
    k.lathe([...Array(n + 1)].map((_, i) => [lerp(r, top, i / n), 0.25 + (h - 0.25) * (i / n)]), o.band ? p => (Math.floor((p[1] / h) * 5) % 2 ? o.band : c) : c, 0, 0, 0, { seg: 20 });
    k.cyl(top * 1.22, top * 1.22, 0.2, o.rim || WOOD2, 0, h, 0, { seg: 20 });
    if (roof) {
      k.lathe([[top * 1.42, 0], [top * 1.1, top * 0.34], [top * 0.55, top * 1.1], [top * 0.12, top * 1.95], [0, top * 2.05]], roof, 0, h + 0.18, 0, { seg: 18 });
      k.ball(top * 0.15, GOLD, 0, h + 0.18 + top * 2.12, 0, { seg: 8 });
    }
  };
  const battle = (k, w, h, d, c) => {
    k.box(w, h, d, c, 0, 0, 0, 0, { b: 0.05 });
    k.box(w + 0.22, 0.26, d + 0.22, shade(c, -0.12), 0, h - 0.1, 0, 0, { b: 0.05 });
    const n = Math.max(2, Math.round(w / 0.62));
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1]) {
        k.box((w / n) * 0.62, 0.36, 0.26, c, ((i + 0.5) / n - 0.5) * (w + 0.1), h + 0.14, (s * d) / 2, 0, { b: 0.04 });
        if (Math.abs(w - d) < 0.7) k.box(0.26, 0.36, (d / n) * 0.62, c, (s * w) / 2, h + 0.14, ((i + 0.5) / n - 0.5) * (d + 0.1), 0, { b: 0.04 });
      }
    // einzelne Mauersteine statt glatter Fläche
    const r = F.rng(F.hash("m" + w + h));
    for (let i = 0; i < 7; i++) k.box(0.34, 0.17, 0.05, shade(c, r() < 0.5 ? -0.12 : 0.18), (r() - 0.5) * (w - 0.6), 0.3 + r() * (h - 0.9), d / 2 + 0.01, 0, { b: 0.015, line: 0.35 });
  };
  const flag = (k, x, y, z, c = "#ff4f3c", s = 1) => {
    k.cyl(0.05 * s, 0.04 * s, 1.5 * s, WOOD2, x, y, z, { seg: 7 });
    k.ball(0.09 * s, GOLD, x, y + 1.52 * s, z, { seg: 8 });
    k.add(G.sheet(8, 3, (u, v) => [u * 0.95 * s, 1.42 * s - v * 0.56 * s * (1 - u * 0.12), Math.sin(u * 5) * 0.09 * s], 0.03), c, { m: tf(x, y, z), crease: 80 });
  };
  const awning = (k, w, d, c, y, z) =>
    k.add(
      G.sheet(10, 5, (u, v) => [(u - 0.5) * w, -v * 0.55 - Math.sin(v * PI) * -0.08 - (v > 0.9 ? 0.05 + 0.09 * Math.abs(Math.sin(u * PI * 5)) : 0), v * d], 0.05),
      p => (Math.floor((p[0] / w + 0.5) * 5) % 2 ? "#fff6e6" : c),
      { m: tf(0, y, z) }
    );
  const pillar = (k, x, y, z, h, r = 0.2, c = "#fff4e0") => {
    k.box(r * 2.9, 0.16, r * 2.9, c, x, y, z);
    k.cyl(r, r * 0.86, h - 0.3, c, x, y + 0.14, z, { seg: 12 });
    k.box(r * 2.9, 0.17, r * 2.9, c, x, y + h - 0.17, z);
  };
  const steps = (k, w, d, n, c, h = 0.2) => {
    for (let i = 0; i < n; i++) k.box(w - i * 0.5, h + 0.02, d - i * 0.5, i % 2 ? shade(c, 0.16) : c, 0, i * h, 0, 0, { b: 0.04 });
    return n * h;
  };
  /* Fels: kantiger Block mit eigener Form je Startwert */
  const rock = (k, s, c = "#8f89b8", seed = 1, sq = 0.9) => {
    const r = F.rng(seed * 977 + 13),
      n = 7,
      rows = [[0, 1.05], [0.34, 1], [0.72, 0.72], [1, 0.26]];
    const j = rows.map(() => [...Array(n)].map(() => 0.8 + r() * 0.42)),
      off = [r() - 0.5, r() - 0.5];
    const g = G.grid(n, 3, (u, v, i, q) => [Math.sin((i / n) * 2 * PI) * rows[q][1] * j[q][i] + off[0] * rows[q][0] * 0.6, rows[q][0] * sq * (0.9 + j[q][(i + 2) % n] * 0.12), Math.cos((i / n) * 2 * PI) * rows[q][1] * j[q][i] + off[1] * rows[q][0] * 0.6], true);
    const t = g.v.length;
    g.v.push([off[0] * 0.6, sq * 1.06, off[1] * 0.6], [0, 0, 0]);
    for (let i = 0; i < n; i++) g.f.push([3 * n + i, 3 * n + ((i + 1) % n), t], [(i + 1) % n, i, t + 1]);
    k.add(g, (p, u) => shade(c, u[1] > 0.55 ? 0.26 : u[0] < -0.35 ? 0.1 : -0.04), { m: tf(0, 0, 0, r() * 6, s), crease: 16 });
  };
  W.rock = rock;

  /* ================= Natur ================= */
  const leafBall = (k, r, c, x, y, z, seed = 1) => {
    // Laubkugel mit Büscheln, oben heller
    const g = G.ball(1, 0.86, 1, 16);
    g.v = g.v.map(p => {
      const a = Math.atan2(p[0], p[2]),
        q = 1 + 0.075 * Math.sin(a * 5 + seed) * Math.cos(p[1] * 5 + seed) + 0.05 * Math.sin(p[1] * 9 + a * 3);
      return p.map(e => e * q);
    });
    k.add(g, p => shade(c, p[1] > 0.42 ? 0.2 : p[1] < -0.45 ? -0.16 : 0), { m: tf(x, y, z, seed, r), crease: 70 });
  };
  const N = {
    palm(k, s = 0) {
      const h = 3.1 + (s % 3) * 0.45,
        lean = 0.75,
        P = [...Array(9)].map((_, i) => [lean * Math.pow(i / 8, 1.8), (i / 8) * h, 0]);
      k.tube(P, t => 0.25 - t * 0.1 + (t < 0.08 ? 0.07 : 0), "#c98243", { seg: 9 });
      for (let i = 1; i < 8; i++) k.add(G.ring(0.232 - i * 0.012, 0.035, 10, 5), "#94531f", { m: tf(P[i][0], P[i][1], 0, 0, 1, 0, -0.16 - i * 0.02), line: 0.35 });
      const n = 8;
      for (let i = 0; i < n; i++) {
        const c = i % 2 ? "#2fae4e" : "#1f9147",
          L = 1.75 + (i % 3) * 0.16;
        k.add(
          G.sheet(4, 11, (u, v) => {
            const cut = 0.66 + 0.34 * Math.abs(Math.sin(v * PI * 5.5)),
              w = Math.sin(Math.min(1, v * 1.12 + 0.09) * PI) * 0.4 * cut * (1 - v * 0.2) + 0.02,
              q = (u - 0.5) * 2;
            return [q * w, 0.5 * Math.sin(v * 2.1) - v * v * 1.28 - Math.abs(q) * w * 0.55, v * L];
          }, 0.045),
          (p, u) => (Math.abs(p[0]) < 0.07 ? shade(c, 0.3) : c),
          { m: tf(lean, h, 0, (i / n) * 2 * PI + s, 1), crease: 60 }
        );
      }
      for (let i = 0; i < 3; i++) k.ball(0.15, "#8a4a20", lean + Math.sin(i * 2.1) * 0.19, h - 0.13, Math.cos(i * 2.1) * 0.19, { seg: 9 });
    },
    tree(k, s = 0) {
      const c = ["#3fae3f", "#5cbf3a", "#2f9a48"][s % 3];
      k.tube([[0, 0, 0], [0.04, 0.6, 0], [-0.03, 1.5, 0]], t => 0.24 - t * 0.09 + (t < 0.1 ? 0.09 : 0), "#8a4a20", { seg: 8 });
      k.tube([[0, 0.95, 0], [0.4, 1.5, 0.1]], 0.08, "#8a4a20");
      [[0, 2.25, 0, 0.98], [-0.62, 1.8, 0.16, 0.7], [0.66, 1.88, 0.05, 0.72], [0.08, 1.76, 0.6, 0.62]].forEach(([x, y, z, r], i) => leafBall(k, r, i % 2 ? shade(c, 0.07) : c, x, y, z, i + s));
    },
    apple(k, s = 0) {
      N.tree(k, 1);
      [[-0.75, 1.62, 0.78], [0.2, 1.72, 1.2], [0.86, 1.72, 0.66], [0.36, 2.4, 0.9], [-0.35, 2.3, 0.86], [-1.2, 1.9, 0.42], [0.92, 2.25, 0.52]].forEach(([x, y, z]) => k.ball(0.14, "#f0402e", x, y, z, { seg: 9, gloss: 1 }));
    },
    pine(k, s = 0) {
      k.cyl(0.2, 0.15, 0.8, "#7a3f18", 0, 0, 0, { seg: 8 });
      const c = ["#1f7a5a", "#2a8a62", "#186a55"][s % 3];
      [[1.12, 0.45, 1.35], [0.9, 1.25, 1.2], [0.64, 2.0, 1.1]].forEach(([r, y, h], i) => {
        const g = G.lathe([[r * 0.35, 0.1], [r, 0], [r * 0.92, 0.1], [r * 0.45, h * 0.52], [0, h]], 14);
        g.v = g.v.map((p, q) => {
          const a = Math.atan2(p[0], p[2]),
            m = 1 + 0.1 * Math.sin(a * 7 + i) * (p[1] < 0.2 ? 1 : 0.35);
          return [p[0] * m, p[1] - (p[1] < 0.15 ? 0.1 * (0.5 + 0.5 * Math.sin(a * 7 + i)) : 0), p[2] * m];
        });
        k.add(g, shade(c, i * 0.09), { m: tf(0, y, 0, i * 0.5), crease: 50 });
      });
    },
    bush(k, s = 0) {
      const c = ["#3fae3f", "#2f9a48", "#5cbf3a"][s % 3];
      [[0, 0.34, 0, 0.55], [-0.46, 0.24, 0.1, 0.4], [0.46, 0.26, 0.05, 0.42], [0.1, 0.22, 0.38, 0.34]].forEach(([x, y, z, r], i) => leafBall(k, r, shade(c, i * 0.05), x, y, z, i + s));
      if (s % 2) for (let i = 0; i < 5; i++) k.ball(0.075, ["#ff7ab0", "#fff", "#ffd12e"][s % 3], Math.sin(i * 1.3) * 0.55, 0.42 + (i % 3) * 0.16, 0.42 + Math.cos(i * 1.3) * 0.16, { seg: 7, line: 0.6 });
    },
    rock(k, s = 0) {
      rock(k, 0.62, "#8f89b8", s + 1);
      k.at(tf(0.62, 0, 0.3), k => rock(k, 0.32, "#9a94c0", s + 5));
    },
    stump(k) {
      k.lathe([[0.42, 0], [0.32, 0.12], [0.29, 0.42]], "#9a5a2c", 0, 0, 0, { seg: 10 });
      k.cyl(0.25, 0.25, 0.03, "#e3b078", 0, 0.42, 0, { seg: 12, line: 0.5 });
      k.add(G.ring(0.14, 0.012, 12, 4), "#a8702f", { m: tf(0, 0.455, 0), line: 0 });
    },
    fern(k, s = 0) {
      for (let i = 0; i < 9; i++)
        k.add(G.sheet(2, 7, (u, v) => [(u - 0.5) * 0.3 * Math.sin(Math.min(1, v + 0.12) * PI) + 0.01, 0.95 * Math.sin(v * 1.9), v * 0.95], 0.035), i % 2 ? "#2fb59a" : "#1f8f86", { m: tf(0, 0, 0, (i / 9) * 6.28 + s, 1), crease: 70 });
      k.ball(0.13, "#ff7ae0", 0, 0.9, 0, { seg: 8, glow: 1 });
    },
    crystal(k, s = 0, col = ["#6ff0ea", "#b38bff", "#8fd8ff", "#b38bff"]) {
      [[0, 0, 1.5, 0.34, 0, col[0]], [0.42, 0.1, 0.95, 0.25, -0.4, col[1]], [-0.36, 0.14, 0.8, 0.22, 0.38, col[2]], [0.1, 0.4, 0.6, 0.18, 0.1, col[3]]].forEach(([x, z, h, r, a, c]) =>
        k.add(G.lathe([[r * 0.7, -0.1], [r, h * 0.62], [0, h]], 6), (p, u) => shade(c, u[0] < 0 ? 0.3 : u[0] > 0.5 ? -0.16 : 0), { m: tf(x, 0, z, s, 1, 0, a), crease: 5, gloss: 1 })
      );
    },
    ruin(k, s = 0) {
      const c = "#cbbfe6";
      k.box(1.5, 0.18, 0.9, shade(c, -0.12), 0, 0, 0, 0.1);
      pillar(k, -0.42, 0.15, 0, 1.75, 0.2, c);
      k.cyl(0.2, 0.17, 0.7, c, 0.42, 0.15, 0, { seg: 12 });
      k.cyl(0.18, 0.18, 0.8, c, 0.2, 0.2, 0.62, { rx: 0.05, rz: PI / 2 - 0.1, seg: 12 });
      leafBall(k, 0.25, "#2fb59a", -0.8, 0.12, 0.3, s);
    },
    barrel(k) {
      k.lathe([[0.27, 0], [0.34, 0.2], [0.36, 0.4], [0.34, 0.6], [0.27, 0.8]], p => (Math.floor((Math.atan2(p[0], p[2]) / PI + 1) * 6) % 2 ? "#c4743a" : "#b46530"), 0, 0, 0, { seg: 12 });
      for (const y of [0.16, 0.62]) k.add(G.ring(0.345, 0.028, 16, 5), "#5a5570", { m: tf(0, y, 0), line: 0.5 });
      k.cyl(0.24, 0.24, 0.03, "#e39a58", 0, 0.79, 0, { seg: 12, line: 0.4 });
    },
    crate(k, s = 0) {
      k.box(0.8, 0.8, 0.8, "#d08a4a", 0, 0, 0, 0, { b: 0.03 });
      for (const [x, y, w, h] of [[0, 0, 0.88, 0.13], [0, 0.7, 0.88, 0.13], [-0.375, 0, 0.13, 0.83], [0.375, 0, 0.13, 0.83]]) for (const r of [0, PI / 2]) k.at(tf(0, 0, 0, r), k => [-1, 1].forEach(z => k.box(w, h, 0.07, "#a8652f", x, y, z * 0.4, 0, { b: 0.02, line: 0.6 })));
      k.box(1, 0.1, 0.06, "#a8652f", -0.36, 0.1, 0.42, 0, { b: 0.02, line: 0.5, rz: 0.72 });
    },
    house(k, s = 0) {
      hut(k, 1.9, 1.5, 1.6, ["#ffe2ac", "#ffd0a0", "#fff0d0"][s % 3], ["#e8472e", "#2f8fd0", "#f2a01e"][s % 3]);
    }
  };
  W.nature = N;
  W.cloud = (k, s = 0) => {
    const c = "#ffffff";
    [[0, 0.6, 0, 1.5], [-1.5, 0.25, 0.1, 1.05], [1.6, 0.35, 0, 1.15], [0.8, 1.1, -0.2, 1.05], [-0.7, 1, 0.2, 0.9], [2.6, 0, 0.1, 0.7], [-2.5, 0, 0, 0.62]].forEach(([x, y, z, r], i) => k.ball([r, r * 0.82, r * 0.9], c, x + ((s * (i + 1)) % 3) * 0.12, y, z, { seg: 14, line: 0 }));
  };
  W.gull = k => {
    // Flügel sind eigene Teile, siehe W.gullWing
    k.ball([0.12, 0.1, 0.26], "#ffffff", 0, 0, 0, { seg: 9 });
    k.ball(0.1, "#ffffff", 0, 0.07, 0.25, { seg: 9 });
    k.add(G.lathe([[0.035, 0], [0, 0.13]], 6), "#ffb02e", { m: tf(0, 0.05, 0.34, 0, 1, PI / 2) });
    k.add(G.sheet(2, 2, (u, v) => [(u - 0.5) * (0.1 + v * 0.14), 0, -0.2 - v * 0.2], 0.03), "#d9e2ee");
  };
  W.gullWing = k => k.add(G.sheet(6, 3, (u, v) => [u * 0.8, Math.sin(u * 2.4) * 0.12, (v - 0.5) * 0.26 * (1 - u * 0.75) - u * 0.16], 0.025), p => (p[0] > 0.62 ? "#3d4558" : "#f4f8ff"), { crease: 70 });

  /* ================= Bauwerke: dasselbe wie auf der 2D-Karte, jede Insel hat ihr eigenes ================= */
  const lamp = (k, x, y, z, c = GLASS) => {
    k.lathe([[0.1, 0], [0.13, 0.06], [0.13, 0.28], [0.1, 0.34]], c, x, y, z, { seg: 8, glow: 1 });
    k.lathe([[0.18, 0], [0, 0.14]], IRON, x, y + 0.33, z, { seg: 8 });
    k.cyl(0.14, 0.14, 0.05, IRON, x, y - 0.04, z, { seg: 8 });
  };
  const lampPost = (k, x, z, h = 2.1) => {
    k.cyl(0.08, 0.055, h, IRON, x, 0, z, { seg: 8 });
    lamp(k, x, h, z);
  };
  const lighthouse = (k, c, light) => {
    [[0, 0, 1.75, 3], [1.4, 0.4, 0.9, 5], [-1.35, 0.6, 0.8, 8], [0.5, 1.35, 0.7, 11]].forEach(([x, z, s, i]) => k.at(tf(x, -0.1, z), k => rock(k, s, "#8f89b8", i, 0.7)));
    k.at(tf(0, 0.72, 0), k => {
      const h = 5.4,
        n = 20;
      k.lathe([...Array(n + 1)].map((_, i) => [lerp(1.02, 0.66, Math.pow(i / n, 0.8)), (h * i) / n]), p => (Math.floor((p[1] / h) * 5) % 2 ? c : "#fff6e6"), 0, 0, 0, { seg: 24 });
      door(k, 0, 0.99, 0.6, 1.15, "#7a3f18");
      win(k, 0, 2.6, 0.84, 0.3, 0.4);
      win(k, 0, 4.05, 0.74, 0.28, 0.36);
      k.cyl(0.98, 0.98, 0.16, IRON, 0, h, 0, { seg: 20 });
      for (let i = 0; i < 12; i++) k.cyl(0.028, 0.028, 0.44, IRON, Math.sin(i * 0.5236) * 0.9, h + 0.14, Math.cos(i * 0.5236) * 0.9, { seg: 5, line: 0.5 });
      k.add(G.ring(0.9, 0.035, 24, 5), IRON, { m: tf(0, h + 0.6, 0), line: 0.6 });
      k.cyl(0.46, 0.46, 0.88, light, 0, h + 0.14, 0, { seg: 12, glow: 1 });
      for (let i = 0; i < 6; i++) k.box(0.05, 0.9, 0.05, IRON, Math.sin(i * 1.047) * 0.47, h + 0.14, Math.cos(i * 1.047) * 0.47, 0, { b: 0, line: 0.5 });
      k.lathe([[0.74, 0], [0.6, 0.2], [0.2, 0.62], [0, 0.7]], c, 0, h + 1.0, 0, { seg: 18 });
      k.ball(0.11, GOLD, 0, h + 1.76, 0, { seg: 8 });
    });
  };
  const wreck = k =>
    k.at(tf(0, 0.35, 0, 0.35, 1, 0.1, -0.2), k => {
      W.ship(k, 3, "#e9dcc0", { old: 1 });
    });
  const market = (k, x, z, c, goods, ry = 0) =>
    k.at(tf(x, 0, z, ry), k => {
      k.box(1.8, 0.75, 0.8, WOOD, 0, 0, 0);
      k.box(1.95, 0.1, 0.95, "#d99a5a", 0, 0.74, 0);
      for (const q of [-0.85, 0.85]) for (const w of [-0.38, 0.42]) k.box(0.1, w > 0 ? 1.7 : 2.1, 0.1, WOOD2, q, 0, w);
      awning(k, 2.2, 1.35, c, 2.2, -0.62);
      for (let i = 0; i < 12; i++) k.ball(0.13, goods[i % goods.length], -0.66 + (i % 6) * 0.26, 0.9 + (i > 5 ? 0.12 : 0), 0.2 - Math.floor(i / 6) * 0.24, { seg: 8, gloss: 1 });
    });
  const hive = (k, x, z, s = 1) =>
    k.at(tf(x, 0, z, 0, s), k => {
      k.box(1.2, 0.3, 1.1, WOOD, 0, 0, 0);
      [[0.52, 0.3], [0.6, 0.55], [0.58, 0.8], [0.48, 1.05], [0.33, 1.27], [0.15, 1.42]].forEach(([r, y], i) => k.add(G.ring(r * 0.72, r * 0.36, 16, 7), i % 2 ? "#ffb52e" : "#f5a11f", { m: tf(0, y + 0.1, 0), crease: 70 }));
      k.cyl(0.4, 0.14, 1.1, "#f5a11f", 0, 0.35, 0, { line: 0 });
      k.ball([0.15, 0.17, 0.08], "#4a2410", 0, 0.55, 0.62, { seg: 9 });
    });
  const books = (k, x, y, z, n, seed) => {
    const r = F.rng(seed),
      C = ["#ff4f3c", "#2f8fd0", "#5fce2e", "#ffc524", "#8f4fc9", "#18a79b"];
    let q = x;
    for (let i = 0; i < n; i++) {
      const w = 0.1 + r() * 0.07,
        h = 0.42 + r() * 0.2;
      k.box(w, h, 0.32, C[Math.floor(r() * 6)], q + w / 2, y, z, 0, { b: 0.015, line: 0.5 });
      q += w + 0.012;
    }
  };
  /* Klanggläser: Glas mit Deckel, Schild und einem Licht darin */
  const jars = (k, x, y, z, n, seed) => {
    const r = F.rng(seed),
      C = ["#7ffcf2", "#ffb0e0", "#ffe07a", "#a8b4ff"];
    for (let i = 0; i < n; i++) {
      const h = 0.36 + r() * 0.12,
        c = C[Math.floor(r() * 4)];
      k.at(tf(x + i * 0.4, y, z), k => {
        k.cyl(0.14, 0.14, h, shade(c, -0.22), 0, 0, 0, { seg: 12, gloss: 1, line: 0.7 });
        k.cyl(0.1, 0.12, 0.07, "#8a5a2c", 0, h, 0, { seg: 10, line: 0.6 });
        k.ball([0.075, 0.1, 0.04], c, 0, h * 0.62, 0.115, { seg: 8, glow: 1, line: 0 });
        k.box(0.15, 0.1, 0.02, "#fff6e2", 0, 0.05, 0.135, 0, { b: 0, line: 0.4 });
      });
    }
  };
  const LM = {
    "A1.1": k => {
      k.at(tf(-1.9, 0, 0, 0.18), k => hut(k, 2.6, 1.9, 2, "#ffe2ac", RED));
      k.at(tf(1.1, 0, -0.5, -0.1), k => hut(k, 2.2, 2.7, 1.9, "#ffd0a0", "#2f8fd0"));
      k.at(tf(3.3, 0, 0.6), k => {
        k.box(0.32, 3.6, 0.32, WOOD, 0, 0, 0);
        k.tube([[-0.5, 2.3, 0], [0, 3.2, 0]], 0.09, WOOD2);
        k.box(2.1, 0.24, 0.24, WOOD, 0.4, 3.3, 0, 0, { rz: 0.2 });
        k.tube([[1.3, 3.65, 0], [1.3, 1.7, 0]], 0.035, "#d9c7a4", { line: 0.5 });
        k.box(0.75, 0.62, 0.62, GOLD, 1.3, 1.05, 0, 0.3);
      });
      k.at(tf(-3.6, 0, 1), k => N.barrel(k));
      k.at(tf(-3.9, 0, 0.3), k => N.barrel(k));
    },
    "A1.2": k => {
      k.lathe([[1.75, 0], [1.75, 0.25], [1.62, 0.3], [1.62, 2.1]], "#ffcf87", 0, 0, 0, { seg: 20 });
      for (let i = 0; i < 10; i++) k.box(0.13, 1.85, 0.13, WOOD2, Math.sin(i * 0.628 + 0.31) * 1.63, 0.26, Math.cos(i * 0.628 + 0.31) * 1.63, i * 0.628 + 0.31, { line: 0.7 });
      door(k, 0, 1.62, 0.8, 1.4);
      win(k, -1.0, 1.25, 1.32, 0.5, 0.6, -0.65);
      win(k, 1.0, 1.25, 1.32, 0.5, 0.6, 0.65);
      const th = G.lathe([[1.2, 0.2], [2.4, -0.12], [2.35, 0.08], [1.7, 0.85], [0.8, 1.6], [0.3, 1.8]], 26);
      th.v = th.v.map(p => {
        const a = Math.atan2(p[0], p[2]);
        return [p[0], p[1] - (p[1] < 0.1 ? 0.12 * Math.abs(Math.sin(a * 9)) : 0), p[2]];
      });
      k.add(th, (p, u) => (Math.floor(Math.atan2(p[0], p[2]) * 6.5) % 2 ? "#f0b544" : "#e2a231"), { m: tf(0, 2.1, 0), crease: 50 });
      k.at(tf(0, 3.86, 0, 0, 1.5), k => {
        // Riesige Teekanne auf dem Dach
        k.lathe([[0.18, 0], [0.42, 0.12], [0.5, 0.36], [0.4, 0.6], [0.2, 0.7]], p => (p[1] > 0.28 && p[1] < 0.42 ? "#fff" : "#ff5a7a"), 0, 0, 0, { seg: 18, gloss: 1 });
        k.lathe([[0.24, 0], [0.16, 0.08], [0, 0.11]], "#e8406a", 0, 0.68, 0);
        k.ball(0.07, GOLD, 0, 0.84, 0, { seg: 8 });
        k.tube([[-0.42, 0.25, 0], [-0.68, 0.38, 0], [-0.8, 0.66, 0]], t => 0.11 - t * 0.05, "#ff5a7a", { seg: 8 });
        k.tube([[0.44, 0.52, 0], [0.74, 0.56, 0], [0.78, 0.3, 0], [0.46, 0.18, 0]], 0.055, "#ff5a7a", { seg: 8 });
      });
      for (const x of [-2.9, 2.9]) {
        k.cyl(0.5, 0.5, 0.08, "#fff6e6", x, 0.7, 1.4, { seg: 14 });
        k.cyl(0.06, 0.06, 0.7, WOOD2, x, 0, 1.4, { seg: 7 });
        k.cyl(0.09, 0.07, 0.13, "#ff5a7a", x + 0.1, 0.78, 1.4, { seg: 8 });
      }
    },
    "A1.3": k => {
      const h = steps(k, 7, 4.2, 3, "#b9b4d6", 0.26);
      k.at(tf(0, h - 0.02, 0), k => {
        market(k, -1.55, 0, "#ff4f3c", ["#ffc524", "#ff5a3c", "#5fce2e"], 0.15);
        market(k, 1.5, -0.1, "#2f8fd0", ["#ff8a1e", "#8f4fc9", "#ffe45c"], -0.15);
        flag(k, 0, 0, -0.9, "#ffc524", 1.7);
      });
      k.at(tf(-3, 0, 2.3, 0.4), k => N.crate(k));
      k.at(tf(3.1, 0, 2.2), k => N.barrel(k));
    },
    "A1.4": k => lighthouse(k, "#e8372c", "#ffe45c"),
    "A1.5": k => {
      k.at(tf(-1.5, 0, -0.4, 0.2), k => hut(k, 2.6, 1.7, 2, "#fff0d0", "#2fae8e"));
      k.at(tf(1.8, 0, 0.3), k => {
        k.tube([[0, 0, 0], [0.25, 2.6, 0]], 0.06, "#fff6e6");
        k.add(G.lathe([[1.55, -0.62], [1.45, -0.4], [1, -0.08], [0.5, 0.12], [0, 0.18]], 24), p => (Math.floor((Math.atan2(p[0], p[2]) / PI + 1) * 6) % 2 ? "#ff5a3c" : "#fff6e6"), { m: tf(0.25, 2.6, 0, 0, 1, 0, -0.1), crease: 30 });
        k.box(0.8, 0.1, 1.8, "#2f8fd0", -0.1, 0.28, 0.5, 0.2);
        k.box(0.8, 0.1, 0.8, "#2f8fd0", -0.32, 0.36, -0.5, 0.2, { rx: 0.7 });
      });
      k.at(tf(0.7, 0.12, 2.3, 0.5, 0.55, 0.2), k => W.ship(k, 0, "#2f8fd0", { bare: 1 }));
    },
    "A1.6": k => {
      for (const s of [-1, 1]) {
        k.at(tf(s * 2.3, 0, 0), k => {
          battle(k, 1.8, 3.6, 1.8, "#c4bfe0");
          win(k, 0, 2.5, 0.93, 0.34, 0.6);
        });
        flag(k, s * 2.3, 3.6, 0, "#ff4f3c", 1.1);
      }
      k.add(ext([[-1.5, 0], [1.5, 0], [1.5, 0.5], [0.9, 0.95], [0, 1.15], [-0.9, 0.95], [-1.5, 0.5]].map(p => [p[0], 0.9 - p[1] * 0.8 + 0.4]).reverse(), 0.9), "#b2acd2", { m: tf(0, 1.9, 0) });
      battle(k, 0.01, 0.01, 0.01, "#b2acd2");
      k.box(3, 0.5, 1.1, "#c4bfe0", 0, 3.1, 0);
      for (let i = 0; i < 5; i++) k.box(0.32, 0.34, 0.3, "#c4bfe0", -1.1 + i * 0.55, 3.55, 0.4);
      for (let i = 0; i < 7; i++) k.cyl(0.055, 0.055, 2.4, IRON, -1.05 + i * 0.35, 0.3, 0.1, { seg: 6, line: 0.7 });
      for (const y of [0.9, 1.8]) k.box(2.6, 0.12, 0.12, IRON, 0, y, 0.1, 0, { line: 0.7 });
      lampPost(k, -3.7, 1.2);
      lampPost(k, 3.7, 1.2);
    },
    "A2.1": k => {
      [[0, 0, 2.2, 21], [-2.1, 0.5, 1.4, 4], [2.1, 0.3, 1.5, 9]].forEach(([x, z, s, i]) => k.at(tf(x, 0, z), k => rock(k, s, "#8f89b8", i, 0.95)));
      k.at(tf(0.1, 2.12, 0.1, 0.1, 0.8), k => hut(k, 1.9, 1.4, 1.6, "#ffe2ac", RED));
      [[-2, 1.42, 0.7], [2.3, 1.5, 0.6], [-1.1, 1.8, 1.1], [1.55, 1.9, 0.9]].forEach(([x, y, z], i) =>
        k.at(tf(x, y + 0.1, z, i), k => {
          W.gull(k);
          k.ball([0.13, 0.08, 0.24], "#9aa6ba", 0, 0.03, -0.02, { seg: 8 });
        })
      );
    },
    "A2.2": k => {
      [[-2.3, 0], [0, -0.7], [2.3, 0.1]].forEach(([x, z], i) => k.at(tf(x, 0, z, i, 1.15), k => N.apple(k, i)));
      k.at(tf(0.9, 0, 1.6, 0.3), k => N.crate(k));
      for (let i = 0; i < 6; i++) k.ball(0.15, "#f0402e", 0.68 + (i % 3) * 0.21, 0.88 + (i > 2 ? 0.08 : 0), 1.48 + Math.floor(i / 3) * 0.24, { seg: 9, gloss: 1 });
      k.tube([[-1.2, 0, 1.2], [-0.5, 2.1, 0.2]], 0.05, WOOD2);
      k.tube([[-0.8, 0, 1.35], [-0.1, 2.1, 0.35]], 0.05, WOOD2);
      for (let i = 1; i < 6; i++) k.tube([[-1.2 + i * 0.116, i * 0.35, 1.2 - i * 0.167], [-0.8 + i * 0.116, i * 0.35, 1.35 - i * 0.167]], 0.04, WOOD);
    },
    "A2.3": k => {
      [[-1.9, 0.2, 1.5, 1.9], [0.4, -0.6, 1.8, 2.7], [-0.4, 1.4, 0.9, 1.05]].forEach(([x, z, r, h], i) => {
        const g = G.lathe([[r, 0], [r * 0.82, h * 0.25], [r * 0.45, h * 0.68], [r * 0.14, h * 0.96], [0, h]], 14);
        k.add(g, (p, u) => (u[0] < -0.2 ? "#ffffff" : "#eef2fb"), { m: tf(x, 0, z, i), crease: 60 });
      });
      k.at(tf(2.7, 0, 0.1, -0.2), k => hut(k, 2, 1.6, 1.7, "#e0a868", "#6b4a8f", { door: "#7a3f18" }));
      k.tube([[0.9, 0.9, 1.1], [1.4, 2.5, 0.5]], 0.06, WOOD2);
      k.add(G.sheet(3, 3, (u, v) => [(u - 0.5) * 0.5, -v * 0.62, Math.sin(u * PI) * 0.1], 0.05), "#b9c4d6", { m: tf(0.86, 0.95, 1.14, 0.3, 1, 0.3), gloss: 1 });
    },
    "A2.4": k => {
      tower(k, 1.35, 3.7, "#fff0d0", RED, { top: 0.95 });
      door(k, 0, 1.33, 0.75, 1.35);
      win(k, 0, 2.5, 1.13, 0.4, 0.5);
      k.cyl(0.13, 0.13, 0.5, WOOD2, 0, 3.55, 0.95, { rx: PI / 2 });
      k.at(tf(1.9, 0, 1), k => [0, 1, 2].forEach(i => k.ball([0.34, 0.28, 0.46], "#f3deb0", (i % 2) * 0.5, 0.24 + (i === 2 ? 0.42 : 0), i === 2 ? 0.1 : 0, { seg: 9 })));
    },
    "A2.5": k => {
      hive(k, -1.8, 0.1, 1.15);
      hive(k, 0.1, -0.7, 1.45);
      hive(k, 2, 0.2, 1.1);
      k.at(tf(1, 0, 1.6), k => {
        k.cyl(0.24, 0.24, 0.42, "#ffb01e", 0, 0, 0, { seg: 12, gloss: 1 });
        k.cyl(0.27, 0.27, 0.12, "#fff6e2", 0, 0.42, 0, { seg: 12 });
      });
      for (let i = 0; i < 14; i++) k.at(tf(-3 + i * 0.46, 0, 1.5 + Math.sin(i * 2.3) * 0.5), k => (k.cyl(0.025, 0.02, 0.42, "#2f8f34", 0, 0, 0, { seg: 5, line: 0.5 }), k.ball([0.13, 0.09, 0.13], ["#ff7ab0", "#fff", "#8f6fe0", "#ffd12e"][i % 4], 0, 0.45, 0, { seg: 8 })));
    },
    "A2.6": k => {
      k.at(tf(-1.7, 0, -0.2, 0.15), k => hut(k, 2.3, 1.9, 1.9, "#ffd0a0", "#7a3fb0"));
      k.at(tf(1.7, 0, -0.4, -0.15), k => hut(k, 2.1, 1.6, 1.8, "#ffe2ac", "#2f8fd0"));
      const C = ["#ff4f3c", "#ffc524", "#5fce2e", "#ff7ab0", "#25b7ff"];
      for (const [z, y] of [[1.7, 3.1], [2.3, 2.7]]) {
        for (const x of [-3.2, 3.2]) k.cyl(0.08, 0.06, y + 0.2, WOOD2, x, 0, z, { seg: 7 });
        const P = [...Array(13)].map((_, i) => [-3.2 + (i / 12) * 6.4, y - Math.sin((i / 12) * PI) * 0.7, z]);
        k.tube(P, 0.025, DARK, { seg: 5, line: 0.4 });
        for (let i = 1; i < 12; i += 2) k.lathe([[0.08, 0], [0.2, 0.1], [0.2, 0.26], [0.08, 0.36]], C[(i + (z > 2 ? 1 : 0)) % 5], P[i][0], P[i][1] - 0.42, z, { seg: 10, glow: 1 });
      }
    },
    "B1.1": k => {
      k.at(tf(-1.2, 0, 0, 0.1), k => hut(k, 2.7, 1.9, 2.1, "#d9dcec", "#4a6a9a", { door: "#ffb01e" }));
      k.at(tf(1.8, 0, 0.1), k => {
        for (const [x, z] of [[-0.6, -0.5], [0.6, -0.5], [0, 0.6]]) k.tube([[x, 0, z], [0, 4.4, 0]], 0.07, "#b9c4d6");
        for (const y of [1.1, 2.2, 3.2]) k.add(G.ring(0.62 * (1 - y / 4.6), 0.045, 3, 5), "#b9c4d6", { m: tf(0, y, 0, 0.3) });
        k.cyl(0.04, 0.04, 1.2, IRON, 0, 4.3, 0, { seg: 6 });
        for (let i = 0; i < 3; i++) k.at(tf(0, 5.3, 0, i * 2.094), k => (k.tube([[0, 0, 0], [0.62, 0, 0]], 0.03, IRON, { seg: 5 }), k.ball(0.17, i ? "#ffc524" : "#ff4f3c", 0.66, 0, 0, { seg: 10 })));
        flag(k, 0, 4.0, 0, "#ff8a1e", 0.9);
      });
      k.at(tf(-3.1, 0, 1.2), k => rock(k, 0.7, "#7d7fa8", 4));
    },
    "B1.2": k => {
      k.at(tf(-2, 0, -0.2, 0.15), k => hut(k, 2.4, 1.9, 1.9, "#fff0d0", "#16827a"));
      k.at(tf(1.7, 0.1, 0.5, -0.15), k => {
        k.add(ext([[-1.9, 0], [1.6, 0], [2.1, 0.95], [-2.1, 0.95]], 1.7, 0.08), p => (p[1] > 0.7 ? "#fff6e6" : "#e8372c"));
        k.box(2.7, 0.95, 1.25, "#fff6e6", -0.2, 0.92, 0);
        for (let i = 0; i < 4; i++) win(k, -1.15 + i * 0.63, 1.45, 0.65, 0.32, 0.4, 0, "#8fe6f5");
        k.box(1.2, 0.6, 1, "#fff6e6", 0.4, 1.85, 0);
        win(k, 0.4, 2.15, 0.52, 0.7, 0.26, 0, "#8fe6f5");
        k.cyl(0.26, 0.24, 1, "#33415f", -0.85, 1.85, 0);
        k.cyl(0.275, 0.275, 0.24, "#ff5a3c", -0.85, 2.4, 0);
      });
    },
    "B1.3": k => {
      for (const s of [-1, 1])
        k.at(tf(s * 2.4, 0, 0), k => {
          battle(k, 1.5, 3, 1.7, "#a7a4c8");
          k.add(G.ring(0.5, 0.09, 18, 6), GOLD, { m: tf(0, 1.9, 0.9, 0, 1, PI / 2) });
          for (let i = 0; i < 4; i++) k.box(1.24, 0.08, 0.08, GOLD, 0, 1.86, 0.9, 0, { rz: (i * PI) / 4, line: 0.6 });
        });
      for (const s of [-1, 1])
        k.at(tf(s * 0.86, 0, 0.1, s * 0.22), k => {
          for (let i = 0; i < 4; i++) k.box(0.42, 2.4, 0.2, i % 2 ? "#8a4a20" : "#99562a", -0.63 + i * 0.42, 0, 0);
          for (const y of [0.4, 1.8]) k.box(1.75, 0.2, 0.12, IRON, 0, y, 0.12);
        });
    },
    "B1.4": k => wreck(k),
    "B1.5": k => {
      k.at(tf(1.9, 0, 0, -0.15), k => hut(k, 2.1, 1.7, 1.8, "#fff0d0", "#2fa84f"));
      k.at(tf(-1.3, 0, -0.2), k => {
        const r = y => 1.05 * (1 - y / 6.4),
          P = y => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => [x * r(y), y, z * r(y)]);
        for (let i = 0; i < 4; i++) k.tube([P(0)[i], P(5.4)[i]], 0.07, "#ff5a3c");
        for (let j = 0; j < 5; j++) {
          const a = P(j * 1.08),
            b = P((j + 1) * 1.08);
          for (let i = 0; i < 4; i++) {
            k.tube([b[i], b[(i + 1) % 4]], 0.045, "#fff6e6", { seg: 5 });
            k.tube([a[i], b[(i + 1) % 4]], 0.04, j % 2 ? "#ff5a3c" : "#fff6e6", { seg: 5 });
          }
        }
        k.ball(0.2, "#ffe45c", 0, 5.6, 0, { glow: 1, seg: 10 });
        k.add(G.lathe([[0.05, 0], [0.45, 0.14], [0.62, 0.36], [0.58, 0.36], [0.4, 0.2], [0, 0.08]], 16), "#e8eef8", { m: tf(0.35, 3.6, 0.45, 0.4, 1, 1.2) });
      });
    },
    "B1.6": k => {
      [[0, -0.4, 2.5, 6], [-2.2, 0.1, 1.7, 12], [2.1, 0, 1.6, 15], [0.4, 1.3, 1.1, 3]].forEach(([x, z, s, i]) => k.at(tf(x, 0, z), k => rock(k, s, "#8a86b2", i, 0.8)));
      k.at(tf(0.1, 1.9, 0.1), k => {
        k.cyl(0.11, 0.09, 2.6, WOOD, 0, 0, 0, { seg: 8 });
        const arrow = (y, s, c, r) => k.add(ext([[-0.9, -0.2], [0.8, -0.2], [1.15, 0], [0.8, 0.2], [-0.9, 0.2]], 0.12, 0.02), c, { m: tf(s * 0.2, y, 0.1, s < 0 ? PI + r : r) });
        arrow(2.2, 1, "#ffe2ac", 0.2);
        arrow(1.65, -1, "#f3c98a", 0.15);
        arrow(1.1, 1, "#ffe2ac", -0.1);
        k.ball(0.13, GOLD, 0, 2.68, 0, { seg: 8 });
      });
    },
    "B2.1": k => {
      const Y = "#ffb01e";
      k.at(tf(-1.2, 0, -0.5), k => {
        for (const x of [-0.8, 0.8]) for (const z of [-0.7, 0.7]) k.tube([[x, 0, z], [x * 0.45, 4.2, z * 0.6]], 0.1, Y);
        for (const y of [1.3, 2.7]) for (const z of [-1, 1]) k.box(1.3, 0.12, 0.12, Y, 0, y, z * 0.55);
        k.box(1.3, 0.2, 1.2, IRON, 0, 4.1, 0);
        k.box(0.9, 0.8, 0.9, "#ff5a3c", -0.1, 4.3, 0);
        win(k, 0.0, 4.75, 0.46, 0.5, 0.34, 0, "#8fe6f5");
        k.box(5.4, 0.2, 0.24, Y, 1.3, 5.2, 0);
        k.box(0.6, 0.55, 0.6, IRON, -1.2, 4.95, 0);
        k.tube([[-0.1, 6.1, 0], [3.7, 5.35, 0]], 0.03, IRON, { line: 0.5 });
        k.tube([[-0.1, 6.1, 0], [-1.3, 5.4, 0]], 0.03, IRON, { line: 0.5 });
        k.cyl(0.07, 0.05, 1.1, Y, -0.1, 5.05, 0);
        k.tube([[3.1, 5.2, 0], [3.1, 3.4, 0]], 0.03, IRON, { line: 0.5 });
        W.box20(k, 3.1, 2.45, 0, "#d6348a", 0.2);
      });
      [[-0.4, 0, 1.3, "#e8372c", 0.05], [1.8, 0, 1.2, "#2f8fd0", -0.04], [0.7, 0.92, 1.2, "#ffb01e", 0.1], [3.4, 0, -0.9, "#2fa84f", 1.4]].forEach(a => W.box20(k, ...a));
    },
    "B2.2": k => {
      const h = steps(k, 7, 4.6, 4, "#d6d0ea", 0.2);
      k.at(tf(0, h, 0), k => {
        k.box(4.6, 2.4, 2.4, "#e0b79a", 0, 0, -0.3);
        door(k, 0, 0.92, 0.95, 1.8, "#7a3f18");
        for (const x of [-2.3, -1.38, 1.38, 2.3]) pillar(k, x, 0, 1.35, 2.45, 0.22);
        k.box(5.7, 0.32, 3.9, "#fff6e2", 0, 2.42, 0);
        k.add(ext([[-2.95, 0], [2.95, 0], [0, 1.25]], 3.8, 0.04), "#fff6e2", { m: tf(0, 2.74, 0) });
        k.add(G.lathe([[0.36, 0], [0.36, 0.08]], 18), GOLD, { m: tf(0, 3.16, 1.9, 0, 1, PI / 2) });
        flag(k, 0, 3.9, 0, RED, 1.1);
      });
    },
    "B2.3": k => {
      const C = "#ff5a3c",
        n = 12,
        arc = i => [-3.6 + (7.2 * i) / n, 0.9 + Math.sin((i / n) * PI) * 2.5];
      for (const z of [-0.75, 0.75]) {
        k.tube([...Array(n + 1)].map((_, i) => [...arc(i), z]), 0.12, C, { seg: 7 });
        for (let i = 1; i < n; i++) k.tube([[arc(i)[0], 0.95, z], [arc(i)[0], arc(i)[1], z]], 0.05, C, { seg: 5 });
      }
      for (let i = 3; i < 10; i += 2) k.tube([[...arc(i), -0.75], [...arc(i), 0.75]], 0.06, C, { seg: 5 });
      k.box(8, 0.25, 1.75, "#c9b6a4", 0, 0.75, 0);
      for (const x of [-3.7, 3.7]) k.at(tf(x, 0, 0), k => battle(k, 1.1, 1.3, 2.1, "#b2acd2"));
      k.at(tf(-0.5, 0.98, 0), k => {
        k.box(1.9, 0.75, 0.95, GOLD, 0, 0.2, 0, 0, { b: 0.1 });
        for (let i = 0; i < 4; i++) win(k, -0.66 + i * 0.44, 0.65, 0.49, 0.26, 0.28, 0, "#8fe6f5");
        for (const x of [-0.6, 0.6]) for (const z of [-0.45, 0.45]) k.cyl(0.18, 0.18, 0.12, "#33324a", x, 0.2, z - 0.06, { rx: PI / 2, seg: 10 });
      });
    },
    "B2.4": k => {
      const C = "#d0644a";
      k.box(5, 2.1, 2.7, C, -0.4, 0, 0);
      for (let i = 0; i < 4; i++) k.add(ext([[0, 0], [1.25, 0], [0, 0.95]], 2.7, 0.02), p => (p[0] < 0.03 ? "#8fe6f5" : shade(C, -0.16)), { m: tf(-2.9 + i * 1.25, 2.1, 0) });
      for (let i = 0; i < 4; i++) win(k, -2.35 + i * 1.02, 1.3, 1.37, 0.5, 0.7);
      door(k, 1.55, 1.37, 0.85, 1.4, "#33415f");
      k.cyl(0.42, 0.32, 4.6, "#c2563c", 2.7, 0, -0.4, { seg: 14 });
      k.cyl(0.36, 0.35, 0.4, "#fff6e6", 2.7, 4.1, -0.4, { seg: 14 });
      k.at(tf(-3.4, 0, 1.6, 0.4), k => [0, 1, 2].forEach(i => k.box(0.8, 0.22, 0.6, i % 2 ? "#fff6e2" : "#efe3c8", 0, i * 0.22, 0, i * 0.12)));
    },
    "B2.5": k => {
      k.cyl(2.05, 2.0, 1.5, "#fff0d0", 0, 0, 0, { seg: 24 });
      k.cyl(2.2, 2.2, 0.2, "#d8b98a", 0, 1.45, 0, { seg: 24 });
      door(k, 0, 1.98, 0.75, 1.2, "#2b3a8f");
      win(k, -1.15, 0.95, 1.68, 0.4, 0.5, -0.6);
      win(k, 1.15, 0.95, 1.68, 0.4, 0.5, 0.6);
      k.lathe([[1.95, 0], [1.9, 0.5], [1.6, 1.15], [1.05, 1.68], [0.4, 1.92], [0, 1.96]], (p, u) => (Math.abs(p[0]) < 0.42 && p[2] > 0 ? "#16264a" : Math.floor((Math.atan2(p[0], p[2]) / PI + 1) * 8) % 2 ? "#6a8fd8" : "#7b9ee2"), 0, 1.64, 0, { seg: 32, crease: 50 });
      k.at(tf(0, 2.6, 0.7, 0, 1, 0.9), k => {
        k.cyl(0.32, 0.4, 2, GOLD, 0, 0, 0, { seg: 16, gloss: 1 });
        k.cyl(0.47, 0.47, 0.2, "#e79a1a", 0, 1.95, 0, { seg: 16 });
        k.cyl(0.38, 0.38, 0.04, "#8fe6f5", 0, 2.14, 0, { seg: 16, glow: 1, line: 0 });
      });
    },
    "B2.6": k => {
      for (const s of [-1, 1])
        k.at(tf(s * 2.4, 0, 0), k => {
          tower(k, 0.88, 3.1, "#fff6e6", "#4a4458", { rim: "#cfc6e0" });
          win(k, 0, 2.1, 0.8, 0.32, 0.6);
        });
      const top = x => 2.3 + 0.85 * Math.cos((x / 1.6) * 1.35);
      for (let i = 0; i < 11; i++) {
        const x = -1.5 + i * 0.3;
        k.cyl(0.05, 0.05, top(x), "#fff6e6", x, 0, 0, { seg: 6 });
        k.add(G.lathe([[0.09, 0], [0, 0.24]], 6), GOLD, { m: tf(x, top(x) - 0.02, 0) });
      }
      for (const y of [0.5, 1.7]) k.box(3.3, 0.12, 0.12, "#fff6e6", 0, y, 0);
      k.add(G.lathe([[0.42, 0], [0.42, 0.1]], 20), GOLD, { m: tf(0, 1.3, 0.05, 0, 1, PI / 2) });
    },
    "C1.1": k => {
      [[-2.2, 0, 2.4, 0.5], [-0.8, -0.5, 4, 0.62], [0.9, -0.2, 3.2, 0.56], [2.3, 0.3, 2, 0.46]].forEach(([x, z, h, w], i) =>
        k.at(tf(x, -0.05, z, i * 0.4 - 0.5, 1, 0, (i - 1.5) * -0.06), k => {
          k.add(G.prism([[w, w * 0.5], [-w * 0.8, w * 0.62], [-w, -w * 0.5], [w * 0.7, -w * 0.6]], h, 0.12, 0.72), (p, u) => shade("#8f88c4", u[0] < -0.3 ? 0.2 : 0), { crease: 14 });
          // Leuchtende Zeichen im Stein
          const y = h * 0.55,
            z = w * 0.5;
          k.tube([[-0.18, y + 0.3, z], [0.12, y + 0.36, z], [0.16, y, z], [-0.1, y - 0.06, z], [-0.12, y - 0.36, z]], 0.035, "#7ffcf2", { glow: 1, line: 0, seg: 5 });
        })
      );
      k.at(tf(-3.1, 0, 1.4), k => N.crystal(k));
    },
    "C1.2": k => {
      const g = G.lathe([[3, 0], [2.9, 0.9], [2.4, 1.9], [1.5, 2.7], [0.5, 3.05], [0, 3.1]], 13, 1.05, 0.75);
      const r = F.rng(5),
        jit = g.v.map(() => 0.92 + r() * 0.16);
      g.v = g.v.map((p, i) => p.map(e => e * jit[i]));
      k.add(g, (p, u) => shade("#776db0", u[1] > 0.6 ? 0.2 : u[0] < -0.3 ? 0.08 : -0.06), { m: tf(0, 0, -0.4), crease: 14 });
      const mouth = s => [...Array(11)].map((_, i) => [Math.cos((i / 10) * PI) * 1.05 * s, Math.sin((i / 10) * PI) * 1.75 * s]);
      k.add(ext(mouth(1.18), 0.5, 0.08), "#8f86c8", { m: tf(0, 0, 1.72) });
      k.add(ext(mouth(1), 0.1), "#170d33", { m: tf(0, 0, 1.96) });
      for (const s of [0.36, 0.6, 0.84]) k.tube(mouth(s).map(p => [p[0], p[1] + 0.02, 2.03]), 0.04, "#6ff0ea", { glow: 1, line: 0, seg: 5 });
      k.at(tf(-2.4, 0, 1.6), k => N.crystal(k));
      k.at(tf(2.4, 0, 1.6, 1, 0.8), k => N.crystal(k));
    },
    "C1.3": k => {
      const h = steps(k, 6.6, 4, 2, "#cbc6e4", 0.2);
      k.at(tf(0, h, 0), k => {
        k.box(5.2, 3.1, 0.35, "#5a2b12", 0, 0, -0.9);
        for (const x of [-2.6, 0, 2.6]) k.box(0.22, 3.3, 1.05, "#8a4a20", x, 0, -0.5);
        for (let j = 0; j < 4; j++) {
          k.box(5.2, 0.12, 0.95, "#8a4a20", 0, j * 0.82, -0.5);
          jars(k, -2.27, j * 0.82 + 0.12, -0.3, 6, j + 3);
          jars(k, 0.3, j * 0.82 + 0.12, -0.3, 6, j + 13);
        }
        k.add(ext([[-3, 0], [3, 0], [0, 1.15]], 1.9, 0.05), "#7a5fc0", { m: tf(0, 3.25, -0.4) });
        k.add(G.lathe([[0.32, 0], [0.32, 0.08]], 16), "#7ffcf2", { m: tf(0, 3.68, 0.54, 0, 1, PI / 2), glow: 1 });
      });
      lampPost(k, -3, 1.6, 1.9);
      lampPost(k, 3, 1.6, 1.9);
    },
    "C1.4": k => {
      k.cyl(2.5, 2.5, 0.35, "#cbc6e4", 0, 0, 0, { seg: 24 });
      for (const [x, z, i] of [[-0.9, 0.3, 0], [0.9, 0.2, 1], [0, -0.7, 2]]) k.at(tf(x, 0.3, z, 0, 0.8), k => (i === 2 ? N.tree(k, 2) : N.fern(k, i)));
      // Gläserner Kuppelbau: nur das Gerüst, die Scheiben sind offen
      const n = 10;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI;
        k.tube([...Array(9)].map((_, j) => {
          const t = j / 8,
            r = j < 3 ? 2.35 : 2.35 * Math.cos(((j - 2) / 6) * 1.5),
            y = j < 3 ? 0.3 + j * 0.75 : 1.8 + Math.sin(((j - 2) / 6) * 1.5) * 1.9;
          return [Math.sin(a) * r, y, Math.cos(a) * r];
        }), 0.06, "#eafffa", { seg: 6 });
      }
      for (const [y, r] of [[1.8, 2.35], [2.75, 2.05], [3.42, 1.25]]) k.add(G.ring(r, 0.05, 30, 5), "#eafffa", { m: tf(0, y, 0) });
      k.ball(0.17, GOLD, 0, 3.8, 0, { seg: 10 });
      k.at(tf(-2.9, 0, 1.6), k => N.fern(k));
    },
    "C1.5": k => lighthouse(k, "#4a3f8a", "#ff9a2e"),
    "C1.6": k => {
      const h = steps(k, 7, 5, 5, "#a7a0d0", 0.3);
      k.at(tf(0, h, 0), k => {
        k.box(3.4, 2, 2.2, "#cbbfe6", 0, 0, -0.2);
        k.add(ext([[-0.6, 0], [0.6, 0], [0.6, 1.1], [0.35, 1.5], [-0.35, 1.5], [-0.6, 1.1]], 0.12), "#170d33", { m: tf(0, 0, 0.92) });
        for (const x of [-1.5, -0.95, 0.95, 1.5]) pillar(k, x, 0, 1.2, 2, 0.16, "#d9cff0");
        k.add(ext([[-2.2, 0], [2.2, 0], [0, 1.5]], 3.1, 0.05), "#7a5fc0", { m: tf(0, 2, 0.1) });
        k.add(G.ring(0.34, 0.07, 18, 6), "#7ffcf2", { m: tf(0, 2.56, 1.68, 0, 1, PI / 2), glow: 1 });
        k.ball(0.17, "#7ffcf2", 0, 2.56, 1.68, { seg: 10, glow: 1 });
      });
      // Hier wohnen Leute: ein Haus und Wäsche auf der Leine
      k.at(tf(4.1, 0, 1.5, -0.5, 0.95), k => N.house(k));
      for (const x of [-3.3, -1]) k.cyl(0.06, 0.05, 1.75, WOOD, x, 0, 4.4, { seg: 8 });
      k.tube([[-3.3, 1.66, 4.4], [-2.15, 1.52, 4.4], [-1, 1.66, 4.4]], 0.016, "#fff6e2", { seg: 5, line: 0.6 });
      [["#ff7a5c", 0.42, 0.62], ["#fff6e2", 0.5, 0.78], ["#7fd0ff", 0.36, 0.5], ["#ffd45c", 0.3, 0.66]].forEach(([c, w, h], i) =>
        k.add(G.sheet(6, 5, (u, v) => [(u - 0.5) * w, -v * h, 0.05 * Math.sin(u * 5 + i) * v], 0.02), c, { m: tf(-2.9 + i * 0.5, 1.56, 4.4), crease: 40 })
      );
    },
    "end:A1": k => {
      for (const s of [-1, 1])
        k.at(tf(s * 2.5, 0, -0.1), k => {
          battle(k, 2.1, 2.3, 2, "#ffd9a0");
          win(k, 0, 1.4, 1.02, 0.4, 0.55);
          flag(k, 0, 2.3, 0, "#2f8fd0", 1);
        });
      k.box(2.2, 4.2, 2.2, "#fff0d0", 0, 0, -0.1, 0, { b: 0.08 });
      door(k, 0, 1.02, 1, 1.7, "#7a3f18");
      k.add(G.lathe([[0.7, 0], [0.7, 0.12]], 22), DARK, { m: tf(0, 3.1, 0.98, 0, 1, PI / 2) });
      k.add(G.lathe([[0.58, 0], [0.58, 0.05]], 22), "#fffaf0", { m: tf(0, 3.1, 1.1, 0, 1, PI / 2), line: 0 });
      k.box(0.07, 0.45, 0.04, DARK, 0, 3.08, 1.17, 0, { b: 0, line: 0 });
      k.box(0.07, 0.32, 0.04, DARK, 0, 3.08, 1.17, 0, { b: 0, line: 0, rz: -1.1 });
      k.box(2.5, 0.22, 2.5, WOOD2, 0, 4.15, -0.1);
      k.add(G.prism([[1.35, 1.35], [-1.35, 1.35], [-1.35, -1.35], [1.35, -1.35]], 1.7, 0, 0.04), RED, { m: tf(0, 4.35, -0.1) });
      k.ball(0.17, GOLD, 0, 6.1, -0.1, { seg: 9 });
    },
    "end:A2": k => {
      const C = "#5b6478";
      k.box(2.6, 5.2, 2.3, C, -1.3, 0, -0.2);
      k.box(3.4, 3.4, 2.5, "#737d94", 1.6, 0, 0);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) win(k, -2.1 + i * 0.8, 1.4 + j * 1.05, 0.97, 0.44, 0.6, 0, (i + j) % 3 ? "#ffe27a" : "#39445c");
      for (let i = 0; i < 4; i++) win(k, 0.5 + i * 0.75, 2.35, 1.27, 0.46, 0.66);
      door(k, 1.6, 1.27, 1, 1.35, "#1c2333");
      k.box(2.9, 0.3, 2.6, "#3a4256", -1.3, 5.15, -0.2);
      k.box(3.7, 0.28, 2.8, "#3a4256", 1.6, 3.35, 0);
      k.box(3, 0.7, 0.2, "#1c2333", 1.6, 3.7, 1.2);
      for (let i = 0; i < 3; i++) k.tube([...Array(8)].map((_, j) => [0.45 + j * 0.33, 3.9 + i * 0.16 + Math.sin(j * 1.6) * 0.06, 1.33]), 0.035, "#dfe8f5", { glow: 1, line: 0, seg: 5 });
      flag(k, -1.3, 5.4, -0.2, "#8a93a8", 1.2);
    },
    "end:B1": k => {
      // Die „Grey Heron“ liegt im Trockendock
      k.at(tf(0, 1.05, 0, 0.25, 0.92), k => W.ship(k, 3, "#8a1f2c", { hull: "#3a3050", sail: "#cfc8d8" }));
      k.at(tf(0, 0, 0, 0.25), k => {
        for (const x of [-2.4, -0.8, 0.8, 2.4]) {
          k.box(0.36, 0.42, 3, WOOD, x, 0, 0);
          for (const s of [-1, 1]) k.box(0.2, 1.75, 0.2, WOOD2, x, 0.1, s * 1.42, 0, { rx: s * -0.2 });
        }
        k.at(tf(3.1, 0, 1.9), k => N.barrel(k));
      });
    },
    "end:B2": k => {
      const h = steps(k, 7.4, 4.8, 3, "#cbc6e4", 0.22);
      k.at(tf(0, h, 0), k => {
        k.box(5, 2.2, 2.4, "#d9ab84", 0, 0, -0.3);
        for (const x of [-2.4, -1.5, 1.5, 2.4]) pillar(k, x, 0, 1.3, 2.25, 0.22);
        door(k, 0, 0.92, 1.05, 1.7, "#1f5a4a");
        for (const x of [-1.95, 1.95]) win(k, x, 1.3, 0.92, 0.36, 0.7);
        k.box(6, 0.4, 3.7, "#fff6e2", 0, 2.2, 0);
        k.cyl(1.55, 1.5, 0.6, "#fff6e2", 0, 2.58, -0.2, { seg: 24 });
        k.lathe([[1.5, 0], [1.46, 0.5], [1.15, 1.1], [0.6, 1.5], [0, 1.62]], p => (Math.floor((Math.atan2(p[0], p[2]) / PI + 1) * 8) % 2 ? "#2fa88a" : "#38b898"), 0, 3.15, -0.2, { seg: 32, crease: 50 });
        k.cyl(0.24, 0.2, 0.5, "#fff6e2", 0, 4.7, -0.2, { seg: 10 });
        flag(k, 0, 5.1, -0.2, GOLD, 0.9);
      });
    },
    "end:C1": k => {
      W.volcano(k, 1);
      k.at(tf(0, 0, 2.4, 0, 0.82), k => {
        for (const s of [-1, 1]) k.at(tf(s * 1.9, 0, 0), k => (battle(k, 1.2, 2.7, 1.2, "#54497c"), win(k, 0, 1.8, 0.62, 0.32, 0.5, 0, "#ff9a2e")));
        k.box(2.8, 1.8, 0.9, "#443a68", 0, 0, 0);
        k.add(ext([[-0.55, 0], [0.55, 0], [0.55, 0.75], [0, 1.25], [-0.55, 0.75]], 0.1), "#ff8a1e", { m: tf(0, 0, 0.45), glow: 1 });
      });
    }
  };
  W.box20 = (k, x, y, z, c, ry) =>
    k.at(tf(x, y, z, ry), k => {
      k.box(1.9, 0.92, 0.9, c, 0, 0, 0, 0, { b: 0.04 });
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.box(0.1, 0.7, 0.05, shade(c, -0.2), -0.75 + i * 0.25, 0.11, s * 0.45, 0, { b: 0.01, line: 0 });
    });
  W.volcano = (k, s) => {
    const n = 18,
      r = F.rng(31),
      g = G.lathe([[3.9, 0], [3.1, 0.9], [2.2, 2.3], [1.5, 3.9], [1.12, 4.9], [0.85, 4.9], [0.7, 4.5]], n, 1, 0.8),
      j = [...Array(n)].map(() => 0.88 + r() * 0.24);
    g.v = g.v.map((p, i) => [p[0] * (i < n * 7 ? j[i % n] : 1), p[1] * (i < n * 7 ? 1 : 1), p[2] * (i < n * 7 ? j[i % n] : 1)]);
    k.add(g, (p, u) => (p[1] > 4.4 && Math.hypot(p[0], p[2]) < 0.9 ? "#ff8a1e" : shade("#7a4660", u[1] > 0.6 ? 0.14 : u[0] < -0.4 ? 0.1 : 0)), { m: tf(0, 0, -0.8, 0, s), crease: 18 });
    for (const [a, len] of [[0.25, 0.7], [-0.5, 0.45], [0.95, 0.4]])
      k.add(
        G.sheet(3, 10, (u, v) => {
          const t = v * len,
            rr = lerp(1.05, 3.4, Math.pow(t, 1.15)),
            aa = a + (u - 0.5) * (0.36 - 0.2 * v) + Math.sin(v * 7) * 0.05;
          return [Math.sin(aa) * rr, 5 - t * 5.4 + 0.02, Math.cos(aa) * rr * 0.8 - 0.8 + 0.14];
        }, 0.16),
        p => (Math.abs(p[0]) % 0.3 < 0.12 ? "#ffd04a" : "#ff7a1e"),
        { m: tf(0, 0, 0, 0, s), glow: 1 }
      );
  };
  W.landmark = (k, id) => (LM[id] || LM["A1.1"])(k);
  /* Höhe des Bauwerks (für die Kamera) */
  W.LMH = { "A1.4": 7.6, "C1.5": 7.6, "A2.4": 5.6, "B1.1": 5.4, "B1.5": 5.8, "B2.1": 6, "B2.4": 4.6, "end:A1": 6, "end:A2": 5.6, "end:C1": 5, "end:B2": 6.6, "B2.2": 5.6, "C1.6": 5, "B1.4": 6, "end:B1": 6.4, "B2.6": 5.4, "A1.2": 5.4 };

  /* ================= Schiffe: wachsen mit dem Niveau ================= */
  W.SHIP = [
    { L: 3.6, B: 0.8, D: 0.62 },
    { L: 5, B: 0.98, D: 0.8 },
    { L: 6.2, B: 1.2, D: 1 },
    { L: 8, B: 1.4, D: 1.25 },
    { L: 9.6, B: 1.55, D: 1.4 }
  ];
  W.ship = function (k, lvl, color, o = {}) {
    const S = W.SHIP[lvl],
      { L, B, D } = S,
      hullC = o.hull || (o.old ? "#8a5a34" : ["#c97b3c", "#efe6d4", "#d8482e", "#a05a28", "#22659a"][lvl]);
    const wid = u => B * (0.66 + 0.34 * Math.sin(Math.min(1, u * 1.9) * (PI / 2))) * Math.pow(1 - Math.pow(u, 3.6), 0.72),
      rail = u => D * (0.72 + 0.62 * Math.pow(Math.max(0, u - 0.42) / 0.58, 2.1) + 0.42 * Math.pow(Math.max(0, 0.42 - u) / 0.42, 2)),
      keel = u => -D * 0.5 * (1 - Math.pow(u, 5)) + D * 0.35 * Math.pow(u, 9),
      X = u => (u - 0.5) * L + Math.pow(u, 6) * D * 0.35;
    const sec = (u, v) => {
      const t = (v - 0.5) * PI,
        s = Math.sin(t),
        y = 1 - Math.pow(Math.abs(Math.cos(t)), 1.25);
      return [X(u) + (y - 0.6) * D * 0.3 * Math.pow(u, 4), lerp(keel(u), rail(u), y), Math.sign(s) * Math.pow(Math.abs(s), 0.62) * wid(u)];
    };
    const plank = [hullC, shade(hullC, -0.1)],
      wl = o.old ? shade(hullC, -0.25) : lvl === 1 ? "#e8472e" : shade(hullC, -0.3);
    k.add(
      G.sheet(26, 16, (u, v) => sec(u, v), 0.1),
      (p, u, i) => {
        // Reihe quer zum Rumpf: Planken folgen so genau dem Schwung
        const j = Math.floor(Math.floor(i / 4) / 26),
          q = Math.min(j, 15 - j);
        return i >= 26 * 16 * 4 ? plank[1] : q > 5 ? wl : plank[q % 2];
      },
      { crease: 50 }
    );
    // Spiegel am Heck
    k.add(ext([...Array(13)].map((_, i) => {
      const p = sec(0, i / 12);
      return [p[2], p[1]];
    }), 0.12, 0), shade(hullC, 0.08), { m: tf(X(0), 0, 0, PI / 2) });
    for (const s of [0, 1]) k.tube([...Array(20)].map((_, i) => V.add(sec(i / 19, s), [0, 0.02, 0])), 0.07 + lvl * 0.008, lvl > 1 && !o.old ? "#ffd12e" : WOOD2, { seg: 6 });
    if (lvl > 1 && !o.old) for (const s of [0.07, 0.93]) k.tube([...Array(16)].map((_, i) => sec(0.02 + (i / 15) * 0.9, s === 0.07 ? 0.16 : 0.84)).map(p => [p[0], p[1], p[2] * 1.03]), 0.045, "#ffd12e", { seg: 5, line: 0.5 });
    // Deck
    const dk = u => rail(u) - D * (lvl ? 0.26 : 0.46);
    k.add(G.sheet(2, 14, (u, v) => [X(0.02 + v * 0.9), Math.min(dk(0.02 + v * 0.9), dk(0.45) + D * 0.12), (u - 0.5) * 2 * wid(0.02 + v * 0.9) * 0.93], 0.06), p => (Math.floor(p[2] * 5 + 50) % 2 ? "#dba262" : "#cf9252"), { line: 0 });
    const dy = dk(0.45);
    S.deck = dy;
    if (!lvl) {
      for (const u of [0.2, 0.62]) k.box(0.34, 0.07, wid(u) * 1.75, "#e3b078", X(u), dy + 0.24, 0);
      // Unter Segel liegen die Ruder längs im Boot
      if (!o.bare) for (const s of [-1, 1]) k.at(tf(X(0.13), dy + 0.35, s * B * 0.52, s * -0.05), k => (k.tube([[0, 0, 0], [L * 0.5, 0, 0]], 0.04, "#e3b078"), k.box(0.5, 0.05, 0.2, RED, L * 0.5 + 0.2, -0.025, 0, 0, { b: 0.02 })));
    }
    if (o.bare) return S;
    const sailC = o.sail || (lvl === 4 ? "#e9fffb" : "#fff3d6");
    const mast = (x, h, r = 0.1) => {
      k.cyl(r, r * 0.6, h, "#b0652f", x, dy - 0.1, 0, { seg: 9 });
      if (h > 3) k.cyl(r * 2.6, r * 2.9, 0.26, WOOD2, x, dy + h * 0.8, 0, { seg: 12 });
    };
    const pen = (x, y, s = 1) => {
      k.add(G.sheet(6, 2, (u, v) => [-u * 0.9 * s, (0.5 - v) * 0.34 * s * (1 - u * 0.86), Math.sin(u * 5) * 0.09], 0.025), "#ffd12e", { m: tf(x, y, 0), crease: 80 });
      k.ball(0.07 * s, GOLD, x, y + 0.2 * s, 0, { seg: 7 });
    };
    /* Rahsegel: bauscht sich nach vorn, Farbstreifen in der Farbe des Profils */
    const sail = (x, top, w, h, yaw = 0.42) => {
      k.at(tf(x, top, 0, yaw), k => {
        k.tube([[0.08, 0, -w * 0.56], [0.08, 0, w * 0.56]], t => 0.062 - Math.abs(t - 0.5) * 0.05, "#b0652f", { seg: 7 });
        const torn = o.old;
        k.add(
          G.sheet(12, 12, (u, v) => {
            const b = Math.pow(Math.sin(u * PI), 0.75) * Math.sin(Math.min(1, v * 0.86 + 0.08) * PI) * w * 0.27;
            return [0.12 + b, -v * h * (1 - (torn ? 0.28 * Math.abs(Math.sin(u * 9)) : 0.07 * Math.sin(u * PI))) - 0.02, (u - 0.5) * w * (0.94 + v * 0.1)];
          }, 0.045),
          (p, u, i) => {
            const j = Math.floor(Math.floor(i / 4) / 12);
            return i < 576 && j > 3 && j < 8 && !torn ? color : sailC;
          },
          { crease: 60 }
        );
        k.tube([[0.1, -h, -w * 0.52], [0.02, -h - 0.45, -w * 0.4]], 0.02, "#d9c7a4", { line: 0.4, seg: 4 });
        k.tube([[0.1, -h, w * 0.52], [0.02, -h - 0.45, w * 0.4]], 0.02, "#d9c7a4", { line: 0.4, seg: 4 });
      });
    };
    const rope = (a, b) => k.tube([a, V.add(V.mix(a, b, 0.5), [0, -0.1, 0]), b], 0.018, "#8a6a48", { seg: 4, line: 0.35 });
    const bow = [X(1), rail(1), 0],
      stern = [X(0), rail(0), 0];
    if (!lvl) {
      mast(X(0.55), 2.7, 0.07);
      sail(X(0.55), dy + 2.45, 1.5, 1.35);
      pen(X(0.55), dy + 2.62, 0.7);
      rope([X(0.55), dy + 2.4, 0], bow);
      rope([X(0.55), dy + 2.4, 0], stern);
    } else if (lvl === 1) {
      const mx = X(0.58);
      mast(mx, 4.4, 0.085);
      k.tube([[mx, dy + 0.75, 0], [X(0.05), dy + 0.85, 0.22]], 0.05, "#b0652f");
      k.add(G.sheet(8, 10, (u, v) => {
        const a = V.mix([mx - 0.08, dy + 4.2, 0], [mx - 0.08, dy + 0.9, 0], v),
          b = V.mix([mx - 0.12, dy + 4.2, 0], [X(0.07), dy + 1, 0.2], v),
          p = V.mix(a, b, u);
        return [p[0], p[1], p[2] + Math.sin(u * PI) * v * 0.42];
      }, 0.045), (p, u, i) => (i < 320 && [5, 6, 7].includes(Math.floor(Math.floor(i / 4) / 8)) ? color : sailC), { crease: 60 });
      k.add(G.sheet(6, 9, (u, v) => {
        const a = V.mix([mx + 0.1, dy + 3.7, 0], [mx + 0.25, dy + 0.75, 0], v),
          b = V.mix([mx + 0.12, dy + 3.7, 0], [bow[0] - 0.08, bow[1] + 0.12, 0], v),
          p = V.mix(a, b, u);
        return [p[0], p[1], p[2] + Math.sin(u * PI) * v * 0.3];
      }, 0.045), color, { crease: 60 });
      pen(mx, dy + 4.35, 0.9);
      rope([mx, dy + 4.2, 0], stern);
    } else if (lvl === 2) {
      mast(X(0.6), 5, 0.11);
      sail(X(0.6), dy + 4.5, 2.7, 2.5);
      pen(X(0.6), dy + 4.95);
      k.at(tf(X(0.24), dy, 0), k => {
        k.box(1.5, 1.15, 1.45, "#fff6e6", 0, 0, 0, 0, { b: 0.06 });
        k.box(1.75, 0.14, 1.7, "#e8472e", 0, 1.13, 0);
        win(k, 0, 0.68, 0.74, 0.62, 0.42, 0, "#8fe6f5");
        win(k, 0, 0.68, -0.74, 0.62, 0.42, PI, "#8fe6f5");
        win(k, 0.77, 0.68, 0, 0.6, 0.42, PI / 2, "#8fe6f5");
        k.cyl(0.13, 0.13, 0.55, IRON, -0.4, 1.2, 0, { seg: 9 });
      });
      rope([X(0.6), dy + 4.6, 0], bow);
      rope([X(0.6), dy + 4.6, 0], stern);
    } else {
      const big = lvl === 4,
        ms = big ? [[0.24, 5.2, 1.9], [0.52, 6.6, 2.6], [0.77, 5, 1.9]] : [[0.36, 6, 2.7], [0.7, 5.1, 2.1]];
      // Achterkastell mit Fenstern und Laterne
      k.at(tf(X(0.1), dy, 0), k => {
        const cw = wid(0.1) * 1.72;
        k.box(L * 0.19, D * 0.8, cw, shade(hullC, 0.1), 0, 0, 0, 0, { b: 0.06 });
        k.box(L * 0.21, 0.12, cw + 0.2, o.old ? WOOD2 : "#ffd12e", 0, D * 0.8, 0);
        if (!o.old) {
          for (const z of [-0.3, 0.3]) win(k, -L * 0.097, D * 0.45, z * cw, 0.34, 0.42, -PI / 2);
          for (const s of [-1, 1]) win(k, 0, D * 0.45, s * (cw / 2 + 0.01), 0.4, 0.4, s > 0 ? 0 : PI);
          k.cyl(0.05, 0.05, 0.5, IRON, -L * 0.08, D * 0.85, 0, { seg: 6 });
          lamp(k, -L * 0.08, D * 0.85 + 0.5, 0);
        }
      });
      ms.forEach(([u, h, w], i) => {
        if (o.old && i) {
          k.cyl(0.13, 0.1, 1.9, "#b0652f", X(u), dy - 0.1, 0, { seg: 9 });
          return;
        }
        mast(X(u), h, 0.13);
        if (big && i === 1) {
          sail(X(u), dy + h * 0.95, w * 0.72, h * 0.27);
          sail(X(u), dy + h * 0.64, w, h * 0.4);
        } else sail(X(u), dy + h * 0.88, w, h * 0.56);
        if (!o.old) pen(X(u), dy + h - 0.1, 1.1);
        for (const s of [-1, 1]) rope([X(u), dy + h * 0.78, 0], [X(u) - 0.5, rail(u), s * wid(u)]);
      });
      rope([X(ms[ms.length - 1][0]), dy + ms[ms.length - 1][1] * 0.85, 0], [bow[0] + 1, bow[1] + 0.4, 0]);
      k.tube([[bow[0] - 0.6, bow[1] - 0.12, 0], [bow[0] + 1.1, bow[1] + 0.42, 0]], t => 0.1 - t * 0.05, "#b0652f");
      if (!o.old) for (const s of [-1, 1]) for (let i = 0; i < (big ? 5 : 4); i++) k.ball([0.15, 0.15, 0.07], GLASS, X(0.26 + i * 0.13), rail(0.4) * 0.42, s * wid(0.26 + i * 0.13) * 0.985, { seg: 10, glow: 1 });
      if (o.old) k.at(tf(X(0.6), D * 0.2, B * 0.96), k => k.ball([0.62, 0.36, 0.1], "#2a1408", 0, 0, 0, { seg: 7 }));
    }
    // Ruderblatt
    k.box(0.32, D * 0.95, 0.08, WOOD2, X(0) - 0.2, -D * 0.4, 0);
    return S;
  };

  /* ================= Insel ================= */
  const smoothClosed = (r, seed) => {
    const R = F.rng(F.hash("3d:" + seed)),
      h = [2, 3, 4, 5, 7].map((n, i) => [n, [0.1, 0.09, 0.05, 0.045, 0.02][i] * (0.6 + R() * 0.7), R() * 6.28]);
    return a => r * h.reduce((s, [n, k, p]) => s + k * Math.sin(n * a + p), 1);
  };
  /* Scholle mit runder Kante: Umriss r(Winkel), Profil von unten nach oben, Oberseite leicht gewölbt */
  const slab = (k, rad, cx, cz, sx, sz, y0, y1, dome, top, side, light, lip = 0.3) => {
    const seg = 72,
      prof = [[1.02, y0, 0], [1.01, lerp(y0, y1, 0.45), 0], [1, y1 - lip * 0.75, 0], [1, y1 - lip * 0.28, lip * 0.12], [1, y1 - 0.05, lip * 0.42], [1, y1, lip]];
    const P = (a, t, y, inset) => {
      const r = Math.max(0.01, rad(a) * t - inset);
      return [cx + Math.sin(a) * r * sx, y, cz + Math.cos(a) * r * sz];
    };
    const rings = [0.86, 0.66, 0.42, 0.18, 0];
    const g = G.grid(seg, prof.length + rings.length - 1, (u, v, i, j) => {
      const a = (i / seg) * 2 * PI;
      if (j < prof.length) return P(a, prof[j][0], prof[j][1], prof[j][2]);
      const q = rings[j - prof.length];
      return P(a, q, y1 + dome * (1 - q * q), lip * q);
    }, true);
    k.add(g, (p, u) => (p[1] < y1 - lip * 0.3 ? (p[1] > lerp(y0, y1, 0.6) ? shade(side, 0.2) : side) : p[1] < y1 + dome * 0.12 && u[1] < 0.93 ? light : top), { crease: 28 });
  };
  /* Ort als Bühne: Sand, Gras, Bauwerk, Weg, Steg, Pflanzen. Rückgabe: Modell, Höhe an jeder Stelle, Abstand zum Ufer */
  W.island = function (place, o = {}) {
    const lv = F.LV.includes(place.slice(-2)) ? place.slice(-2) : place.slice(0, 2),
      T = F.actTheme(lv),
      R = F.rng(F.hash("insel:" + place)),
      k = new Mesh();
    const rs = smoothClosed(10.4, place),
      rg = smoothClosed(7.1, place + "g"),
      gz = -1.6,
      Y0 = 0.62,
      Y1 = 1.28;
    slab(k, rs, 0, 0, 1.08, 0.92, -1.2, Y0, 0.12, T.land[0], T.land[2], T.land[1], 0.42);
    slab(k, rg, 0, gz, 1.08, 0.86, Y0 - 0.3, Y1, 0.14, T.grass[0], T.grass[2], T.grass[1], 0.3);
    const inR = (rad, x, z, sx, sz) => {
      const a = Math.atan2(x / sx, z / sz);
      return Math.hypot(x / sx, z / sz) / rad(a);
    };
    const gIn = (x, z) => inR(rg, x, z - gz, 1.08, 0.86),
      sIn = (x, z) => inR(rs, x, z, 1.08, 0.92);
    const Y = (x, z) => {
      const g = gIn(x, z);
      if (g < 0.98) return Y1 + 0.14 * (1 - g * g);
      const s = sIn(x, z);
      return s < 1 ? Y0 + 0.12 * (1 - s * s) : -0.3;
    };
    // Weg vom Steg zum Bauwerk
    const dockA = 0.62,
      dr = rs(dockA),
      dock = [Math.sin(dockA) * dr * 1.08, Math.cos(dockA) * dr * 0.92],
      dir = V.norm([dock[0], 0, dock[1]]);
    const LZ = -3.1;
    const path = [...Array(15)].map((_, i) => {
      const t = i / 14,
        a = [dock[0] * 0.95, dock[1] * 0.95],
        b = [2.6, 3.4],
        c = [0, LZ + 2.6],
        q = [0, 1].map(e => (1 - t) * (1 - t) * a[e] + 2 * t * (1 - t) * b[e] + t * t * c[e]);
      return q;
    });
    const nr = (x, z) => Math.min(...path.map(p => Math.hypot(p[0] - x, p[1] - z)));
    const PH = path.map(p => Y(p[0], p[1]));
    const ph = PH.map((_, i) => (PH[Math.max(0, i - 1)] + PH[i] * 2 + PH[Math.min(14, i + 1)]) / 4);
    k.add(
      G.sheet(3, 28, (u, v) => {
        const t = v * 14,
          i = Math.min(13, Math.floor(t)),
          f = t - i,
          p = [0, 1].map(e => lerp(path[i][e], path[i + 1][e], f)),
          d = V.norm([path[i + 1][0] - path[i][0], 0, path[i + 1][1] - path[i][1]]),
          w = 0.56 + 0.07 * Math.sin(v * 31 + u * 4);
        return [p[0] - d[2] * (u - 0.5) * 2 * w, Math.max(lerp(ph[i], ph[i + 1], f), Y(p[0], p[1])) + 0.03, p[1] + d[0] * (u - 0.5) * 2 * w];
      }, 0.05),
      F.shade(T.land[0], 0.3),
      { line: 0.6, crease: 60 }
    );
    // Steg
    k.at(tf(dock[0], 0, dock[1], Math.atan2(dir[0], dir[2])), k => {
      for (let i = 0; i < 12; i++) k.box(1.7, 0.12, 0.36, i % 2 ? "#d08a4a" : "#bd7436", (R() - 0.5) * 0.08, 0.6, -0.9 + i * 0.4, (R() - 0.5) * 0.05, { b: 0.03 });
      for (const z of [0.4, 2.1, 3.5]) for (const x of [-0.86, 0.86]) {
        k.cyl(0.13, 0.12, 2.1, "#8a4a20", x, -0.9, z, { seg: 8 });
        k.cyl(0.145, 0.145, 0.1, "#fff6e2", x, 1.16, z, { seg: 8 });
      }
      k.tube([...Array(7)].map((_, i) => [0.86, 1 - Math.sin((i / 6) * PI) * 0.22, 2.1 + (i / 6) * 1.4]), 0.035, "#e9d9b0", { seg: 5, line: 0.6 });
    });
    k.at(tf(0, Y(0, LZ) - 0.06, LZ, 0, o.lm || 1), k => W.landmark(k, place));
    // Pflanzen und Beiwerk, nie auf Weg, Bauwerk oder Bühne
    const used = [],
      deco = T.deco;
    const put = (kind, x, z, s, i) => {
      used.push([x, z]);
      if (kind === "house") used.houses = (used.houses || 0) + 1;
      k.at(tf(x, Y(x, z) - 0.04, z, (R() - 0.5) * (kind === "house" ? 0.7 : 6), s), k => N[kind](k, i));
    };
    for (let i = 0, n = 0; i < 260 && n < 17; i++) {
      const a = R() * 2 * PI,
        q = Math.sqrt(R()) * 9.6,
        x = Math.sin(a) * q,
        z = Math.cos(a) * q * 0.88,
        g = gIn(x, z),
        s = sIn(x, z);
      if (s > 0.86 || (g > 0.88 && g < 1.16) || nr(x, z) < 1.35) continue;
      if (Math.abs(x) < 4.7 && z > LZ - 2.3 && z < LZ + 3.1) continue; // Bauwerk
      if (Math.hypot(x * 0.8, z - 3.6) < 3.1 || (z > 4.4 && x > -4 && x < 6.5)) continue; // Bühne und Blick vom Wasser
      let kind = deco[Math.floor(R() * deco.length)];
      if (kind === "house" && (used.houses > 1 || Math.abs(x) < 5 || z > 0.5)) kind = "bush";
      if (g > 1 && !["palm", "rock", "crate", "barrel", "stump", "crystal"].includes(kind)) kind = ["B1", "C1"].includes(lv) ? "rock" : lv === "B2" ? "crate" : "palm";
      if (["palm", "tree", "pine", "apple"].includes(kind) && z > LZ + 0.5 && x > -5.2 && x < 6.2) kind = lv === "B1" ? "rock" : "bush"; // Blick aufs Bauwerk frei
      const big = kind === "house" ? 2.7 : ["palm", "tree", "pine", "apple"].includes(kind) ? 1.9 : 1.3;
      if (used.some(p => Math.hypot(p[0] - x, p[1] - z) < big)) continue;
      put(kind, x, z, kind === "house" ? 0.95 : 0.8 + R() * 0.4, n);
      n++;
    }
    for (let i = 0; i < 22; i++) {
      // Grasbüschel und Muscheln
      const a = R() * 6.28,
        q = 2 + R() * 7,
        x = Math.sin(a) * q,
        z = Math.cos(a) * q * 0.85,
        g = gIn(x, z);
      if (nr(x, z) < 0.9 || sIn(x, z) > 0.88 || (g > 0.92 && g < 1.1)) continue;
      if (g < 1) for (let j = 0; j < 3; j++) k.add(G.lathe([[0.06, 0], [0, 0.34 + R() * 0.16]], 4), F.shade(T.grass[0], -0.12), { m: tf(x + (j - 1) * 0.1, Y(x, z) - 0.03, z, j, 1, 0.1, (j - 1) * -0.35), line: 0.5 });
      else k.ball([0.13, 0.06, 0.1], ["#ffd9c8", "#fff6e6", "#ff9a8a"][i % 3], x, Y(x, z) + 0.01, z, { seg: 7, line: 0.6 });
    }
    // Felsen im Wasser
    for (let i = 0; i < 6; i++) {
      const a = 1.5 + i * 0.75 + R() * 0.4,
        r = rs(a) + 1.1 + R() * 1.6;
      k.at(tf(Math.sin(a) * r * 1.08, -0.35, Math.cos(a) * r * 0.92), k => rock(k, 0.45 + R() * 0.65, "#7f79a8", i + 2, 1.1));
    }
    const sd = (x, z) => {
      const a = Math.atan2(x / 1.08, z / 0.92),
        r = rs(a);
      return (Math.hypot(x / 1.08, z / 0.92) - r * 1.03) * 0.95;
    };
    return { mesh: k.done(), Y, sd, dock, dir, lz: LZ, r: 11, lv, theme: T };
  };
  /* Kleine Insel für den Hintergrund */
  W.islet = function (seed, lv) {
    const T = F.actTheme(lv),
      k = new Mesh(),
      R = F.rng(F.hash("islet" + seed)),
      rad = smoothClosed(3.4, seed);
    slab(k, rad, 0, 0, 1.1, 0.9, -1, 0.5, 0.1, T.land[0], T.land[2], T.land[1], 0.3);
    slab(k, smoothClosed(2.3, seed + "g"), 0, 0, 1.1, 0.9, 0.2, 0.95, 0.12, T.grass[0], T.grass[2], T.grass[1], 0.24);
    [[-0.9, -0.2], [0.8, 0.4], [0.3, -0.9]].forEach(([x, z], i) => k.at(tf(x, 0.98, z, R() * 6, 0.85 + R() * 0.3), k => N[T.deco[Math.floor(R() * T.deco.length)]](k, i)));
    return { mesh: k.done(), r: 3.8, sd: (x, z) => Math.hypot(x / 1.1, z / 0.9) - rad(Math.atan2(x / 1.1, z / 0.9)) };
  };

  /* ================= Schatztruhe und Fundstücke ================= */
  W.chest = k => {
    // drei Bohlen übereinander
    for (let i = 0; i < 3; i++) {
      const y = i * 0.207,
        a = 0.62 + y * 0.13,
        b = a + 0.027;
      k.add(ext([[-a, y], [a, y], [b, y + 0.205], [-b, y + 0.205]], 0.86, 0.022), i % 2 ? "#a4561f" : "#bb692f", { line: 0.6 });
    }
    for (const x of [-0.52, 0, 0.52]) k.box(0.13, 0.66, 0.94, GOLD, x, 0, 0, 0, { b: 0.025, gloss: 1 });
    k.box(1.46, 0.11, 0.95, GOLD, 0, 0.56, 0, 0, { b: 0.025, gloss: 1 });
    k.box(1.2, 0.06, 0.68, "#3a1a0a", 0, 0.62, 0, 0, { b: 0, line: 0 });
    const R = F.rng(9);
    for (let i = 0; i < 34; i++) k.cyl(0.095, 0.095, 0.035, i % 4 ? "#ffd12e" : "#ffe88a", (R() - 0.5) * 1.0, 0.64 + i * 0.0045, (R() - 0.5) * 0.5, { seg: 14, gloss: 1, rx: 0.25 + (R() - 0.5) * 0.5, rz: (R() - 0.5) * 0.5, line: 0.7 });
    k.ball(0.09, "#ff4f6e", -0.3, 0.84, 0.12, { seg: 6, gloss: 1, crease: 10 });
    k.ball(0.08, "#25b7ff", 0.34, 0.83, 0.16, { seg: 6, gloss: 1, crease: 10 });
  };
  /* Deckel: Drehpunkt = Scharnier hinten */
  W.chestLid = k =>
    k.at(tf(0, 0, 0.45), k => {
      const arc = s => [...Array(9)].map((_, i) => [Math.cos((i / 8) * PI) * 0.45 * s, Math.sin((i / 8) * PI) * 0.4 * s]);
      k.add(ext(arc(1), 1.4, 0.02), p => (Math.floor(Math.atan2(p[1], p[0]) * 3) % 2 ? "#b8662e" : "#9c5222"), { m: tf(0, 0, 0, PI / 2) });
      for (const x of [-0.52, 0, 0.52]) k.add(ext(arc(1.09), 0.13, 0.02), GOLD, { m: tf(x, -0.014, 0, PI / 2), gloss: 1 });
      k.box(0.26, 0.3, 0.1, "#ffe27a", 0, -0.18, 0.47, 0, { b: 0.03, gloss: 1 });
      k.box(0.06, 0.11, 0.04, DARK, 0, -0.1, 0.53, 0, { b: 0, line: 0 });
    });
  const IT = {
    map: k => {
      k.add(G.sheet(12, 6, (u, v) => [(u - 0.5) * 1.15, (0.5 - v) * 0.8, 0.07 * Math.sin(u * PI * 3)], 0.035), "#ffe9b0", { crease: 20 });
      k.tube([[-0.42, -0.15], [-0.25, 0.1], [-0.05, -0.08], [0.12, 0.08], [0.24, 0.12]].map(([x, y]) => [x, y, 0.07 * Math.sin((x / 1.15 + 0.5) * PI * 3) + 0.03]), 0.022, "#e8372c", { line: 0 });
      for (const r of [0.78, -0.78]) k.box(0.3, 0.055, 0.03, "#e8372c", 0.36 - r * 0.12, 0.0, 0.1, 0, { rz: r, line: 0, b: 0 });
    },
    compass: k => {
      k.add(G.lathe([[0.42, 0], [0.5, 0.05], [0.5, 0.16], [0.42, 0.2]], 28), GOLD, { m: tf(0, 0, -0.1, 0, 1, PI / 2), gloss: 1 });
      k.add(G.lathe([[0.39, 0], [0.39, 0.03]], 28), "#fffaf0", { m: tf(0, 0, 0.09, 0, 1, PI / 2), line: 0 });
      k.add(ext([[-0.08, 0], [0.08, 0], [0, 0.32]], 0.05), "#ff4f3c", { m: tf(0, 0, 0.16, 0, 1, 0, -0.5), line: 0.5 });
      k.add(ext([[-0.08, 0], [0.08, 0], [0, 0.32]], 0.05), "#33415f", { m: tf(0, 0, 0.16, 0, 1, 0, PI - 0.5), line: 0.5 });
      k.add(G.ring(0.1, 0.035, 14, 6), GOLD, { m: tf(0, 0.6, 0, 0, 1, PI / 2) });
    },
    key: k => {
      k.add(G.ring(0.2, 0.065, 20, 8), GOLD, { m: tf(0, 0.36, 0, 0, 1, PI / 2), gloss: 1 });
      k.cyl(0.06, 0.06, 0.75, GOLD, 0, -0.58, 0, { seg: 10, gloss: 1 });
      k.box(0.26, 0.09, 0.1, GOLD, 0.15, -0.54, 0);
      k.box(0.2, 0.09, 0.1, GOLD, 0.12, -0.36, 0);
      k.cyl(0.1, 0.1, 0.09, "#e79a1a", 0, 0.1, 0, { seg: 10 });
    },
    lamp: (k, blue) => {
      k.cyl(0.27, 0.27, 0.62, blue ? "#bfeaff" : "#fff0a0", 0, -0.32, 0, { seg: 8, glow: 1 });
      k.lathe([[0.02, 0], [0.13, 0.12], [0.08, 0.3], [0, 0.42]], blue ? "#2f8cff" : "#ff8a1e", 0, -0.26, 0.17, { seg: 8, glow: 1, line: 0 });
      for (let i = 0; i < 4; i++) k.box(0.07, 0.68, 0.07, IRON, Math.sin(i * 1.571 + 0.785) * 0.28, -0.35, Math.cos(i * 1.571 + 0.785) * 0.28);
      k.cyl(0.36, 0.36, 0.1, IRON, 0, -0.42, 0, { seg: 8 });
      k.lathe([[0.4, 0], [0.16, 0.2], [0.1, 0.28]], IRON, 0, 0.3, 0, { seg: 8 });
      k.add(G.ring(0.15, 0.03, 14, 6), IRON, { m: tf(0, 0.7, 0, 0, 1, PI / 2) });
    },
    letter: k => {
      k.box(1.1, 0.74, 0.07, "#fff6e2", 0, -0.37, 0, 0, { b: 0.02 });
      k.add(ext([[-0.55, 0], [0, -0.46], [0.55, 0]], 0.04), "#f0e0bc", { m: tf(0, 0.36, 0.05) });
      k.add(G.lathe([[0.12, 0], [0.13, 0.05], [0.08, 0.08]], 14), "#e8372c", { m: tf(0, -0.08, 0.05, 0, 1, PI / 2), gloss: 1 });
    },
    glass: k =>
      k.at(tf(0, 0, 0, 0, 1, 0, 0.95), k => {
        k.cyl(0.13, 0.13, 0.5, "#8a4a20", 0, -0.62, 0, { seg: 16 });
        k.cyl(0.17, 0.17, 0.45, GOLD, 0, -0.14, 0, { seg: 16, gloss: 1 });
        k.cyl(0.2, 0.2, 0.32, "#8a4a20", 0, 0.28, 0, { seg: 16 });
        k.cyl(0.24, 0.24, 0.1, GOLD, 0, 0.58, 0, { seg: 16, gloss: 1 });
        k.cyl(0.18, 0.18, 0.02, "#8fe6f5", 0, 0.68, 0, { seg: 16, line: 0, glow: 1 });
        k.cyl(0.16, 0.16, 0.08, GOLD, 0, -0.68, 0, { seg: 16, gloss: 1 });
      }),
    shell: k => {
      const g = G.sheet(22, 8, (u, v) => {
        const a = (u - 0.5) * 2.5,
          r = 0.1 + v * 0.72 * (1 - 0.12 * Math.abs(a));
        return [Math.sin(a) * r, Math.cos(a) * r - 0.34, 0.24 * Math.sin(v * 2.6) + 0.035 * Math.cos(u * 22 * PI * 0.64)];
      }, 0.06);
      k.add(g, p => (Math.floor((Math.atan2(p[0], p[1] + 0.34) + 2) * 5.6) % 2 ? "#ffa48a" : "#ffc4ae"), { crease: 50 });
      k.box(0.34, 0.14, 0.14, "#ff8a6e", 0, -0.38, 0.03);
    },
    coin: k => {
      k.add(G.lathe([[0.46, 0], [0.5, 0.03], [0.5, 0.1], [0.46, 0.13]], 28), GOLD, { m: tf(0, 0, -0.065, 0, 1, PI / 2), gloss: 1 });
      for (const s of [1, -1]) k.at(tf(0, 0, 0, s > 0 ? 0 : PI), k => (k.add(G.ring(0.38, 0.022, 26, 5), "#e08a12", { m: tf(0, 0, 0.065, 0, 1, PI / 2), line: 0 }), k.tube([[-0.24, 0.08], [-0.12, -0.04], [0, 0.08], [0.12, -0.04], [0.24, 0.08]].map(p => [...p, 0.075]), 0.035, "#c9720a", { line: 0 }), k.tube([[-0.24, -0.1], [-0.12, -0.2], [0, -0.1], [0.12, -0.2], [0.24, -0.1]].map(p => [...p, 0.075]), 0.03, "#c9720a", { line: 0 })));
    },
    photo: k => {
      k.box(0.86, 1, 0.05, "#fffaf0", 0, -0.52, 0, 0, { b: 0.01 });
      k.box(0.72, 0.66, 0.03, "#7fd8ff", 0, -0.24, 0.03, 0, { b: 0, line: 0.4 });
      k.add(ext([[-0.36, 0], [0.36, 0], [0.36, 0.14], [0.1, 0.3], [-0.12, 0.16], [-0.36, 0.26]], 0.02), "#5fbf4a", { m: tf(0, -0.24, 0.055), line: 0.3 });
      k.ball([0.08, 0.1, 0.02], "#8a5a3b", 0.02, 0.02, 0.07, { seg: 10, line: 0.4 });
      k.add(ext([[-0.12, 0], [0.12, 0], [0.08, 0.17], [-0.08, 0.17]], 0.02), "#18a79b", { m: tf(0.02, -0.24, 0.075), line: 0.4 });
    },
    tape: k => {
      k.box(1.1, 0.72, 0.18, "#33415f", 0, -0.36, 0, 0, { b: 0.05 });
      k.box(0.86, 0.38, 0.03, "#ffb01e", 0, -0.12, 0.09, 0, { b: 0.01, line: 0.5 });
      for (const x of [-0.22, 0.22]) {
        k.add(G.ring(0.09, 0.03, 14, 5), "#fffaf0", { m: tf(x, 0.06, 0.12, 0, 1, PI / 2), line: 0.5 });
        for (let i = 0; i < 3; i++) k.box(0.03, 0.06, 0.03, "#fffaf0", x + Math.sin(i * 2.09) * 0.05, 0.03 + Math.cos(i * 2.09) * 0.05, 0.12, 0, { b: 0, line: 0 });
      }
      k.add(ext([[-0.3, 0], [0.3, 0], [0.22, 0.14], [-0.22, 0.14]], 0.05), "#8a93a8", { m: tf(0, -0.36, 0.1), line: 0.5 });
    },
    crystal: k => k.at(tf(0, -0.62, 0, 0, 0.85), k => N.crystal(k)),
    amber: k => k.at(tf(0, -0.62, 0, 0, 0.85), k => N.crystal(k, 0, ["#ffb52e", "#ff9420", "#ffd45c", "#ff9420"])),
    lens: k => {
      k.add(G.ring(0.46, 0.085, 28, 8), GOLD, { m: tf(0, 0, 0, 0, 1, PI / 2), gloss: 1 });
      k.ball([0.44, 0.44, 0.13], (p, u) => (p[0] + p[1] > 0.12 && p[0] + p[1] < 0.3 && u[2] > 0 ? "#ffffff" : "#9fe4f5"), 0, 0, 0, { seg: 24, glow: 1, line: 0 });
      for (let i = 0; i < 6; i++) k.ball(0.045, "#e79a1a", Math.sin(i * 1.047) * 0.46, Math.cos(i * 1.047) * 0.46, 0.08, { seg: 8, line: 0.6 });
    },
    flower: k => {
      k.tube([[0, -0.7, 0], [0.05, -0.35, 0], [0, 0.1, 0]], 0.035, "#2fb59a", { seg: 8 });
      for (const s of [-1, 1]) k.ball([0.2, 0.07, 0.04], "#5fe0c0", s * 0.2, -0.34 + s * 0.06, 0, { seg: 10, rz: s * 0.5, gloss: 1 });
      for (let i = 0; i < 7; i++) k.at(tf(0, 0.16, 0, 0, 1, 0, (i / 7) * 2 * PI), k => k.ball([0.13, 0.25, 0.06], i % 2 ? "#ff8fd8" : "#c89bff", 0, 0.27, 0, { seg: 10, gloss: 1 }));
      k.ball(0.14, "#fff0a0", 0, 0.16, 0.06, { seg: 12, glow: 1 });
    },
    book: k => {
      k.box(0.82, 1.06, 0.07, "#7a2f6b", 0, -0.53, 0.12, 0, { b: 0.02 });
      k.box(0.82, 1.06, 0.07, "#7a2f6b", 0, -0.53, -0.12, 0, { b: 0.02 });
      k.box(0.76, 0.98, 0.18, "#fff6e2", 0.02, -0.49, 0, 0, { b: 0.01 });
      k.box(0.1, 1.06, 0.31, "#5c2050", -0.4, -0.53, 0, 0, { b: 0.03 });
      k.add(G.ring(0.19, 0.03, 20, 6), GOLD, { m: tf(0.04, 0.08, 0.17, 0, 1, PI / 2), gloss: 1 });
      for (let i = 0; i < 3; i++) k.box(0.05, 0.14 + (i === 1 ? 0.12 : 0), 0.03, GOLD, -0.04 + i * 0.08, 0.01 - (i === 1 ? 0.06 : 0), 0.16, 0, { b: 0, line: 0 });
      k.box(0.44, 0.05, 0.03, GOLD, 0.04, -0.3, 0.16, 0, { b: 0, line: 0 });
    },
    bluelamp: k => IT.lamp(k, 1),
    seal: k => {
      for (const s of [-1, 1]) k.add(ext([[-0.13, 0], [0.13, 0], [0.13, -0.55], [0, -0.42], [-0.13, -0.55]].reverse(), 0.04), "#2f6fc2", { m: tf(s * 0.16, -0.15, -0.05, 0, 1, 0, s * 0.22) });
      const g = G.lathe([[0.44, 0], [0.48, 0.07], [0.42, 0.14], [0.3, 0.14]], 28);
      g.v = g.v.map(p => {
        const q = 1 + (Math.hypot(p[0], p[2]) > 0.35 ? 0.06 * Math.cos(Math.atan2(p[0], p[2]) * 10) : 0);
        return [p[0] * q, p[1], p[2] * q];
      });
      k.add(g, "#e8372c", { m: tf(0, 0.1, 0, 0, 1, PI / 2), gloss: 1 });
      k.add(ext([...Array(10)].map((_, i) => [Math.sin((i / 10) * 6.283) * (i % 2 ? 0.12 : 0.27), Math.cos((i / 10) * 6.283) * (i % 2 ? 0.12 : 0.27)]), 0.05, 0.01), GOLD, { m: tf(0, 0.1, 0.16), line: 0.6 });
    }
  };
  /* Fundstücke, deren Name etwas anderes sagt als ihr Symbol in der Geschichte */
  const ITEM_AT = { "A2.5": "amber", "A2.6": "bluelamp", "B2.5": "lens", "C1.3": "book", "C1.4": "flower" };
  W.itemFor = (place, icon) => ITEM_AT[place] || (IT[icon] ? icon : "coin");
  W.item = (k, id) => (IT[id] || IT.coin)(k);
  W.ITEMS = Object.keys(IT);
  W.PLACES = Object.keys(LM);
  W.build = fn => {
    const k = new Mesh();
    fn(k);
    return k.done();
  };
})(window.F);
