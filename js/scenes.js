/* Fluenta – große Szenenbilder der Story (E-061). Ein Bild je Schlüsselmoment, zugeordnet in content/<sprache>/story.js (pictures).
   Regeln: ein Blickfang, drei Ebenen (vorn, Mitte, hinten), Licht aus einer Quelle im Bild, flächige Comicfarben mit dunkler Kontur.
   Zeichenfläche 390 × 270. Alles eigener SVG-Code. */
"use strict";
(function (F) {
  const { K, p, ln, sh, hi, el, at, vol, blobs, uid } = F.art;
  const W = 390,
    H = 270;
  const rect = (x, y, w, h, c, o = 1) => `<path d="M${x} ${y}h${w}v${h}h${-w}Z" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
  const bg = c => rect(-400, -200, 1200, 900, c);
  const tf = (t, g) => `<g transform="${t}">${g}</g>`;
  /* Himmel aus flachen Bändern mit welliger Kante statt Verlauf */
  const bands = (ys, cs) => ys.map((y, i) => `<path d="M-400-200H800V${y}${[...Array(12)].map((_, k) => `q-50 ${(k + i) % 2 ? 9 : -9}-100 0`).join("")}Z" fill="${cs[i]}"/>`).reverse().join("");
  const glow = (x, y, r, c, o = 0.16) => [1, 0.72, 0.46].map(k => `<circle cx="${x}" cy="${y}" r="${(r * k).toFixed(1)}" fill="${c}" opacity="${o}"/>`).join("");
  const stars = (seed, n, y1 = 120) => {
    const r = F.rng(F.hash(seed));
    return Array.from({ length: n }, () => `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * y1).toFixed(0)}" r="${(0.7 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`).join("");
  };
  /* Eine Reihe Wellen: spitze Kämme mit Lichtkante. a = Höhe, l = Länge */
  const waves = (y, a, l, c, light, o = {}) => {
    const n = Math.ceil(700 / l) + 1,
      x0 = -140 + (o.dx || 0);
    let d = `M${x0} ${y}`,
      e = d;
    for (let i = 0; i < n; i++) {
      const s = `c${(l * 0.3).toFixed(1)} 0 ${(l * 0.42).toFixed(1)}-${(a * 0.5).toFixed(1)} ${(l * 0.55).toFixed(1)}-${a}c${(l * 0.05).toFixed(1)} ${(a * 0.7).toFixed(1)} ${(l * 0.2).toFixed(1)} ${a} ${(l * 0.45).toFixed(1)} ${a}`;
      d += s;
      e += s;
    }
    return `<path d="${d}V600H${x0}Z" fill="${c}"/><path d="${e}" fill="none" stroke="${light}" stroke-width="${o.w || 2.6}" stroke-linejoin="round" stroke-linecap="round"/>`;
  };
  const glint = (x, y, w, c, n = 5) => Array.from({ length: n }, (_, i) => `<path d="M${x - w * (0.5 + (i % 2) * 0.25)} ${y + i * 9}q${w * 0.5}-4 ${w * (1 + (i % 2) * 0.5)} 0" stroke="${c}" stroke-width="${3 - i * 0.25}" fill="none" stroke-linecap="round" opacity="${0.85 - i * 0.1}"/>`).join("");
  /* Kleiner Inselumriss auf Seekarten im Bild, je Kürzel eigene Form */
  const isle = (id, cx, cy, rx, ry) => {
    const r = F.rng(F.hash("umriss:" + id)),
      n = 9;
    const q = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2,
        k = 0.82 + r() * 0.36;
      return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
    });
    const m = i => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2].map(v => v.toFixed(1)).join(" ");
    return `M${m(0)}` + q.map((_, i) => `Q${q[(i + 1) % n].map(v => v.toFixed(1)).join(" ")} ${m(i + 1)}`).join("") + "Z";
  };
  const cast = (k, mood, x, y, h, o = {}) => tf(`translate(${x} ${y}) scale(${((o.flip ? -1 : 1) * h) / 252} ${h / 252}) translate(0 -164)`, k === "ich" ? F.heroG(mood, o.x) : F.castG(k, mood, o.x));
  const tint = (c, o) => rect(-400, -200, 1200, 900, c, o);
  const planks = (y, c, c2, n = 6) => rect(-100, y, 600, 200, c) + Array.from({ length: n }, (_, i) => ln(`M-100 ${y + 6 + i * i * 3 + i * 9}H500`, c2, 2.2)).join("") + ln("M60 " + (y + 6) + "v8M210 " + (y + 18) + "v13M320 " + (y + 6) + "v10M130 " + (y + 36) + "v16", c2, 2.2);
  const ship = (l, x, y, s, c = "#ff5a3c", hull) => at(x, y, s, F.shipG(l, c, hull));
  const cloud = (x, y, s, o = 1) => at(x, y, s, F.nature.cloud(o));
  /* Greywater: kantiges Stahlschiff, bewusst das einzige Schiff ohne Rundungen */
  const steamer = (x, y, s, dark = 0) =>
    at(x, y, s,
      `${ln("M-10-92V-150M-24-132H4M-10-150L70-62M-10-150L-72-62", K, 3)}` +
      vol("M-60-62H62V-92H40V-112H-34V-92H-60Z", "#9aa3b2", sh("M10-120H70V-56H10Z", 0.25), hi("M-60-92H62V-88H-60Z", 0.4)) +
      [-26, -10, 6, 22].map(a => p(`M${a}-107h10v9h-10Z`, dark ? "#ffd76a" : "#dff3ff", K, 2)).join("") +
      vol("M12-112L16-150H38L42-112Z", "#4d5666", `<path d="M10-140H46V-128H10Z" fill="#b3264a"/>` + sh("M30-152H46V-110H30Z", 0.25)) +
      vol("M-112-66L-104-62H104L122-78L98 10H-86Z", "#5f6a7c", `<path d="M-120-22H130V20H-120Z" fill="#b3264a"/>` + sh("M20-80H130V14H40Z", 0.22) + ln("M-106-44H112M-100-24H106", "#3d4656", 2.2), hi("M-110-64L-104-60H106L118-74L116-66L106-52H-104Z", 0.35), 3) +
      [-70, -46, -22, 2, 26, 50].map(a => `<circle cx="${a}" cy="-34" r="5" fill="${dark ? "#ffd76a" : "#cfe9f5"}" stroke="${K}" stroke-width="2.200"/>`).join("") +
      `<path d="M-104 8Q-60-4-10 8T110 6" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`
    );
  const gulls = (...a) => a.map(([x, y, s]) => at(x, y, s, F.nature.gull())).join("");
  const book = (x, y, s, right = "") =>
    at(x, y, s,
      `<path d="M-128 60L-108-46H112L134 60Q4 84-128 60Z" fill="#2a0f2e" opacity=".3" transform="translate(4 10)"/>` +
      vol("M-126 54L-108-48Q-54-60 0-46Q56-60 110-48L130 54Q64 42 2 60Q-62 42-126 54Z", "#8a3b1e", "", "", 3.4) +
      vol("M-116 46L-100-50Q-50-62 0-46V52Q-60 34-116 46Z", "#fff3d0", sh("M-26-60H4V60H-30Q-14 0-26-60Z", 0.12) + ln("M-86-34Q-54-40-22-32M-89-20Q-56-26-20-18M-92-6Q-58-12-20-4M-95 8Q-60 2-20 10M-98 22Q-78 18-58 18", "#7a5a40", 2.4)) +
      vol("M0-46Q52-62 102-50L120 46Q62 34 0 52Z", "#fff3d0", sh("M-4-60H22Q12 0 24 60H-4Z", 0.1) + right) +
      ln("M0-46V52", K, 2.4)
    );
  const lantern = (x, y, s, c = "#fff3a0", f = "#ff8a1e") =>
    at(x, y, s, ln("M-10-44Q0-62 10-44", K, 3.4) + p("M-16-44H16V-36H-16Z", "#33415f") + vol("M-13-36H13L17 0H-17Z", c, `<path d="M0-30C8-20 7-6 0-5C-7-6-8-20 0-30Z" fill="${f}"/>`) + p("M-20 0H20V8H-20Z", "#33415f"));
  const lighthouse = (x, y, s, c = "#e8372c") =>
    at(x, y, s,
      vol("M-22 0L-15-104H15L22 0Z", "#fff6e2", `<path d="M-30-22H30V-44H-30ZM-30-66H30V-88H-30Z" fill="${c}"/>` + sh("M4-110H30V4H7Z", 0.2)) + p("M-22-104H22V-112H-22Z", "#33415f") + vol("M-13-112H13V-134H-13Z", "#fff3a0", "", "") + ln("M-5-112V-134M5-112V-134", K, 2) + vol("M-18-134Q0-158 18-134Z", c, sh("M4-160H22V-130H4Z", 0.2)) + p(el(0, -152, 3.5), "#ffd12e", K, 2) + p("M-7 0V-14Q0-21 7-14V0Z", "#7a3f18", K, 2.2)
    );
  const cliff = (d, c, l, in2 = "") => vol(d, c, in2 + "", `<path d="${d}" fill="none" stroke="${l}" stroke-width="9" transform="translate(2 4)" opacity=".7"/>`, 3);
  /* Jakobsmuschel: Fächer mit gewelltem Rand, unten das Schloss */
  const shell = (x, y, s, c = "#ffa48a") => at(x, y, s, p("M-13 24L-9 13H9L13 24Q0 29-13 24Z", F.shade(c, -0.12), K, 2.4) + vol("M-7 20Q-24 10-27-3Q-29-12-21-14Q-20-23-11-22Q-7-30 0-28Q7-30 11-22Q20-23 21-14Q29-12 27-3Q24 10 7 20Q0 23-7 20Z", c, sh("M4-32H34V28H6Q20 0 4-32Z", 0.17), hi("M-22-3Q-21-12-13-16Q-17-4-12 8Z", 0.5)) + ln("M-4 18L-18-8M-2 18L-9-17M0 19V-21M2 18L9-17M4 18L18-8", F.shade(c, -0.42), 1.9));
  const reel = (x, y, r, c = "#33415f") => p(el(x, y, r), c, K, 2.6) + [0, 120, 240].map(a => tf(`rotate(${a} ${x} ${y})`, p(el(x, y - r * 0.52, r * 0.24), "#fff6e2", K, 1.8))).join("") + p(el(x, y, r * 0.16), "#ffd12e", K, 1.6);
  const arcs = (x, y, c, n = 3, r = 16, w = 3.4, dir = 1) => Array.from({ length: n }, (_, i) => ln(`M${x} ${y - r * (i + 1)}a${r * (i + 1)} ${r * (i + 1)} 0 0 ${dir > 0 ? 1 : 0} 0 ${2 * r * (i + 1)}`, c, w - i * 0.5)).join("");

  /* Archiv der Stimmen: Halle mit leuchtenden Muscheln, davor die Figuren */
  const halle = who => {
      const r = F.rng(F.hash("archiv"));
      const glim = ["#ffe28a", "#ffb0c8", "#9af0ea", "#c8b0ff"];
      return (
        bg("#2a1a5e") + `<path d="M-40-40H430V300H-40Z" fill="#33206e"/><path d="M40 300Q30 20 195-6Q360 20 350 300Z" fill="#40298a"/><path d="M96 300Q90 60 195 40Q300 60 294 300Z" fill="#5a3cb0"/>` + glow(195, 128, 110, "#ffe28a", 0.14) +
        [0, 1, 2, 3, 4].map(j => [-1, 1].map(s => {
          const y = 36 + j * 44,
            a = s < 0 ? -20 : 252 + 0,
            inner = 60 + j * 7;
          return Array.from({ length: 4 }, (_, i) => {
            const x = 195 + s * (194 - i * (32 - j * 0.5) - 4);
            return Math.abs(x - 195) < inner + 8 ? "" : `<circle cx="${x.toFixed(0)}" cy="${y - 13}" r="17" fill="${glim[Math.floor(r() * 4)]}" opacity=".2"/>` + shell(+x.toFixed(0), y - 12, 0.46, glim[(i + j) % 4]);
          }).join("") + p(`M${195 + s * 200} ${y}H${195 + s * (inner + 4)}l${s * 6} 9H${195 + s * 200}Z`, "#7a5fd0", K, 2.4);
        }).join("")).join("") +
        `<path d="M-40 300V250Q90 226 195 228Q300 226 430 250V300Z" fill="#221452" stroke="${K}" stroke-width="3"/>` + `<path d="M150 300Q170 250 184 228H206Q220 250 240 300Z" fill="#ffe28a" opacity=".35"/>` + Array.from({ length: 22 }, () => `<circle cx="${(110 + r() * 170).toFixed(0)}" cy="${(40 + r() * 170).toFixed(0)}" r="${(1 + r() * 2).toFixed(1)}" fill="#fff3c0" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`).join("") + who
      );
    };
  const PIC = {
    /* Morgen im Hafen: das geerbte Boot, Tomás wartet auf dem Steg */
    kai: () =>
      bg("#ffd98f") + bands([40, 84, 124], ["#5fc4e8", "#a5e2ea", "#ffe9b0"]) + `<circle cx="96" cy="128" r="46" fill="#fff" opacity=".35"/><circle cx="96" cy="128" r="30" fill="#fff6c8"/>` + cloud(300, 40, 0.9) + cloud(170, 74, 0.6, 0.9) +
      `<path d="M150 150Q190 112 238 128Q280 96 330 118Q370 108 420 130V170H150Z" fill="#6fbf9a"/><path d="M150 150Q190 112 238 128Q280 96 330 118Q370 108 420 130" stroke="${K}" stroke-width="2.600" fill="none"/>` +
      at(262, 152, 0.78, F.landmark("A1.1")) + at(350, 152, 0.62, F.nature.house(2)) +
      waves(156, 5, 46, "#2fb4cc", "#d9fbf4") + glint(96, 166, 50, "#fff6c8", 5) + waves(196, 7, 62, "#1f9dbb", "#a9f0ee", { dx: 20 }) +
      ship(0, 132, 214, 1.32) + waves(226, 7, 70, "#1788a8", "#8fe4e8", { dx: -10 }) + gulls([60, 60, 0.7], [206, 44, 0.55]) +
      tf("translate(238 214)", ln("M8 12V70M92 14V70M150 14V70", K, 13) + ln("M8 12V70M92 14V70M150 14V70", "#8a4a20", 7) + p("M-14-2H200V14H-14Z", "#d08a4a", K, 3) + ln("M22-2V14M58-2V14M94-2V14M130-2V14", K, 2.2)) + cast("tomas", "happy", 318, 216, 172, { flip: 1 }) + p("M250 212V190H262V212Z", "#5a2b12") + ln("M256 196Q214 236 176 200", "#e9d3a6", 3.4),
    /* So erzählt man es sich: Marlens Boot im Sturm */
    sturm: () =>
      bg("#1f2b4d") + bands([34, 78, 126], ["#141c38", "#1d2950", "#2c3c6c"]) + `<path d="M250-10L222 58L246 54L206 132L286 40L258 46L290-10Z" fill="#fff6c0"/><path d="M250-10L222 58L246 54L206 132" stroke="#fff" stroke-width="3" fill="none"/>` + glow(240, 60, 120, "#a9c4ff", 0.09) +
      [[40, 30, 1.6], [150, 8, 1.8], [330, 22, 1.7]].map(([x, y, s]) => tf(`translate(${x} ${y}) scale(${s})`, `<path d="M-46 8C-62 6-60-14-44-14C-44-34-14-40-6-24C6-36 32-28 28-12C46-14 52 6 36 8Z" fill="#3a4672"/><path d="M-46 8C-58 6-58-4-50-8C-44 2-20 2-8-4C4 4 30 2 42-6C48 0 44 8 36 8Z" fill="#2a3458"/>`)).join("") +
      waves(168, 40, 150, "#34507e", "#8fb0dc", { dx: 30 }) + tf("rotate(-17 176 180)", glow(150, 150, 60, "#ffd76a", 0.2) + ship(2, 180, 186, 0.92, "#18a79b") + p(el(148, 152, 5), "#fff3a0", K, 2)) + waves(214, 52, 190, "#26406c", "#c9dcf6", { dx: -40, w: 3.4 }) + `<path d="M96 170q8-16 22-14M302 176q8-18 24-14M116 184q6-8 14-8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>` + waves(262, 34, 160, "#182b50", "#7f9fd0", { dx: 10, w: 3 }) +
      `<path d="${Array.from({ length: 46 }, (_, i) => `M${(i * 53) % 420} ${(i * 37) % 250}l-9 22`).join("")}" stroke="#dbe8ff" stroke-width="1.800" opacity=".45" stroke-linecap="round"/>`,
    /* Das Logbuch mit den herausgerissenen Seiten */
    logbuch: () =>
      bg("#6b3a1c") + planks(-30, "#7d4522", "#552a12", 9) + glow(326, 62, 150, "#ffb84a", 0.13) + book(178, 158, 1.24, `<path d="M0-46Q14-50 24-52L18-30L28-14L17 4L27 22L20 48L0 52Z" fill="#f2dfae" stroke="${K}" stroke-width="2"/><path d="M34-54Q70-60 102-50L120 46Q74 38 36 42L42 22L33 2L42-18L32-34Z" fill="#8a3b1e"/><path d="M36-52Q70-58 100-49L117 43Q74 36 40 40L45 22L36 2L45-18L35-34Z" fill="#a5552c"/>`) +
      at(66, 60, 1.05, vol(el(0, 0, 34), "url(#gGold)", sh("M6-40H40V40H-6Q34 10 6-40Z", 0.2)) + p(el(0, 0, 25), "#fffbe8", K, 2.6) + tf("rotate(-90)", p("M0-20L8 0L0 20L-8 0Z", "#33415f", K, 2) + p("M0-20L8 0H-8Z", "#ff4f3c", K, 2)) + p(el(0, 0, 3), "#ffd12e", K, 1.6)) + lantern(330, 96, 1.35) + at(300, 246, 1, tf("rotate(-24)", p("M-60-4H40L56 0L40 4H-60Z", "#ffc524", K, 2.4) + p("M40-4L56 0L40 4Z", "#ffe9c8", K, 2) + p("M-60-4h-10v8h10Z", "#ff7a7a", K, 2))),
    /* Ziel erreicht: zu zweit am Ankerplatz */
    ziel: () =>
      bg("#ff9d5c") + bands([36, 84, 130], ["#7a4a9a", "#d8627a", "#ff9466"]) + `<circle cx="206" cy="150" r="70" fill="#fff" opacity=".18"/><circle cx="206" cy="150" r="46" fill="#ffe680"/>` + cloud(60, 60, 0.9, 0.55) + cloud(334, 40, 1, 0.5) +
      waves(158, 5, 50, "#b04a7a", "#ffd0a0") + glint(206, 168, 80, "#ffe9a0", 6) + ship(3, 292, 178, 0.92) + waves(200, 8, 70, "#7a3672", "#f59a8a", { dx: 24 }) +
      cliff("M-20 290V214Q60 198 150 212Q220 220 262 252L280 290Z", "#4f8a4a", "#b9e07a", sh("M-20 236Q120 226 280 270V300H-20Z", 0.25)) + cast("tomas", "happy", 62, 222, 150) + cast("ich", "happy", 148, 226, 146, { flip: 1 }) + tint("#7a2a5a", 0.12),
    /* Epilog: alle Schiffe kommen in den Hafen */
    heimkehr: () =>
      bg("#bff0ff") + bands([44, 96], ["#3fb4ee", "#7fd4f4"]) + cloud(70, 40, 1) + cloud(300, 58, 1.2) + `<path d="M-20 150Q40 116 110 134Q170 120 220 140H410V160H-20Z" fill="#79c98a"/><path d="M-20 150Q40 116 110 134Q170 120 220 140H410" stroke="${K}" stroke-width="2.600" fill="none"/>` + lighthouse(62, 140, 0.62) + at(196, 144, 0.6, F.landmark("A1.2")) +
      waves(156, 5, 44, "#35bcd4", "#dffcf4") + ship(1, 250, 170, 0.62, "#ffb01e") + ship(2, 336, 178, 0.7, "#2fa84f") + waves(188, 6, 60, "#22a5c4", "#b5f3ee", { dx: 14 }) + ship(4, 108, 222, 0.98) + waves(232, 8, 70, "#178bac", "#8fe4e8") +
      [["#ff4f3c", 14, 20], ["#ffd12e", 50, 34], ["#5fce2e", 88, 42], ["#25b7ff", 128, 44], ["#ff7ab0", 168, 40], ["#ffd12e", 206, 30], ["#ff4f3c", 242, 16]].map(([c, x, y]) => p(`M${x + 130} ${y - 8}l16 1l-9 18Z`, c, K, 2)).join("") + `<path d="M130 4Q256 72 400-6" stroke="${K}" stroke-width="2.600" fill="none"/>` + cast("tomas", "happy", 316, 284, 176, { flip: 1, x: { pose: "wave", prop: "" } }) + gulls([210, 90, 0.7], [246, 76, 0.5]),
    /* Die leere letzte Seite */
    seite: () =>
      bg("#7d4522") + planks(-30, "#8a4f28", "#5f3014", 9) + `<path d="M-40-60L250-60L420 200V330H190Z" fill="#ffe9a0" opacity=".28"/><path d="M60-60L130-60L420 330H300Z" fill="#fff6d0" opacity=".25"/>` + book(196, 150, 1.36, ln("M20-32Q56-42 90-34", "#d9c49a", 2) + ln("M21-16Q58-26 93-18M22 0Q60-10 96-2M23 16Q62 6 99 14M24 32Q64 22 102 30", "#eadbb4", 2)) + tf("translate(322 128) rotate(14)", vol("M0 0C-8-34 10-78 46-96C44-56 32-20 0 0Z", "#fff", sh("M0 0C14-30 34-60 46-96L56-40Z", 0.14) + ln("M4-14L14-20M8-30L20-38M14-46L28-54", "#c9d3e6", 2)) + ln("M-9 18L26-58", K, 2.8)) + at(46, 226, 1, vol("M-20 0V-22Q-20-30-10-30V-36H10V-30Q20-30 20-22V0Z", "#2b3a5e", sh("M6-40H24V4H6Z", 0.25), hi("M-15-4V-22H-10V-4Z", 0.5))) + shell(52, 60, 0.9),
    /* Hanks Schublade */
    schublade: () =>
      bg("#c98a52") + rect(-100, -40, 600, 130, "#a8d3cf") + ln("M-40 90H440", K, 3) + [30, 110, 190, 270, 350].map(x => ln(`M${x}-20V88`, "#7fb5b2", 3)).join("") + at(320, 60, 1, p("M-34-40H34V30H-34Z", "#fff6e2") + ln("M-24-26H24M-24-12H24M-24 2H12", "#b9a27a", 3)) + at(200, 40, 1, [[-46, "#ffd12e"], [-24, "#cfd6e4"], [0, "#ffd12e"], [22, "#e39a58"], [46, "#cfd6e4"]].map(([x, c]) => ln(`M${x}-26V-14`, K, 3) + p(el(x, -6, 7), "none", c, 4) + ln(`M${x} 1V20M${x} 12h6M${x} 19h6`, c, 4)).join("") + ln("M-60-26H60", K, 5)) +
      vol("M-20 118H410V300H-20Z", "#9a5a2c", sh("M-20 118H410V134H-20Z", 0.25) + ln("M-20 176H60M330 170H410M20 230H80", "#7a4320", 2.4)) + p("M-20 96H410V120H-20Z", "#c77f42", K, 3.2) + vol("M70 150H322V262H70Z", "#3d2010", "") +
      vol("M52 196H340L352 268H40Z", "#b8703a", sh("M52 196H340V206H52Z", 0.25) + ln("M60 250H334", "#8a4a20", 2.4)) + `<path d="M84 160H308L322 196H70Z" fill="#5a3018" stroke="${K}" stroke-width="2.600"/>` + tf("translate(196 178) rotate(-7)", p("M-52-22L50-26L56 16L-48 20Z", "#fff3d0", K, 2.6) + ln("M-40-12L38-16M-40-2L42-6M-38 8L16 6", "#7a5a40", 2.6) + `<path d="M50-26L42-16L52-8L43 0L53 8L56 16L62 0Z" fill="#5a3018"/>`) + p(el(196, 230, 11), "url(#gGold)", K, 2.6) + glow(196, 176, 90, "#ffe9a0", 0.1) + cast("A1.1", "sad", 352, 330, 330, { flip: 1, x: { prop: "", armL: "down", pose: "down" } }),
    /* Adas Leuchtturm und das Licht im Westen */
    licht: () =>
      bg("#1a2a5e") + bands([50, 104], ["#111a44", "#18245a"]) + stars("licht", 44, 150) + `<circle cx="330" cy="46" r="20" fill="#fff6d0"/><circle cx="338" cy="42" r="17" fill="#111a44"/>` + waves(168, 4, 44, "#21407c", "#6f9fdc") + glow(44, 158, 46, "#ffe680", 0.22) + `<path d="M44 134L47.500 154L66 158L47.500 162L44 182L40.500 162L22 158L40.500 154Z" fill="#fff6c0"/>` + glint(44, 174, 26, "#ffe9a0", 5) + `<path d="M268 60L-60 96V170Z" fill="#fff3a0" opacity=".2"/><path d="M268 60L-60 116V150Z" fill="#fff3a0" opacity=".22"/>` + waves(206, 7, 64, "#1a3268", "#4f7fc0", { dx: 20 }) +
      cliff("M176 300L190 226L224 198L262 186L330 190L420 178V300Z", "#6d6796", "#b9b4e6", sh("M250 180H420V300H270Z", 0.3)) + lighthouse(282, 192, 1.02) + glow(282, 66, 60, "#fff3a0", 0.24) + cast("A1.4", "calm", 356, 190, 112, { flip: 1 }) + glow(328, 142, 26, "#ffd76a", 0.2),
    /* Das graue Schiff im Dunst */
    grau: () =>
      bg("#a9b8c6") + bands([52, 104], ["#7c8ea2", "#93a4b5"]) + `<circle cx="70" cy="62" r="22" fill="#e9eef2" opacity=".7"/>` + steamer(232, 178, 1.36) + `<path d="M284-30C330-60 350 0 300 6C340 20 420-10 440 30C400 60 320 30 292 0Z" fill="#5b6677"/>` + `<path d="M-40 150Q60 128 160 152T420 146V190H-40Z" fill="#c9d4dc" opacity=".75"/>` + waves(192, 7, 60, "#5d7a90", "#c9dbe6") + ship(0, 62, 214, 0.52) + waves(222, 10, 76, "#48657c", "#a9c3d4", { dx: 20 }) + `<path d="M-40 250Q80 224 190 246T430 236V300H-40Z" fill="#dbe4ea" opacity=".6"/>`,
    /* Wanda lauscht der Muschel unter dem Tisch */
    muschel: () =>
      bg("#4a2f5e") + rect(-60, -30, 520, 330, "#5a3a70") + [20, 100, 180, 260, 340].map(x => ln(`M${x}-30V300`, "#4a2f5e", 3)).join("") + at(312, 50, 1, p("M-48-40H48V44H-48Z", "#7a4a26") + p("M-40-32H40V36H-40Z", "#1d2c5c", K, 2.4) + `<circle cx="14" cy="-8" r="11" fill="#fff6d0"/>` + ln("M0-32V36M-40 2H40", "#7a4a26", 5)) +
      glow(196, 128, 130, "#ff9ac0", 0.1) + shell(212, 92, 1.25) + cast("A2.3", "happy", 128, 392, 420, { x: { prop: "", pose: "fist", armL: "down", look: "smirk" } }) + arcs(256, 92, "#ffd0e0", 3, 18, 4) + `<path d="M318 104q9-14 18 0t18 0M314 128q6-9 12 0t12 0" stroke="#ffd0e0" stroke-width="3.400" fill="none" stroke-linecap="round"/>` + vol("M-20 238H410V300H-20Z", "#9a5a2c", sh("M-20 238H410V248H-20Z", 0.25)) + [[54, "#fff"], [96, "#f4eef8"], [340, "#fff"]].map(([x, c]) => vol(`M${x - 26} 244Q${x - 22} 206 ${x} 204Q${x + 24} 206 ${x + 26} 244Z`, c, sh(`M${x + 4} 200H${x + 30}V250H${x + 4}Z`, 0.16))).join(""),
    /* Altes Foto: zwei Freundinnen in einem Boot */
    freundinnen: () => {
      const id = "fr" + uid();
      return bg("#8a5a34") + planks(-20, "#9a673c", "#7a4a26", 9) + tf("rotate(-3 195 134)", `<path d="M44 14H352V262H44Z" fill="#2a0f2e" opacity=".3"/>` + p("M38 6H346V254H38Z", "#fffaf0", K, 3.2) + `<clipPath id="${id}"><path d="M52 20H332V214H52Z"/></clipPath><g clip-path="url(#${id})">` + bg("#ffe2a8") + bands([60, 104], ["#8fd8e8", "#c4ecdc"]) + `<circle cx="282" cy="62" r="22" fill="#fff6c8"/>` + waves(136, 4, 40, "#5fb8bc", "#eafcf0") + cast("marlen-jung", "happy", 146, 262, 224, { x: { prop: "", pose: "wave", armL: "hip", old: 0 } }) + cast("crane-jung", "happy", 236, 264, 226, { flip: 1, x: { av: { s: 0, h: 5, hc: 0, g: 0, b: 0, e: 0 }, old: 0, prop: "", cape: "", fit: "ringel", shirt: "#b3264a", scarf: "", pose: "hip", armL: "ease", look: "" } }) + vol("M40 184Q192 212 344 180L320 260H62Z", "#c97b3c", ln("M44 204Q192 230 340 200", "#8a4a20", 3) + sh("M200 180H350V262H220Z", 0.2), `<path d="M40 184Q192 212 344 180V190Q192 222 40 194Z" fill="#ffd12e"/>`, 3.2) + tint("#c98a3a", 0.16) + "</g>" + p("M52 20H332V214H52Z", "none", K, 2.4) + ln("M96 234q8-10 14 0t14-2t16 0M160 234q6-10 12 0t14 0t16-2M224 234h20", "#6b4a3a", 2.6)) + tf("translate(192 8) rotate(4)", p("M-26-9H26V9H-26Z", "#ffe9a0", "none") + ln("M-26-9V9M26-9V9", "#d9b860", 1.6)) + shell(364, 238, 0.6);
    },
    /* Die Nacht ohne Sturm: spiegelglattes Meer, leeres Boot */
    stille: () =>
      bg("#2f4f86") + bands([46, 98], ["#1a2c5e", "#24407a"]) + stars("stille", 60, 140) + `<circle cx="262" cy="64" r="44" fill="#fff" opacity=".1"/><circle cx="262" cy="64" r="28" fill="#fff6d0"/><circle cx="254" cy="58" r="5" fill="#eadfae"/><circle cx="270" cy="72" r="7" fill="#eadfae"/>` + `<path d="M-20 160Q30 142 90 156Q120 150 150 160Z" fill="#16244a"/>` + rect(-60, 158, 520, 160, "#24487e") + ln("M-60 158H460", "#7fa9dc", 2.4) + glint(262, 170, 56, "#fff6d0", 10) + ship(1, 136, 206, 0.98, "#18a79b") + `<g opacity=".28" transform="translate(136 214) scale(.98 -.7)">${F.shipG(1, "#18a79b")}</g>` + ln("M66 224H112M160 232H214M40 244H86M210 214H246", "#8fb8e6", 2.6),
    /* Tauchgang am Wrack: die Löcher kommen von innen */
    wrack: () =>
      bg("#0f5f7e") + bands([40, 92, 150], ["#3fb8c8", "#2795ae", "#1a7a98"]) + `<path d="M60-20H120L60 300H-60ZM180-20H220L230 300H150ZM290-20H350L460 300H340Z" fill="#d9fff6" opacity=".12"/>` + `<path d="M-20 250Q60 214 150 236Q250 212 410 244V300H-20Z" fill="#0a4a64"/>` +
      tf("rotate(-9 230 190)", vol("M96 132L118 146Q220 168 326 138L356 112L336 208Q326 236 292 238H168Q126 236 96 132Z", "#8a5a3a", ln("M104 158Q220 190 350 152M112 184Q220 214 342 178M128 210Q220 232 332 204", "#5a3520", 2.8) + sh("M230 120H370V250H250Z", 0.25), `<path d="M96 132L118 146Q220 168 326 138L356 112V124L326 150Q220 180 116 158Z" fill="#3fae9a"/>`, 3.2) + ln("M206 160V54M206 82H262", K, 9) + ln("M206 160V54M206 82H262", "#8a5a3a", 4.6) + p("M212 88Q250 96 256 128Q236 118 224 132Q222 112 212 120Z", "#cfe6d8", K, 2.4) + [[178, 194, 17], [246, 204, 13], [296, 186, 11]].map(([x, y, r]) => p(`M${x - r} ${y}l${r * 0.5}-${r * 0.5}l${-r * 0.1}-${r * 0.7}l${r * 0.6} ${r * 0.4}l${r * 0.6}-${r * 0.5}l${r * 0.1} ${r * 0.8}l${r * 0.6} ${r * 0.2}l-${r * 0.5} ${r * 0.6}l${r * 0.1} ${r * 0.6}l-${r * 0.8}-${r * 0.2}l-${r * 0.5} ${r * 0.5}l-${r * 0.2}-${r * 0.7}Z`, "#071f2e", K, 2.4) + ln(`M${x - r - 7} ${y - 4}l7 3M${x + r + 7} ${y - 4}l-6 4M${x - 3} ${y + r + 7}l1-7`, "#e3b078", 3.4)).join("") + p(el(212, 172, 13), "#ffd12e", K, 2.8) + p(el(212, 172, 8.5), "#c8f6ff", K, 2.2) + ln("M207 173L213 166M211 176L217 169", "#fff", 2.2)) +
      `<path d="M118 190L196 146V214Z" fill="#fff6c0" opacity=".32"/>` + cast("B1.4", "calm", 72, 246, 172, { x: { hat: 16, legs: "stride" } }) + glow(212, 178, 34, "#fff3a0", 0.2) + [[150, 60, 5], [142, 42, 3.5], [158, 30, 6], [330, 80, 4], [338, 62, 6], [100, 84, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#dffcff" fill-opacity=".35" stroke="#dffcff" stroke-width="1.800"/>`).join("") + [[342, 60, 1], [366, 76, 0.8], [318, 40, 0.7]].map(([x, y, s]) => at(x, y, s, p("M-12 0Q-2-10 10 0Q-2 10-12 0ZM8 0L18-7V7Z", "#ffb01e", K, 2) + p(el(-6, -1, 1.4), K, "none"))).join("") + [[20, "#e8406a"], [366, "#ff8a5a"], [340, "#e8406a"]].map(([x, c]) => ln(`M${x} 262V222M${x} 244L${x - 13} 226M${x} 236L${x + 12} 216`, K, 9) + ln(`M${x} 262V222M${x} 244L${x - 13} 226M${x} 236L${x + 12} 216`, c, 4.8)).join(""),
    /* Funkraum bei Nacht */
    funk: () =>
      bg("#2c2f5a") + rect(-60, -30, 520, 330, "#343868") + at(76, 74, 1, p("M-56-54H56V54H-56Z", "#7a4a26") + p("M-47-45H47V45H-47Z", "#141d48", K, 2.4) + [[-30, -26], [-8, -34], [20, -20], [34, -36], [-36, 0], [8, -4]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600" fill="#fff"/>`).join("") + ln("M12 45L22-14L32 45M14 28H30M17 10H27", "#6f7fc0", 2.6) + `<circle cx="22" cy="-17" r="4" fill="#ff5a3c"/>` + ln("M0-45V45", "#7a4a26", 5)) +
      vol("M158 56H352V196H158Z", "#4f6a5e", sh("M290 50H360V200H290Z", 0.2), hi("M162 60H348V66H162Z", 0.3), 3.2) + p("M174 72H282V128H174Z", "#0c2a22", K, 2.6) + `<path d="M180 102h10l3-16 5 30 4-14h6l3-16 5 30 4-14h6l3-16 5 30 4-14h5q10-34 20 0t14 0" stroke="#7dffb0" stroke-width="2.800" fill="none" stroke-linejoin="round"/>` + reel(316, 88, 20) + reel(316, 142, 20) + ln("M336 88V142", "#2a1a14", 3) + [184, 212, 240, 268].map((x, i) => p(el(x, 156, 9), i % 2 ? "#ffd12e" : "#fff6e2", K, 2.4) + ln(`M${x} 156l${i % 2 ? 5 : -4}-6`, K, 2.2)).join("") + [186, 200, 214, 228, 242, 256, 270].map((x, i) => `<circle cx="${x}" cy="180" r="3.600" fill="${i < 3 ? "#ff5a3c" : i === 3 ? "#ffd12e" : "#7dffb0"}" stroke="${K}" stroke-width="1.600"/>`).join("") + glow(228, 100, 110, "#7dffb0", 0.06) +
      vol("M-20 206H410V300H-20Z", "#9a5a2c", sh("M-20 206H410V216H-20Z", 0.25) + ln("M20 244H160M220 256H400", "#7a4320", 2.4)) + tf("translate(330 206)", ln("M0 0V-18Q0-28-14-34", K, 5) + vol(el(-22, -37, 11, 9), "#b9c4d6", sh(el(-18, -34, 8, 7), 0.2))) + cast("B1.5", "happy", 88, 372, 330, { x: { prop: "", pose: "hold" } }) + at(196, 226, 1, p("M-24 0L20-6L26 14L-18 20Z", "#fff6e2", K, 2.2) + ln("M-14 6h4M-6 5h4M2 4h4M8 4h12", K, 2.6)),
    /* Ratssaal: die Karte mit dem dekorativen Wal */
    wal: () =>
      bg("#8a3b3f") + [-10, 50, 110, 170, 230, 290, 350].map(x => rect(x, -30, 30, 330, "#7a3236")).join("") + vol("M34 10H356V196H34Z", "#c98a3a", sh("M34 182H356V196H34Z", 0.25), hi("M34 10H356V16H34Z", 0.5), 3.4) + p("M48 24H342V182H48Z", "#9fdcd8", K, 2.6) + ln("M121 24V182M195 24V182M268 24V182M48 76H342M48 130H342", "#83c6c4", 2) +
      [[286, 62, 22, 14, "#ffcb52"], [316, 98, 16, 12, "#79cf3f"], [274, 118, 20, 13, "#f7d77a"], [310, 152, 24, 13, "#b5b544"], [246, 82, 12, 9, "#79cf3f"], [244, 158, 14, 9, "#ffcb52"]].map(([x, y, a, b, c], i) => p(isle("A1." + (i + 1), x, y, a, b), c, K, 2.2)).join("") + `<path d="M58 34H214V172H58Z" fill="#aee6e0"/>` + ln("M214 34V172", "#8fd0cc", 2) + at(138, 128, 1.42, F.sea.whale()) +
      vol("M-20 226H410V300H-20Z", "#6b2f1c", sh("M-20 226H410V236H-20Z", 0.3)) + cast("B2.2", "calm", 330, 312, 214, { flip: 1, x: { prop: "", pose: "point" } }) + at(74, 226, 1, p("M-10-22H10V0H-10Z", "#d9c49a", K, 2.4) + ln("M-4-22L-16-52M2-22L6-56M6-22L20-46", "#c97b3c", 4) + p("M-20-54l8-4 2 12-6 1ZM2-58l8-1 0 12-7 0ZM17-48l7 4-4 9-6-4Z", "#4aa8e0", K, 1.8)),
    /* Titelseite von damals */
    zeitung: () =>
      bg("#4a3a36") + planks(-30, "#5c4842", "#43342f", 9) + tf("rotate(-5 190 140)", `<path d="M56 8H344V290H56Z" fill="#1a0d10" opacity=".35"/>` + p("M46-2H336V292H46Z", "#f3ead6", K, 3.2) + `<text x="191" y="34" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="29" fill="#2a1a14">The Meridian Post</text>` + ln("M60 44H322M60 48H322", "#2a1a14", 1.8) + `<text x="191" y="80" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="30" fill="#2a1a14">LOST AT SEA</text>` + p("M60 94H204V214H60Z", "#c9c0b0", K, 2.4) + `<clipPath id="zt"><path d="M61 95H203V213H61Z"/></clipPath><g clip-path="url(#zt)">${rect(61, 95, 142, 60, "#ddd6c8")}${waves(156, 5, 36, "#a39a8c", "#efe9dc")}${ship(1, 132, 184, 0.74, "#8f877a", "#7c7468")}${waves(190, 6, 44, "#857c70", "#d9d1c2", { dx: 12 })}</g>` + [102, 114, 126, 138, 150, 162, 174, 186, 198, 210].map((y, i) => ln(`M218 ${y}H${i === 5 ? 280 : 322}`, "#8a7c6c", 3)).join("") + [232, 244, 256, 268].map(y => ln(`M60 ${y}H180M196 ${y}H322`, "#8a7c6c", 3)).join("")) + tf("translate(318 214) rotate(12)", p("M-62-40H50V46H-62Z", "#fff", K, 2.8) + ln("M-50-26H-6M-50-12H36M-50 2H36", "#9aa3b2", 3) + `<path d="M-46 28c10-18 14 8 22-6s10 10 20-4 16 6 34-6" stroke="#2b3a8f" stroke-width="3" fill="none" stroke-linecap="round"/>` + p(el(30, -24, 11), "none", "#b3264a", 3)),
    /* Die Anhörung */
    rat: () =>
      bg("#d9b98a") + rect(-60, -30, 520, 200, "#e6cda2") + [40, 150, 260, 370].map(x => vol(`M${x - 13} 172V-10H${x + 13}V172Z`, "#fff6e2", sh(`M${x + 3}-10H${x + 14}V172H${x + 3}Z`, 0.16) + ln(`M${x - 5}-10V172M${x + 2}-10V172`, "#d9c49a", 2))).join("") + [95, 205, 315].map(x => p(`M${x - 24} 116V34Q${x} 2 ${x + 24} 34V116Z`, "#8fd8f0", K, 2.6) + ln(`M${x} 18V116M${x - 24} 66H${x + 24}`, "#fff6e2", 3.4)).join("") + `<path d="M71 40L119 40L190 300H60ZM181 40H229L330 300H200Z" fill="#fff" opacity=".22"/>` +
      vol("M118 128H276V196H118Z", "#8a4a20", sh("M210 128H280V200H210Z", 0.2) + ln("M134 142H180V184H134ZM214 142H260V184H214Z", "#6b3516", 2.6)) + p("M108 118H286V132H108Z", "#c77f42", K, 3) + cast("B2.2", "grim", 196, 212, 196, { x: { prop: "gavel" } }) + vol("M118 134H276V204H118Z", "#8a4a20", sh("M210 128H280V206H210Z", 0.2) + ln("M134 146H180V190H134ZM214 146H260V190H214Z", "#6b3516", 2.6)) + p("M108 122H286V136H108Z", "#c77f42", K, 3) + rect(-60, 204, 520, 120, "#a8643a") + ln("M-60 204H460", K, 3) + ln("M-60 232H460", "#8a4a20", 2.2) + cast("B2.6", "grim", 330, 264, 200, { flip: 1, x: { pose: "point", prop: "" } }) + cast("ich", "calm", 62, 268, 186, { x: { pose: "point" } }),
    /* Nebelbank, ein einziges Licht */
    nebel: () =>
      bg("#a99fd0") + bands([50, 110], ["#6f64a4", "#8c81bd"]) + [[40, 180, 70, 34], [112, 170, 96, 28], [330, 178, 110, 40], [384, 182, 76, 30]].map(([x, y, h, w]) => `<path d="M${x - w} ${y}L${x - w * 0.6} ${y - h * 0.8}Q${x} ${y - h * 1.15} ${x + w * 0.55} ${y - h * 0.8}L${x + w} ${y}Z" fill="#5d5394"/>`).join("") + `<path d="M-40 150Q60 118 170 146T430 130V210H-40Z" fill="#d5cdee" opacity=".7"/>` + waves(196, 4, 54, "#6a62a0", "#cfc7ec") + glow(196, 128, 96, "#ffe28a", 0.17) + vol("M118 188L140 196Q196 206 250 194L276 180L258 222H142Z", "#6b4a3a", ln("M124 202Q196 218 268 198", "#4a3024", 2.6) + sh("M200 180H280V226H214Z", 0.25), "", 3) + cast("C1.1", "calm", 178, 206, 148, { x: { legs: "shy", prop: "lamp" } }) + p("M130 200L146 198Q196 208 256 194L266 190L258 222H142Z", "#6b4a3a", K, 3) + `<path d="M-40 226Q50 196 150 220T430 206V320H-40Z" fill="#e4def4" opacity=".85"/><path d="M-40 250Q70 230 190 246T430 238V320H-40Z" fill="#f4f0fb" opacity=".9"/>`,
    /* Regal V.C. in der stillen Bibliothek */
    regal: () =>
      bg("#3a2560") + vol("M-20-20H410V300H-20Z", "#6b4226", sh("M-20-20H410V-6H-20Z", 0.3)) + [0, 1, 2].map(j => rect(-20, 6 + j * 92, 430, 74, "#2c180d") + p(`M-20 ${80 + j * 92}H410V${94 + j * 92}H-20Z`, "#9a6236", K, 2.6) + Array.from({ length: 9 }, (_, i) => {
        const x = 22 + i * 44,
          y = 80 + j * 92,
          mine = j === 1 && i > 2 && i < 6;
        return j === 1 && (i === 2 || i === 6) ? "" : tf(`translate(${x} ${y})`, vol("M-18-50H18V0H-18Z", mine ? "#d6348a" : ["#7a6a9a", "#5f7a8a", "#8a7a5f"][(i + j) % 3], sh("M4-52H20V2H4Z", 0.2) + (mine ? "" : `<path d="M-18-50H18V-42Q0-36-18-42Z" fill="#cfc3b0" opacity=".7"/>`), hi("M-14-44H-10V-6H-14Z", 0.3)) + p("M-11-36H11V-20H-11Z", "#fff6e2", K, 1.8) + (mine ? `<text x="0" y="-23.500" text-anchor="middle" font-size="9" textLength="17" lengthAdjust="spacingAndGlyphs" font-weight="900" fill="${K}">V.C.</text>` : ln("M-6-28H6", "#9a8a78", 2)) + p(el(0, -10, 4), "#ffd12e", K, 1.6));
      }).join("")).join("") + glow(198, 146, 118, "#ffb0d8", 0.12) + lantern(308, 165, 0.92) + glow(308, 156, 56, "#ffe28a", 0.16) + cast("C1.3", "think", 92, 362, 270, { x: { prop: "", armL: "hip", pose: "point", look: "flat" } }),
    /* Das letzte Leuchtfeuer */
    leuchtfeuer: () =>
      bg("#4a3a8a") + bands([60, 120], ["#1f1650", "#342870"]) + stars("lf", 36, 130) + `<path d="M214 92L460-40V40ZM214 92L460 170V240ZM170 92L-80-30V60ZM170 92L-80 160V230Z" fill="#fff3a0" opacity=".2"/>` + glow(192, 92, 130, "#ffe28a", 0.15) +
      [70, 314].map(x => vol(`M${x - 7} 214V-20H${x + 7}V214Z`, "#33415f", sh(`M${x + 1}-20H${x + 8}V214H${x + 1}Z`, 0.3))).join("") + p("M-20-30H410V6Q195 26-20 6Z", "#33415f", K, 3) + vol("M150 168L160 34Q192 14 224 34L234 168Z", "#ffe680", `<path d="M192 44C222 80 220 132 192 142C164 132 162 80 192 44Z" fill="#ff9a1e"/><path d="M192 80C208 100 206 132 192 136C178 132 176 100 192 80Z" fill="#fff6c0"/>`, "", 3.2) + ln("M176 28L170 168M208 28L214 168M154 100H230", K, 3) + p("M138 168H246V186H138Z", "#c98a3a", K, 3) + p("M152 186H232V230H152Z", "#8a5a2a", K, 3) + tf("translate(192 208)", p("M-30-13H30V13H-30Z", "#fff6e2", K, 2.2) + `<path d="M-22 1c6-12 8 6 14-3s8 6 13-2 9 4 16-3" stroke="#2b3a8f" stroke-width="2.600" fill="none" stroke-linecap="round"/>`) + vol("M-20 228H410V300H-20Z", "#5a4f86", sh("M-20 228H410V238H-20Z", 0.3)) + cast("C1.5", "calm", 312, 284, 222, { flip: 1, x: { prop: "", pose: "down" } }) + cast("ich", "calm", 72, 286, 206),
    /* Archiv der Stimmen */
    archiv: () => halle(cast("ich", "wow", 196, 262, 132)),
    /* Das Finale: Victoria und Marlen stehen sich nach zwölf Jahren gegenüber */
    wiedersehen: () => halle(cast("crane", "calm", 118, 268, 204, { flip: 1 }) + cast("marlen", "happy", 272, 268, 204)),
    /* Zwei Stühle: einer verstaubt, einer noch warm */
    stuehle: () => {
      const chair = (x, c, d) => tf(`translate(${x} 232)`, ln("M-28 0V-46M28 0V-46M-22-8V-46M34-8V-46", K, 8) + ln("M-28 0V-46M28 0V-46M-22-8V-46M34-8V-46", "#8a4a20", 4) + vol("M-30-128Q0-146 32-128L28-56H-26Z", c, sh("M6-146H40V-50H6Z", 0.2) + ln("M-16-122V-60M0-128V-60M17-124V-60", F.shade(c, -0.25), 2.2), hi("M-24-122H-18L-16-62H-22Z", 0.35), 3) + vol("M-36-58H38L42-42H-40Z", F.shade(c, 0.12), sh("M6-60H46V-40H6Z", 0.2), "", 3) + d);
      return bg("#33206e") + `<path d="M40 300Q30 10 195-16Q360 10 350 300Z" fill="#462d92"/>` + [[70, 60], [108, 40], [284, 44], [322, 64], [54, 104], [338, 108]].map(([x, y], i) => glow(x, y, 24, ["#ffe28a", "#9af0ea", "#ffb0c8"][i % 3], 0.12) + p(`M${x - 19} ${y + 13}h38l-5 7h-28Z`, "#7a5fd0", K, 2.2) + shell(x, y, 0.5, ["#ffe28a", "#9af0ea", "#ffb0c8"][i % 3])).join("") + `<path d="M-40 300V214Q195 196 430 214V300Z" fill="#241556" stroke="${K}" stroke-width="3"/>` + glow(272, 150, 100, "#ffc46a", 0.16) +
        chair(108, "#8f86ac", `<path d="M-34-60Q0-70 36-60L38-54Q0-62-36-54Z" fill="#dcd6e8"/>` + ln("M-28-126L-8-108M-28-114L-16-104M-28-126Q-20-116-28-108", "#e9e4f2", 1.6)) + chair(282, "#e8622e", vol("M-28-66Q0-78 30-64L34-50Q0-58-34-52Z", "#18a79b", ln("M-20-68L-24-54M-4-72L-6-56M14-70L16-56", "#fff6e2", 3))) + tf("translate(196 232)", p("M-34-44H36L30-34H-28Z", "#c77f42", K, 2.8) + ln("M0-34V0M-16 0H18", K, 8) + ln("M0-34V0M-16 0H18", "#8a4a20", 4) + vol("M-6-66H14V-50Q14-44 4-44Q-6-44-6-50Z", "#fff6e2", sh("M6-68H16V-42H6Z", 0.15)) + ln("M14-62q9 0 7 7t-8 3", K, 2.8) + ln("M0-72q-5-7 0-13t0-12M8-72q-5-7 0-13t0-12", "#fff", 2.8));
    }
  };
  F.picture = name => (PIC[name] ? `<svg class="pic" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PIC[name]()}</svg>` : "");
  F.PICTURES = Object.keys(PIC);
  /* Bild zu Karte i einer Szene, sonst "" */
  F.pictureFor = (key, i) => F.picture((((F.C.story || {}).pictures || {})[key] || [])[i]);
})(window.F);
