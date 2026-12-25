/* Fluenta – Zeichenkasten und Logo im Comicstil (E-057). Figuren: js/figures.js.
   Kräftige Farben, dunkle Kontur, Licht von links oben. Alles eigener SVG-Code, offline und ohne fremde Dateien. */
"use strict";
(function (F) {
  const K = "#3b1f14"; // Kontur
  let UID = 0;

  /* ---------- Zeichenhilfen ---------- */
  const p = (d, f, s = K, w = 2.6) =>
    `<path d="${d}" fill="${f}"${s === "none" ? "" : ` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`}/>`;
  const ln = (d, c = K, w = 2.4) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const sh = (d, o = 0.2) => `<path d="${d}" fill="#2a0f2e" opacity="${o}"/>`;
  const hi = (d, o = 0.45) => `<path d="${d}" fill="#fff" opacity="${o}"/>`;
  const el = (cx, cy, rx, ry = rx) => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  const at = (x, y, s, g) => `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
  /* Form mit Schatten- und Lichtanteil; beides bleibt innerhalb der Kontur */
  const vol = (d, f, shade = "", light = "", w = 2.6) => {
    const id = "vo" + ++UID;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${f}"/><g clip-path="url(#${id})">${shade}${light}</g>${p(d, "none", K, w)}`;
  };
  const ground = (rx, ry = rx * 0.28, o = 0.25) => `<ellipse cx="${(rx * 0.12).toFixed(1)}" cy="0" rx="${rx}" ry="${ry.toFixed(1)}" fill="#5a2a10" opacity="${o}"/>`;
  /* Mehrere Kreise zu einer Form verschmelzen (Locken, Büsche) */
  const blobs = (cs, f, w = 3) =>
    cs.map(([x, y, r]) => p(el(x, y, r), f, K, w * 2)).join("") + cs.map(([x, y, r]) => p(el(x, y, r), f, "none")).join("") + cs.map(([x, y, r]) => hi(el(x - r * 0.3, y - r * 0.35, r * 0.42, r * 0.28), 0.4)).join("");
  F.art = { K, p, ln, sh, hi, el, at, vol, ground, blobs, uid: () => ++UID };

  /* Gemeinsame Verläufe, einmal je Seite. Nicht display:none, sonst finden Safari und Chrome die Verläufe nicht. */
  const gr = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  document.body.insertAdjacentHTML(
    "afterbegin",
    `<svg class="artdefs" width="0" height="0" aria-hidden="true" focusable="false"><defs>${gr("gRock", "#b9b4d6", "#6d6796")}${gr("gWood", "#c97b3c", "#8a4a20")}${gr("gGold", "#ffe45c", "#f59a12")}${gr("gRed", "#ff6b4d", "#cf2a2a")}${gr("gSky", "#38b6ff", "#c8f4ff")}</defs></svg>`
  );

  /* ---------- Logo ----------
     Boot, dessen Segel eine Sprechblase ist. Schriftzug aus eigenen Strichen, damit er auf jedem Gerät gleich aussieht. */
  F.logoMark = () =>
    `${ln("M2 34V-46", K, 9)}${ln("M2 34V-46", "#c97b3c", 4)}${p("M2-46L26-39L2-31Z", "#ffd12e", K, 3.4)}` +
    vol("M-30-30H26Q42-30 42-14V6Q42 22 26 22H-8L-26 34L-23 21Q-44 20-44 4V-14Q-44-30-30-30Z", "#fff", `<path d="M-60 8H60V40H-60Z" fill="#ffe3c2"/>`, "", 4) +
    ln("M-9 13V-20H13M-9-4H8", "#ff4f3c", 9) +
    vol("M-46 30Q0 42 46 30L36 52Q32 58 24 58H-24Q-32 58-36 52Z", "#e8472e", sh("M-50 46Q0 56 50 44V62H-50Z", 0.25) + `<path d="M-50 33Q0 45 50 33V38Q0 50-50 38Z" fill="#fff" opacity=".9"/>`, "", 4) +
    `<path d="M-58 60Q-44 48-30 60T-2 60T26 60T58 60" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
  const LETTERS = [
    ["M9 40V9H27M9 24H22", 0, -4],
    ["M38 7V34Q38 40 43 40", 0, 3],
    ["M53 19V31Q53 40 62 40Q71 40 71 31V19M71 31V40", 0, -2],
    ["M82 29H99Q99 18 90.500 18Q82 18 82 29Q82 40 91 40Q96 40 99 36", -1, 3],
    ["M111 40V19M111 29Q112 18 120.500 18Q129 18 129 28V40", 0, -3],
    ["M143 10V33Q143 40 150 40M137 19H150", 1, 4],
    ["M176 22Q173 18 168 18Q158 18 158 29Q158 40 168 40Q176 40 176 30M176 19V40", 0, -2]
  ].map(([d, dy, r]) => [d, `translate(0 ${dy}) rotate(${r} ${d.match(/\d+/)[0]} 30)`]);
  const word = (c, w, dy = 0) => LETTERS.map(([d, t]) => `<path d="${d}" transform="translate(0 ${dy}) ${t}" stroke="${c}" stroke-width="${w}"/>`).join("");
  F.logoWord = () =>
    `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${word(K, 17, 3)}${word(K, 16)}${word("#d9641a", 8.5, 1.5)}${word("#ffc524", 7.5)}${word("#fff3b0", 2.2, -1.8)}</g>`;
  F.logo = (h = 34) =>
    `<svg class="logo" height="${h}" width="${Math.round(h * 4.05)}" viewBox="0 -4 235 58" role="img" aria-label="Fluenta"><g transform="translate(24 24) scale(.46)">${F.logoMark()}</g><g transform="translate(45 0)">${F.logoWord()}</g></svg>`;
})(window.F);
