/* Fluenta – 3D-Grundlage: eigener kleiner WebGL-Zeichner im Comicstil (E-062).
   Ohne Bibliothek, ohne Dateien, läuft auch unter file://. Zwei Lichtstufen, dunkle Kontur, Schattenwurf, Comic-Meer.
   Hier steht nur Technik. Modelle: js/world3d.js. Szenen in der App: js/stage3d.js. */
"use strict";
(function (F) {
  /* ---------- Matrizen (spaltenweise, wie WebGL sie erwartet) ---------- */
  const M4 = {
    id: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    mul(a, b) {
      const o = new Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      return o;
    },
    /* Verschieben, Drehen (erst z, dann x, dann y), Skalieren */
    tf(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) {
      const [sx, sy, sz] = Array.isArray(s) ? s : [s, s, s],
        a = Math.cos(ry),
        b = Math.sin(ry),
        c = Math.cos(rx),
        d = Math.sin(rx),
        e = Math.cos(rz),
        f = Math.sin(rz);
      return [(a * e + b * d * f) * sx, c * f * sx, (-b * e + a * d * f) * sx, 0, (-a * f + b * d * e) * sy, c * e * sy, (b * f + a * d * e) * sy, 0, b * c * sz, -d * sz, a * c * sz, 0, x, y, z, 1];
    },
    pt: (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]],
    /* shift verschiebt die Bildmitte nach oben (1 = halbe Bildhöhe), damit unten Platz für die Sprechblase bleibt */
    persp(fov, asp, n, f, shift = 0) {
      const t = 1 / Math.tan(fov / 2);
      return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, -shift, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0];
    },
    ortho: (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, 2 / (n - f), 0, 0, 0, (f + n) / (n - f), 1],
    look(e, t, up = [0, 1, 0]) {
      const z = V.norm(V.sub(e, t)),
        x = V.norm(V.cross(up, z)),
        y = V.cross(z, x);
      return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1];
    }
  };
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: a => Math.hypot(a[0], a[1], a[2]),
    norm(a) {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    mix: (a, b, k) => a.map((x, i) => x + (b[i] - x) * k)
  };
  const rgb = h => (Array.isArray(h) ? h : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));

  /* ---------- Grundformen: { v: Punkte, f: Dreiecke } ---------- */
  const G = {
    grid(nu, nv, fn, cu, cv) {
      const v = [],
        f = [],
        w = cu ? nu : nu + 1,
        h = cv ? nv : nv + 1;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) v.push(fn(i / nu, j / nv, i, j));
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = j * w + i,
            b = j * w + ((i + 1) % w),
            c = ((j + 1) % h) * w + ((i + 1) % w),
            d = ((j + 1) % h) * w + i;
          f.push([a, b, c], [a, c, d]);
        }
      return { v, f, quad: f.length };
    },
    /* Drehkörper aus [Radius, Höhe]; ex, ez = Streckung des Querschnitts; q > 2 macht ihn kantiger */
    lathe(p, seg = 14, ex = 1, ez = 1, q = 2) {
      const g = G.grid(
        seg,
        p.length - 1,
        (u, _, i, j) => {
          const a = u * Math.PI * 2,
            c = Math.cos(a),
            s = Math.sin(a),
            k = q === 2 ? 1 : 1 / Math.pow(Math.pow(Math.abs(c), q) + Math.pow(Math.abs(s), q), 1 / q);
          return [s * k * p[j][0] * ex, p[j][1], c * k * p[j][0] * ez];
        },
        true
      );
      const cap = (j, y) => {
        g.v.push([0, y, 0]);
        const c = g.v.length - 1;
        for (let i = 0; i < seg; i++) g.f.push(j ? [j * seg + i, j * seg + ((i + 1) % seg), c] : [(i + 1) % seg, i, c]);
      };
      if (p[0][0] > 1e-4) cap(0, p[0][1]);
      if (p[p.length - 1][0] > 1e-4) cap(p.length - 1, p[p.length - 1][1]);
      return g;
    },
    ball(rx, ry = rx, rz = rx, seg = 14) {
      const n = Math.max(5, Math.round(seg * 0.6)),
        p = [];
      for (let i = 0; i <= n; i++) p.push([Math.sin((i / n) * Math.PI), -Math.cos((i / n) * Math.PI) * ry]);
      return G.lathe(p, seg, rx, rz);
    },
    /* Säule über einem Umriss (Punkte [x, z], von der Mitte aus sichtbar), mit gerundeter Kante */
    prism(poly, h, b = 0, top = 1) {
      const c = [0, 1].map(i => poly.reduce((s, p) => s + p[i], 0) / poly.length),
        rows = [];
      const ring = (y, k, inset) =>
        rows.push(
          poly.map(p => {
            const dx = (p[0] - c[0]) * k,
              dz = (p[1] - c[1]) * k,
              l = Math.hypot(dx, dz) || 1,
              q = Math.max(0, 1 - inset / l);
            return [c[0] + dx * q, y, c[1] + dz * q];
          })
        );
      if (b) ring(0, 1, b);
      ring(b, 1, 0);
      ring(h - b, top, 0);
      if (b) ring(h, top, b);
      const n = poly.length,
        g = G.grid(n, rows.length - 1, (u, v, i, j) => rows[j][i], true);
      g.v.push([c[0], 0, c[1]], [c[0], h, c[1]]);
      const e = g.v.length;
      for (let i = 0; i < n; i++) g.f.push([(i + 1) % n, i, e - 2], [(rows.length - 1) * n + i, (rows.length - 1) * n + ((i + 1) % n), e - 1]);
      return g;
    },
    box(w, h, d, b = 0.04) {
      const x = w / 2,
        z = d / 2,
        c = Math.min(b, x * 0.9, z * 0.9);
      return G.prism(b ? [[x, z - c], [x - c, z], [c - x, z], [-x, z - c], [-x, c - z], [c - x, -z], [x - c, -z], [x, c - z]] : [[x, z], [-x, z], [-x, -z], [x, -z]], h, Math.min(b, h * 0.45));
    },
    /* Rohr entlang eines Wegs; r = Zahl oder Funktion(0…1) */
    tube(path, r, seg = 6) {
      const n = path.length,
        R = typeof r === "function" ? r : () => r;
      let up = null;
      const rings = path.map((p, i) => {
        const t = V.norm(V.sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]));
        if (!up) up = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
        const x = V.norm(V.cross(up, t));
        up = V.cross(t, x);
        const k = R(i / (n - 1));
        return Array.from({ length: seg }, (_, j) => {
          const a = (j / seg) * Math.PI * 2;
          return V.add(p, V.add(V.mul(x, Math.cos(a) * k), V.mul(up, Math.sin(a) * k)));
        });
      });
      const g = G.grid(seg, n - 1, (u, v, i, j) => rings[j][i], true);
      g.v.push(path[0], path[n - 1]);
      const e = g.v.length;
      for (let i = 0; i < seg; i++) g.f.push([(i + 1) % seg, i, e - 2], [(n - 1) * seg + i, (n - 1) * seg + ((i + 1) % seg), e - 1]);
      return g;
    },
    ring(R, r, seg = 18, s2 = 6) {
      return G.grid(seg, s2, (u, v) => {
        const a = u * Math.PI * 2,
          b = v * Math.PI * 2;
        return [Math.cos(a) * (R + r * Math.cos(b)), r * Math.sin(b), Math.sin(a) * (R + r * Math.cos(b))];
      }, true, true);
    },
    /* Dünne Fläche mit Vorder- und Rückseite (Segel, Umhang, Blatt) */
    sheet(nu, nv, fn, th = 0.03) {
      const q = Array.from({ length: nv + 1 }, (_, j) => Array.from({ length: nu + 1 }, (_, i) => fn(i / nu, j / nv)));
      const nm = (i, j) => V.norm(V.cross(V.sub(q[j][Math.min(nu, i + 1)], q[j][Math.max(0, i - 1)]), V.sub(q[Math.min(nv, j + 1)][i], q[Math.max(0, j - 1)][i])));
      const v = [],
        f = [],
        w = nu + 1,
        S = w * (nv + 1);
      for (const s of [1, -1]) for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) v.push(V.add(q[j][i], V.mul(nm(i, j), (s * th) / 2)));
      for (let j = 0; j < nv; j++)
        for (let i = 0; i < nu; i++) {
          const a = j * w + i;
          f.push([a, a + 1, a + w + 1], [a, a + w + 1, a + w], [S + a + 1, S + a, S + a + w + 1], [S + a + w + 1, S + a, S + a + w]);
        }
      const side = (a, b) => f.push([b, a, S + a], [b, S + a, S + b]);
      for (let i = 0; i < nu; i++) {
        side(i, i + 1);
        side(nv * w + i + 1, nv * w + i);
      }
      for (let j = 0; j < nv; j++) {
        side((j + 1) * w, j * w);
        side(j * w + nu, (j + 1) * w + nu);
      }
      return { v, f, quad: nu * nv * 4 };
    }
  };

  /* ---------- Modell: sammelt Formen in einem Puffer ----------
     o = { m: Lage, line: Konturstärke (0 = keine), crease: Kantenwinkel in Grad, glow: leuchtet, gloss: glänzt }
     Farbe: "#rrggbb" oder Funktion(Mitte des Dreiecks, Richtung, Nummer) → "#rrggbb" */
  class Mesh {
    constructor() {
      this.f = [];
      this.c = [];
      this.stack = [M4.id()];
      this.n = 0;
      this.low = 1e9;
    }
    /* Alles in fn an diese Stelle setzen */
    at(m, fn) {
      this.stack.push(M4.mul(this.stack[this.stack.length - 1], m));
      fn(this);
      this.stack.pop();
      return this;
    }
    add(g, color, o = {}) {
      const m = o.m ? M4.mul(this.stack[this.stack.length - 1], o.m) : this.stack[this.stack.length - 1];
      const P = g.v.map(p => M4.pt(m, p)),
        faces = g.f;
      let vol = 0;
      const o0 = P[0];
      for (const [a, b, c] of faces) vol += V.dot(V.sub(P[a], o0), V.cross(V.sub(P[b], o0), V.sub(P[c], o0)));
      const flip = vol < 0;
      const key = P.map(p => Math.round(p[0] * 2000) + "_" + Math.round(p[1] * 2000) + "_" + Math.round(p[2] * 2000));
      const near = new Map(),
        FN = [];
      const T = [];
      const mid = i => {
        // Farbe je Viereck statt je Dreieck, sonst entstehen Zacken an Farbkanten
        const q = g.quad && i < g.quad ? [faces[i - (i % 2)], faces[i - (i % 2) + 1]] : [faces[i]];
        const s = [0, 0, 0];
        for (const f of q) for (const k of f) for (let e = 0; e < 3; e++) s[e] += g.v[k][e] / (q.length * 3);
        return s;
      };
      const src = [];
      faces.forEach(([a, b, c], fi) => {
        if (key[a] === key[b] || key[b] === key[c] || key[a] === key[c]) return;
        src.push(fi);
        if (flip) [b, c] = [c, b];
        const n = V.cross(V.sub(P[b], P[a]), V.sub(P[c], P[a]));
        const i = FN.push({ n, u: V.norm(n) }) - 1;
        T.push([a, b, c]);
        for (const k of [key[a], key[b], key[c]]) near.has(k) ? near.get(k).push(i) : near.set(k, [i]);
      });
      const lim = Math.cos(((o.crease ?? 38) * Math.PI) / 180),
        line = o.line ?? 1;
      const outN = new Map();
      near.forEach((l, k) => outN.set(k, V.mul(V.norm(l.reduce((s, i) => V.add(s, FN[i].u), [0, 0, 0])), line)));
      const flat = typeof color === "function" ? null : rgb(color),
        mat = o.glow ? 255 : o.gloss ? 128 : 0;
      T.forEach((t, i) => {
        const c = flat || rgb(color(mid(src[i]), FN[i].u, src[i]));
        for (const k of t) {
          let n = [0, 0, 0];
          for (const j of near.get(key[k])) if (V.dot(FN[j].u, FN[i].u) >= lim) n = V.add(n, FN[j].n);
          n = V.norm(n);
          const p = P[k],
            q = outN.get(key[k]);
          this.f.push(p[0], p[1], p[2], n[0], n[1], n[2], q[0], q[1], q[2]);
          this.c.push(c[0] * 255, c[1] * 255, c[2] * 255, mat);
          this.n++;
          if (p[1] < this.low) this.low = p[1];
        }
      });
      return this;
    }
    /* Kurzformen, Fußpunkt jeweils unten in der Mitte: x, y, z, dann Drehung um y */
    box(w, h, d, c, x = 0, y = 0, z = 0, ry = 0, o = {}) {
      return this.add(G.box(w, h, d, o.b ?? Math.min(0.05, w / 5, h / 5, d / 5)), c, { m: M4.tf(x, y, z, ry, 1, o.rx || 0, o.rz || 0), ...o });
    }
    cyl(r0, r1, h, c, x = 0, y = 0, z = 0, o = {}) {
      return this.add(G.lathe([[r0, 0], [r1, h]], o.seg || 14), c, { m: M4.tf(x, y, z, o.ry || 0, 1, o.rx || 0, o.rz || 0), ...o });
    }
    lathe(p, c, x = 0, y = 0, z = 0, o = {}) {
      return this.add(G.lathe(p, o.seg || 16, o.ex, o.ez, o.q), c, { m: M4.tf(x, y, z, o.ry || 0, 1, o.rx || 0, o.rz || 0), ...o });
    }
    ball(r, c, x = 0, y = 0, z = 0, o = {}) {
      const [a, b, d] = Array.isArray(r) ? r : [r, r, r];
      return this.add(G.ball(a, b, d, o.seg || 14), c, { m: M4.tf(x, y, z, o.ry || 0, 1, o.rx || 0, o.rz || 0), crease: 60, ...o });
    }
    tube(p, r, c, o = {}) {
      return this.add(G.tube(p, r, o.seg || 6), c, { crease: 60, ...o });
    }
    done() {
      // Teile ohne Kontur nach hinten: Kontur und Schatten zeichnen nur den vorderen Abschnitt
      const T = this.n / 3,
        ord = [];
      for (const w of [1, 0]) {
        for (let i = 0; i < T; i++) {
          const q = i * 27,
            on = Math.abs(this.f[q + 6]) + Math.abs(this.f[q + 7]) + Math.abs(this.f[q + 8]) > 1e-6 ? 1 : 0;
          if (on === w) ord.push(i);
        }
        if (w) this.nl = ord.length * 3;
      }
      const buf = new ArrayBuffer(this.n * 40),
        a = new Float32Array(buf),
        b = new Uint8Array(buf);
      for (let i = 0; i < this.n; i++) {
        const j = ord[Math.floor(i / 3)] * 3 + (i % 3);
        for (let k = 0; k < 9; k++) a[i * 10 + k] = this.f[j * 9 + k];
        for (let k = 0; k < 4; k++) b[i * 40 + 36 + k] = Math.min(255, Math.max(0, Math.round(this.c[j * 4 + k])));
      }
      this.buf = buf;
      this.f = this.c = this.stack = null;
      return this;
    }
  }

  /* ---------- Shader ---------- */
  const HEAD = "precision highp float;\n";
  const VS = HEAD + `attribute vec3 aP,aN;attribute vec4 aC;uniform mat4 uVP,uM,uSM;uniform float uT,uFlap;uniform vec3 uEye;
varying vec3 vN,vW,vS;varying vec4 vC;varying float vD;
void main(){vec3 p=aP;p.z+=sin(p.x*2.6-uT*7.)*uFlap*p.x;vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*aN;vC=aC;vD=distance(w.xyz,uEye);vec4 s=uSM*vec4(w.xyz+normalize(vN)*.065,1.);vS=s.xyz*.5+.5;gl_Position=uVP*w;}`;
  const SHADOW = `uniform sampler2D uSh;uniform float uShOn;
float un(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float sh(vec3 s){if(uShOn<.5||s.x<.01||s.x>.99||s.y<.01||s.y>.99||s.z>1.)return 1.;float r=0.,e=.7/1024.;
r+=step(s.z-.0022,un(texture2D(uSh,s.xy+vec2(-e,-e))));r+=step(s.z-.0022,un(texture2D(uSh,s.xy+vec2(e,-e))));r+=step(s.z-.0022,un(texture2D(uSh,s.xy+vec2(-e,e))));r+=step(s.z-.0022,un(texture2D(uSh,s.xy+vec2(e,e))));return smoothstep(.3,.7,r*.25);}`;
  const FS = HEAD + SHADOW + `varying vec3 vN,vW,vS;varying vec4 vC;varying float vD;uniform vec3 uL,uEye,uLit,uDark,uFog;uniform vec2 uFr;uniform vec4 uTint;uniform float uA,uSoft;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vW);float d=dot(n,uL);vec3 b=vC.rgb;vec3 c;
if(vC.a>.9)c=b;else{float l=smoothstep(-.03-uSoft,.05-uSoft,d)*sh(vS);float up=n.y*.5+.5;
vec3 dk=b*mix(uDark,uDark*1.22,up);vec3 lt=b*uLit;c=mix(dk,lt,l);float br=1.-dot(b,vec3(.3,.55,.15));c+=b*l*smoothstep(.62,.7,d)*.2*(br+.12);
float rim=smoothstep(.62,.72,1.-dot(n,v))*smoothstep(-.1,.35,d);c+=uLit*rim*.2*(br+.1);
if(vC.a>.3){float s=dot(n,normalize(uL+v));c+=l*smoothstep(.965,.975,s)*.6;}}
c=mix(c,uTint.rgb,uTint.a);c=mix(c,uFog,smoothstep(uFr.x,uFr.y,vD));gl_FragColor=vec4(c*uA,uA);}`;
  const VL = HEAD + `attribute vec3 aP,aO;uniform mat4 uVP,uM;uniform vec2 uPx;uniform float uT,uFlap,uW;varying float vD;
void main(){vec3 p=aP;p.z+=sin(p.x*2.6-uT*7.)*uFlap*p.x;vec4 c=uVP*uM*vec4(p,1.);vec3 n3=mat3(uM)*aO;float k=length(aO);vec2 n=(uVP*vec4(n3,0.)).xy;float l=length(n);
if(l>1e-5)c.xy+=n/l*uPx*uW*k*clamp(13./c.w,.32,1.25)*c.w;c.z+=.0004*c.w;vD=c.w;gl_Position=c;}`;
  const FL = HEAD + `uniform vec3 uK,uFog;uniform vec2 uFr;varying float vD;void main(){gl_FragColor=vec4(mix(uK,uFog,smoothstep(uFr.x,uFr.y,vD)),1.);}`;
  const VD = HEAD + `attribute vec3 aP;uniform mat4 uVP,uM;uniform float uT,uFlap;varying float vZ;void main(){vec3 p=aP;p.z+=sin(p.x*2.6-uT*7.)*uFlap*p.x;vec4 c=uVP*uM*vec4(p,1.);vZ=c.z*.5+.5;gl_Position=c;}`;
  const FD = HEAD + `varying float vZ;void main(){vec4 e=fract(clamp(vZ,0.,.9999)*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);gl_FragColor=e;}`;
  /* Wellen: dieselbe Formel rechnet das Schiff in JS mit (F.gl.wave) */
  const WAVE = `float wave(vec2 p,float t){return sin(p.x*.32+t*1.1)*.5+sin(p.y*.41-t*.9+p.x*.13)*.35+sin((p.x+p.y)*.83+t*1.7)*.15;}`;
  const VW = HEAD + WAVE + `attribute vec3 aP;uniform mat4 uVP,uSM;uniform vec2 uC;uniform float uT,uAmp;uniform vec3 uI[4];uniform vec3 uEye;varying vec3 vW,vS;varying float vH,vD;
void main(){vec2 q=aP.xz+uC;float k=1.;for(int i=0;i<4;i++)k*=smoothstep(uI[i].z,uI[i].z*1.5+2.,distance(q,uI[i].xy));vH=wave(q,uT);float h=vH*uAmp*(.18+.82*k)*(1.-smoothstep(60.,130.,length(aP.xz)));vW=vec3(q.x,h,q.y);vS=(uSM*vec4(vW,1.)).xyz*.5+.5;vD=distance(vW,uEye);gl_Position=uVP*vec4(vW,1.);}`;
  const FW = HEAD + SHADOW + `varying vec3 vW,vS;varying float vH,vD;uniform sampler2D uN,uSD;uniform vec3 uDeep,uMid,uShal,uFoam,uFog,uEye,uL,uGlint;uniform vec4 uBox,uShip,uShipL;uniform float uT;uniform vec2 uFr;
float ed(float a,float b,float x){float m=(a+b)*.5,h=(b-a)*.5*clamp(vD/22.,.22,1.);return smoothstep(m-h,m+h,x);}
void main(){vec2 p=vW.xz;vec4 a=texture2D(uN,p*.045+vec2(uT*.006,uT*.004)),b=texture2D(uN,p*.071-vec2(uT*.007,-uT*.005)+.37);
float g=texture2D(uN,p*.012+uT*.002).g;
vec2 u=(p-uBox.xy)/uBox.zw*.5+.5;float sd=1.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)sd=texture2D(uSD,u).r;float m=sd*12.;
float mm=m+(a.g-.5)*2.4;vec3 c=mix(uShal,uMid,ed(2.2,2.6,mm));c=mix(c,mix(uMid,uDeep,.55),ed(5.2,5.7,mm));c=mix(c,uDeep,ed(8.6,9.2,mm+(g-.5)*3.));
c=mix(c,mix(uMid,uDeep,.5),ed(.56,.6,g)*smoothstep(9.,11.9,m)*.6);
float far=1.-smoothstep(18.,70.,vD);
float ln=ed(.80,.9,a.r*.62+b.r*.5);c=mix(c,mix(uShal,uFoam,.45),ln*far*(.35+.4*smoothstep(8.,1.,m)));
float crest=ed(.62,.7,vH+(b.g-.5)*.7)*ed(.35,.6,a.r);c=mix(c,uFoam,crest*far*.8*smoothstep(3.,7.,m));
float w=sin(uT*1.3+a.g*5.)*.18;float f=1.-ed(.62+w,.72+w,m+(b.g-.5)*.9);
float r=fract(uT*.16);float ring=(1.-ed(.08,.16,abs(m+(a.g-.5)*1.1-(2.9-2.3*r))))*sin(r*3.14)*.9;f=max(f,ring);
vec2 d=p-uShip.xy;float al=dot(d,uShip.zw),ac=dot(d,vec2(-uShip.w,uShip.z));
if(uShipL.x>0.){float e=length(vec2(al/uShipL.x,ac/uShipL.y));float z=(a.g-.5);f=max(f,1.-ed(1.1,1.16,e+z*.5-uShipL.z*.05));
float bk=-al-uShipL.x*.2;if(bk>0.){float sp=uShipL.z*exp(-bk*.085);float v=abs(ac)-(uShipL.y*.55+bk*.26);f=max(f,(1.-ed(.16*sp,.28*sp+.02,abs(v)+z*.6))*step(.16,sp));
f=max(f,ed(.5,.62,a.r*.5+b.r*.45+sp*.42-abs(ac)/(uShipL.y+bk*.06)*.35)*step(.2,sp)*smoothstep(uShipL.y+bk*.1,uShipL.y*.4,abs(ac)));}}
c*=mix(vec3(.72,.76,.9),vec3(1.),sh(vS));c=mix(c,uFoam,clamp(f,0.,1.));
vec3 vv=normalize(uEye-vW);vec2 sl=normalize(uL.xz),sv=normalize(-vv.xz);float gl=smoothstep(.93,.995,dot(sl,sv))*smoothstep(.62,.7,a.r*.6+b.r*.5)*smoothstep(10.,35.,vD);c=mix(c,uGlint,gl*.6);
c=mix(c,uFog,smoothstep(uFr.x*.8,uFr.y*.9,vD));gl_FragColor=vec4(c,1.);}`;
  const VQ = HEAD + "attribute vec3 aP;varying vec2 vU;void main(){vU=aP.xy;gl_Position=vec4(aP.xy,.99999,1.);}";
  const FQ = HEAD + `varying vec2 vU;uniform vec3 uR,uU,uFw,uS0,uS1,uL,uSun,uFog;uniform float uStar,uT;uniform vec3 uK;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
void main(){vec3 d=normalize(uFw+uR*vU.x*uK.x+uU*(vU.y+uK.z)*uK.y);float y=d.y;vec3 c=mix(uFog,uS1,smoothstep(0.,.1,y));c=mix(c,uS0,smoothstep(.06,.62,y));
float s=dot(d,uL);if(uStar>.5){vec2 q=vec2(atan(d.x,d.z)*22.,y*26.);vec2 i=floor(q);float k=h(i);vec2 o=vec2(h(i+7.),h(i+3.))*.6+.2;float z=length(fract(q)-o);c+=step(.72,k)*smoothstep(.1,.03,z)*(.55+.45*sin(uT*2.+k*40.))*smoothstep(.05,.3,y);
float mo=smoothstep(.9958,.9964,s);vec3 off=normalize(uL+vec3(.05,.03,0.));mo*=1.-smoothstep(.9966,.9972,dot(d,off));c=mix(c,uSun,mo);c+=uSun*.12*smoothstep(.93,1.,s);}
else{c=mix(c,uSun,.22*smoothstep(.9905,.9915,s));c=mix(c,uSun,smoothstep(.9958,.9963,s));}
gl_FragColor=vec4(c,1.);}`;

  F.gl = { M4, V, G, Mesh, rgb };
  F.gl.wave = (x, z, t) => Math.sin(x * 0.32 + t * 1.1) * 0.5 + Math.sin(z * 0.41 - t * 0.9 + x * 0.13) * 0.35 + Math.sin((x + z) * 0.83 + t * 1.7) * 0.15;

  /* Kachelbares Muster: r = Zellränder (Wellenlinien), g = weiche Flecken */
  function noiseTex() {
    const N = 128,
      r = F.rng(77),
      out = new Uint8Array(N * N * 4),
      C = 9,
      pts = Array.from({ length: C * C }, () => [r(), r()]);
    const lat = [8, 16].map(n => ({ n, v: Array.from({ length: n * n }, r) }));
    const sm = t => t * t * (3 - 2 * t);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const u = (x / N) * C,
          v = (y / N) * C,
          cx = Math.floor(u),
          cy = Math.floor(v);
        let a = 9,
          b = 9;
        for (let j = -1; j < 2; j++)
          for (let i = -1; i < 2; i++) {
            const q = pts[((cy + j + C) % C) * C + ((cx + i + C) % C)],
              d = Math.hypot(cx + i + q[0] - u, cy + j + q[1] - v);
            if (d < a) [a, b] = [d, a];
            else if (d < b) b = d;
          }
        let g = 0;
        lat.forEach(({ n, v: L }, k) => {
          const p = (x / N) * n,
            q = (y / N) * n,
            i = Math.floor(p),
            j = Math.floor(q),
            s = sm(p - i),
            t = sm(q - j),
            at = (e, f) => L[((j + f) % n) * n + ((i + e) % n)];
          g += ((at(0, 0) * (1 - s) + at(1, 0) * s) * (1 - t) + (at(0, 1) * (1 - s) + at(1, 1) * s) * t) * (k ? 0.35 : 0.65);
        });
        const o = (y * N + x) * 4;
        out[o] = 255 * Math.max(0, 1 - (b - a) * 1.9);
        out[o + 1] = 255 * g;
        out[o + 3] = 255;
      }
    return { N, out };
  }

  /* ---------- Zeichner ---------- */
  F.gl.create = function (canvas, opt = {}) {
    let gl = null;
    try {
      gl = canvas.getContext("webgl", { antialias: true, alpha: false, powerPreference: "default", failIfMajorPerformanceCaveat: !opt.soft, preserveDrawingBuffer: !!opt.keep });
    } catch (e) {
      gl = null;
    }
    if (!gl) return null;
    const mk = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("Shader: " + gl.getShaderInfoLog(s));
      return s;
    };
    const ATT = ["aP", "aN", "aO", "aC"];
    const prog = (v, f) => {
      const p = gl.createProgram();
      gl.attachShader(p, mk(gl.VERTEX_SHADER, v));
      gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f));
      ATT.forEach((a, i) => gl.bindAttribLocation(p, i, a));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error("Programm: " + gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
        const k = gl.getActiveUniform(p, i).name.replace("[0]", "");
        u[k] = gl.getUniformLocation(p, k);
      }
      return { p, u, on: ATT.map(a => gl.getAttribLocation(p, a) >= 0) };
    };
    let P;
    try {
      P = { main: prog(VS, FS), line: prog(VL, FL), depth: prog(VD, FD), sea: prog(VW, FW), sky: prog(VQ, FQ) };
    } catch (e) {
      console.warn("3D aus: " + e.message);
      return null;
    }
    const OFF = [0, 12, 24, 36];
    const use = q => {
      gl.useProgram(q.p);
      q.on.forEach((on, i) => (on ? gl.enableVertexAttribArray(i) : gl.disableVertexAttribArray(i)));
      return q.u;
    };
    const bind = (q, mesh) => {
      if (!mesh.vb || mesh.gl !== gl) {
        mesh.vb = gl.createBuffer();
        mesh.gl = gl;
        gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.buf, gl.STATIC_DRAW);
      } else gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
      q.on.forEach((on, i) => on && gl.vertexAttribPointer(i, i === 3 ? 4 : 3, i === 3 ? gl.UNSIGNED_BYTE : gl.FLOAT, i === 3, mesh.stride || 40, OFF[i]));
    };
    const tex = (w, h, data, rep, filt = gl.LINEAR) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      if (rep) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, rep ? gl.LINEAR_MIPMAP_LINEAR : filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, rep ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      return t;
    };
    const nz = noiseTex(),
      tN = tex(nz.N, nz.N, nz.out, true),
      SH = 1024,
      tS = tex(SH, SH, null, false, gl.NEAREST);
    const fb = gl.createFramebuffer(),
      rb = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tS, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SH, SH);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    // Meer: Ringe um die Bildmitte, außen gröber. Himmel: ein Dreieck über das ganze Bild.
    const raw = pts => ({ buf: new Float32Array(pts).buffer, n: pts.length / 3, stride: 12 });
    const seaMesh = (() => {
      const o = [],
        seg = 72,
        R = [0];
      for (let r = 0.7; r < 420; r = r * 1.075 + 0.32) R.push(r);
      const pt = (i, j) => [Math.cos((i / seg) * 6.28319) * R[j], 0, Math.sin((i / seg) * 6.28319) * R[j]];
      for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < seg; i++) o.push(...pt(i, j), ...pt(i + 1, j + 1), ...pt(i + 1, j), ...pt(i, j), ...pt(i, j + 1), ...pt(i + 1, j + 1));
      return raw(o);
    })();
    const tri = raw([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
    const f1 = (l, v) => l && gl.uniform1f(l, v),
      f2 = (l, v) => l && gl.uniform2fv(l, v),
      f3 = (l, v) => l && gl.uniform3fv(l, v),
      f4 = (l, v) => l && gl.uniform4fv(l, v),
      m4 = (l, v) => l && gl.uniformMatrix4fv(l, false, v);
    let W = 1,
      H = 1,
      dead = false;
    const R = {
      gl,
      shadows: true,
      size(w, h) {
        W = Math.max(1, Math.round(w));
        H = Math.max(1, Math.round(h));
        if (canvas.width !== W) canvas.width = W;
        if (canvas.height !== H) canvas.height = H;
      },
      /* Karte „Abstand zum Ufer“ für Brandung und Wasserfarbe: fn(x, z) in Metern, Ausschnitt [mx, mz, halbe Breite, halbe Tiefe] */
      shore(box, fn) {
        const n = 128,
          d = new Uint8Array(n * n * 4);
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) d[(j * n + i) * 4] = F.clamp(fn(box[0] + ((i + 0.5) / n - 0.5) * 2 * box[2], box[1] + ((j + 0.5) / n - 0.5) * 2 * box[3]) / 12, 0, 1) * 255;
        return { box, data: d, n };
      },
      /* s = { cam: { eye, at, fov, shift, up }, env, nodes, shore, isles, ship, focus, reach, t } */
      draw(s) {
        if (dead || gl.isContextLost()) return;
        const e = s.env,
          c = s.cam,
          asp = W / H;
        // Hochkant sieht man zur Seite wenig: Blickwinkel so öffnen, dass die Breite reicht
        const fov = c.fov || 0.8,
          K = M4.persp(fov, asp, 0.3, 700, c.shift || 0),
          Vw = M4.look(c.eye, c.at, c.up),
          VP = M4.mul(K, Vw),
          L = V.norm(e.sun),
          sd = V.norm(e.key || e.sun);
        const all = s.nodes.filter(n => n.mesh && !n.hide),
          solid = all.filter(n => !n.fx),
          fx = all.filter(n => n.fx);
        const fr = s.reach || 14,
          fo = s.focus || [0, 0, 0],
          SM = M4.mul(M4.ortho(fr, 1, 90), M4.look(V.add(fo, V.mul(sd, 45)), fo));
        gl.enable(gl.DEPTH_TEST);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.enable(gl.CULL_FACE);
        const each = (q, list, pre, part) => {
          for (const n of list) {
            bind(q, n.mesh);
            m4(q.u.uM, n.m || (n.m = M4.id()));
            f1(q.u.uFlap, n.flap || 0);
            pre && pre(n);
            gl.drawArrays(gl.TRIANGLES, 0, part ? n.mesh.nl : n.mesh.n);
          }
        };
        if (R.shadows) {
          gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
          gl.viewport(0, 0, SH, SH);
          gl.clearColor(1, 1, 1, 1);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          const u = use(P.depth);
          m4(u.uVP, SM);
          f1(u.uT, s.t);
          gl.cullFace(gl.BACK);
          each(P.depth, solid.filter(n => n.cast !== false), null, 1);
          gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        }
        gl.viewport(0, 0, W, H);
        gl.clearColor(e.fog[0], e.fog[1], e.fog[2], 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        // Himmel
        gl.disable(gl.CULL_FACE);
        gl.depthMask(false);
        let u = use(P.sky);
        const fw = V.norm(V.sub(c.at, c.eye)),
          rt = V.norm(V.cross(fw, c.up || [0, 1, 0])),
          up = V.cross(rt, fw),
          th = Math.tan(fov / 2);
        f3(u.uR, rt);
        f3(u.uU, up);
        f3(u.uFw, fw);
        f3(u.uK, [th * asp, th, -(c.shift || 0)]);
        f3(u.uS0, e.sky[0]);
        f3(u.uS1, e.sky[1]);
        f3(u.uFog, e.fog);
        f3(u.uL, L);
        f3(u.uSun, e.orb);
        f1(u.uStar, e.night && !e.mist ? 1 : 0);
        f1(u.uT, s.t);
        bind(P.sky, tri);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.depthMask(true);
        gl.enable(gl.CULL_FACE);
        // Körper
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tS);
        const lit = q => {
          const u = use(q);
          m4(u.uVP, VP);
          m4(u.uSM, SM);
          f1(u.uT, s.t);
          f3(u.uEye, c.eye);
          f3(u.uL, sd);
          f3(u.uLit, e.lit);
          f3(u.uDark, e.dark);
          f3(u.uFog, e.fog);
          f2(u.uFr, e.range);
          f1(u.uShOn, R.shadows ? 1 : 0);
          u.uSh && gl.uniform1i(u.uSh, 0);
          return u;
        };
        u = lit(P.main);
        f1(u.uA, 1);
        gl.cullFace(gl.BACK);
        each(P.main, solid, n => {
          f4(u.uTint, n.tint || [0, 0, 0, 0]);
          f1(u.uShOn, R.shadows && !n.bare ? 1 : 0); // bare: wirft Schatten, bekommt aber keine ab (Figuren)
          f1(u.uSoft, n.soft || 0); // soft: Schattenseite rückt nach hinten, das Gesicht bleibt hell
        });
        // Kontur: Rückseiten, ein paar Pixel nach außen geschoben
        const ul = use(P.line);
        m4(ul.uVP, VP);
        f1(ul.uT, s.t);
        f2(ul.uPx, [2 / W, 2 / H]);
        f3(ul.uK, e.ink || [0.231, 0.122, 0.078]);
        f3(ul.uFog, e.fog);
        f2(ul.uFr, e.range);
        gl.cullFace(gl.FRONT);
        each(P.line, solid.filter(n => n.line !== 0), n => f1(ul.uW, (n.line || 1) * (s.ink || 2.3) * (s.dpr || 1)), 1);
        // Meer
        if (s.shore) {
          const S = s.shore;
          if (S.gl !== gl) {
            S.gl = gl;
            S.tex = tex(S.n, S.n, S.data);
          }
          gl.disable(gl.CULL_FACE);
          u = lit(P.sea);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, tN);
          gl.activeTexture(gl.TEXTURE2);
          gl.bindTexture(gl.TEXTURE_2D, S.tex);
          gl.activeTexture(gl.TEXTURE0);
          gl.uniform1i(u.uN, 1);
          gl.uniform1i(u.uSD, 2);
          f4(u.uBox, S.box);
          f2(u.uC, [c.at[0], c.at[2]]);
          f1(u.uAmp, e.swell);
          const I = [];
          for (let i = 0; i < 4; i++) I.push(...((s.isles || [])[i] || [9999, 9999, 1]));
          f3(u.uI, I);
          f4(u.uShip, s.ship ? s.ship.slice(0, 4) : [0, 0, 1, 0]);
          f4(u.uShipL, s.ship ? [...s.ship.slice(4, 7), 0] : [0, 0, 0, 0]);
          f3(u.uDeep, e.sea[0]);
          f3(u.uMid, e.sea[1]);
          f3(u.uShal, e.sea[2]);
          f3(u.uFoam, e.foam);
          f3(u.uGlint, e.orb);
          f3(u.uL, L);
          bind(P.sea, seaMesh);
          gl.drawArrays(gl.TRIANGLES, 0, seaMesh.n);
          gl.enable(gl.CULL_FACE);
        }
        // Lichtstrahlen und Funken: durchscheinend, ohne Schatten
        if (fx.length) {
          u = lit(P.main);
          gl.enable(gl.BLEND);
          gl.disable(gl.CULL_FACE);
          gl.depthMask(false);
          each(P.main, fx, n => {
            gl.blendFunc(gl.ONE, n.fx === "add" ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
            f1(u.uA, n.a ?? 0.5);
            f4(u.uTint, n.tint || [0, 0, 0, 0]);
          });
          gl.depthMask(true);
          gl.disable(gl.BLEND);
        }
      },
      lost: () => dead || gl.isContextLost(),
      free() {
        if (dead) return;
        dead = true;
        const x = gl.getExtension("WEBGL_lose_context");
        x && x.loseContext();
      }
    };
    return R;
  };
})(window.F);
