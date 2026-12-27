/* Fluenta – Himmel, Spielfelder und Symbole als eigener SVG-Code (E-057). Inseln, Figuren und Sachen: js/bilder.js (E-063).
   Baut auf js/art.js auf. Alles eigener SVG-Code, offline und ohne fremde Dateien. */
"use strict";
(function (F) {
  const { K, p, ln, sh, hi, el, at, vol, blobs } = F.art;
  F.INK = K;

  /* ---------- Himmel (Bäume, Häuser und Sachen: js/bilder.js) ---------- */
  const N = {
    cloud: (o = 1) => `<g opacity="${o}"><path d="M-46 8C-62 6-60-14-44-14C-44-34-14-40-6-24C6-36 32-28 28-12C46-14 52 6 36 8Z" fill="#fff"/><path d="M-46 8C-58 6-58-4-50-8C-44 2-20 2-8-4C4 4 30 2 42-6C48 0 44 8 36 8Z" fill="#b9d6ec"/></g>`,
    gull: () => `${p("M-20-6Q-10-16 0-4Q10-16 22-8Q12-8 6 3Q0 9-6 3Q-10-6-20-6Z", "#fff", K, 2.2)}${p("M-1 5l1 6 4-5Z", "#ffb02e", K, 1.6)}`
  };
  F.nature = N;
  /* Der Wal aus der Geschichte (B2.2); übrige Dinge im Wasser: js/bilder.js */
  const foamAt = r => `<ellipse cx="0" cy="3" rx="${r}" ry="${r * 0.2}" fill="#fff" opacity=".85"/>`;
  F.sea = {
    whale: () => vol("M-40 2Q-42-28-8-30Q26-30 34-8Q44-10 46-26Q38-28 36-38Q48-36 52-30Q58-38 68-38Q66-26 56-24Q56 0 34 4Z", "#3b6fb8", sh("M-42-6H60V6H-42Z", 0.18), hi("M-30-14Q-24-25-8-26Q-20-20-22-10Z", 0.4)) + `<circle cx="-24" cy="-10" r="2.600" fill="${K}"/>` + ln("M-38-3Q-28 1-18-3", K, 2) + ln("M-8-32V-42M-8-42Q-18-54-22-42M-8-42Q2-54 6-42", "#fff", 4) + foamAt(48)
  };

  /* ---------- Symbole: Stern, Kristall, Flamme und Spielfelder ---------- */
  const STAR = "M0-12L3.700-4.200L12-3.300L5.800 2.500L7.500 11L0 6.800L-7.500 11L-5.800 2.500L-12-3.300L-3.700-4.200Z";
  function star(on) {
    return on ? p(STAR, "#ffce2e", "#a8620a", 2.2) + p("M0-9L-2.600-2.600L-8-2L0 0Z", "#fff2a8", "none") : p(STAR, "#d9cbb4", "#8a7a66", 2);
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
  /* Station auf der Karte: runder Spielstein auf dem Weg. Grün mit Haken = gelernt, orange = jetzt dran, blau = offen */
  F.mapNode = (k, state, stars) => {
    const [a, b, c, rim] = { done: ["#4fd04a", "#2a9c36", "#1c7429", "#fff6dc"], part: ["#4fd04a", "#2a9c36", "#1c7429", "#fff6dc"], next: ["#ffb02e", "#f08a12", "#b9560c", "#fff6dc"], open: ["#46b4f5", "#1f8fe0", "#125a9c", "#fff6dc"], locked: ["#aab4c9", "#8792ae", "#5d6785", "#d5dbe8"] }[state];
    const sym = stars
      ? `<path d="M-11 1l8 8l15-16" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 2)"/><path d="M-11 1l8 8l15-16" stroke="#fff" stroke-width="6.400" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      : state === "locked"
        ? `<path d="M-6.500-2v-4.500a6.500 6.500 0 0 1 13 0v4.500" stroke="#fff" stroke-width="3.800" fill="none"/><rect x="-10.500" y="-3" width="21" height="15.500" rx="4" fill="#fff"/><circle cy="4" r="2.400" fill="${c}"/>`
        : `<g transform="translate(0 1) scale(1.12)">${SYM[k]()}</g>`;
    const row = stars ? [[-19, 27, 0.72], [0, 32, 0.86], [19, 27, 0.72]].map(([x, y, s], i) => at(x, y, s, star(stars > i))).join("") : "";
    return `<svg class="field" viewBox="-36 -30 72 76" aria-hidden="true"><ellipse cx="3" cy="14" rx="35" ry="27" fill="#5a3410" opacity=".3"/><path d="M-31 0v9a31 25 0 0 0 62 0v-9Z" fill="${c}"/><ellipse rx="31" ry="25" fill="${rim}"/><ellipse rx="26.500" ry="21" fill="${b}"/><ellipse cy="1.600" rx="25.500" ry="19.400" fill="${a}"/><path d="M-21-4a22 17 0 0 1 25-14" stroke="#fff" stroke-width="3.200" stroke-linecap="round" fill="none" opacity=".6"/>${sym}${row}</svg>`;
  };
  /* Wimpel der Liga */
  F.pennant = (c, s = 74) => `<svg class="burgee" width="${s}" height="${s}" viewBox="0 0 74 74" aria-hidden="true">${ln("M12 70V6", K, 8)}${ln("M12 70V6", "#c97b3c", 3.6)}${vol("M14 10Q36 4 68 26Q38 34 14 50Z", c, sh("M14 34Q40 28 70 24V54H14Z", 0.2), hi("M16 14Q34 10 52 20Q34 18 16 24Z", 0.45))}${at(31, 29, 0.85, star(1))}${p(el(12, 6, 5), "#ffd12e", K, 2.2)}</svg>`;
})(window.F);
