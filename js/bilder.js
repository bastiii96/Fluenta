/* Fluenta – Bilder im Spiel-Look (E-063): Figuren, Inseln und Sachen als fertig gerechnete Grafiken.
   Alle Grafiken sind selbst modelliert (Quellen: Projektdateien, neuer-look/quelle-6). Diese Datei weiß nur,
   welche Datei zu wem gehört, wie groß sie steht und wo der Kopf sitzt. Lädt nach art.js und chart.js. */
"use strict";
(function (F) {
  /* Je Figur: Größe im Verhältnis zueinander, dann der Kopf im Bild (links, oben, rechts, unten) */
  const FIG = {"a1-1": [1, 135, 84, 238, 240], "a1-2": [0.84, 135, 112, 245, 276], "a1-3": [1.0, 123, 52, 229, 212], "a1-4": [0.82, 131, 107, 242, 264], "a1-5": [1.04, 152, 67, 253, 220], "a1-6": [0.98, 136, 57, 243, 218], "a2-1": [0.9, 114, 79, 228, 253], "a2-2": [0.98, 134, 91, 241, 254], "a2-3": [0.95, 149, 67, 254, 227], "a2-4": [0.8, 132, 116, 249, 283], "a2-5": [0.93, 121, 63, 226, 224], "a2-6": [1.02, 138, 75, 235, 219], "b1-1": [0.92, 137, 102, 244, 256], "b1-2": [0.98, 134, 51, 242, 212], "b1-3": [1.08, 138, 84, 237, 235], "b1-4": [1.0, 127, 58, 227, 211], "b1-5": [0.88, 124, 86, 246, 265], "b1-6": [1.04, 141, 52, 240, 204], "b2-1": [1.02, 154, 49, 253, 201], "b2-2": [1.06, 135, 76, 240, 235], "b2-3": [0.94, 119, 84, 225, 246], "b2-4": [1.04, 154, 41, 259, 200], "b2-5": [1.02, 139, 38, 240, 191], "b2-6": [0.94, 131, 96, 242, 245], "c1-1": [1.0, 134, 71, 241, 221], "c1-2": [1.0, 121, 58, 227, 219], "c1-3": [0.94, 135, 105, 246, 266], "c1-4": [0.94, 144, 82, 251, 243], "c1-5": [1.08, 142, 73, 238, 221], "c1-6": [0.94, 132, 74, 241, 233], "end-a1": [1.12, 134, 85, 241, 250], "end-a2": [1.16, 142, 37, 237, 181], "end-b1": [1.22, 139, 51, 234, 199], "end-b2": [1.1, 121, 81, 226, 229], "end-c1": [1.2, 142, 44, 238, 190], "tomas": [0.92, 130, 96, 243, 261], "marlen": [1.0, 134, 61, 239, 221], "bo": [0.9, 138, 75, 252, 248], "npc-0": [1, 133, 72, 240, 233], "npc-1": [1, 133, 72, 240, 233], "npc-2": [1, 133, 72, 240, 233], "npc-3": [1, 133, 72, 240, 233], "npc-4": [1, 133, 72, 240, 233], "npc-5": [1, 133, 72, 240, 233], "end-c1w": [1.2, 138, 37, 237, 184], "k-00": [1, 134, 69, 240, 230], "crane-jung": [1.05, 137, 45, 243, 209], "marlen-jung": [1.0, 134, 61, 239, 221]};
  const SP = {"antenne": [118, 257], "apfelbaum": [170, 199], "archiv": [249, 220], "ausguck": [108, 259], "baum": [161, 205], "bienen": [239, 148], "boot": [188, 205], "boot2": [188, 205], "busch": [95, 69], "fass": [68, 82], "fels": [93, 90], "feuer": [100, 88], "haus": [239, 228], "hausb": [239, 228], "herbst": [161, 205], "huette": [267, 285], "kanone": [89, 70], "kiste": [86, 90], "kontor": [236, 249], "krake": [172, 149], "kran": [216, 219], "kristall": [192, 195], "kuppel": [176, 205], "muehle": [170, 235], "palme1": [225, 238], "palme2": [184, 202], "schiff": [322, 250], "schiff2": [322, 250], "schiff3": [322, 250], "seestern": [62, 48], "stand": [221, 213], "tanne": [136, 222], "tempel": [249, 220], "tor": [217, 232], "totenkopf": [226, 267], "truhe": [122, 128], "turm": [121, 270], "wrack": [246, 99]};
  const FW = 386,
    FH = 487,
    FOOT = 470; // Bildmaß und Standhöhe jeder Figur
  const uid = F.art.uid;
  const pic = (f, x, y, w, h) => `<image href="${"grafik/" + f}.webp" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  /* Alle, die in der Geschichte einen eigenen Auftritt haben (für Prüfungen); wer hier fehlt, bekommt eine Nebenfigur */
  F.CAST = Object.fromEntries(Object.keys(FIG).filter(f => !/^(npc|k)-/.test(f)).map(f => [f.replace(/^end-(..)$/, (_, l) => "end:" + l.toUpperCase()).replace(/^([a-c]\d)-(\d)$/, (_, l, n) => l.toUpperCase() + "." + n), 1]));
  const layer = f => pic("fig/" + f, 0, 0, FW, FH);
  const NPCS = 6;
  const file = key => {
    if (key === "crane") key = "end:C1";
    const f = key.replace(/[:.]/g, "-").toLowerCase();
    return FIG[f] ? f : "npc-" + (F.hash("fit:" + key) % NPCS);
  };

  /* ---------- Spielfigur aus Schichten: Körper, Augen, Bart, Haar, Brille, Hut ---------- */
  const HAIR = ["kurz", "kurz", "locken", "lang", "dutt", "bob", "zopf", "", "", "lang"];
  const BEARD = ["", "kurz", "voll", "schnauz"];
  F.HERO_STYLES = [0, 2, 3, 4, 5, 6, 7]; // Frisuren, die sich unter dem Hut wirklich unterscheiden
  F.heroStyle = h => ({ 1: 0, 8: 7, 9: 3 })[h] ?? (h || 0); // alte Stände: gleiche Frisur unter anderer Nummer
  const heroLayers = (a, x = {}) => {
    a = F.avValid(a) ? a : F.AV_DEFAULT;
    const n = (v, m) => (Number.isInteger(v) && v >= 0 ? v % m : 0);
    const hc = n(a.hc, 7),
      hair = HAIR[n(a.h, HAIR.length)],
      beard = BEARD[n(a.b, 4)],
      eye = n(a.e, 4),
      gl = n(a.g, 3);
    const outfit = n(x.o !== undefined ? x.o : a.o, 6),
      hat = n(x.ht !== undefined ? x.ht : a.ht, F.HATS.length);
    return (
      layer(`k-${outfit}${n(a.s, 6)}`) +
      (eye ? layer("e-" + eye) : "") +
      (beard ? layer(`b-${beard}${hc}`) : "") +
      (hair ? layer(`h-${hair}${hc}`) : "") +
      (gl ? layer("g-" + gl) : "") +
      layer("t-" + hat)
    );
  };

  /* Ganze Figur. Höhe h meint den Platz im Bild; große Leute stehen größer darin, kleine kleiner. */
  const figure = (inner, gr, mood, h) => {
    const H = Math.round(h * 0.9 * gr);
    return `<svg class="fig m-${mood || "calm"}" width="${Math.round((H * FW) / FH)}" height="${H}" viewBox="0 0 ${FW} ${FH}" aria-hidden="true">${inner}</svg>`;
  };
  const castFile = (key, mood) => (file(key) === "end-c1" && mood !== "grim" && FIG["end-c1w"] ? "end-c1w" : file(key));
  // In der Nahaufnahme zählt das Gesicht: Kleine Leute stehen dort nicht verloren am unteren Rand
  F.castFigure = (key, mood, h) => figure(layer(castFile(key, mood)), h > 300 ? F.clamp(FIG[file(key)][0], 1, 1.08) : FIG[file(key)][0], mood, h);
  F.hero = (mood, h) => figure(heroLayers(F.S && F.S.av), 0.94, mood, h);
  F.figure = (a, x, h = 160) => figure(heroLayers(a, x), 0.94, x && x.mood, h);
  /* Als Gruppe in einem Szenenbild: Ursprung = Standpunkt, 252 Einheiten = volle Höhe */
  const group = (inner, gr) => {
    const s = (0.5 * gr).toFixed(3);
    return `<g transform="translate(0 164) scale(${s}) translate(${-FW / 2} ${-FOOT})">${inner}</g>`;
  };
  F.castG = (key, mood) => group(layer(castFile(key, mood)), FIG[file(key)][0]);
  F.heroG = () => group(heroLayers(F.S && F.S.av), 0.94);

  /* ---------- Gesicht im runden Rahmen ---------- */
  /* Rahmen: [Grundfarbe, Muster, Musterbreite, Strich, Lücke, runde Punkte] in Anteilen des Radius */
  const RING = [
    null,
    ["#7a4a22", "#e9bd7c", 0.1, 0.12, 0.07],
    ["#d8432f", "#ffd9c9", 0.07, 0, 0.2, 1],
    ["#b8720a", "#ffe45c", 0.09, 0.5, 0.05],
    ["#5d6f80", "#e6eef4", 0.08, 0, 0.45, 1],
    ["#0f5f9c", "#8fe0ff", 0.09, 0.22, 0.16, 1],
    ["#16264a", "#ffd12e", 0.09, 0.03, 0.227],
    ["#8f6420", "#e8c069", 0.05, 9, 0],
    ["#0c6b4a", "#6fe0a8", 0.08, 0.16, 0.16],
    ["#241a52", "#ffffff", 0.05, 0, 0.31, 1]
  ];
  const ring = (i, cx, cy, r) => {
    const d = RING[i];
    if (!d) return "";
    const c = (rad, col, w, more = "") => `<circle cx="${cx}" cy="${cy.toFixed(1)}" r="${(r * rad).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${(r * w).toFixed(1)}"${more}/>`;
    // Muster geht glatt auf: Schritt so runden, dass er ganzzahlig oft in den Umfang passt
    const full = 2 * Math.PI * 0.91,
      step = d[3] + d[4],
      k = step < full ? full / Math.round(full / step) / step : 1;
    const dash = [d[3], d[4]].map(v => (v * k * r).toFixed(2)).join(" ");
    const star = i === 6 ? [0, 90, 180, 270].map(w => `<path d="M${cx} ${(cy - r).toFixed(1)}l${(r * 0.1).toFixed(1)} ${(r * 0.1).toFixed(1)}L${cx} ${(cy - r * 0.7).toFixed(1)}l${(-r * 0.1).toFixed(1)} ${(-r * 0.2).toFixed(1)}Z" fill="#ffd12e" stroke="#16264a" stroke-width="${(r * 0.02).toFixed(1)}" transform="rotate(${w} ${cx} ${cy.toFixed(1)})"/>`).join("") : "";
    return c(0.91, d[0], 0.18) + c(0.91, d[1], d[2], ` stroke-dasharray="${dash}"${d[5] ? ' stroke-linecap="round"' : ""}`) + c(0.815, "#2a1408", 0.025) + star;
  };
  const face = (inner, f, bg, size, frame) => {
    bg = /^#[0-9a-f]{6}$/i.test(bg) ? bg : "#25a5e8"; // auch aus Liga und Import: nur #rrggbb (B-054)
    const [, x0, y0, x1, y1] = FIG[f],
      r = (y1 - y0) * 0.6,
      cx = (x0 + x1) / 2,
      cy = y0 + (y1 - y0) * 0.42,
      id = "fc" + uid();
    const v = [cx - r, cy - r, 2 * r, 2 * r].map(n => n.toFixed(1)).join(" ");
    return `<svg class="face" width="${size}" height="${size}" viewBox="${v}" aria-hidden="true"><clipPath id="${id}"><circle cx="${cx}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}"/></clipPath><g clip-path="url(#${id})"><circle cx="${cx}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${bg}"/><ellipse cx="${cx}" cy="${(cy - r * 0.35).toFixed(1)}" rx="${(r * 1.1).toFixed(1)}" ry="${(r * 0.7).toFixed(1)}" fill="#fff" opacity=".16"/>${inner}</g>${ring(frame, cx, cy, r)}</svg>`;
  };
  F.face = (a, bg, mood = "calm", size = 64, x = {}) => face(heroLayers(a, x), "k-00", bg, size, x.r);
  F.castFace = (key, bg, mood, size) => face(layer(castFile(key, mood)), castFile(key, mood), bg, size);
  F.heroX = (S, mood = "happy") => ({ mood, o: (S && S.av && S.av.o) || 0, ht: (S && S.av && S.av.ht) || 0, r: (S && S.av && S.av.r) || 0 });

  /* ---------- Sachen: Ursprung = Fußpunkt Mitte, h = Höhe ---------- */
  const thing = (n, h, dx = 0, dy = 0, flip = 0) => {
    const [w0, h0] = SP[n],
      w = (h * w0) / h0;
    return `<g transform="translate(${dx} ${dy})${flip ? " scale(-1 1)" : ""}">${pic("welt/s-" + n, (-w / 2).toFixed(1), -h, w.toFixed(1), h)}</g>`;
  };
  F.thing = thing;
  /* Inselgrund: 420 Einheiten breit, 30 davon je Seite sind Brandung. mirror spiegelt. */
  F.ground = (name, H, mirror, y = 0) => `<g transform="translate(${mirror ? 360 : 0} ${y})${mirror ? " scale(-1 1)" : ""}">${pic("welt/" + name, -30, 0, 420, H)}</g>`;

  const N = F.nature;
  const SETS = {
    palm: k => thing(k % 2 ? "palme2" : "palme1", 88, 0, 0, k % 3 === 1),
    tree: () => thing("baum", 66),
    apple: () => thing("apfelbaum", 66),
    autumn: () => thing("herbst", 66),
    pine: () => thing("tanne", 76),
    bush: () => thing("busch", 26),
    rock: () => thing("fels", 26),
    stump: () => thing("fass", 26),
    fern: () => thing("busch", 24),
    crystal: () => thing("kristall", 58),
    ruin: () => thing("fels", 34),
    barrel: () => thing("fass", 32),
    crate: () => thing("kiste", 28),
    house: k => thing(["huette", "hausb", "haus"][k % 3], 60),
    chest: () => thing("truhe", 40)
  };
  Object.assign(N, SETS);
  /* Bauwerk je Ort: [Sache, Höhe, seitlich, tiefer, gespiegelt], von hinten nach vorn */
  const LM = {
    "A1.1": [["ausguck", 104, -34, -4], ["haus", 82, 22, 0]],
    "A1.2": [["haus", 92, 0, 0], ["fass", 24, -46, 4]],
    "A1.3": [["stand", 84, 0, 0], ["kiste", 22, 50, 4]],
    "A1.4": [["turm", 122, 0, 0]],
    "A1.5": [["huette", 88, -14, 0], ["boot", 52, 46, 6]],
    "A1.6": [["tor", 96, 0, 0]],
    "A2.1": [["fels", 40, -40, -4], ["ausguck", 112, 4, 0], ["fels", 26, 38, 4]],
    "A2.2": [["apfelbaum", 84, -26, -4], ["apfelbaum", 74, 30, 2]],
    "A2.3": [["huette", 90, 0, 0], ["fass", 24, 48, 4]],
    "A2.4": [["muehle", 112, 0, 0]],
    "A2.5": [["bienen", 62, 0, 2]],
    "A2.6": [["hausb", 90, 0, 0]],
    "B1.1": [["antenne", 112, 0, 0]],
    "B1.2": [["hausb", 86, -14, 0], ["boot", 50, 46, 6]],
    "B1.3": [["tor", 96, 0, 0]],
    "B1.4": [["wrack", 70, 0, 4]],
    "B1.5": [["antenne", 100, -24, -4], ["huette", 66, 24, 2]],
    "B1.6": [["fels", 46, -36, -2], ["ausguck", 104, 8, 0]],
    "B2.1": [["kran", 108, 0, 0], ["kiste", 26, 48, 4]],
    "B2.2": [["tempel", 92, 0, 0]],
    "B2.3": [["kran", 104, -8, 0], ["boot", 46, 46, 6]],
    "B2.4": [["haus", 90, 0, 0]],
    "B2.5": [["kuppel", 98, 0, 0]],
    "B2.6": [["tor", 98, 0, 0]],
    "C1.1": [["kristall", 70, -24, -2], ["fels", 54, 24, 2]],
    "C1.2": [["totenkopf", 92, 0, 0]],
    "C1.3": [["tempel", 92, 0, 0]],
    "C1.4": [["kristall", 88, 0, 0]],
    "C1.5": [["turm", 122, 0, 0]],
    "C1.6": [["archiv", 92, 0, 0]],
    "end:A1": [["tor", 108, 0, 0]],
    "end:A2": [["kontor", 112, 0, 0]],
    "end:B1": [["schiff2", 112, 0, 6]],
    "end:B2": [["kuppel", 110, 0, 0]],
    "end:C1": [["totenkopf", 112, 0, 0]]
  };
  /* one: nur das Hauptstück, wo wenig Platz ist */
  F.landmark = (id, one) => `<g class="lm">${(LM[id] || LM["A1.1"]).slice(...(one ? [-1] : [0])).map(t => thing(...t)).join("")}</g>`;

  /* ---------- Schiffe: wachsen mit dem Niveau ---------- */
  const SHIP = [["boot", 74], ["boot2", 92], ["schiff", 96], ["schiff3", 112], ["schiff2", 128]];
  const spray = r => `<ellipse cx="0" cy="0" rx="${r}" ry="${(r * 0.17).toFixed(1)}" fill="#fff" opacity=".9"/>`;
  F.shipG = l => {
    const [n, h] = SHIP[F.clamp(l, 0, 4)];
    return spray(((h * SP[n][0]) / SP[n][1]) * 0.44) + thing(n, h, 0, 5);
  };
  F.shipSvg = (l, size = 90) => `<svg class="ship" width="${size}" height="${size}" viewBox="-84 -146 168 168" aria-hidden="true">${F.shipG(l)}</svg>`;
  Object.assign(F.sea, {
    kraken: () => spray(34) + thing("krake", 56, 0, 4),
    wreck: () => spray(46) + thing("wrack", 60, 0, 6),
    rocks: () => spray(34) + thing("fels", 28, -10, 2) + thing("fels", 20, 14, 5),
    boat: () => spray(26) + thing("boot", 58, 0, 6),
    islet: () => spray(30) + thing("fels", 18, 0, 3) + thing("palme2", 52, 2, -8)
  });
})(window.F);
