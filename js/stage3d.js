/* Fluenta – 3D-Szenen in der App (E-062): Überfahrt, Aufbruch, Schatzfund, besiegter Endboss und die Bühne im Bosskampf.
   Legt sich von außen um F.playScene, F.lessonScene, F.sceneAsk und F.sceneReact (js/world.js). Ohne WebGL, bei „Bewegung
   reduzieren“, ausgeschaltet oder auf zu langsamen Geräten läuft unverändert die 2D-Fassung.
   Während einer Aufgabe steht das Bild still und braucht keine Rechenzeit; bewegt wird nur bei Reaktionen. */
"use strict";
(function (F) {
  const { M4, V } = F.gl;
  const tf = M4.tf,
    PI = Math.PI,
    W = F.world3d,
    { lerp, sst } = W,
    esc = F.esc,
    IC = F.IC;
  const St = () => F.C.story || { acts: {}, stages: {}, people: {} };
  const S3 = (F.stage3d = { force: false, live: null });
  const KEY = "fluenta.3d"; // Geräteeigenschaft, kein Spielstand: Version, in der sich 3D als zu langsam erwies
  const VER = self.FLUENTA_VERSION || "dev";
  let cap = null;
  const read = () => {
    try {
      return localStorage.getItem(KEY);
    } catch (e) {
      return null;
    }
  };
  /* Schalter „3D-Szenen“ im Profil. Einschalten gibt auch einem zu langsam gemessenen Gerät eine neue Chance */
  S3.on = () => F.S.settings.d3 !== false && read() !== VER;
  S3.set = function (on) {
    F.S.settings.d3 = on;
    try {
      if (on) localStorage.removeItem(KEY);
    } catch (e) {}
  };
  /* Darf und kann dieses Gerät 3D zeigen? */
  S3.ok = function () {
    if (S3.force) return true;
    return !F.calm() && !!F.S && S3.on() && S3.can();
  };
  S3.can = function () {
    if (cap === null) {
      cap = false;
      try {
        const c = document.createElement("canvas"),
          g = c.getContext("webgl", { failIfMajorPerformanceCaveat: true });
        cap = !!g && g.getShaderPrecisionFormat(g.FRAGMENT_SHADER, g.HIGH_FLOAT).precision > 0 && g.getParameter(g.MAX_TEXTURE_SIZE) >= 2048;
        const x = g && g.getExtension("WEBGL_lose_context");
        x && x.loseContext();
      } catch (e) {
        cap = false;
      }
    }
    return cap;
  };
  const tooSlow = () => {
    try {
      localStorage.setItem(KEY, VER);
    } catch (e) {}
  };

  /* ================= Bühne: Leinwand, Takt, Qualität ================= */
  class Stage {
    constructor(host) {
      this.host = host;
      this.t = 0;
      this.level = 0;
      this.until = 0;
      this.frame = null;
      this.slow = 0;
            const c = (this.canvas = document.createElement("canvas"));
      c.className = "gl3d";
      c.setAttribute("aria-hidden", "true");
      host.appendChild(c);
      this.R = F.gl.create(c, { soft: S3.force });
      if (!this.R) {
        c.remove();
        this.dead = true;
        return;
      }
      S3.live && S3.live.free();
      S3.live = this;
      c.addEventListener("webglcontextlost", e => {
        e.preventDefault();
        this.free();
      });
      this.vis = () => {
        this.last = 0;
        if (!document.hidden) this.kick();
      };
      document.addEventListener("visibilitychange", this.vis);
      if (window.ResizeObserver) (this.ro = new ResizeObserver(() => this.frame && !this.raf && !this.dead && this.paint())).observe(host);
      // Wird die Lektion oder das Fenster abgebaut, gibt die Bühne die Grafik frei
      this.mo = new MutationObserver(() => !host.isConnected && this.free());
      this.mo.observe(document.body, { childList: true, subtree: true });
    }
    /* Modelle nacheinander bauen, dazwischen darf die Oberfläche reagieren */
    async load(steps) {
      for (const s of steps) {
        await new Promise(r => setTimeout(r, 0));
        if (this.dead) return false;
        s();
      }
      return !this.dead;
    }
    size() {
      const w = this.host.clientWidth || 1,
        h = this.host.clientHeight || 1,
        dpr = Math.min(window.devicePixelRatio || 1, [2, 1.5, 1.1, 1][this.level]);
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      this.R.shadows = this.level < 3;
      this.R.size(w * dpr, h * dpr);
    }
    paint() {
      if (this.dead || !this.frame) return;
      this.size();
      const s = this.frame(this.t, this);
      if (!s) return;
      const a = this.w / this.h,
        c = Object.assign({}, s.cam);
      // Hochkant: Blickwinkel öffnen, damit die Breite reicht
      const f = c.fov || 0.7;
      c.fov = a < 1 ? 2 * Math.atan(Math.tan(f / 2) * Math.min(1.75, Math.pow(1 / a, 0.8))) : f;
      s.cam = c;
      s.t = this.t;
      s.dpr = this.dpr;
      this.R.draw(s);
      if (!this.shown) {
        this.shown = true;
        this.host.classList.add("live3d");
      }
    }
    /* Bis zu diesem Zeitpunkt (Szenenzeit) bewegen, danach steht das Bild. Infinity = durchgehend */
    run(until) {
      this.until = until;
      this.kick();
    }
    kick() {
      if (this.raf || this.dead || document.hidden) return;
      this.last = 0;
      const step = now => {
        this.raf = 0;
        if (this.dead) return;
        const dt = this.last ? (now - this.last) / 1000 : 0;
        this.last = now;
        this.t += Math.min(dt, 0.1) * (this.speed || 1);
        try {
          this.watch(dt);
          this.paint();
        } catch (e) {
          console.warn("3D: " + e.message);
          return this.free();
        }
        if (this.t < this.until && !document.hidden) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
    /* Ruckelt es, sinkt erst die Auflösung, dann fallen die Schatten weg, zuletzt bleibt ein Standbild und künftig 2D */
    watch(dt) {
      if (!dt || S3.force) return;
      this.n = (this.n || 0) + 1;
      if (this.n < 6) return;
      this.slow = this.slow * 0.9 + dt * 0.1;
      if (this.n > 18 && this.slow > 0.03) {
        this.n = 0;
        this.slow = 0;
        if (this.level < 3) this.level++;
        else if (dt > 0.05) {
          tooSlow();
          this.until = 0;
          this.onstop && this.onstop();
        }
      }
    }
    free() {
      if (this.dead) return;
      this.dead = true;
      cancelAnimationFrame(this.raf);
      document.removeEventListener("visibilitychange", this.vis);
      this.ro && this.ro.disconnect();
      this.mo && this.mo.disconnect();
      this.R.free();
      this.canvas.remove();
      this.host.classList.remove("live3d");
      this.frame = null;
      if (S3.live === this) S3.live = null;
      this.onstop && this.onstop();
    }
  }
  S3.Stage = Stage;

  /* ================= Welt um eine Insel ================= */
  const KEEP = new Map(); // die letzten Inseln bleiben gebaut, Wiederkommen kostet nichts
  const keep = (id, fn) => {
    if (!KEEP.has(id)) {
      KEEP.set(id, fn());
      if (KEEP.size > 10) KEEP.delete(KEEP.keys().next().value);
    }
    return KEEP.get(id);
  };
  const mesh = (id, fn) => keep("m:" + id, () => W.build(fn));
  const lvOf = p => (F.LV.includes(p.slice(-2)) ? p.slice(-2) : p.slice(0, 2));
  const color = () => (F.S && /^#[0-9a-f]{6}$/i.test(F.S.color || "") ? F.S.color : "#ff5a3c");
  const shipMesh = l => mesh("ship" + l + color(), k => W.ship(k, l, color()));

  class Scene {
    /* place = Insel als Bühne; place null = offenes Meer */
    constructor(lv, place) {
      this.lv = lv;
      this.env = W.ENV[lv];
      // Nebel gehört zu dieser Insel: „I can barely see my own hand.“
      if (place === "C1.1") {
        const e = this.env,
          far = V.mix(e.fog, [1, 1, 1], 0.18);
        this.env = Object.assign({}, e, { mist: 1, fog: far, range: [7, 44], sky: [V.mix(e.sky[0], far, 0.55), V.mix(e.sky[1], far, 0.85)] });
      }
      this.place = place;
      this.nodes = [];
      this.people = {};
      this.isles = [];
      const I = (this.I = place ? keep("i:" + place, () => W.island(place)) : null);
      const far = place ? [[-34, -38, 1.5], [40, -52, 1.9], [-62, -14, 1.7]] : [[-30, -44, 2], [26, -58, 2.6], [58, -30, 1.6], [-64, -20, 2.2]];
      const L = far.map(([x, z, s], i) => ({ x, z, s, m: keep("l:" + lv + i, () => W.islet(lv + i, lv)) }));
      for (const l of L) this.nodes.push({ mesh: l.m.mesh, m: tf(l.x, -0.1, l.z, l.x, l.s), cast: false });
      if (I) {
        this.nodes.push({ mesh: I.mesh });
        this.isles.push([0, 0, 11]);
      }
      for (const l of L) this.isles.push([l.x, l.z, 3.9 * l.s]);
      this.box = [0, -8, 78, 62];
      this.sd = (x, z) => Math.min(I ? I.sd(x, z) : 99, ...L.map(l => (Math.hypot(x - l.x, z - l.z) - 3.5 * l.s) * 1));
      this.sky();
      this.extras();
    }
    sky() {
      const e = this.env,
        c = mesh("cloud", k => W.cloud(k)),
        tint = e.night ? [0.42, 0.34, 0.74, 0.72] : e.rain ? [0.5, 0.58, 0.68, 0.7] : this.lv === "B2" ? [1, 0.86, 0.66, 0.45] : [1, 1, 1, 0.12];
      this.clouds = [[-46, 17, -74, 4.2], [30, 23, -88, 5.4], [74, 15, -58, 3.8], [-90, 25, -52, 5], [2, 32, -100, 4.6]].map(([x, y, z, s]) => ({ mesh: c, x, y, z, s, line: 0, cast: false, tint }));
      this.nodes.push(...this.clouds);
      if (!e.night) {
        const b = mesh("gull", k => W.gull(k)),
          w = mesh("wing", k => W.gullWing(k));
        this.gulls = [0, 1, 2].map(i => ({ i, n: [{ mesh: b }, { mesh: w }, { mesh: w }] }));
        for (const g of this.gulls) this.nodes.push(...g.n);
      }
      if (e.rain) {
        const m = mesh("rain", k => {
          const R = F.rng(3);
          for (let i = 0; i < 230; i++) k.box(0.022, 0.75, 0.022, "#dce9f6", (R() - 0.5) * 34, R() * 18, (R() - 0.5) * 34, 0, { b: 0, line: 0, rz: 0.12 });
        });
        this.rain = [0, 1].map(() => ({ mesh: m, line: 0, cast: false, fx: "mix", a: 0.42 }));
        this.nodes.push(...this.rain);
      }
      if (e.mist) {
        this.veils = [...Array(7)].map((_, i) => ({ mesh: c, line: 0, cast: false, fx: "mix", a: 0.3, i }));
        this.nodes.push(...this.veils);
      }
      if (e.night) {
        const m = mesh("glow", k => {
          const R = F.rng(8);
          for (let i = 0; i < 40; i++) k.ball(0.035 + R() * 0.04, "#a8fff4", (R() - 0.5) * 16, 0.8 + R() * 4, (R() - 0.5) * 13, { seg: 6, glow: 1, line: 0 });
        });
        this.nodes.push((this.sparks = { mesh: m, line: 0, cast: false, fx: "add", a: 0.75 }));
      }
    }
    /* Bewegtes am Bauwerk: Mühlenflügel, Leuchtfeuer, Rauch */
    extras() {
      const p = this.place,
        I = this.I;
      if (!I) return;
      const y = I.Y(0, I.lz) - 0.06;
      if (p === "A2.4") {
        const m = mesh("mill", k => {
          for (let i = 0; i < 4; i++)
            k.at(tf(0, 0, 0, 0, 1, 0, (i * PI) / 2 + 0.3), k => {
              k.box(0.12, 2.7, 0.1, "#b86f36", 0, 0, 0);
              k.box(0.72, 2, 0.05, "#fff6e2", 0.4, 0.62, 0, 0, { b: 0.01 });
              for (let j = 0; j < 4; j++) k.box(0.72, 0.05, 0.03, "#b86f36", 0.4, 0.9 + j * 0.45, 0.04, 0, { b: 0, line: 0.3 });
            });
          k.ball(0.22, "#ffc524", 0, 0, 0.1, { seg: 10 });
        });
        const n = { mesh: m };
        this.nodes.push(n);
        this.tick = t => (n.m = tf(0, y + 3.55, I.lz + 1.52, 0, 1, 0, t * 0.7));
      }
      if (p === "A1.4" || p === "C1.5") {
        const m = mesh("beam" + p, k => {
          for (const s of [0, PI]) k.add(F.gl.G.lathe([[0.32, 0], [2.6, 15]], 14, 1, 0.45), p === "C1.5" ? "#ffb060" : "#fff0a0", { m: tf(0, 0, 0, s, 1, PI / 2), glow: 1, line: 0 });
        });
        const n = { mesh: m, fx: "add", a: this.env.night ? 0.3 : 0.16, line: 0, cast: false };
        this.nodes.push(n);
        this.tick = t => (n.m = tf(0, y + 6.7, I.lz, t * 0.55));
      }
      if (p === "end:C1" || p === "B2.4") {
        const m = mesh("puff", k => W.cloud(k)),
          at = p === "B2.4" ? [2.7, 4.7, -0.4, 0.2] : [0, 5.2, -0.8, 0.42];
        const L = [0, 1, 2, 3].map(() => ({ mesh: m, line: 0, cast: false, tint: p === "B2.4" ? [1, 0.93, 0.86, 0.3] : [0.42, 0.3, 0.46, 0.8] }));
        this.nodes.push(...L);
        this.tick = t => L.forEach((n, i) => {
          const q = (t * 0.16 + i / 4) % 1;
          n.m = tf(at[0] + q * 1.6, y + at[1] + q * 3.4, I.lz + at[2], i, at[3] * (0.35 + q * 1.1) * (1 - sst(0.75, 1, q)) + 0.001);
        });
      }
    }
    seaY(x, z, t) {
      let k = 1;
      for (const i of this.isles) k *= sst(i[2], i[2] * 1.5 + 2, Math.hypot(x - i[0], z - i[1]));
      return F.gl.wave(x, z, t) * this.env.swell * (0.18 + 0.82 * k);
    }
    person(key, mood) {
      if (!this.people[key]) {
        const P = (this.people[key] = W.person(key, { mood }));
        this.nodes.push(...P.nodes);
      }
      return this.people[key];
    }
    /* Figur auf den Boden stellen; at = Punkt, auf den sie schaut */
    stand(P, x, z, look) {
      P.set({ x, z, y: this.I ? this.I.Y(x, z) : 0, ry: look ? Math.atan2(look[0] - x, look[1] - z) : 0 });
      return P;
    }
    ship(lvl) {
      const n = { mesh: shipMesh(lvl) };
      this.nodes.push(n);
      this.boat = { n, lvl, S: Object.assign({}, W.SHIP[lvl]), crew: [] };
      return this.boat;
    }
    /* Schiff an (x, z), Fahrtrichtung a; Seegang aus derselben Welle wie das Wasser */
    sail(x, z, a, speed, t) {
      const b = this.boat,
        c = Math.cos(a),
        s = -Math.sin(a),
        l = b.S.L * 0.4,
        h = this.seaY(x, z, t),
        p = (this.seaY(x + c * l, z + s * l, t) - this.seaY(x - c * l, z - s * l, t)) / (2 * l),
        r = (this.seaY(x - s, z + c, t) - this.seaY(x + s, z - c, t)) / 2;
      b.n.m = M4.mul(tf(x, h * 0.8 + 0.05, z, a), tf(0, 0, 0, 0, 1, r * 0.9 + Math.sin(t * 1.3) * 0.035, p * 0.9 + speed * 0.035 + Math.sin(t * 1.7) * 0.015));
      b.wake = [x, z, c, s, b.S.L * 0.52, b.S.B * 1.12, speed];
      for (const [P, u, w, ry] of b.crew) {
        P.set({ x: (u - 0.5) * b.S.L, y: (W.SHIP[b.lvl].deck || 0.3) + 0.02, z: w * b.S.B, ry: ry - 0 });
        P.pose(t, { lean: -p * 0.5 });
        for (const n of P.nodes) n.m = M4.mul(b.n.m, n.m);
      }
    }
    frame(t, cam, o = {}) {
      this.clouds.forEach((c, i) => (c.m = tf(c.x + t * (0.35 + i * 0.07), c.y, c.z, 0, c.s)));
      if (this.gulls)
        for (const g of this.gulls) {
          const a = t * (0.3 + g.i * 0.05) + g.i * 2.1,
            r = 10 + g.i * 4,
            y = 7.5 + g.i * 1.5 + Math.sin(t * 0.7 + g.i) * 0.6,
            flap = Math.sin(t * 7 + g.i * 2) * (Math.sin(t * 0.8 + g.i) > -0.2 ? 0.55 : 0.1),
            m = tf(Math.sin(a) * r, y, Math.cos(a) * r - 6, a + PI / 2, 1.25, 0, -0.22);
          g.n[0].m = m;
          g.n[1].m = M4.mul(m, tf(0.08, 0.04, 0.04, 0, 1, 0, flap));
          g.n[2].m = M4.mul(m, tf(-0.08, 0.04, 0.04, 0, [-1, 1, 1], 0, -flap));
        }
      if (this.rain) this.rain.forEach((n, i) => (n.m = tf(cam.at[0] - ((t * 14) % 18) * 0.12, i * 18 - ((t * 14) % 18), cam.at[2] + 4)));
      if (this.sparks) this.sparks.m = tf(Math.sin(t * 0.4) * 0.5, Math.sin(t * 0.6) * 0.3, 1 + Math.cos(t * 0.3) * 0.4);
      if (this.veils) this.veils.forEach(n => (n.m = tf(((n.i * 5.3 + t * 0.35) % 20) - 10, 0.5 + (n.i % 3) * 0.55, -6 + n.i * 1.35, 0, [2.1, 0.75, 0.7])));
      if (this.env.mist) {
        // Je näher die Kamera an der Figur, desto dichter schließt der Nebel dahinter
        const d = Math.hypot(cam.eye[0] - cam.at[0], cam.eye[1] - cam.at[1], cam.eye[2] - cam.at[2]),
          k = Math.min(1, Math.max(0, (d - 5) / 8));
        this.env.range = [4.6 + 2.4 * k, 13 + 31 * k];
      }
      this.tick && this.tick(t);
      return { cam, env: this.env, nodes: this.nodes, isles: this.isles, shore: this.shore, ship: this.boat && this.boat.wake, focus: o.focus || cam.at, reach: o.reach || 13, ink: o.ink };
    }
    finish(R) {
      this.shore = R.shore(this.box, this.sd);
    }
  }
  S3.Scene = Scene;

  /* ---------- Bewegungskurven: Anlauf, Schwung, Ausklang ---------- */
  const io = x => {
    const t = F.clamp(x, 0, 1);
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };
  const out = x => 1 - Math.pow(1 - F.clamp(x, 0, 1), 3);
  const back = x => {
    const t = F.clamp(x, 0, 1) - 1;
    return 1 + 2.4 * t * t * t + 1.4 * t * t;
  };
  const hop = (t, t0, d, h) => (t > t0 && t < t0 + d ? Math.sin(((t - t0) / d) * PI) * h : 0);
  /* Stauchen beim Absprung und bei der Landung */
  const squash = (t, t0, d) => {
    const a = t - t0;
    return a > -0.12 && a < 0 ? 0.1 * Math.sin(((a + 0.12) / 0.12) * PI) : a > d && a < d + 0.2 ? 0.12 * Math.sin(((a - d) / 0.2) * PI) : 0;
  };
  const mixCam = (a, b, k) => ({ eye: V.mix(a.eye, b.eye, k), at: V.mix(a.at, b.at, k), fov: lerp(a.fov || 0.7, b.fov || 0.7, k) });
  const bez = (a, b, c, d, t) => {
    const u = 1 - t;
    return a.map((_, i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i]);
  };
  Object.assign(S3, { io, out, back });

  /* ================= Drehbücher =================
     Jedes liefert { build: [Schritte], talk: ab wann gesprochen wird, frame(t, Bühne, Karte) } */
  const SPOT = [0.55, 4.0]; // Platz zum Reden vor dem Bauwerk
  /* Ebene Stelle in der Nähe suchen, damit kein Fuß in einer Geländestufe steckt */
  const flat = S => {
    for (const d of [0, 0.25, -0.25, 0.5, -0.5, 0.75, 1]) {
      const z = SPOT[1] + d,
        h = [-0.4, 0, 0.4].flatMap(x => [-0.35, 0, 0.35].map(y => S.I.Y(SPOT[0] + x, z + y)));
      if (Math.max(...h) - Math.min(...h) < 0.12) return [SPOT[0], z];
    }
    return SPOT;
  };
  /* Kamera vor einer Person, Bauwerk dahinter */
  const face = (S, P, o = {}) => {
    const s = P.st,
      y = s.y + P.h * 0.66;
    return { eye: [s.x + (o.dx ?? -0.9), y + (o.dy ?? 0.25), s.z + (o.d || 4.3)], at: [s.x + (o.ax || 0), y - 0.02, s.z], fov: o.fov || 0.62 };
  };
  /* Ankunft: Haltung und Bildausschnitt wechseln von Insel zu Insel. ax rückt die Figur aus der Mitte, die Sprechblase zeigt mit */
  const TAKES = [
    { d: 4.3, armL: "", turn: 0 },
    { d: 4.6, ax: 0.2, dx: -0.2, dy: 0.05, armL: "open", turn: 0.12 },
    { d: 4.7, ax: -0.42, dx: -1.5, dy: 0.5, armL: "hip", armR: "high", turn: -0.1 },
    { d: 3.4, dx: 0.7, dy: 0, armL: "raise", turn: 0.15 },
    { d: 4.4, ax: 0.38, dx: 0.6, dy: 0.7, armL: "back", turn: -0.15 },
    { d: 3.7, ax: -0.36, dx: -0.7, dy: -0.15, armL: "chest", turn: 0.1 }
  ];
  const takeOf = place => place === "C1.6" ? TAKES[5] : TAKES[(F.LV.indexOf(place.slice(0, 2)) * 6 + +place[3] - 1 + F.LV.indexOf(place.slice(0, 2))) % 6];
  const speakerOf = c => (c[0] === "ich" ? "ich" : F.CAST[c[0]] ? c[0] : "tomas");
  const talkers = cards => [...new Set(cards.map(speakerOf))];
  /* Wer gerade nicht spricht, tritt zur Seite */
  const cast = (S, cards, t, i, on, take = {}, back = 0) => {
    const spot = S.spot || (S.spot = flat(S));
    const who = speakerOf(cards[i]);
    for (const key of talkers(cards)) {
      const P = S.person(key);
      S.stand(P, spot[0], spot[1], [spot[0] + (take.dx ?? -0.9), spot[1] + (take.d || 4.3)]);
      const hide = key !== who;
      P.set({ talk: on && !hide ? 1 : 0, mood: on ? (key === "crane" ? "grim" : i % 2 ? "calm" : "happy") : "calm" });
      const q = { nod: Math.sin(t * 1.1) * 0.03, turn: (take.turn || 0) + back * 2.3, look: back ? 0 : -(take.turn || 0) };
      if (take.armL) q.armL = take.armL;
      if (take.armR && key === "bo") q.armR = take.armR;
      P.pose(t, q);
      for (const n of P.nodes) n.hide = hide;
    }
    return S.people[who];
  };

  const PLAY = {
    /* Überfahrt: Schiff läuft ein, dreht bei, legt an. Danach erzählt die Figur auf der Insel. */
    arr(key, cards) {
      const place = key.slice(4),
        lv = lvOf(place);
      let S, path, who;
      const T = 5.4,
        take = takeOf(place);
      return {
        tip: take.ax ? (take.ax > 0 ? "tl" : "tr") : "",
        talk: T,
        cues: [[0.1, "sail"], [3.4, "sail"]],
        build: [
          () => (S = new Scene(lv, place)),
          () => S.ship(F.LV.indexOf(lv)),
          () => S.boat.crew.push([S.person("ich", "happy"), S.boat.lvl < 2 ? 0.27 : 0.42, 0, PI / 2]),
          () => talkers(cards).forEach(w => w !== "ich" && S.person(w)),
          s => {
            const { dock, dir } = S.I,
              side = [dir[2], -dir[0]],
              B = S.boat.S.B;
            const end = [dock[0] + dir[0] * 3 + side[0] * (B + 1.35), dock[1] + dir[2] * 3 + side[1] * (B + 1.35)];
            // letzte Strecke gleitet entlang des Stegs
            path = [[end[0] + dir[0] * 30 + side[0] * 15, end[1] + dir[2] * 30 + side[1] * 15], [end[0] + dir[0] * 19 + side[0] * 4, end[1] + dir[2] * 19 + side[1] * 4], [end[0] + dir[0] * 8, end[1] + dir[2] * 8], end];
            S.finish(s.R);
          }
        ],
        frame(t, st, i) {
          const k = 1 - Math.pow(1 - Math.min(1, t / T), 1.9),
            p = bez(...path, k),
            q = bez(...path, Math.min(1, k + 0.012)),
            r = bez(...path, k - 0.012),
            a = Math.atan2(-(q[1] - r[1]), q[0] - r[0]),
            v = Math.max(0, 1 - k) ** 0.45;
          S.sail(p[0], p[1], a, v, t);
          who = cast(S, cards, t, i, t > T + 0.5, take, 1 - io((t - T - 0.1) / 0.75)); // dreht sich vom Bauwerk zu uns um
          const L = S.boat.S.L,
            c = Math.cos(a),
            s = -Math.sin(a);
          const h = S.I ? (W.LMH[place] || 4) * 0.36 : 2;
          // 1: neben dem Schiff knapp über dem Wasser, 2: höher, Insel und Schiff im Bild, 3: zur Figur
          const far = 2.2 + L * 1.15,
            c1 = { eye: [p[0] - c * far - s * far * 0.42, 1.5 + L * 0.32, p[1] - s * far + c * far * 0.42], at: [p[0] + c * 1.5 - s * 0.3, 1.1 + L * 0.2, p[1] + s * 1.5 + c * 0.3], fov: 0.8 },
            c2 = { eye: [13.5 + L * 0.2, 5.4 + L * 0.15, 24 + L * 0.7], at: [4 + L * 0.2, 1.9 + h * 0.8, 3], fov: 0.74 },
            c3 = face(S, who, take);
          let cam = mixCam(c1, c2, io((t - 1.1) / 3.2));
          cam = mixCam(cam, c3, io((t - T + 0.25) / 1.5));
          cam.eye[0] += Math.sin(t * 0.35) * 0.12;
          return S.frame(t, cam, { focus: V.mix(V.mix([p[0], 1, p[1]], [p[0] * 0.45, 1, p[1] * 0.45], sst(1.6, 3.4, t)), [who.st.x, 1, who.st.z - 2], sst(T - 0.3, T + 1, t)), reach: t < T - 0.3 ? lerp(5 + L * 0.8, 15, sst(1.6, 3.4, t)) : lerp(15, 8.5, sst(T - 0.3, T + 1, t)) });
        }
      };
    },
    /* Aufbruch in einen neuen Akt: das neue Schiff auf offener See */
    act(key, cards) {
      const lv = key.slice(4),
        lvl = F.LV.indexOf(lv);
      let S;
      const T = 3.4;
      return {
        talk: T,
        cues: [[0.1, "sail"]],
        build: [
          () => (S = new Scene(lv, null)),
          () => S.ship(lvl),
          () => S.boat.crew.push([S.person("ich", "happy"), lvl < 2 ? 0.27 : 0.36, lvl > 1 ? 0.45 : 0, PI / 2]),
          () =>
            talkers(cards)
              .filter(w => w !== "ich")
              .forEach((w, i) => S.boat.crew.push([S.person(w, "happy"), lvl < 2 ? 0.7 + i * 0.1 : 0.5 + i * 0.1, lvl > 1 ? 0.5 - i * 1.05 : i ? 0.45 : 0, lvl < 2 ? -PI / 2 : 0.5])),
          s => S.finish(s.R)
        ],
        frame(t, st, i) {
          const x = t * 0.9,
            L = S.boat.S.L,
            w = S.person(speakerOf(cards[i]));
          for (const [P] of S.boat.crew) P.set({ talk: P === w && t > T ? 1 : 0 });
          S.sail(x, 4, 0.1, 0.85, t);
          const a = -0.95 + io(t / (T + 1)) * 1.25 + Math.max(0, t - T - 1) * 0.02,
            d = lerp(L * 2.4 + 5, L * 1.1 + 4.4, io(t / (T + 0.6)));
          const cam = { eye: [x + Math.sin(a) * d, lerp(2 + L * 0.5, 1.7 + L * 0.22, io(t / T)), 4 + Math.cos(a) * d], at: [x + L * 0.04, 0.9 + L * 0.17, 4], fov: 0.74 };
          return S.frame(t, cam, { focus: [x, 2, 4], reach: 5 + L * 0.8 });
        }
      };
    },
    /* Schatzfund: Truhe ruckt, springt auf, Fundstück steigt ins Licht */
    win(key, cards, item) {
      const place = key.slice(4),
        lv = lvOf(place);
      let S, chest, lid, it, rays, coins, base;
      const T = 2.4,
        C = [0.4, 4.1];
      return {
        talk: T,
        cues: [[0.3, "tap"], [0.52, "tap"], [0.78, "find"], [1.5, "coin"]],
        build: [
          () => (S = new Scene(lv, place)),
          () => {
            base = S.I.Y(...C);
            chest = { mesh: mesh("chest", k => W.chest(k)) };
            lid = { mesh: mesh("lid", k => W.chestLid(k)) };
            it = { mesh: mesh("it" + W.itemFor(place, item && item[0]), k => W.item(k, W.itemFor(place, item && item[0]))) };
            rays = { mesh: mesh("rays", k => {
              for (let i = 0; i < 9; i++) k.add(W.ext([[-0.05, 0.25], [0.05, 0.25], [0.3, 2.5], [-0.3, 2.5]], 0.01), "#ffe48a", { m: tf(0, 0, 0, 0, 1, 0, (i / 9) * 2 * PI), glow: 1, line: 0 });
            }), fx: "add", a: 0, line: 0, cast: false };
            const cm = mesh("taler", k => k.cyl(0.1, 0.1, 0.035, "#ffd12e", 0, -0.017, 0, { seg: 12, gloss: 1 })),
              R = F.rng(21);
            coins = [...Array(14)].map((_, i) => ({ mesh: cm, a: (i / 14) * 2 * PI + R(), v: 0.8 + R() * 1.1, u: 3.4 + R() * 1.7, d: R() * 0.14, r: R() * 6 }));
            S.nodes.push(chest, lid, it, rays, ...coins);
          },
          () => S.person("ich", "happy"),
          () => talkers(cards).forEach(w => S.person(w)),
          s => S.finish(s.R)
        ],
        frame(t, st, i) {
          const sh = t < 0.75 ? Math.sin(t * 46) * 0.035 * sst(0.1, 0.5, t) : 0,
            op = back((t - 0.75) / 0.5),
            [x, z] = C;
          const cm = M4.mul(tf(x, base + hop(t, 0.3, 0.16, 0.05) + hop(t, 0.52, 0.18, 0.09), z, -0.18), tf(0, 0, 0, 0, 1, 0, sh));
          chest.m = cm;
          lid.m = M4.mul(cm, tf(0, 0.66, -0.45, 0, 1, t < 0.75 ? Math.abs(sh) * -1.2 : -1.75 * op));
          const up = back((t - 0.95) / 0.8),
            show = sst(0.9, 1.05, t);
          const iy = base + 0.85 + up * 1.0 + Math.sin(t * 1.8) * 0.05 * sst(1.6, 2.2, t),
            spin = out((t - 0.95) / 1.5) * 4 * PI;
          it.hide = t < 0.9;
          it.m = tf(x, iy, z + 0.05, -0.2 + spin + Math.sin(t * 0.9) * 0.3 * sst(2.2, 3, t), 0.74 * (0.3 + 0.7 * show));
          rays.hide = t < 0.8;
          rays.a = (S.env.night ? 0.3 : 0.16) * sst(0.8, 1.3, t) * (1 - 0.5 * sst(T, T + 1, t));
          rays.m = tf(x, iy, z - 1.15, -0.18, 1.1, 0, t * 0.22);
          for (const c of coins) {
            const q = t - 0.82 - c.d,
              land = (2 * c.u) / 9.8 + 0.12;
            c.hide = q < 0;
            const f = Math.min(Math.max(q, 0), land),
              px = x + Math.sin(c.a) * c.v * f,
              pz = z + Math.cos(c.a) * c.v * f * 0.8,
              g = S.I.Y(px, pz) + 0.03;
            const y = Math.max(g, base + 0.7 + c.u * f - 4.9 * f * f),
              on = q >= land;
            c.m = tf(px, on ? g + hop(q, land, 0.18, 0.12) : y, pz, c.r, 1, on ? 0 : c.r + q * 13, on ? 0 : q * 9);
          }
          const hero = S.person("ich"),
            who = speakerOf(cards[i]);
          S.stand(hero, x - 1.35, z - 0.35, [x - 0.4, z + 3]);
          const j = hop(t, 1.15, 0.42, 0.34) + hop(t, 1.7, 0.34, 0.16);
          hero.set({ mood: t < 0.8 ? "wow" : "happy", armR: t > 1.1 && t < 2.2 ? "wave" : "down", talk: who === "ich" && t > T ? 1 : 0 });
          hero.pose(t, { hop: j, squash: squash(t, 1.15, 0.42), look: t < 2.3 ? 0.35 : 0 });
          for (const w of talkers(cards))
            if (w !== "ich") {
              const P = S.person(w);
              S.stand(P, x + 1.4, z - 0.4, [x - 0.2, z + 4]);
              P.set({ talk: w === who && t > T + 0.3 ? 1 : 0, mood: t < 1 ? "calm" : t < 2 ? "wow" : i % 2 ? "calm" : "happy" });
              P.pose(t, { look: t < 2.2 ? -0.4 : 0 });
              for (const n of P.nodes) n.hide = w !== who && who !== "ich";
            }
          const a = { eye: [x - 0.7, base + 1.4, z + 3.9], at: [x, base + 0.78, z], fov: 0.66 },
            b = { eye: [x + 0.3, base + 1.75, z + 5.4], at: [x, base + 1.35, z], fov: 0.7 };
          const cam = mixCam(a, b, io((t - 0.75) / 1.1)),
            hit = t > 0.75 && t < 1 ? (1 - (t - 0.75) / 0.25) * 0.035 : 0;
          cam.eye[1] += Math.sin(t * 90) * hit;
          cam.eye[0] += Math.sin(t * 0.4) * 0.1;
          return S.frame(t, cam, { focus: [x, base + 1, z - 1], reach: 7 });
        }
      };
    },
    /* Endboss besiegt: Er zieht den Hut, am Steg liegt das nächste Schiff */
    out(key, cards) {
      const lv = key.slice(4),
        place = "end:" + lv,
        next = Math.min(4, F.LV.indexOf(lv) + 1);
      let S, boss, mooring;
      const T = 3;
      return {
        talk: T,
        cues: [[2, "level"]],
        build: [
          () => (S = new Scene(lv, place)),
          () => (boss = S.person(place, "calm")),
          () => S.person("ich", "happy"),
          () => talkers(cards).forEach(w => S.person(w)),
          () => S.ship(next),
          s => {
            const { dock, dir } = S.I,
              side = [dir[2], -dir[0]],
              d = 3.4 + S.boat.S.L * 0.18,
              b = S.boat.S.B + 1.3;
            mooring = [dock[0] + dir[0] * d + side[0] * b, dock[1] + dir[2] * d + side[1] * b, Math.atan2(-dir[2], dir[0])];
            S.finish(s.R);
          }
        ],
        frame(t, st, i) {
          const [x, z] = SPOT,
            who = speakerOf(cards[i]);
          S.sail(mooring[0], mooring[1], mooring[2], 0, t);
          const hero = S.stand(S.person("ich"), x - 1.5, z - 0.2, [x + 0.6, z + 0.6]),
            say = t > T;
          S.stand(boss, x + 0.75, z - 0.6, [x - 0.9, z + 0.8]);
          const bow = io((t - 0.7) / 0.6) * (1 - io((t - 1.75) / 0.6));
          boss.set({ mood: "calm" }).pose(t, { bow: bow * 0.6, swing: bow * 0.25 });
          hero.set({ mood: "happy", armR: t > 1.9 && t < 2.9 ? "wave" : "down", talk: who === "ich" && say ? 1 : 0 }).pose(t, { hop: hop(t, 2, 0.4, 0.26), squash: squash(t, 2, 0.4) });
          const talkAt = [2.2, 3.2]; // oben auf der Wiese, dahinter Steg und Schiff
          let P = hero;
          for (const w of talkers(cards)) {
            if (w === "ich") continue;
            const q = S.person(w);
            S.stand(q, talkAt[0], talkAt[1], [0.4, 0.4]);
            q.set({ talk: w === who && say ? 1 : 0, mood: w === "crane" ? "grim" : i % 2 ? "calm" : "happy" }).pose(t);
            for (const n of q.nodes) n.hide = w !== who || t < T - 0.9;
            if (w === who) P = q;
          }
          // Ist die Kamera am Steg, stehen die beiden nicht mehr im Weg
          if (P !== hero) for (const n of [...hero.nodes, ...boss.nodes]) n.hide = t > T + 0.45;
          else for (const n of [...hero.nodes, ...boss.nodes]) n.hide = false;
          const c1 = { eye: [x - 0.6, S.I.Y(x, z) + 1.75, z + 5], at: [x - 0.35, S.I.Y(x, z) + 1.15, z - 0.4], fov: 0.68 };
          // Blick vom Land zum Steg: Figur vorn, neues Schiff dahinter
          const y = P.st.y + P.h * 0.66,
            c2 = P === hero ? face(S, hero) : { eye: [P.st.x - 2.3, y + 0.75, P.st.z - 2.6], at: [P.st.x + 0.45, y, P.st.z + 0.5], fov: 0.8 };
          const cam = mixCam(c1, c2, io((t - T + 0.5) / 1.6));
          return S.frame(t, cam, { focus: [(x + talkAt[0]) / 2, 1, 5], reach: 11 });
        }
      };
    }
  };
  S3.PLAY = PLAY;

  /* ================= Szene als Vollbild ================= */
  const old = F.playScene;
  F.playScene = function (key, cards, done, item) {
    const kind = key.split(":")[0],
      id = key.slice(kind.length + 1);
    const known = kind === "act" || kind === "out" ? F.LV.includes(id) : W.PLACES.includes(id);
    if (!PLAY[kind] || !known || !S3.ok() || !cards.length) return old(key, cards, done, item);
    const lv = lvOf(id),
      story = St(),
      stage = F.stageById && F.stageById(id);
    const title =
      kind === "arr"
        ? [`Stufe ${id}`, (story.stages[id] || {}).island || (stage && stage.title) || ""]
        : kind === "act"
          ? [`Akt ${F.LV.indexOf(id) + 1} · ${id}`, (story.acts[id] || {}).title || id]
          : kind === "out"
            ? [`Niveau ${id}`, "Geschafft"]
            : ["", ""];
    let i = 0,
      ended = false,
      talking = false,
      stg = null;
    const S = PLAY[kind](key, cards, item);
    const end = () => {
      if (ended) return;
      ended = true;
      F.storyState().seen[key] = F.today();
      F.save(true);
      F.closeSheet();
      done && done();
    };
    const poster = F.sceneBg(kind === "act" ? id + ".1" : kind === "out" ? "end:" + id : id);
    F.sheet(
      `<div class="s3 ${S.tip || ""}"><div class="s3-view" id="s3View"><div class="s3-poster">${poster}</div></div><div class="s3-art" aria-hidden="true"></div>
      <button class="sc-skip" id="scSkip" aria-label="Szene überspringen"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 5l8 7-8 7zM12 5l8 7-8 7z" fill="currentColor"/></svg></button>
      ${title[1] ? `<div class="s3-sign"><small>${esc(title[0])}</small><b>${esc(title[1])}</b></div>` : ""}
      ${item ? `<div class="s3-found"><small>Fundstück</small><b>${esc(item[1])}</b></div>` : ""}
      <div class="s3-talk" id="s3Talk"></div></div>`,
      () => {}
    );
    const sheet = F.$("#sheet"),
      root = sheet.querySelector(".s3"),
      box = root.querySelector("#s3Talk"),
      art = root.querySelector(".s3-art");
    sheet.classList.add("s3on");
    const name = who => (who === "ich" ? F.S.name : (story.people[who] || {}).name || "");
    const show = () => {
      const c = cards[i],
        last = i >= cards.length - 1;
      const pic = i > 0 && F.pictureFor && F.pictureFor(key, i); // Bild aus der Geschichte über die 3D-Bühne, die erste Karte gehört der Bewegung
      art.innerHTML = pic || art.innerHTML;
      art.classList.toggle("on", !!pic);
      box.innerHTML = `<div class="talk ${pic ? "onpic" : ""}"><span class="who">${esc(name(c[0]))}</span><p class="scene-t"${c[2] ? ' lang="en"' : ""}>${esc(F.sceneText(c[1]))}</p>${c[2] ? `<p class="scene-de small mute" id="scDe" hidden>${esc(F.sceneText(c[2]))}</p>` : ""}</div>
        <div class="scene-act">${c[2] ? `${F.canSpeak() ? `<button class="btn ghost" id="scSay" aria-label="Anhören">${IC.sound}</button>` : ""}<button class="btn ghost" id="scTr" aria-label="Übersetzung zeigen">Deutsch</button>` : ""}<button class="btn primary" id="scNext">${last ? (item ? "Eingepackt" : "Los geht's") : "Weiter"} ${IC.arrow}</button></div>`;
      art.style.bottom = Math.max(0, box.offsetHeight - 34) + "px";
      const say = box.querySelector("#scSay"),
        tr = box.querySelector("#scTr"),
        nx = box.querySelector("#scNext");
      nx.onclick = e => {
        e.stopPropagation();
        if (!talking) return talk(true);
        if (last) return end();
        i++;
        show();
      };
      if (say) say.onclick = () => F.speakLong(F.sceneText(c[1]));
      if (tr)
        tr.onclick = () => {
          box.querySelector("#scDe").hidden = false;
          tr.disabled = true;
        };
      nx.focus({ preventScroll: true });
    };
    /* Ab jetzt wird gesprochen. jump = per Tippen vorgespult */
    const talk = jump => {
      if (talking) return;
      talking = true;
      root.classList.add("talking");
      if (jump && stg && !stg.dead) {
        stg.t = Math.max(stg.t, S.talk);
        stg.paint();
      }
    };
    root.querySelector("#scSkip").onclick = e => {
      e.stopPropagation();
      end();
    };
    root.onclick = e => !e.target.closest("button") && talk(true);
    show();
    stg = new Stage(root.querySelector("#s3View"));
    if (stg.dead) return talk(false);
    S3.now = { stg, S };
    // Grafik verloren oder Gerät zu langsam: gleich zum Gespräch, als Standbild der Schlussstellung oder gezeichnete Kulisse
    stg.onstop = () => {
      if (ended) return;
      if (!stg.dead) {
        stg.t = S.talk + 2;
        stg.paint();
      }
      talk(false);
    };
    stg
      .load(S.build.map(f => () => f(stg)))
      .then(ok => {
        if (!ok) return talk(false);
        if (talking) stg.t = S.talk;
        root.classList.add("go");
        stg.frame = t => {
          for (const c of S.cues || [])
            if (t >= c[0] && !c.on) {
              c.on = true;
              F.sfx(c[1]);
            }
          if (t >= S.talk) talk(false);
          const s = S.frame(t, stg, i);
          // Solange noch niemand spricht, gehört dem Bild die ganze Fläche
          s.cam.shift = (stg.w < stg.h * 0.8 ? 0.34 : 0.2) * io((t - S.talk + 0.35) / 1.1);
          return s;
        };
        // Danach leise weiter, solange die Szene offen ist; nach einer Minute ruht das Bild
        stg.run(60);
      })
      .catch(e => {
        console.warn("3D-Szene: " + e.message);
        stg.free();
        talk(false);
      });
    // Bleibt die Grafik aus, geht es nach zwei Sekunden mit dem Standbild weiter
    setTimeout(() => !ended && !root.classList.contains("go") && talk(false), 2600);
  };
  const close = F.closeSheet;
  F.closeSheet = function () {
    const s = F.$("#sheet");
    if (s.classList.contains("s3on")) {
      s.classList.remove("s3on");
      S3.live && s.contains(S3.live.host) && S3.live.free();
    }
    close();
  };

  /* ================= Bosskampf ================= */
  let duel = null,
    turn = 0; // Zähler der Lektionen: verspätete Starts gehören nicht zur nächsten
  const HX = -1.12,
    BX = 1.12,
    DZ = 4.1;
  class Duel {
    constructor(host, place) {
      this.stg = new Stage(host);
      if (this.stg.dead) return;
      this.act = null;
      this.camFrom = 0;
      this.mode = "intro";
      const stg = this.stg;
      let S;
      stg
        .load([
          () => (S = this.S = new Scene(lvOf(place), place)),
          () => (this.boss = S.person(place, "grim")),
          () => (this.hero = S.person("ich", "calm")),
          () => {
            const m = mesh("star", k => k.add(W.ext([...Array(10)].map((_, i) => [Math.sin((i / 10) * 2 * PI) * (i % 2 ? 0.05 : 0.12), Math.cos((i / 10) * 2 * PI) * (i % 2 ? 0.05 : 0.12)]), 0.05, 0.01), "#ffd12e", { glow: 1 }));
            this.stars = [...Array(8)].map((_, i) => ({ mesh: m, hide: true, a: (i / 8) * 2 * PI }));
            S.nodes.push(...this.stars);
          },
          () => S.finish(stg.R)
        ])
        .then(ok => {
          if (!ok) return;
          stg.frame = t => this.frame(t);
          stg.run(this.mode === "intro" ? 9 : 0.01);
        })
        .catch(e => {
          console.warn("3D-Kampf: " + e.message);
          stg.free();
        });
      stg.onstop = () => stg.dead || stg.free(); // zu langsam: gezeichnete Figuren übernehmen
    }
    /* Aktion abspielen, danach steht das Bild wieder */
    play(kind, d, o = {}) {
      this.act = Object.assign({ kind, t0: this.stg.t, d }, o);
      this.stg.speed = o.slow ? 0.55 : 1;
      this.stg.frame && this.stg.run(this.stg.t + d);
    }
    fight() {
      this.mode = "fight";
      this.camFrom = this.stg.t;
      this.play("ready", 1.1);
    }
    /* Kampfbild: Je flacher die Bühne, desto näher an die Gesichter; oben bleibt Platz für den Lebensbalken */
    strip(wide, y) {
      const h = this.stg.h,
        bar = Math.min(0.56, 56 / h),
        top = Math.max(this.hero.h, this.boss.h) + 0.08,
        low = lerp(0.98, -0.12, F.clamp((h - 56 - 60) / 120, 0, 1)),
        v = Math.max((top - low) / (1 - bar), 3.9 / wide),
        c = y + top + bar * v - v / 2;
      return { eye: [0, c + 0.25, DZ + 6], at: [0, c, DZ], fov: 2 * Math.atan(v / 12) };
    }
    frame(t) {
      const S = this.S,
        A = this.act || { kind: "", t0: -9, d: 1, v: 0 },
        q = t - A.t0,
        H = this.hero,
        B = this.boss;
      S.stand(H, HX, DZ, [BX * 0.9, DZ + 1.5]);
      const inn = this.mode === "fight" ? out((t - this.camFrom) / 0.6) : 0; // Die Spielfigur läuft erst zum Kampf ein
      H.st.x -= (1 - inn) * 2.6;
      S.stand(B, BX, DZ, [HX * 0.9, DZ + 1.7]);
      const h = {},
        b = {};
      let hm = "calm",
        bm = this.weak ? "sad" : "grim";
      H.st.armR = "down";
      if (this.weak) b.lean = 0.07;
      for (const s of this.stars) s.hide = true;
      if (A.kind === "ready") {
        h.walk = inn < 0.97 ? q * 11 : 0;
        h.hop = hop(q, 0.62, 0.3, 0.16);
        h.squash = squash(q, 0.62, 0.3);
        b.lean = 0.12 * Math.sin(F.clamp((q - 0.2) / 0.7, 0, 1) * PI);
      } else if (A.kind === "hit" || A.kind === "last") {
        // Anlauf, Vorstoß, Treffer, zurück
        const wind = sst(0, 0.16, q) * (1 - sst(0.16, 0.3, q)),
          go = sst(0.16, 0.32, q) * (1 - sst(0.52, 0.86, q));
        H.st.x += go * 1.05 - wind * 0.16;
        h.lean = go * 0.22 - wind * 0.14;
        h.hop = Math.sin(F.clamp((q - 0.16) / 0.5, 0, 1) * PI) * (A.v ? 0.36 : 0.16);
        h.squash = wind * 0.12;
        if (go > 0.2) H.st.armR = "point";
        if (A.v === 2) h.turn = go * 0.5;
        const k = q - 0.34;
        if (k > 0) {
          const r = Math.exp(-k * 5) * Math.sin(Math.min(k * 9, PI));
          b.lean = (b.lean || 0) - 0.42 * r;
          b.tilt = 0.12 * r;
          b.squash = 0.12 * r;
          B.st.x += 0.34 * Math.exp(-k * 3) * sst(0, 0.1, k);
          bm = "wow";
          b.tint = [1, 1, 1, 0.55 * (1 - sst(0, 0.13, k))];
          for (const s of this.stars) {
            s.hide = k > 0.5;
            const e = out(k / 0.5);
            s.m = tf(BX - 0.25 + Math.cos(s.a) * e * 0.95, B.st.y + 1.25 + Math.sin(s.a) * e * 0.85, DZ + 0.45, 0, (A.kind === "last" ? 1.6 : 1) * (1 - sst(0.55, 1, k / 0.5)), 0, s.a + k * 5);
          }
        }
        hm = q > 0.3 ? "happy" : "grim";
        if (A.kind === "last" && k > 0.3) {
          b.bow = 0.62 * io((k - 0.3) / 0.5);
          bm = "calm";
          h.hop += hop(q, 1, 0.4, 0.34);
          if (q > 0.9) H.st.armR = "wave";
        }
      } else if (A.kind === "miss") {
        // Boss kontert, Figur duckt sich weg
        const go = sst(0.05, 0.2, q) * (1 - sst(0.42, 0.75, q));
        if (A.v % 2) {
          B.st.x -= go * 0.7;
          b.lean = go * 0.2;
        } else {
          b.hop = hop(q, 0.12, 0.3, 0.17) + hop(q, 0.46, 0.24, 0.09);
          b.nod = 0.16 * Math.sin(q * 18) * (1 - sst(0.5, 0.8, q));
        }
        h.squash = 0.2 * sst(0.1, 0.22, q) * (1 - sst(0.5, 0.8, q));
        h.lean = -0.2 * sst(0.1, 0.22, q) * (1 - sst(0.5, 0.8, q));
        hm = "sad";
        bm = this.weak ? "grim" : "happy";
      }
      if (this.won) {
        bm = "calm";
        hm = "happy";
        if (A.kind !== "last") b.bow = 0.5;
      }
      H.set({ mood: hm }).pose(t, h);
      for (const n of H.nodes) n.hide = !inn;
      B.set({ mood: bm }).pose(t, b);
      const y = B.st.y,
        wide = this.stg.w / this.stg.h;
      // Auftritt: von unten am Bauwerk hoch, dann vor den Boss. Kampf: beide im Bild.
      const c0 = { eye: [BX + 2.2, y + 0.45, DZ + 3.2], at: [BX - 0.5, y + 2.6, DZ - 3], fov: 0.8 },
        c1 = { eye: [BX - 1.5, y + 1.15, DZ + 4.4], at: [BX - 0.42, y + B.h * 0.62 + 26 / this.stg.h, DZ], fov: 0.62 },
        c2 = this.strip(wide, y);
      let cam = mixCam(c0, c1, io(t / 2.1));
      if (this.mode === "fight") cam = mixCam(cam, c2, io((t - this.camFrom) / 0.85));
      if (A.kind === "last") cam = mixCam(cam, { eye: V.add(V.mix(cam.eye, cam.at, 0.16), [0.25, 0, 0]), at: V.add(cam.at, [0.25, 0, 0]), fov: cam.fov }, sst(0.1, 0.5, q) * (1 - sst(1.4, 2, q)));
      const imp = (A.kind === "hit" || A.kind === "last") && q > 0.34 && q < 0.56 ? (1 - (q - 0.34) / 0.22) * 0.05 : 0;
      cam.eye[0] += Math.sin(q * 95) * imp;
      cam.eye[1] += Math.cos(q * 80) * imp * 0.7;
      return S.frame(t, cam, { focus: [0, 1, DZ - 2], reach: 7.5 });
    }
  }
  const lesson = F.lessonScene;
  F.lessonScene = function (place, bossHtml) {
    duel = null;
    const token = ++turn,
      h = lesson(place, bossHtml);
    if (bossHtml && W.PLACES.includes(place) && S3.ok())
      // Erst wenn die Bühne ihre Höhe hat; ohne Vorspann später, damit die erste Aufgabe ruhig aufgeht
      setTimeout(() => begin(F.$("#fGo") ? 60 : 700), 0);
    const begin = wait =>
      setTimeout(() => {
        const host = F.$("#lsScene");
        if (!host || duel || token !== turn) return;
        const d = new Duel(host, place);
        if (!d.stg.dead) {
          duel = S3.duel = d;
          if (!F.$("#fGo")) d.mode = "fight";
        }
      }, wait);
    return h;
  };
  const alive = () => duel && !duel.stg.dead;
  const ask = F.sceneAsk;
  F.sceneAsk = function (q) {
    ask(q);
    if (!alive()) return;
    if (duel.mode === "intro") duel.fight();
    else {
      duel.act = null;
      duel.stg.speed = 1;
      duel.stg.paint();
    }
  };
  const react = F.sceneReact;
  F.sceneReact = function (kind, xp) {
    react(kind, xp);
    if (!alive() || kind === "neu") return;
    const s = F.session && F.session(),
      hits = s ? s.log.filter(x => x.ok).length : 0,
      need = s && s.boss ? s.boss.need : 99;
    duel.n = (duel.n || 0) + 1;
    const last = kind === "ok" && hits >= need && !duel.won;
    if (hits >= need / 2) duel.weak = true;
    if (last) duel.play("last", 2.1, { slow: true, v: 1 });
    else duel.play(kind === "ok" ? "hit" : "miss", 0.95, { v: duel.n % 3 });
    if (last) duel.won = true;
  };
})(window.F);
