/* Fluenta – 3D-Figuren (E-062). Bauen sich aus denselben Angaben wie die 2D-Figuren (F.CAST, F.heroX in js/art.js):
   Hautton, Frisur, Bart, Brille, Hut, Kleidung, Gegenstand und Statur stehen nur dort. Blick nach +z, Füße bei y = 0. */
"use strict";
(function (F) {
  const { M4, V, G, Mesh } = F.gl;
  const tf = M4.tf,
    PI = Math.PI,
    W = F.world3d,
    { lerp, sst, ext } = W,
    shade = F.shade;
  const GOLD = "#ffc524",
    CREAM = "#fff6e2",
    LEATHER = "#7a3f18",
    IRON = "#33415f";

  /* Radius eines Profils [[r, y], …] auf Höhe y */
  const prof = (P, y) => {
    for (let i = 1; i < P.length; i++) if (y <= P[i][1]) return lerp(P[i - 1][0], P[i][0], F.clamp((y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]), 0, 1));
    return P[P.length - 1][0];
  };
  /* Weiche Kurve durch die Stützpunkte, damit Kleidung nicht facettiert wirkt */
  const soft = (P, n) => {
    const y0 = P[0][1],
      y1 = P[P.length - 1][1],
      out = [];
    for (let i = 0; i <= n; i++) {
      const y = y0 + ((y1 - y0) * i) / n,
        e = (y1 - y0) / n / 1.5;
      out.push([(prof(P, y - e) + prof(P, y) * 2 + prof(P, y + e)) / 4, y]);
    }
    return out;
  };
  const Q = 2.35; // leicht kantiger Querschnitt
  const surf = (P, ex, ez, a, y, off) => {
    const c = Math.cos(a),
      s = Math.sin(a),
      k = 1 / Math.pow(Math.pow(Math.abs(c), Q) + Math.pow(Math.abs(s), Q), 1 / Q),
      r = prof(P, y) * k;
    return [s * (r * ex + off), y, c * (r * ez + off)];
  };
  /* Stoffstück, das auf einem Körper liegt: zwischen Winkel aL(v) und aR(v), Höhe yT(u) bis yB(u) */
  const patch = (k, P, ex, ez, aL, aR, yT, yB, c, o = {}) =>
    k.add(
      G.sheet(o.nu || 8, o.nv || 10, (u, v) => {
        const t = typeof yT === "function" ? yT(u) : yT,
          b = typeof yB === "function" ? yB(u) : yB,
          l = typeof aL === "function" ? aL(v) : aL,
          r = typeof aR === "function" ? aR(v) : aR;
        return surf(P, ex, ez, lerp(l, r, u), lerp(t, b, v), o.off ?? 0.014);
      }, o.th || 0.025),
      c,
      { crease: 60, line: 0.7, ...o }
    );

  /* ================= Kopf ================= */
  const HP = soft([[0.001, -0.262], [0.09, -0.25], [0.155, -0.2], [0.196, -0.12], [0.216, -0.02], [0.222, 0.06], [0.206, 0.15], [0.155, 0.225], [0.08, 0.262], [0.001, 0.272]], 18);
  const HEZ = 0.96;
  const hs = (a, y, off = 0) => surf(HP, 1, HEZ, a, y, off);
  /* Punkt vorn im Gesicht bei (x, y) */
  const fz = (x, y, off = 0) => {
    let a = 0;
    for (let i = 0; i < 12; i++) {
      const p = hs(a, y);
      a += (x - p[0]) * 4.2;
    }
    const p = hs(F.clamp(a, -1.5, 1.5), y, off);
    return [x, y, p[2]];
  };
  /* Haarkappe: a = Winkel, unterer Rand als Höhe je Winkel, wird oben mit dem Kopf rund */
  let UNDER = false; // unter einem Hut liegt das Haar flach an
  const cap = (k, edge, off, c, o = {}) => {
    if (UNDER) off = 0.006;
    const n = 32,
      m = 9;
    const at = (a, y) => {
      const top = 0.272 + off;
      if (y > 0.15) {
        // oben: Halbkugel statt Profil, sonst wird die Kappe spitz
        const t = (y - 0.15) / (top - 0.15),
          b = hs(a, 0.15, off),
          q = Math.sqrt(Math.max(0, 1 - t * t));
        return [b[0] * q, y, b[2] * q];
      }
      return hs(a, y, off);
    };
    const P = [];
    for (let j = 0; j <= m; j++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 2 * PI,
          v = j / m,
          e = edge(a > PI ? a - 2 * PI : a);
        P.push(at(a, lerp(0.272 + off, e, Math.pow(v, 1.5))));
      }
    const g = G.grid(n, m, (u, v, i, j) => P[j * n + i], true);
    // Unterkante nach innen schließen
    const b = g.v.length;
    for (let i = 0; i < n; i++) {
      const p = P[m * n + i];
      g.v.push([p[0] * 0.86, p[1] + 0.012, p[2] * 0.86]);
    }
    for (let i = 0; i < n; i++) {
      const q = (i + 1) % n;
      g.f.push([m * n + i, m * n + q, b + q], [m * n + i, b + q, b + i]);
    }
    k.add(g, c, { crease: 60, ...o });
  };
  const HAIR = {
    0: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.9 ? 0.135 : lerp(0.135, Math.abs(a) < 1.75 ? -0.02 : -0.14, sst(0.9, 1.15, Math.abs(a)))), 0.03, c);
      for (let i = 0; i < 5; i++) k.add(G.lathe([[0.055, 0], [0.045, 0.05], [0, 0.13]], 7), c, { m: tf(-0.12 + i * 0.06, 0.17 + Math.sin(i * 0.8) * 0.02, 0.17, 0, 1, 0.5, 0.75 - i * 0.12), line: 0.6 });
    },
    1: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.85 ? 0.15 + a * 0.03 : lerp(0.14, Math.abs(a) < 1.75 ? -0.03 : -0.14, sst(0.85, 1.15, Math.abs(a)))), 0.03, c);
      k.add(G.tube([...Array(8)].map((_, i) => [-0.13 + i * 0.045, 0.16 + Math.sin(i * 0.5) * 0.055, 0.19 - i * i * 0.0022]), t => 0.02 + 0.042 * Math.sin((t * 0.85 + 0.12) * PI), 9), c, { crease: 60, line: 0.7 });
    },
    2: (k, c) => {
      const R = F.rng(4);
      for (let i = 0; i < 34; i++) {
        const t = i / 33,
          y = 1 - t * 1.25,
          a = i * 2.4,
          r = Math.sqrt(Math.max(0, 1 - y * y)),
          p = [Math.sin(a) * r * 0.225, 0.07 + y * 0.21, Math.cos(a) * r * 0.22];
        if (p[2] > 0.1 && p[1] < 0.15) continue;
        k.ball(0.066 + R() * 0.02, shade(c, (i % 3) * 0.04), p[0], p[1], p[2] - 0.015, { seg: 9, line: 0.8 });
      }
    },
    3: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.95 ? 0.15 - Math.abs(a) * 0.05 : -0.1), 0.032, c);
      k.add(G.sheet(18, 9, (u, v) => {
        const a = lerp(1.05, 2 * PI - 1.05, u),
          y = lerp(0.1, -0.52, v),
          e = Math.pow(Math.abs(u * 2 - 1), 5),
          w = 0.248 + v * 0.05 + 0.014 * Math.sin(u * 40) * v - 0.035 * e * v;
        return [Math.sin(a) * w * 1.02, y - 0.04 * Math.abs(Math.sin(u * 18)) * v + 0.1 * e * v, Math.cos(a) * w * (0.95 - v * 0.15) - v * 0.03];
      }, 0.055), c, { crease: 60 });
    },
    4: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.9 ? 0.165 : lerp(0.165, Math.abs(a) < 1.9 ? 0.0 : -0.13, sst(0.9, 1.2, Math.abs(a)))), 0.024, c);
      k.ball([0.11, 0.1, 0.11], c, 0, 0.33, -0.05, { seg: 12 });
      k.add(G.ring(0.075, 0.018, 14, 5), shade(c, -0.25), { m: tf(0, 0.265, -0.04) });
    },
    5: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.88 ? 0.12 + a * 0.03 : -0.05), 0.034, c);
      k.add(G.sheet(18, 7, (u, v) => {
        const a = lerp(0.92, 2 * PI - 0.92, u),
          y = lerp(0.1, -0.27, v),
          w = 0.25 + 0.035 * Math.sin(v * 2.4);
        return [Math.sin(a) * w * 1.03, y, Math.cos(a) * w * 0.98];
      }, 0.055), c, { crease: 60 });
    },
    6: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.9 ? 0.155 : lerp(0.155, Math.abs(a) < 1.9 ? -0.02 : -0.13, sst(0.9, 1.2, Math.abs(a)))), 0.026, c);
      [[0.21, -0.14, -0.08, 0.075], [0.25, -0.24, -0.02, 0.07], [0.27, -0.34, 0.03, 0.062], [0.275, -0.43, 0.06, 0.05]].forEach(([x, y, z, r]) => k.ball([r, r * 0.95, r], c, x, y, z, { seg: 9 }));
      k.ball([0.055, 0.03, 0.055], "#ff5a3c", 0.275, -0.485, 0.07, { seg: 8 });
      k.ball([0.035, 0.06, 0.035], c, 0.275, -0.54, 0.07, { seg: 8 });
    },
    7: (k, c) => {
      for (const s of [-1, 1]) k.ball([0.05, 0.1, 0.12], c, s * 0.205, 0.0, -0.06, { seg: 10 });
      k.ball([0.18, 0.09, 0.06], c, 0, -0.06, -0.18, { seg: 10 });
    },
    8: (k, c) => cap(k, a => (Math.abs(a) < 0.95 ? 0.16 : lerp(0.16, Math.abs(a) < 1.8 ? 0.02 : -0.12, sst(0.95, 1.2, Math.abs(a)))), 0.008, c, { line: 0.4 }),
    9: (k, c) => {
      cap(k, a => (Math.abs(a) < 0.95 ? 0.075 + 0.01 * Math.sin(a * 18) : -0.16), 0.034, c);
    }
  };
  /* Hüte: Nummern wie in js/art.js */
  const HATS = {
    1: k => {
      k.lathe([[0.235, 0.09], [0.25, 0.15], [0.262, 0.23], [0.2, 0.31], [0.08, 0.34], [0, 0.345]], "#2f6fc2", 0, 0, -0.01, { seg: 22, ez: 0.98 });
      k.lathe([[0.246, 0.07], [0.252, 0.15]], "#1d4488", 0, 0, 0, { seg: 22, ez: 0.98 });
      visor(k, "#16305f", 0.08);
    },
    2: k => {
      k.lathe([[0.24, 0.08], [0.235, 0.2], [0.17, 0.3], [0.06, 0.345], [0, 0.35]], GOLD, 0, 0, 0, { seg: 20 });
      brim(k, "#ffb01e", 0.36, 0.1, a => -0.07 * Math.cos(a / 2 + PI / 2) ** 2 - 0.06);
    },
    3: k => {
      k.lathe([[0.24, 0.12], [0.3, 0.22], [0.31, 0.27], [0.24, 0.31], [0, 0.33]], "#ffffff", 0, 0, -0.01, { seg: 22, ez: 0.98 });
      k.lathe([[0.246, 0.07], [0.25, 0.17]], "#1d3a72", 0, 0, 0, { seg: 22, ez: 0.98 });
      visor(k, "#16264a", 0.08);
      k.ball([0.04, 0.045, 0.02], GOLD, 0, 0.2, 0.285, { seg: 9, gloss: 1, line: 0.7 });
    },
    4: k => {
      k.lathe([[0.24, 0.09], [0.225, 0.2], [0.19, 0.31], [0.14, 0.325], [0, 0.3]], "#c08a48", 0, 0, 0, { seg: 20 });
      k.lathe([[0.246, 0.1], [0.24, 0.16]], "#6b3516", 0, 0, 0, { seg: 20 });
      brim(k, "#c08a48", 0.42, 0.095, a => 0.035 * Math.cos(a * 2) - 0.015);
    },
    5: k => {
      const n = 30;
      k.add(G.sheet(n, 3, (u, v) => {
        const a = u * 2 * PI,
          y = 0.12 + (1 - v) * (0.13 + 0.09 * Math.abs(((u * 5) % 1) - 0.5) * 2);
        return [Math.sin(a) * 0.24, y, Math.cos(a) * 0.235];
      }, 0.03), GOLD, { gloss: 1, crease: 30 });
      for (let i = 0; i < 5; i++) k.ball(0.028, ["#ff4f6e", "#25b7ff"][i % 2], Math.sin(i * 1.2566) * 0.255, 0.18, Math.cos(i * 1.2566) * 0.25, { seg: 7, gloss: 1, line: 0.6 });
    },
    6: (k, c) => {
      cap(k, a => 0.105 - 0.09 * sst(1, 2.6, Math.abs(a)), 0.045, c);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4,
          y = 0.15 + ((i * 7) % 11) * 0.014,
          t = (y - 0.15) / 0.167,
          b = hs(a, 0.15, 0.047),
          q = Math.sqrt(1 - t * t);
        k.ball(0.02, "#ffffff", b[0] * q, y, b[2] * q, { seg: 6, line: 0 });
      }
      for (const [x, y, r] of [[-0.09, -0.05, -0.5], [0.05, -0.1, 0.3]]) k.add(G.sheet(2, 4, (u, v) => [(u - 0.5) * 0.1 * (1 + v), -v * 0.2, 0.02 * Math.sin(v * 5)], 0.025), c, { m: tf(x * 0.8, 0.02, -0.25, 0, 1, 0.3, r) });
      k.ball(0.045, shade(c, -0.12), 0, 0.0, -0.26, { seg: 8 });
    },
    7: (k, c) => {
      k.lathe([[0.24, 0.09], [0.235, 0.2], [0.17, 0.3], [0, 0.33]], c, 0, 0, 0, { seg: 20 });
      // Dreispitz: Krempe an drei Seiten hochgeschlagen
      const f = (a, v) => {
        const up = 0.5 + 0.5 * Math.cos(a * 3 + PI),
          r = 0.24 + v * (0.2 - up * 0.13);
        return [Math.sin(a) * r, 0.1 + v * (0.04 + up * 0.19), Math.cos(a) * r];
      };
      k.add(G.sheet(42, 4, (u, v) => f((u + 0.5) * 2 * PI, v), 0.03), c, { crease: 60 });
      k.tube([...Array(43)].map((_, i) => f((i / 42) * 2 * PI, 1.02)), 0.018, GOLD, { seg: 5, line: 0.6 });
      k.ball([0.045, 0.045, 0.02], GOLD, 0, 0.24, 0.335, { seg: 9, gloss: 1, line: 0.7 });
    },
    8: (k, c) => {
      cap(k, () => 0.1, 0.042, c);
      k.add(G.ring(0.245, 0.042, 26, 8), p => (Math.floor(Math.atan2(p[0], p[2]) * 5) % 2 ? "#fff6e2" : "#efe0c0"), { m: tf(0, 0.115, 0) });
      k.ball(0.06, "#fff6e2", 0, 0.345, 0, { seg: 9 });
    },
    9: (k, c) => {
      k.lathe([[0.235, 0.09], [0.225, 0.2], [0.18, 0.275], [0, 0.29]], "#ffd97a", 0, 0, 0, { seg: 20 });
      k.lathe([[0.243, 0.1], [0.237, 0.165]], c, 0, 0, 0, { seg: 20 });
      brim(k, "#ffd97a", 0.46, 0.095, a => 0.02 * Math.sin(a * 3) - 0.02);
    },
    10: (k, c) => {
      k.lathe([[0.215, 0.12], [0.205, 0.3], [0.225, 0.5], [0.21, 0.52], [0, 0.52]], c, 0, 0, 0, { seg: 22 });
      k.lathe([[0.222, 0.14], [0.215, 0.2]], "#ff5a3c", 0, 0, 0, { seg: 22 });
      brim(k, c, 0.34, 0.125, a => 0.025 * Math.sin(a) ** 2);
    },
    11: k => {
      k.add(G.ring(0.232, 0.018, 24, 6), "#2a1a20", { m: tf(0, 0.13, 0, 0, 1, 0.12) });
      for (const s of [-1, 1]) k.ball([0.075, 0.052, 0.045], "#7fe3f2", s * 0.083, 0.155, 0.205, { seg: 12, gloss: 1, ry: s * 0.4 });
    },
    12: k => {
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.4;
        flower(k, hs(a, 0.14, 0.045), ["#ff7ab0", "#ffd12e", "#ffffff"][i % 3], 0.8, a);
      }
    },
    13: k => {
      k.tube([...Array(11)].map((_, i) => {
        const a = (i / 10 - 0.5) * PI;
        return [Math.sin(a) * 0.262, 0.03 + Math.cos(a) * 0.29, -0.01];
      }), 0.024, "#ff5a3c", { seg: 7 });
      for (const s of [-1, 1]) {
        k.ball([0.05, 0.085, 0.08], IRON, s * 0.25, 0, 0, { seg: 12 });
        k.ball([0.02, 0.045, 0.045], "#ff5a3c", s * 0.3, 0, 0, { seg: 9 });
      }
    },
    14: (k, c) =>
      // Kapuze: offen im Gesicht, fällt auf die Schultern
      k.add(G.sheet(22, 12, (u, v) => {
        const a = lerp(0.62, 2 * PI - 0.62, u),
          y = lerp(0.34, -0.36, v),
          r = v < 0.25 ? 0.285 * Math.sqrt(Math.max(0.0, 1 - Math.pow(1 - v / 0.25, 2))) : 0.285 + Math.max(0, v - 0.62) * 0.2;
        return [Math.sin(a) * r, y, Math.cos(a) * r * 1.02 - 0.015];
      }, 0.05), c, { crease: 60 }),
    15: k => {
      k.lathe([[0.245, 0.1], [0.25, 0.18], [0.2, 0.3], [0.09, 0.345], [0, 0.35]], p => (Math.abs(p[0]) < 0.05 ? "#ff9a1e" : GOLD), 0, 0, 0, { seg: 22, gloss: 1 });
      k.add(G.ring(0.255, 0.02, 24, 6), "#ffb01e", { m: tf(0, 0.105, 0) });
      visor(k, "#ffb01e", 0.1);
    }
  };
  function visor(k, c, y) {
    k.add(G.sheet(12, 3, (u, v) => {
      const a = (u - 0.5) * 2.1,
        r = 0.235 + v * 0.115 * Math.cos(a * 0.75);
      return [Math.sin(a) * r, y - v * 0.03, Math.cos(a) * r];
    }, 0.025), c, { crease: 60 });
  }
  function brim(k, c, R, y, dy) {
    k.add(G.sheet(36, 3, (u, v) => {
      const a = (u + 0.5) * 2 * PI,
        r = lerp(0.2, R, v);
      return [Math.sin(a) * r, y + dy(a) * v, Math.cos(a) * r];
    }, 0.028), c, { crease: 60 });
  }
  function flower(k, p, c, s = 1, ry = 0) {
    k.at(tf(p[0], p[1], p[2], ry, s), k => {
      for (let i = 0; i < 5; i++) k.ball([0.034, 0.034, 0.018], c, Math.sin(i * 1.257) * 0.04, Math.cos(i * 1.257) * 0.04, 0, { seg: 7, line: 0.6 });
      k.ball(0.026, "#ff9a1e", 0, 0, 0.014, { seg: 7, line: 0.4 });
    });
  }
  const EX = 0.083,
    EY = 0.03;
  const headMesh = (a, x) =>
    W.build(k => {
      const skin = F.AV.skin[a.s % 6],
        hair = F.AV.hair[a.hc % F.AV.hair.length],
        h = a.h % 10,
        hat = x.crown ? 5 : x.hat || 0,
        eye = F.AV.eyes[(a.e || 0) % 4];
      // Hals und Schädel
      k.cyl(0.085, 0.08, 0.2, shade(skin, -0.06), 0, -0.36, -0.02, { seg: 12, line: 0.6 });
      k.add(G.lathe(HP, 28, 1, HEZ, Q), skin, { crease: 60 });
      if (hat !== 14) for (const s of [-1, 1]) k.ball([0.03, 0.056, 0.042], shade(skin, -0.03), s * 0.222, -0.01, -0.005, { seg: 9 });
      // Augen: weiß, Iris, Pupille, Glanzpunkt
      for (const s of [-1, 1]) {
        const p = fz(s * EX, EY, -0.012);
        k.at(tf(p[0], p[1], p[2], s * 0.34), k => {
          k.ball([0.046, 0.05, 0.026], "#ffffff", 0, 0, 0, { seg: 14, line: 0.75 });
          k.ball([0.03, 0.033, 0.014], eye, -s * 0.006, -0.002, 0.018, { seg: 12, line: 0 });
          k.ball([0.018, 0.02, 0.012], "#180a06", -s * 0.006, -0.002, 0.024, { seg: 10, line: 0 });
          k.ball(0.0075, "#ffffff", -s * 0.006 - 0.011, 0.012, 0.034, { seg: 6, line: 0, glow: 1 });
          if (x.lash) k.tube([[s * 0.034, 0.03, 0.012], [s * 0.056, 0.042, 0.004], [s * 0.068, 0.058, -0.004]], t => 0.008 - t * 0.005, "#2a1410", { line: 0, seg: 5 });
        });
        k.ball([0.034, 0.02, 0.008], shade(skin, -0.02).replace(/^#(..)(..)(..)$/, (m, r, g, b) => "#" + [Math.min(255, parseInt(r, 16) + 14), Math.round(parseInt(g, 16) * 0.86), Math.round(parseInt(b, 16) * 0.84)].map(v => v.toString(16).padStart(2, "0")).join("")), s * 0.125, -0.055, fz(s * 0.125, -0.055, -0.004)[2], { seg: 9, line: 0, ry: s * 0.6 });
      }
      // Nase
      const nz = fz(0, -0.03)[2];
      k.tube([[0, 0.035, nz - 0.012], [0, 0, nz + 0.016], [0, -0.032, nz + 0.034]], t => 0.014 + t * 0.012, shade(skin, -0.03), { seg: 8, line: 0 });
      k.ball([0.036, 0.029, 0.033], shade(skin, -0.05), 0, -0.036, nz + 0.024, { seg: 11, line: 0.75 });
      if (x.old) for (const s of [-1, 1]) {
        k.tube([[s * 0.045, -0.055, 0], [s * 0.07, -0.085, 0], [s * 0.074, -0.115, 0]].map(p => fz(p[0], p[1], 0.001)), 0.0045, shade(skin, -0.38), { line: 0, seg: 4 });
        k.tube([[s * 0.055, -0.028, 0], [s * 0.085, -0.034, 0], [s * 0.112, -0.024, 0]].map(p => fz(p[0], p[1], 0.002)), 0.004, shade(skin, -0.32), { line: 0, seg: 4 });
      }
      // Bart
      if (a.b === 1) k.add(G.sheet(18, 7, (u, v) => hs((u - 0.5) * 2.7, lerp(-0.07 - 0.035 * Math.cos((u - 0.5) * 7), -0.235, v), 0.003), 0.004), V.mix(F.gl.rgb(skin), F.gl.rgb(hair), 0.34), { line: 0 });
      if (a.b === 2) {
        k.add(G.sheet(24, 10, (u, v) => {
          const q = (u - 0.5) * 2,
            an = q * 1.45,
            y0 = -0.158 + 0.24 * Math.pow(Math.abs(q), 1.7),
            y = lerp(y0, -0.37 + 0.24 * q * q + 0.022 * Math.sin(u * 44), v),
            b = hs(an, Math.max(y, -0.2), 0.018 + 0.045 * Math.sin(Math.min(1, v * 1.15) * PI) * (1 - 0.45 * q * q) + 0.007 * Math.sin(u * 44) * v);
          return [b[0] * (y < -0.2 ? 1 - (-0.2 - y) * 2.4 : 1), y, b[2] * (y < -0.2 ? 1 - (-0.2 - y) * 0.7 : 1)];
        }, 0.05), hair, { crease: 60 });
      }
      if (a.b > 1)
        for (const s of [-1, 1])
          k.tube([[0.004, -0.076, 0.026], [0.045, -0.072, 0.03], [0.088, -0.092, 0.018], [0.122, -0.078, 0.004]].map(p => {
            const q = fz(p[0], p[1], p[2] + (a.b === 2 ? 0.018 : 0));
            return [q[0] * s, q[1], q[2]];
          }), t => 0.014 + 0.017 * Math.sin((t * 0.8 + 0.15) * PI) - t * 0.008, hair, { seg: 8, line: 0.75 });
      // Brille
      if (a.g)
        for (const s of [-1, 1]) {
          const p = fz(s * EX, EY - 0.004, 0.034);
          k.at(tf(p[0], p[1], p[2], s * 0.24), k => {
            if (a.g === 1) k.add(G.ring(0.064, 0.0095, 22, 6), "#2a1a20", { m: tf(0, 0, 0, 0, 1, PI / 2), line: 0 });
            else k.tube([[-0.064, 0.045, 0], [0.064, 0.045, 0], [0.058, -0.045, 0], [-0.052, -0.048, 0], [-0.064, 0.045, 0]], 0.0095, "#2a1a20", { line: 0 });
            k.tube([[s * 0.064, 0.012, 0], [s * 0.115, 0.02, -0.12]], 0.007, "#2a1a20", { line: 0 });
          });
        }
      if (a.g) k.tube([fz(-0.022, EY + 0.006, 0.036), fz(0.022, EY + 0.006, 0.036)], 0.008, "#2a1a20", { line: 0 });
      // Haare, Hut, Ohrringe
      const under = hat && ![5, 11, 12, 13].includes(hat);
      UNDER = under && hat !== 6;
      if (hat !== 14) {
        if (under && (h === 2 || h === 4 || h === 0 || h === 1)) {
          if (h === 2) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.ball(0.062, hair, s * (0.215 + (i % 2) * 0.02), 0.06 - i * 0.055, -0.03 - i * 0.035, { seg: 8 });
          else HAIR[8](k, hair);
        } else HAIR[h](k, hair);
      }
      UNDER = false;
      if (hat && HATS[hat]) k.at(under && hat !== 14 && hat !== 6 ? tf(0, 0.034, -0.012, 0, 1, -0.11) : M4.id(), k => HATS[hat](k, x.hatC || "#ff5a3c"));
      if (x.earring) for (const s of [-1, 1]) k.add(G.ring(0.024, 0.008, 12, 5), GOLD, { m: tf(s * 0.232, -0.085, 0, PI / 2, 1, PI / 2), line: 0.6 });
    });
  /* Miene: Brauen, Lider, Mund als eigenes Teil, damit sie wechseln kann */
  const faceMesh = (a, x, mood) =>
    W.build(k => {
      const skin = F.AV.skin[a.s % 6],
        hair = shade(F.AV.hair[a.hc % F.AV.hair.length], -0.2),
        lid = shade(skin, -0.13),
        m = mood === "talk" || mood === "blink" ? "calm" : mood;
      const B = { grim: [0.082, 0.112], wow: [0.128, 0.135], happy: [0.108, 0.112], calm: [0.1, 0.106], sad: [0.12, 0.092] }[m] || [0.1, 0.106];
      for (const s of [-1, 1]) {
        const P = [[0.034, B[0]], [0.08, Math.max(...B) + (m === "grim" ? -0.006 : 0.012)], [0.13, B[1] - 0.004]].map(p => fz(p[0], p[1], 0.012)).map(p => [p[0] * s, p[1], p[2]]);
        k.tube(P, t => 0.0135 - 0.007 * Math.abs(t - 0.35), hair, { seg: 7, line: 0.5 });
        const p = fz(s * EX, EY, -0.012),
          cover = mood === "blink" ? 0.96 : m === "grim" ? 0.42 : m === "wow" ? 0 : m === "sad" ? 0.38 : m === "happy" ? 0.3 : 0.36;
        if (cover)
          k.at(tf(p[0], p[1], p[2], s * 0.34, 1, 0, m === "grim" ? s * 0.3 : m === "sad" ? s * -0.2 : 0), k =>
            k.add(G.grid(14, 5, (u, v) => {
              const t = Math.acos(1 - 2 * cover) * v,
                an = u * 2 * PI;
              return [Math.sin(an) * Math.sin(t) * 0.0505, Math.cos(t) * 0.0545, Math.cos(an) * Math.sin(t) * 0.043];
            }, true), lid, { line: 0.6, crease: 70 })
          );
      }
      const my = -0.122,
        d = 0.004,
        lp = "#5a1a1c";
      const curve = (pts, r = 0.0075) => k.tube(pts.map(p => fz(p[0], p[1], d)), t => r * (0.6 + 0.8 * Math.sin(t * PI)), lp, { line: 0, seg: 6 });
      const open = (w, h, teeth) => {
        const p = fz(0, my, d - 0.012);
        k.ball([w, h, 0.022], "#6a161c", p[0], p[1], p[2], { seg: 14, line: 0.6 });
        if (teeth) k.ball([w * 0.86, h * 0.34, 0.012], "#ffffff", p[0], p[1] + h * 0.5, p[2] + 0.014, { seg: 10, line: 0 });
        k.ball([w * 0.55, h * 0.32, 0.01], "#ff6f7d", p[0], p[1] - h * 0.55, p[2] + 0.013, { seg: 8, line: 0 });
      };
      if (mood === "talk") open(0.034, 0.026, 1);
      else if (m === "wow") open(0.026, 0.036);
      else if (m === "happy" && !x.look) open(0.058, 0.032, 1);
      else if (m === "sad") curve([[-0.045, my - 0.018], [0, my + 0.006], [0.045, my - 0.018]]);
      else if (x.look === "smirk") curve([[-0.045, my - 0.004], [0.005, my - 0.014], [0.045, my + 0.006], [0.062, my + 0.024]]);
      else if (x.look === "frown" || m === "grim") curve([[-0.05, my - 0.016], [0, my + 0.004], [0.05, my - 0.014]]);
      else if (x.look === "flat") curve([[-0.045, my], [0, my - 0.002], [0.045, my]]);
      else curve([[-0.05, my + 0.01], [0, my - 0.014], [0.05, my + 0.01]]);
    });

  /* ================= Kleidung ================= */
  const T0 = [[0.165, 0.72], [0.205, 0.8], [0.212, 0.95], [0.235, 1.1], [0.243, 1.2], [0.2, 1.29], [0.1, 1.35], [0.075, 1.38]];
  const EZ = 0.74;
  const shirt = (k, c, stripes) => k.add(G.lathe(soft(T0, 22), 26, 1, EZ, Q), stripes ? p => (Math.floor((p[1] - 0.02) / 0.088) % 2 ? "#ffffff" : c) : c, { crease: 60 });
  const belt = (k, P, y, c = LEATHER) => {
    k.add(G.lathe([[prof(P, y) + 0.016, y], [prof(P, y + 0.07) + 0.016, y + 0.07]], 26, 1, EZ, Q), c, { line: 0.8 });
    const z = surf(P, 1, EZ, 0, y + 0.03, 0.024)[2];
    k.box(0.1, 0.085, 0.025, GOLD, 0, y - 0.008, z, 0, { b: 0.012, gloss: 1, line: 0.7 });
    k.box(0.05, 0.04, 0.012, c, 0, y + 0.015, z + 0.02, 0, { b: 0, line: 0 });
  };
  const collar = (k, c, w = 1) => {
    for (const s of [-1, 1]) k.add(G.sheet(5, 4, (u, v) => {
      const a = s * lerp(0.12 + v * 0.3, 1.5, u);
      return surf(T0, 1, EZ, a, lerp(1.385, 1.27 - 0.03 * (1 - u) * w, v), 0.016 + 0.012 * v);
    }, 0.024), c, { crease: 60, line: 0.8 });
  };
  const button = (k, P, a, y, off = 0.02) => {
    const p = surf(P, 1, EZ, a, y, off);
    k.ball([0.021, 0.021, 0.014], GOLD, p[0], p[1], p[2], { seg: 8, line: 0.6, gloss: 1, ry: a });
  };
  const COAT = [[0.305, 0.36], [0.295, 0.45], [0.25, 0.72], [0.232, 0.86], [0.255, 1.08], [0.262, 1.2], [0.215, 1.3], [0.115, 1.36], [0.09, 1.385]],
    DRESS = [[0.36, 0.36], [0.34, 0.42], [0.25, 0.7], [0.19, 0.9], [0.225, 1.08], [0.236, 1.2], [0.19, 1.29], [0.1, 1.35], [0.08, 1.37]],
    ROBE = [[0.37, 0.05], [0.35, 0.12], [0.29, 0.5], [0.25, 0.85], [0.25, 1.1], [0.255, 1.2], [0.205, 1.3], [0.11, 1.36], [0.09, 1.385]];
  const FIT = {
    ringel: (k, c) => {
      shirt(k, c, 1);
      k.add(G.ring(0.092, 0.018, 18, 6), c, { m: tf(0, 1.36, 0, 0, [1, 1, 0.85]) });
    },
    hemd: (k, c) => {
      shirt(k, c);
      collar(k, shade(c, 0.16));
      k.tube([1.27, 1.1, 0.95, 0.8].map(y => surf(T0, 1, EZ, 0, y, 0.004)), 0.006, shade(c, -0.35), { line: 0 });
      for (const y of [1.17, 1.04, 0.91]) button(k, T0, 0, y, 0.008);
      belt(k, T0, 0.75);
    },
    weste: (k, c) => {
      shirt(k, CREAM);
      for (const s of [-1, 1]) patch(k, T0, 1, EZ, v => s * (0.2 + 0.42 * Math.pow(1 - v, 1.5)), s * PI, 1.3, 0.76, c, { nu: 14, off: 0.02, th: 0.034 });
      for (const y of [1.02, 0.92]) button(k, T0, 0.33, y, 0.04);
      collar(k, CREAM);
      belt(k, T0, 0.74);
    },
    mantel: (k, c) => {
      const P = soft(COAT, 24);
      k.add(G.lathe(P, 28, 1, EZ, Q), c, { crease: 60 });
      patch(k, P, 1, EZ, v => -0.62 * (1 - v) - 0.02, v => 0.62 * (1 - v) + 0.02, 1.33, 1.08, CREAM, { off: 0.006, th: 0.01, line: 0.5 });
      for (const s of [-1, 1]) patch(k, P, 1, EZ, v => s * (0.55 * (1 - v)), v => s * (0.4 + 0.72 * (1 - Math.abs(v - 0.25)) - v * 0.45), 1.355, 1.04, shade(c, -0.2), { off: 0.022, nu: 5, th: 0.026 });
      k.tube([1.04, 0.9, 0.7, 0.5, 0.38].map(y => surf(P, 1, EZ, 0, y, 0.002)), 0.007, shade(c, -0.45), { line: 0 });
      for (const y of [0.98, 0.86, 0.74]) for (const s of [-1, 1]) button(k, P, s * 0.4, y, 0.004);
      for (const s of [-1, 1]) patch(k, P, 1, EZ, s * 0.75, s * 1.25, 0.72, 0.66, shade(c, -0.14), { nu: 4, nv: 2, off: 0.012 });
    },
    kleid: (k, c) => {
      const P = soft(DRESS, 24);
      k.add(G.lathe(P, 28, 1, EZ + 0.08, Q), p => (p[1] > 0.4 && p[1] < 0.46 ? "#ffffff" : c), { crease: 60 });
      k.add(G.lathe([[prof(P, 0.87) + 0.012, 0.87], [prof(P, 0.95) + 0.012, 0.95]], 26, 1, EZ + 0.08, Q), CREAM, { line: 0.8 });
      collar(k, CREAM);
    },
    schuerze: (k, c) => {
      const P = soft(DRESS, 24);
      k.add(G.lathe(P, 28, 1, EZ + 0.08, Q), c, { crease: 60 });
      patch(k, P, 1, EZ + 0.08, v => -0.55 - v * 0.25, v => 0.55 + v * 0.25, 1.15, u => 0.46 - 0.03 * Math.cos((u - 0.5) * 8), CREAM, { nu: 12, off: 0.016 });
      for (const s of [-1, 1]) k.tube([surf(P, 1, EZ, s * 0.45, 1.14, 0.02), surf(P, 1, EZ, s * 0.6, 1.28, 0.02), surf(P, 1, EZ, s * 1.2, 1.34, 0.01)], 0.017, CREAM, { seg: 6, line: 0.7 });
      k.add(G.lathe([[prof(P, 0.88) + 0.02, 0.88], [prof(P, 0.92) + 0.02, 0.92]], 26, 1, EZ + 0.08, Q), shade(CREAM, -0.12), { line: 0.6 });
      patch(k, P, 1, EZ + 0.08, -0.26, 0.26, 0.76, u => 0.63 + 0.05 * Math.pow(Math.abs(u - 0.5) * 2, 3), "#ff5a7a", { nu: 6, nv: 4, off: 0.034 });
    },
    overall: (k, c) => {
      shirt(k, "#ffffff");
      const P = T0;
      k.add(G.lathe(soft([[0.17, 0.71], [0.212, 0.8], [0.22, 0.93]], 6), 26, 1, EZ + 0.02, Q), c, { crease: 60 });
      patch(k, P, 1, EZ, -0.72, 0.72, 1.14, 0.88, c, { nu: 10, off: 0.018 });
      for (const s of [-1, 1]) {
        k.tube([surf(P, 1, EZ, s * 0.62, 1.12, 0.024), surf(P, 1, EZ, s * 0.72, 1.24, 0.026), surf(P, 1, EZ, s * 1, 1.32, 0.022), surf(P, 1, EZ, s * 2.2, 1.29, 0.024), surf(P, 1, EZ, s * 2.7, 0.94, 0.02)], 0.024, c, { seg: 6 });
        button(k, P, s * 0.62, 1.115, 0.05);
      }
      patch(k, P, 1, EZ, -0.32, 0.32, 1.05, 0.96, shade(c, 0.22), { nu: 5, nv: 3, off: 0.034 });
    },
    robe: (k, c) => {
      const P = soft(ROBE, 24);
      k.add(G.lathe(P, 28, 1, EZ + 0.04, Q), c, { crease: 60 });
      patch(k, P, 1, EZ + 0.04, -0.27, 0.27, 1.3, 0.07, GOLD, { nu: 5, nv: 16, off: 0.01 });
      for (const s of [-1, 1]) k.tube([1.32, 1, 0.6, 0.08].map(y => surf(P, 1, EZ + 0.04, s * 0.3, y, 0.012)), 0.016, shade(c, -0.25), { seg: 6, line: 0.6 });
      collar(k, CREAM, 1.6);
    }
  };
  const LONG = { kleid: 1, schuerze: 1, robe: 1, mantel: 1 };
  const parrot = k =>
    k.at(tf(-0.29, 1.34, 0.02, 0.35), k => {
      k.ball([0.075, 0.125, 0.08], "#ff4f3c", 0, 0.12, 0, { seg: 12 });
      k.ball(0.075, "#ff4f3c", 0, 0.255, 0.015, { seg: 12 });
      k.ball([0.05, 0.05, 0.03], "#ffffff", 0.03, 0.262, 0.055, { seg: 8, line: 0 });
      k.ball(0.013, "#180a06", 0.045, 0.27, 0.082, { seg: 6, line: 0 });
      k.ball(0.013, "#180a06", -0.045, 0.27, 0.075, { seg: 6, line: 0 });
      k.tube([[0, 0.262, 0.08], [0, 0.255, 0.125], [0, 0.22, 0.13]], t => 0.032 - t * 0.024, "#ffe9b0", { seg: 7 });
      for (const s of [-1, 1]) k.ball([0.025, 0.1, 0.065], p => (p[1] > 0.02 ? GOLD : "#1f7fe0"), s * 0.072, 0.11, -0.01, { seg: 10 });
      for (const [x, c] of [[-0.02, "#1f7fe0"], [0.02, "#ff4f3c"], [0, GOLD]]) k.tube([[x, 0.05, -0.05], [x * 1.6, -0.12, -0.1], [x * 2, -0.27, -0.09]], t => 0.022 - t * 0.012, c, { seg: 6 });
    });
  const bodyMesh = (a, x) =>
    W.build(k => {
      const fit = FIT[x.fit] ? x.fit : "ringel",
        c = /^#[0-9a-f]{6}$/i.test(x.shirt || "") ? x.shirt : "#ff4f3c";
      if (!LONG[fit]) k.add(G.lathe(soft([[0.1, 0.62], [0.185, 0.68], [0.195, 0.8]], 6), 24, 1, EZ + 0.02, Q), fit === "overall" ? c : x.pants || "#2b57a6", { crease: 60 });
      FIT[fit](k, c);
      if (fit === "ringel") belt(k, T0, 0.735);
      if (x.cape) k.add(G.sheet(14, 12, (u, v) => {
        const an = lerp(1.35, 2 * PI - 1.35, u),
          y = lerp(1.35, 0.18, v),
          r = 0.27 + v * 0.2 + 0.024 * Math.sin(u * 26) * v;
        return [Math.sin(an) * r, y, Math.cos(an) * r * 0.86 - v * 0.07];
      }, 0.035), x.cape, { crease: 60 });
      if (x.scarf) {
        k.add(G.ring(0.125, 0.05, 20, 8), x.scarf, { m: tf(0, 1.36, 0, 0, [1, 0.9, 0.9], 0.1), crease: 60 });
        k.add(G.sheet(3, 6, (u, v) => [(u - 0.5) * (0.1 + v * 0.03), -v * 0.3, 0.02 * Math.sin(v * 6)], 0.03), x.scarf, { m: tf(0.07, 1.34, 0.205, 0.1, 1, -0.1, 0.12), crease: 60 });
      }
      if (x.pet) parrot(k);
    });
  const legMesh = (a, x, s) =>
    W.build(k => {
      const fit = FIT[x.fit] ? x.fit : "ringel";
      const pants = fit === "overall" ? x.shirt : fit === "kleid" || fit === "schuerze" ? F.AV.skin[a.s % 6] : x.pants || "#2b57a6";
      // Ursprung = Hüfte bei y = 0.72
      if (fit !== "robe") k.tube([[0, 0.02, 0], [s * 0.01, -0.3, 0.012], [s * 0.012, -0.56, 0]], t => (LONG[fit] ? 0.07 : 0.102 - t * 0.012), pants, { seg: 12 });
      const g = G.lathe([[0.088, 0], [0.098, 0.05], [0.09, 0.14], [0.098, 0.2]], 14);
      k.add(g, LEATHER, { m: tf(s * 0.012, -0.72, -0.005) });
      const f = G.ball(0.092, 0.085, 0.165, 14);
      f.v = f.v.map(p => [p[0], Math.max(p[1], -0.058), p[2]]);
      k.add(f, "#8a4a20", { m: tf(s * 0.02, -0.662, 0.065, s * 0.16), crease: 60 });
      k.box(0.17, 0.035, 0.31, "#4f260f", s * 0.02, -0.722, 0.06, s * 0.16, { b: 0.015, line: 0.8 });
    });
  /* Gegenstände: Ursprung = Hand, y nach oben */
  const PROP = {
    torch: k => k.at(tf(0, 0, 0, 0, 1, PI / 2 - 0.2), k => {
      k.cyl(0.04, 0.04, 0.26, "#ffd12e", 0, -0.13, 0, { seg: 12, gloss: 1 });
      k.lathe([[0.04, 0], [0.075, 0.06], [0.075, 0.11]], "#33415f", 0, 0.12, 0, { seg: 14 });
      k.cyl(0.062, 0.062, 0.012, "#eafffb", 0, 0.225, 0, { seg: 14, glow: 1, line: 0 });
    }),
    oil: k => k.at(tf(0.03, -0.12, 0.04, 0.5), k => {
      k.lathe([[0.1, -0.1], [0.115, 0], [0.09, 0.07], [0.03, 0.1]], GOLD, 0, 0, 0, { seg: 16, gloss: 1 });
      k.tube([[0.08, 0, 0], [0.17, 0.03, 0], [0.24, 0.14, 0]], t => 0.022 - t * 0.012, "#e8b83a", { seg: 7 });
      k.add(G.ring(0.06, 0.013, 14, 6), GOLD, { m: tf(0, 0.13, 0, 0, 1, PI / 2) });
    }),
    scroll: k => k.at(tf(0.01, 0, 0.05, 0.15), k => {
      k.add(G.sheet(3, 12, (u, v) => [(u - 0.5) * 0.24, 0.12 - v * 0.58, 0.05 * Math.sin(v * 5)], 0.012), "#fff6e2", { crease: 30 });
      k.cyl(0.024, 0.024, 0.32, "#c97b3c", 0.16, 0.13, 0, { seg: 10, rz: PI / 2 });
      for (let i = 0; i < 6; i++) k.box(i % 2 ? 0.12 : 0.16, 0.012, 0.01, "#8a6a50", 0, 0.05 - i * 0.055, 0.02 + 0.05 * Math.sin(((0.07 + i * 0.055) / 0.58) * 5), 0, { b: 0, line: 0 });
      k.ball([0.035, 0.035, 0.014], "#ff4f3c", 0.05, -0.36, 0.0, { seg: 10 });
    }),
    openbook: k => k.at(tf(0, 0.05, 0.05, 0.15, 1, -0.7), k => {
      for (const s of [-1, 1]) {
        k.box(0.23, 0.31, 0.02, "#c8302a", s * 0.115, -0.155, -0.02, s * -0.18, { b: 0.008 });
        k.box(0.21, 0.28, 0.03, "#fff6e2", s * 0.11, -0.14, 0.008, s * -0.18, { b: 0.008, line: 0.6 });
        for (let i = 0; i < 5; i++) k.box(0.14, 0.01, 0.01, "#8a6a50", s * 0.11, 0.08 - i * 0.045, 0.026, s * -0.18, { b: 0, line: 0 });
      }
    }),
    tea: k => k.at(tf(0.02, -0.02, 0.04, 0.7, 0.95), k => {
      k.lathe([[0.06, -0.09], [0.12, -0.05], [0.135, 0.02], [0.1, 0.09], [0.05, 0.11]], p => (p[1] > -0.01 && p[1] < 0.03 ? "#fff" : "#ff5a7a"), 0, 0, 0, { seg: 16, gloss: 1 });
      k.ball([0.055, 0.02, 0.055], "#e8406a", 0, 0.115, 0, { seg: 10 });
      k.ball(0.02, GOLD, 0, 0.145, 0, { seg: 7 });
      k.tube([[0.11, 0, 0], [0.18, 0.03, 0], [0.21, 0.1, 0]], t => 0.03 - t * 0.012, "#ff5a7a", { seg: 7 });
      k.tube([[-0.11, 0.05, 0], [-0.19, 0.05, 0], [-0.19, -0.03, 0], [-0.11, -0.05, 0]], 0.016, "#ff5a7a", { seg: 7 });
    }),
    glass: k => k.at(tf(0, 0.02, 0, 0.5, 1, 1.15), k => {
      k.cyl(0.045, 0.045, 0.2, "#8a4a20", 0, -0.12, 0, { seg: 12 });
      k.cyl(0.058, 0.058, 0.18, GOLD, 0, 0.07, 0, { seg: 12, gloss: 1 });
      k.cyl(0.075, 0.075, 0.05, GOLD, 0, 0.24, 0, { seg: 12, gloss: 1 });
      k.cyl(0.06, 0.06, 0.01, "#8fe6f5", 0, 0.285, 0, { seg: 12, line: 0, glow: 1 });
    }),
    lamp: k => {
      k.add(G.ring(0.045, 0.01, 12, 5), IRON, { m: tf(0, -0.02, 0, 0, 1, PI / 2) });
      k.lathe([[0.08, 0], [0.02, 0.05]], IRON, 0, -0.11, 0, { seg: 8 });
      k.cyl(0.062, 0.062, 0.16, "#ffe27a", 0, -0.27, 0, { seg: 8, glow: 1 });
      k.ball([0.024, 0.045, 0.024], "#ff8a1e", 0, -0.2, 0.045, { seg: 7, glow: 1, line: 0 });
      for (let i = 0; i < 4; i++) k.box(0.018, 0.17, 0.018, IRON, Math.sin(i * 1.571 + 0.785) * 0.066, -0.275, Math.cos(i * 1.571 + 0.785) * 0.066, 0, { line: 0.6 });
      k.cyl(0.085, 0.085, 0.03, IRON, 0, -0.3, 0, { seg: 8 });
    },
    keys: k => {
      k.add(G.ring(0.06, 0.01, 16, 5), "#8a859c", { m: tf(0, -0.05, 0.02, 0, 1, PI / 2) });
      for (const [r, x] of [[0.35, -0.04], [0, 0], [-0.4, 0.045]]) k.at(tf(x, -0.1, 0.02 + x * 0.3, 0.4 * x, 1, 0, r), k => (k.add(G.ring(0.025, 0.01, 12, 5), GOLD, { m: tf(0, -0.02, 0, 0, 1, PI / 2), gloss: 1 }), k.cyl(0.01, 0.01, 0.13, GOLD, 0, -0.17, 0, { seg: 6 }), k.box(0.045, 0.02, 0.014, GOLD, 0.02, -0.165, 0, 0, { line: 0.6 })));
    },
    coins: k => {
      k.lathe([[0.03, -0.16], [0.1, -0.13], [0.11, -0.06], [0.05, 0.02], [0.07, 0.06]], "#c4743a", 0, 0, 0.02, { seg: 14 });
      k.add(G.ring(0.05, 0.012, 14, 5), "#ffe27a", { m: tf(0, 0.015, 0.02) });
      k.cyl(0.045, 0.045, 0.012, GOLD, 0, -0.08, 0.125, { rx: PI / 2 - 0.1, seg: 14, gloss: 1 });
    },
    oar: k => {
      k.cyl(0.022, 0.022, 1.75, "#c97b3c", 0, -0.98, 0, { seg: 8 });
      k.add(G.ball(0.075, 0.24, 0.02, 12), "#ff5a3c", { m: tf(0, 0.92, 0) });
    },
    staff: k => {
      k.tube([[0, -0.98, 0], [0.012, -0.4, 0], [-0.008, 0.1, 0], [0, 0.42, 0]], 0.024, "#8a4a20", { seg: 8 });
      k.ball(0.06, GOLD, 0, 0.46, 0, { seg: 12, gloss: 1 });
    },
    cane: k => {
      k.cyl(0.019, 0.019, 0.9, IRON, 0, -0.93, 0.02, { seg: 8 });
      k.tube([[0, -0.03, 0.02], [0, 0.04, 0.02], [0, 0.07, -0.02], [0, 0.05, -0.08]], 0.022, "#dfe4f0", { seg: 8 });
    },
    book: k => k.at(tf(0.02, -0.02, 0.05, 0.5, 1, -0.2), k => {
      k.box(0.2, 0.27, 0.075, "#c8302a", 0, -0.11, 0, 0, { b: 0.012 });
      k.box(0.18, 0.25, 0.055, CREAM, 0.02, -0.1, 0, 0, { b: 0, line: 0.4 });
      k.box(0.11, 0.06, 0.01, GOLD, -0.01, 0.04, 0.038, 0, { b: 0, line: 0.5 });
    }),
    paper: k => k.at(tf(0, 0.05, 0.05, 0.4, 1, -0.2), k => {
      k.add(G.sheet(5, 6, (u, v) => [(u - 0.5) * 0.25, (0.5 - v) * 0.34, 0.018 * Math.sin(v * 5)], 0.012), CREAM, { crease: 60 });
      for (let i = 0; i < 4; i++) k.box(0.15, 0.012, 0.006, "#8a6a50", -0.01, 0.1 - i * 0.05, 0.022 - i * 0.004, 0, { b: 0, line: 0 });
      k.ball([0.028, 0.028, 0.01], "#ff4f3c", 0.07, -0.1, 0.01, { seg: 9, line: 0.6 });
    }),
    quill: k => k.at(tf(0, 0.02, 0.04, 0.3, 1, 0.1, -0.35), k => {
      k.tube([[0, -0.12, 0], [0, 0.12, 0], [0.03, 0.4, 0]], 0.007, "#e9dcc0", { seg: 5 });
      k.add(G.sheet(4, 10, (u, v) => [0.03 * v * v + (u - 0.5) * 0.12 * Math.sin((v * 0.9 + 0.08) * PI), 0.06 + v * 0.4, 0.02 * Math.sin(v * 3)], 0.014), "#ffffff", { crease: 60 });
    }),
    wrench: k => k.at(tf(0, 0, 0.02, 0.4, 1, 0.1, -0.2), k => {
      k.box(0.05, 0.36, 0.028, "#b9c4d6", 0, -0.14, 0, 0, { b: 0.012, gloss: 1 });
      for (const s of [-1, 1]) k.box(0.045, 0.13, 0.035, "#b9c4d6", s * 0.042, 0.2, 0, 0, { b: 0.012, rz: s * 0.2, gloss: 1 });
      k.box(0.13, 0.05, 0.035, "#b9c4d6", 0, 0.18, 0, 0, { b: 0.012 });
    }),
    mic: k => {
      k.cyl(0.02, 0.028, 0.2, IRON, 0, -0.08, 0.02, { seg: 9 });
      k.ball(0.055, "#c9d2e2", 0, 0.15, 0.02, { seg: 12, gloss: 1 });
      k.add(G.ring(0.054, 0.008, 14, 5), IRON, { m: tf(0, 0.15, 0.02), line: 0 });
    },
    radio: k => k.at(tf(0.01, 0, 0.05, 0.4), k => {
      k.box(0.17, 0.25, 0.08, "#4f8f5a", 0, -0.12, 0, 0, { b: 0.018 });
      k.box(0.11, 0.055, 0.012, "#dff5a0", 0, 0.045, 0.04, 0, { b: 0, line: 0.6, glow: 1 });
      for (let i = 0; i < 3; i++) k.box(0.1, 0.01, 0.01, "#24482c", 0, -0.08 + i * 0.03, 0.042, 0, { b: 0, line: 0 });
      k.cyl(0.008, 0.006, 0.3, IRON, 0.06, 0.12, 0, { seg: 5, rz: -0.12 });
      k.ball(0.016, "#ff4f3c", 0.096, 0.425, 0, { seg: 7 });
    }),
    honey: k => {
      k.lathe([[0.075, -0.12], [0.095, -0.06], [0.09, 0.03], [0.07, 0.06]], "#ffb01e", 0, 0, 0.04, { seg: 14, gloss: 1 });
      k.cyl(0.082, 0.082, 0.045, CREAM, 0, 0.06, 0.04, { seg: 14 });
    },
    apple: k => {
      k.ball([0.075, 0.07, 0.075], "#f0402e", 0, 0.06, 0.02, { seg: 14, gloss: 1 });
      k.cyl(0.008, 0.008, 0.06, LEATHER, 0, 0.115, 0.02, { seg: 5 });
      k.ball([0.035, 0.012, 0.018], "#5fce2e", 0.035, 0.16, 0.02, { seg: 7 });
    },
    flower: k => {
      k.cyl(0.012, 0.012, 0.34, "#2f8f34", 0, -0.14, 0.02, { seg: 6 });
      flower(k, [0, 0.23, 0.04], "#ff7ab0", 1.7);
      k.ball([0.05, 0.015, 0.022], "#5fce2e", 0.05, 0.03, 0.02, { seg: 7, rz: 0.5 });
    },
    vane: k => {
      k.cyl(0.013, 0.013, 0.5, IRON, 0, -0.18, 0.02, { seg: 6 });
      k.box(0.34, 0.018, 0.018, IRON, 0, 0.2, 0.02, 0, { line: 0.7 });
      k.add(ext([[0, 0.06], [0, -0.06], [-0.13, 0]], 0.02), "#ff4f3c", { m: tf(-0.13, 0.21, 0.02) });
      k.box(0.09, 0.09, 0.02, GOLD, 0.17, 0.165, 0.02, 0, { b: 0.01 });
      k.ball(0.028, GOLD, 0, 0.33, 0.02, { seg: 8 });
    },
    gavel: k => k.at(tf(0, 0, 0.02, 0.5, 1, 0.25, -0.25), k => {
      k.cyl(0.016, 0.016, 0.36, "#c97b3c", 0, -0.14, 0, { seg: 7 });
      k.cyl(0.055, 0.055, 0.22, "#8a4a20", -0.11, 0.24, 0, { seg: 12, rz: -PI / 2 });
      for (const x of [-0.075, 0.06]) k.cyl(0.06, 0.06, 0.022, GOLD, x, 0.24, 0, { seg: 12, rz: -PI / 2, line: 0.6 });
    }),
    map: k => k.at(tf(0.02, 0.05, 0.06, 0.4, 1, -0.25), k => {
      k.add(G.sheet(10, 4, (u, v) => [(u - 0.5) * 0.38, (0.5 - v) * 0.27, 0.028 * Math.sin(u * PI * 3)], 0.012), "#ffe9b0", { crease: 20 });
      k.tube([[-0.13, -0.05], [-0.06, 0.03], [0.02, -0.02], [0.09, 0.04]].map(([x, y]) => [x, y, 0.028 * Math.sin((x / 0.38 + 0.5) * PI * 3) + 0.012]), 0.008, "#e8372c", { line: 0, seg: 5 });
      for (const r of [0.78, -0.78]) k.box(0.07, 0.014, 0.01, "#e8372c", 0.13, 0.035, 0.02, 0, { rz: r, line: 0, b: 0 });
    })
  };
  /* Armhaltungen: Ellbogen und Hand, gemessen ab der Schulter (x nach außen, y hoch, z nach vorn). Namen wie in F.CAST (js/figures.js) */
  const ARM = {
    down: [[0.075, -0.25, -0.01], [0.085, -0.49, 0.06]],
    hip: [[0.25, -0.22, -0.05], [0.035, -0.43, 0.12]],
    hold: [[0.1, -0.25, 0.0], [0.12, -0.26, 0.27]],
    wave: [[0.24, -0.03, 0.02], [0.37, 0.27, 0.06]],
    point: [[0.12, -0.13, 0.17], [0.09, -0.02, 0.44]],
    high: [[0.17, -0.17, 0.03], [0.24, 0.04, 0.24]],
    low: [[0.11, -0.25, 0.0], [0.15, -0.42, 0.18]],
    out: [[0.2, -0.17, 0.04], [0.4, -0.14, 0.24]],
    front: [[0.17, -0.23, 0.05], [-0.14, -0.3, 0.27]],
    both: [[0.13, -0.25, 0.04], [-0.02, -0.27, 0.29]],
    chest: [[0.18, -0.21, 0.04], [-0.1, -0.15, 0.24]],
    cross: [[0.12, -0.22, 0.1], [-0.2, -0.17, 0.25]],
    back: [[0.17, -0.22, -0.12], [0.02, -0.34, -0.22]],
    open: [[0.2, -0.18, 0.02], [0.43, -0.12, 0.17]],
    raise: [[0.23, -0.15, 0.06], [0.27, 0.13, 0.2]],
    chin: [[0.1, -0.24, 0.14], [-0.1, 0.04, 0.33]],
    ear: [[0.31, -0.04, 0.04], [0.16, 0.3, 0.05]],
    brow: [[0.31, 0.02, 0.12], [0.1, 0.42, 0.28]],
    hat: [[0.34, 0.08, 0.04], [0.2, 0.52, 0.06]]
  };
  const L_ARM = { shy: "chest", palm: "open" },
    R_ARM = { chinp: "chin", palm: "hold", near: "hold" };
  /* Beine: Drehung links und rechts zur Seite, dann vor und zurück */
  const STANCE = { wide: [-0.17, 0.17, 0, 0], stride: [-0.07, 0.09, 0.2, -0.24], cross: [-0.03, -0.2, 0.0, -0.16], rest: [-0.02, 0.13, 0, -0.08], up: [-0.05, 0.12, 0.05, -0.3], firm: [-0.08, 0.08, 0, 0], lean: [0.02, -0.16, 0.05, -0.14] };
  /* Arm: Ursprung = Schulter. s = Seite (−1 links im Bild) */
  const armMesh = (a, x, s, pose, prop) =>
    W.build(k => {
      const fit = FIT[x.fit] ? x.fit : "ringel",
        c = /^#[0-9a-f]{6}$/i.test(x.shirt || "") ? x.shirt : "#ff4f3c",
        skin = F.AV.skin[a.s % 6];
      const sl = fit === "weste" ? CREAM : fit === "ringel" || fit === "overall" ? "#ffffff" : shade(c, 0.07);
      const [e, h] = ARM[pose];
      const S = p => [p[0] * s, p[1], p[2]],
        w = V.mix(e, h, 0.86);
      const P = [...Array(11)].map((_, i) => {
        const t = i / 10,
          q = t < 0.5 ? V.mix([0, 0, 0], e, t * 2) : V.mix(e, w, t * 2 - 1),
          m = V.mix(V.mix([0, 0, 0], e, t), V.mix(e, w, t), t); // rund um den Ellbogen
        return S(V.mix(q, m, 0.4));
      });
      k.ball(0.084, sl, 0, -0.012, 0, { seg: 12, line: 0.8 });
      k.tube(P, t => 0.082 - t * 0.02, fit === "ringel" ? sl : sl, { seg: 12 });
      const d = V.norm(V.sub(w, e)),
        cu = V.add(w, V.mul(d, -0.035));
      k.tube([S(cu), S(V.add(w, V.mul(d, 0.012)))], 0.072, fit === "ringel" ? c : shade(sl === "#ffffff" ? "#ffffff" : sl, -0.14), { seg: 12 });
      // Hand: Ballen, Daumen, gekrümmte Finger
      const H = S(h);
      k.ball([0.058, 0.06, 0.058], skin, ...H, { seg: 12 });
      k.ball([0.022, 0.036, 0.022], skin, H[0] - s * 0.045, H[1] + 0.03, H[2] + 0.025, { seg: 8, line: 0.8, rz: s * 0.5 });
      if (pose === "wave" || pose === "open") for (let i = 0; i < 4; i++) k.tube([V.add(H, [s * (-0.03 + i * 0.022), 0.04, 0]), V.add(H, [s * (-0.04 + i * 0.03), 0.105 - Math.abs(i - 1.5) * 0.012, 0])], 0.016, skin, { seg: 7, line: 0.8 });
      else if (pose === "raise") k.tube([V.add(H, [-s * 0.032, 0, 0.01]), V.add(H, [-s * 0.05, 0.13, 0.015])], 0.018, skin, { seg: 7, line: 0.8 });
      else if (prop || pose === "hold") for (let i = 0; i < 4; i++) k.ball([0.024, 0.017, 0.022], skin, H[0] - s * 0.012, H[1] + 0.036 - i * 0.026, H[2] + 0.052, { seg: 7, line: 0.7 });
      else if (pose === "point") k.tube([H, V.add(H, [-s * 0.01, 0.01, 0.12])], 0.019, skin, { seg: 7, line: 0.8 });
      if (prop && PROP[prop]) k.at(tf(...H), k => PROP[prop](k));
    });

  /* ================= Figur ================= */
  const castOf = key => (key === "ich" ? Object.assign({ av: F.S && F.avValid(F.S.av) ? F.S.av : F.AV_DEFAULT, b: [1, 1, 1, 0] }, F.heroX(F.S)) : F.CAST[key] || F.CAST.tomas);
  W.castOf = castOf;
  W.height = key => 1.92 * ((castOf(key).b || [])[1] || 1);
  /* Teile einmal bauen, dann nur noch bewegen. act(t, …) stellt die Haltung ein. */
  W.person = function (key, o = {}) {
    const x = Object.assign({}, castOf(key)),
      a = Object.assign({}, x.av),
      b = x.b || [1, 1, 1, 0],
      arms = {},
      faces = {};
    const pick = (map, v, d) => (ARM[map[v] || v] ? map[v] || v : d);
    const right = x.pose === "cross" ? "cross" : key === "ich" ? "down" : pick(R_ARM, x.armR, x.prop ? "hold" : "down");
    const legs = STANCE[key === "ich" ? "firm" : x.legs] || [0, 0, 0, 0],
      sway = ((x.tilt || 0) * PI) / 180; // Gewichtsverlagerung: Körper kippt, Kopf gleicht aus
    const arm = (s, pose) => arms[s + pose] || (arms[s + pose] = armMesh(a, x, s, pose, s > 0 && !["wave", "point", "down", "cross"].includes(pose) ? x.prop : null));
    const face = m => faces[m] || (faces[m] = faceMesh(a, x, m));
    const N = { body: { mesh: bodyMesh(a, x) }, head: { mesh: headMesh(a, x), soft: 0.55 }, face: { soft: 0.55 }, armL: {}, armR: {}, legL: { mesh: legMesh(a, x, -1) }, legR: { mesh: legMesh(a, x, 1) } };
    const st = { mood: o.mood || "calm", talk: 0, x: 0, y: 0, z: 0, ry: 0, s: o.s || 1, armR: right, armL: pick(L_ARM, x.armL, "hip"), kick: 0, seed: F.hash("p" + key) % 97 };
    // Keine Schlagschatten auf Figuren: Haar- und Armschatten sehen aus wie Bart und Flecken
    for (const n of Object.values(N)) n.bare = 1;
    const sc = [b[0], b[1], (b[0] + 1) / 2],
      hk = 1.1 * b[2];
    const P = {
      key,
      nodes: Object.values(N),
      st,
      h: 1.92 * b[1],
      set(v) {
        Object.assign(st, v);
        return P;
      },
      /* walk = Schrittphase, hop = Sprunghöhe, lean/duck/swing = Körpersprache, look = Kopfdrehung */
      pose(t, q = {}) {
        const T = t + st.seed,
          br = Math.sin(T * 1.9) * 0.5 + 0.5,
          sq = q.squash || 0;
        const root = M4.mul(tf(st.x, st.y + (q.hop || 0), st.z, st.ry + (q.turn || 0), [st.s * (1 + sq * 0.5), st.s * (1 - sq), st.s * (1 + sq * 0.5)]), tf(0, 0, 0, 0, 1, q.lean || 0, (q.tilt || 0)));
        const up = M4.mul(root, tf(0, 0, 0, 0, sc)),
          wk = q.walk ? Math.sin(q.walk) : 0;
        const slouch = ((b[3] || 0) * PI) / 180;
        const chest = M4.mul(up, tf(0, 0.72, 0, wk * 0.06, [1, 1 + br * 0.012, 1 + br * 0.014], slouch * 0.7 + (q.bow || 0), Math.sin(T * 0.8) * 0.012 - sway * 0.45));
        const mid = M4.mul(chest, tf(0, -0.72, 0));
        N.body.m = mid;
        N.legL.m = M4.mul(up, tf(-0.105, 0.72, 0, 0, 1, q.walk ? wk * 0.55 : legs[2], legs[0]));
        N.legR.m = M4.mul(up, tf(0.105, 0.72, 0, 0, 1, q.walk ? -wk * 0.55 : legs[3], legs[1]));
        N.armL.mesh = arm(-1, q.armL || st.armL);
        N.armR.mesh = arm(1, q.armR || st.armR);
        const wave = (q.armR || st.armR) === "wave" ? Math.sin(T * 7) * 0.16 : 0;
        N.armL.m = M4.mul(mid, tf(-0.232, 1.225, 0, 0, 1, -wk * 0.5 + (q.swingL || 0), -Math.sin(T * 1.4) * 0.02 - (q.outL || 0)));
        N.armR.m = M4.mul(mid, tf(0.232, 1.225, 0, 0, 1, wk * 0.3 + (q.swing || 0), wave + Math.sin(T * 1.4 + 1) * 0.02 + (q.outR || 0)));
        // Kopf behält seine Form, auch wenn der Körper breit oder groß ist
        const nk = M4.pt(mid, [0, 1.36, 0.012]),
          talk = st.talk ? Math.sin(T * 9.5) * 0.5 + Math.sin(T * 14.3) * 0.5 : 0;
        const k = st.s * hk;
        const H = M4.mul(tf(nk[0], nk[1], nk[2], st.ry + (q.turn || 0) + (q.look || 0) + Math.sin(T * 0.6) * 0.05, k, (q.lean || 0) + (q.bow || 0) * 0.7 + (q.nod || 0) + talk * 0.03, Math.sin(T * 0.9) * 0.02 + talk * 0.018 - sway * 0.8), tf(0, 0.285 * (1 - sq), 0, 0, [1 + sq * 0.4, 1 - sq * 0.6, 1 + sq * 0.4]));
        N.head.m = N.face.m = H;
        const bl = T % 3.7 < 0.13 && st.mood !== "wow";
        N.face.mesh = face(bl ? "blink" : st.talk && talk > 0.05 ? "talk" : st.mood);
        for (const n of P.nodes) n.tint = q.tint;
        return P;
      }
    };
    return P;
  };
})(window.F);
