/* Fluenta – Zeichenkasten und Figuren im Comicstil (E-057).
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

  /* ================= Figuren =================
     Erwachsene Proportionen: Kopf rund ein Viertel der Höhe, schmale Augen, kantiges Kinn.
     Kopf wird um das Kinn verkleinert, Körper gestreckt; Kinn bei y = 30, Füße bei y = 164. */
  const FACE = "M-40-24C-42-62 44-62 42-24C43-6 40 10 30 21Q18 33 1 33Q-16 33-28 21C-38 10-41-6-40-24Z";
  const FRONT = "M-43-14C-50-64-16-75 2-73C32-75 53-56 45-14";
  const hairBack = (h, c) =>
    ({
      2: () => blobs([[-42, -24, 15], [-44, -4, 12], [44, -24, 15], [46, -4, 12], [-30, -52, 16], [32, -52, 16]], c),
      3: () => vol("M-45-22C-54-74 56-74 47-22L56 46C40 62-38 62-54 46Z", c, sh("M20-70C34-20 40 30 30 62H62V-70Z", 0.2)),
      5: () => vol("M-49-22C-54-74 56-74 51-22L54 14C48 26 36 24 32 16H-30C-36 24-46 26-52 14Z", c, sh("M24-70C36-30 38 0 34 26H60V-70Z", 0.2)),
      6: () => [[50, -6, 12], [55, 12, 11], [55, 29, 10]].map(([x, y, r]) => vol(el(x, y, r, r * 0.9), c, sh(el(x + 4, y + 5, r, r * 0.8), 0.2))).join("") + p("M49 37h12l3 14q-9 6-18 0Z", c) + p("M48 35h14v5H48Z", "#ff5a3c", K, 2),
      9: () => vol("M-47-22C-52-70 54-70 49-22L46 4H-44Z", c)
    })[h]?.() || "";
  const hairFront = (h, c) => {
    const s = sh("M22-80C36-54 40-36 40-10H60V-80Z", 0.2),
      l = hi("M-34-40C-30-58-18-66-4-68C-18-58-24-50-26-38Z", 0.35);
    return (
      {
        0: () => vol(`${FRONT}C41-28 37-38 30-43C14-34-12-36-28-45C-35-38-40-28-43-14Z`, c, s, l),
        1: () => vol(`${FRONT}C41-28 38-37 30-45C14-44-4-40-16-53C-18-40-37-36-43-14Z`, c, s, l),
        2: () => blobs([[-36, -38, 12], [-24, -52, 13], [-6, -60, 14], [14, -60, 14], [30, -50, 13], [40, -36, 11], [4, -50, 10]], c),
        3: () => vol(`${FRONT}C41-30 24-38 4-56C-10-38-37-34-43-14Z`, c, s, l),
        4: () => vol(el(1, -80, 15, 14), c, sh(el(8, -74, 13, 11), 0.18), hi(el(-5, -85, 5, 3), 0.5)) + vol(`${FRONT}C40-38 22-47 2-47C-18-47-37-38-43-14Z`, c, s, l),
        5: () => vol("M-46-10C-52-66-16-76 2-74C34-76 55-58 48-10C46-24 42-32 38-36C20-28-18-28-34-37C-40-32-44-24-46-10Z", c, s, l),
        6: () => vol(`${FRONT}C40-38 24-46 6-50C-14-48-37-38-43-14Z`, c, s, l),
        7: () => p("M-41-24C-50-22-49-4-40 0C-42-8-42-16-41-24ZM43-24C52-22 51-4 42 0C44-8 44-16 43-24Z", c) + hi("M-26-38C-22-48-10-52 0-51C-10-46-18-42-20-35Z", 0.55),
        8: () => p(`${FRONT}C40-36 22-43 2-43C-18-43-37-36-43-14Z`, c, "none").replace("/>", ' opacity=".62"/>') + p("M-40-22C-42-60 42-62 42-22", "none"),
        9: () => vol(`${FRONT}L41-27C30-22-28-22-39-27Z`, c, s, l) + ln("M-18-36l-2 10M2-38v12M22-36l2 10", F.shade(c, -0.35), 2.2)
      }[h] || (() => "")
    )();
  };
  /* Kopfbedeckungen: 1–5 zum Freischalten (F.HATS), 6–15 nur für Figuren der Story */
  const hatSvg = (n, c) =>
    ({
      1: () => vol("M-46-38C-50-74 50-78 48-38Z", "#2f6fc2", sh("M16-78C34-60 40-48 38-34H60V-78Z"), hi("M-36-44C-32-60-18-68-4-69C-18-60-24-52-26-42Z", 0.4)) + p("M-46-42Q2-54 48-42V-32Q2-44-46-32Z", "#1d4488") + p("M-34-34Q2-46 38-34Q28-22 2-24Q-24-22-34-34Z", "#16305f"),
      2: () => vol("M-40-40C-42-84 44-84 42-40Z", "#ffc524", sh("M12-84C28-64 32-50 30-36H56V-84Z"), hi("M-28-46C-26-64-14-72-2-74C-14-62-18-54-18-44Z", 0.6)) + vol("M-62-26C-50-48 52-48 64-26C44-36 26-40 1-40C-24-40-42-36-62-26Z", "#ffb01e", sh("M20-50H70V-20H40Z", 0.15)),
      3: () => vol("M-52-56C-46-86 48-86 54-56L42-42H-40Z", "#fff", sh("M20-86C36-70 36-56 30-40H60V-86Z", 0.16)) + p("M-42-48Q1-58 44-48V-34Q1-45-42-34Z", "#1d3a72") + p("M-34-36Q1-48 36-36Q24-23 1-25Q-22-23-34-36Z", "#16264a") + `<circle cx="1" cy="-58" r="8" fill="#ffd12e" stroke="${K}" stroke-width="2.4"/>` + ln("M1-63v9M-3-56q4 4 8 0", K, 1.8),
      4: () => vol("M-34-40C-36-80-16-84 1-76C18-84 38-80 36-40Z", "#c08a48", sh("M10-84C26-64 28-50 26-36H48V-84Z"), hi("M-26-48C-26-66-18-72-10-72C-16-62-18-54-18-46Z", 0.35)) + p("M-35-48Q1-58 37-48V-38Q1-48-35-38Z", "#6b3516") + vol("M-64-34C-44-46 46-46 66-34C50-22 28-32 1-32C-26-32-48-22-64-34Z", "#c08a48", sh("M20-50H70V-20H30Z", 0.15)),
      5: () => vol("M-36-42L-42-82L-20-64L1-90L22-64L44-82L38-42Q1-54-36-42Z", "url(#gGold)", sh("M14-90H50V-36H20Z", 0.18), hi("M-34-48L-38-74L-28-64L-26-50Z", 0.6)) + `<g stroke="${K}" stroke-width="2.2"><circle cx="1" cy="-62" r="5.5" fill="#ff4f6e"/><circle cx="-22" cy="-57" r="4" fill="#25b7ff"/><circle cx="24" cy="-57" r="4" fill="#25b7ff"/></g>`,
      6: () => p("M42-38C60-54 72-46 62-37C76-34 68-18 52-28Z", c) + vol("M-46-30C-46-78 48-80 48-30C28-46-26-46-46-30Z", c, sh("M20-82C34-58 40-46 40-30H58V-82Z") + `<g fill="#fff" opacity=".9"><circle cx="-26" cy="-46" r="4.5"/><circle cx="-4" cy="-60" r="4.5"/><circle cx="20" cy="-52" r="4.5"/><circle cx="2" cy="-46" r="3"/><circle cx="36" cy="-42" r="3"/></g>`, hi("M-38-42C-32-58-18-66-6-67C-20-58-28-50-32-42Z", 0.5)),
      7: () => vol("M-68-46C-54-92-22-72 1-84C24-72 56-92 70-46C50-32 26-46 1-44C-24-46-48-32-68-46Z", c, sh("M22-90C40-66 46-50 40-34H76V-90Z") + `<path d="M-68-46C-54-92-22-72 1-84C24-72 56-92 70-46" fill="none" stroke="#ffd12e" stroke-width="9"/>`, "") + `<circle cx="1" cy="-60" r="8" fill="#ffd12e" stroke="${K}" stroke-width="2.4"/>` + ln("M1-65v9M-3-58q4 4 8 0", K, 1.8),
      8: () => vol("M-44-42C-46-86 48-88 46-42Z", c, sh("M16-88C34-64 38-52 36-38H58V-88Z"), hi("M-34-48C-30-66-18-73-6-74C-20-62-24-56-24-46Z", 0.45)) + vol("M-47-48Q1-62 49-48Q53-38 49-32Q1-46-47-32Q-51-38-47-48Z", "#fff6e2", `<path d="M-34-54v18M-20-56v18M-6-58v18M8-58v18M22-56v18M36-54v18" stroke="#d9c7a4" stroke-width="2.4"/>`) + p(el(1, -84, 9), "#fff6e2"),
      9: () => vol("M-32-44C-34-80 36-80 34-44Z", "#ffd97a", sh("M10-80C24-62 28-50 26-40H46V-80Z", 0.15)) + p("M-33-50Q1-60 35-50V-41Q1-51-33-41Z", c) + vol("M-66-36C-44-52 46-52 68-36C48-28 26-38 1-38C-24-38-46-28-66-36Z", "#ffd97a", sh("M22-52H72V-26H40Z", 0.14)),
      10: () => vol("M-34-40L-38-96Q1-106 40-96L36-40Z", c, sh("M12-104H50V-36H16Z", 0.22), hi("M-28-46L-31-90L-20-93L-18-48Z", 0.3)) + p("M-35-54Q1-62 37-54V-42Q1-50-35-42Z", "#ff5a3c") + p("M-56-38Q1-54 58-38Q54-28 1-36Q-52-28-56-38Z", c),
      11: () => p("M-44-46Q1-62 46-46V-38Q1-52-44-38Z", K) + vol("M-32-62Q1-72 34-62Q40-42 26-38Q10-36 1-44Q-8-36-24-38Q-38-42-32-62Z", "#7fe3f2", "", hi("M-24-60Q-8-65 0-65L-10-46Q-18-42-24-44Z", 0.7), 5),
      12: () => [[-38, -40, "#ff7ab0"], [-24, -52, "#ffd12e"], [-6, -59, "#fff"], [13, -59, "#ff7ab0"], [30, -51, "#ffd12e"], [42, -39, "#fff"]].map(([x, y, f]) => p(el(x, y - 7, 5) + el(x + 7, y - 1, 5) + el(x + 4, y + 7, 5) + el(x - 4, y + 7, 5) + el(x - 7, y - 1, 5), f, K, 2) + p(el(x, y, 3.6), "#ff9a1e", K, 1.6)).join(""),
      13: () => ln("M-44-14C-52-88 54-88 46-14", K, 13) + ln("M-44-14C-52-88 54-88 46-14", "#ff5a3c", 6.5) + vol("M-54-28Q-38-32-38-14Q-38 4-54 0Q-60-14-54-28Z", "#33415f") + vol("M56-28Q40-32 40-14Q40 4 56 0Q62-14 56-28Z", "#33415f"),
      14: () => p("M-56 34C-66-40-44-88 1-88C46-88 68-40 58 34C50 10 48-6 44-22C36-54-34-54-42-22C-46-6-48 10-56 34Z", c) + hi("M-44-34C-38-62-20-76-4-79C-22-66-32-52-36-34Z", 0.25),
      15: () => vol("M-44-40C-46-84 48-84 46-40Z", "#ffc524", sh("M14-84C30-64 34-52 32-36H56V-84Z") + `<path d="M-8-82h18v44H-8Z" fill="#ff9a1e"/>`, hi("M-34-46C-30-64-20-71-12-73C-22-60-24-54-24-44Z", 0.6)) + p("M-52-42Q1-56 54-42Q56-32 50-32Q1-44-48-32Q-54-32-52-42Z", "#ffb01e")
    })[n]?.() || "";

  /* Augen, Brauen und Mund je Stimmung */
  function features(a, mood, skin, hair, eyeC) {
    const L = -14,
      R = 18,
      Y = -15;
    const o = { happy: [1, 0], calm: [1, 0], sad: [0, 3], wow: [0, 0], think: [4, -4], grim: [2, 1] }[mood] || [1, 0];
    const r = mood === "wow" ? 9 : 7.6,
      pr = mood === "wow" ? 0.45 : 0.66;
    const eye = x =>
      `<ellipse cx="${x}" cy="${Y}" rx="${r}" ry="${r * 1.12}" fill="#fff" stroke="${K}" stroke-width="2.8"/><circle cx="${x + o[0]}" cy="${Y + o[1] + 1}" r="${r * pr}" fill="${eyeC}"/><circle cx="${x + o[0]}" cy="${Y + o[1] + 1}" r="${r * pr * 0.58}" fill="#180a06"/><circle cx="${x + o[0] - 2.4}" cy="${Y + o[1] - 2.6}" r="1.9" fill="#fff"/>`;
    let eyes = eye(L) + eye(R);
    // Oberlid: macht Bosse grimmig und Verlierer traurig
    const lid = d => {
      const id = "vo" + ++UID;
      return `<clipPath id="${id}"><path d="${el(L, Y, r, r * 1.12)}${el(R, Y, r, r * 1.12)}"/></clipPath><path d="${d}" fill="${F.shade(skin, -0.14)}" stroke="${K}" stroke-width="2.8" clip-path="url(#${id})"/>`;
    };
    if (mood === "grim") eyes += lid("M-30-34H34V-21L6-13H-2L-30-22Z");
    else if (mood !== "wow" && mood !== "sad") eyes += lid("M-30-34H34V-19H-30Z"); // leicht gesenkte Lider: gelassen statt kindlich
    if (a.lash) eyes += ln("M-22-19l-6-4M26-19l6-4", K, 2.8);
    if (mood === "sad") eyes += lid("M-30-34H34V-16L18-20L6-24H-2L-14-20L-30-16Z");
    const bc = F.shade(hair, -0.2);
    const brows = {
      grim: "M-28-34L-5-25M9-25L32-34",
      sad: "M-27-31L-8-38M12-38L31-31",
      wow: "M-26-37Q-15-46-5-38M9-38Q19-46 30-37",
      think: "M-26-31Q-15-34-5-29M9-37Q20-44 31-35",
      happy: "M-26-31Q-16-38-5-32M8-35Q20-43 31-34"
    }[mood] || "M-25-32Q-15-37-5-33M9-33Q19-37 29-32";
    const grin = vol("M-15 11Q2 16 21 8Q18 22 5 23Q-10 23-15 11Z", "#7a1c22", `<path d="M-16 8Q2 15 22 5V13Q4 20-16 14Z" fill="#fff"/>`) + ln("M20 5q4 1 5 4", K, 2.4);
    // Eigener Zug um den Mund: schief, gerade oder nach unten. Gilt nur in ruhigen und strengen Momenten.
    const look = ["calm", "happy", "grim"].includes(mood) && { smirk: ln("M-9 13Q5 19 19 6", K, 3.4) + ln("M20 2q4 2 4 6", K, 2.2), flat: ln("M-10 13H15", K, 3.4), frown: ln("M-11 17Q3 9 16 16", K, 3.4) }[a.look];
    const mouth = look ||
      {
        happy: grin,
        sad: ln("M-9 17Q3 6 15 17", K, 3.4),
        wow: vol(el(3, 14, 6.5, 8), "#7a1c22", `<ellipse cx="3" cy="21" rx="6" ry="4" fill="#ff6f7d"/>`),
        think: ln("M-7 13Q4 9 13 14", K, 3.4),
        grim: vol("M-14 11Q4 15 21 6Q19 20 5 20Q-8 20-14 11Z", "#fff", `<path d="M-20 15Q4 19 24 11" stroke="${K}" stroke-width="1.8" fill="none"/><path d="M-4 8v14M6 8v14M14 6v14" stroke="${K}" stroke-width="1.6"/>`)
      }[mood] || ln("M-10 10Q3 20 16 9", K, 3.4);
    const beard =
      {
        1: `<path d="M-38-2C-36 18-22 28 1 28C24 28 38 18 40-2C32 6 18 4 2 5C-14 4-30 6-38-2Z" fill="${hair}" opacity=".32"/>`,
        2: vol("M-41-14C-44 20-26 46 1 50C28 46 46 20 43-14C38 0 28 5 20 3Q1-6-17 3C-26 5-36 0-41-14Z", hair, sh("M22-14C28 20 18 40 0 52H52V-14Z"), hi("M-36-2C-34 16-28 26-20 32C-24 22-26 12-26 5Z", 0.25)),
        3: ""
      }[a.b] || "";
    const mou = a.b === 3 || a.b === 2 ? vol("M1 1C-10-7-25-2-31 10C-19 14-6 13 1 7C8 13 21 14 33 10C27-2 12-7 1 1Z", hair, sh("M6 6H36V16H6Z", 0.15)) : "";
    const nose = p("M-1-12Q4-4 9 1Q10 7 2 7Q-6 7-4 1Q-1-4-1-12Z", F.shade(skin, -0.08), "none") + ln("M0-11Q5-4 9 1Q10 7 2 7Q-4 7-5 3", K, 2.5) + (a.old ? ln("M-27 0q3 6 1 12M31 0q-3 6-1 12M-32-14l-5-3M36-14l5-3M-12-42q14-4 28 0", F.shade(skin, -0.38), 1.9) : "");
    const cheeks = `<ellipse cx="-24" cy="5" rx="8.500" ry="5.500" fill="#d8432e" opacity=".16"/><ellipse cx="28" cy="5" rx="8.500" ry="5.500" fill="#d8432e" opacity=".16"/>`;
    const glass =
      a.g === 1
        ? `<g fill="#bff0ff" fill-opacity=".25" stroke="${K}" stroke-width="3.2"><circle cx="${L}" cy="${Y}" r="14.500"/><circle cx="${R}" cy="${Y}" r="14.500"/><path d="M0.500-17q1.500-2 3 0M-28-18-40-22M32-18 42-22" fill="none"/></g>`
        : a.g === 2
          ? `<g fill="#bff0ff" fill-opacity=".25" stroke="${K}" stroke-width="3.4"><path d="M-31-28H0V-4Q-16 2-31-4ZM4-28H35V-4Q20 2 4-4Z"/><path d="M0-20h4M-31-22-40-24M35-22 42-24" fill="none"/></g>`
          : "";
    return `${cheeks}${eyes}${ln(brows, bc, 5)}${beard}${a.b === 2 && (look || mood !== "happy") ? "" : mouth}${mou}${nose}${glass}`;
  }
  function parts(a, x) {
    const skin = F.AV.skin[a.s % 6],
      hair = F.AV.hair[a.hc % F.AV.hair.length],
      h = a.h % F.AV.styles.length;
    const hat = x.crown ? 5 : x.hat || 0,
      hc = x.hatC || "#ff5a3c";
    const covered = [1, 2, 3, 6, 8, 9, 10, 15, 14].includes(hat); // Hut verdeckt das Haar oben
    const back = (hat === 14 ? hatSvg(14, hc) : "") + (hat === 14 ? "" : hairBack(h, hair));
    const ears = hat === 14 ? "" : [-41, 43].map(cx => vol(el(cx, -10, 7, 9), skin, sh(el(cx + 1, -8, 3, 4), 0.25))).join("");
    const head =
      ears +
      vol(FACE, skin, sh("M22-62C32-20 26 10-2 30H52V-62Z", 0.13) + (covered ? sh("M-44-60H46V-30Q1-44-44-30Z", 0.16) : ""), "", 3) +
      features(a, x.mood || "calm", skin, hair, F.AV.eyes[(a.e || 0) % 4]) +
      (hat === 14 ? "" : covered ? (h === 2 ? blobs([[-42, -30, 10], [44, -30, 10]], hair) : h === 7 || h === 8 ? "" : p("M-44-34C-46-22-44-12-40-6L-35-34ZM46-34C48-22 46-12 42-6L37-34Z", hair)) : hairFront(h, hair)) +
      (hat === 14 ? "" : hatSvg(hat, hc)) +
      (x.earring ? `<circle cx="-42" cy="4" r="4.500" fill="#ffd12e" stroke="${K}" stroke-width="2.200"/><circle cx="44" cy="4" r="4.500" fill="#ffd12e" stroke="${K}" stroke-width="2.200"/>` : "");
    return { skin, back, head };
  }

  /* ---------- Kleidung und Haltung ---------- */
  const TORSO = "M-30 34Q-34 26-20 24H22Q36 26 32 34L36 84H-34Z";
  const OUTFIT = {
    ringel: c => vol(TORSO, "#fff", `<path d="M-40 36H40V46H-40ZM-40 56H40V66H-40ZM-40 76H40V86H-40Z" fill="${c}"/>` + sh("M12 20H42V90H18Z", 0.16)),
    hemd: c => vol(TORSO, c, sh("M12 20H42V90H18Z", 0.18), hi("M-28 34Q-24 28-16 28L-22 60L-30 62Z", 0.25)) + ln("M-10 26L1 36L12 26M1 36V80", K, 2.2),
    weste: c => vol(TORSO, "#fff6e2", sh("M12 20H42V90H18Z", 0.12)) + vol("M-31 32Q-32 24-18 24L-4 84H-35ZM33 32Q34 24 20 24L8 84H37Z", c, sh("M20 20H42V90H16Z")) + p("M-35 72H37V80H-35Z", "#8a4a20", K, 2.2) + p("M-6 70H8V82H-6Z", "#ffd12e", K, 2.2),
    mantel: c =>
      vol("M-31 34Q-34 24-20 24H22Q36 24 33 34L44 108Q20 114 1 104Q-20 114-42 108Z", c, sh("M12 20H50V116H18Z", 0.2), hi("M-28 36L-34 90L-28 92L-20 38Z", 0.2)) + p("M-12 24H14L1 50Z", "#fff6e2", K, 2.2) + ln("M1 50V104", K, 2.2) + p("M-14 24L-26 28L-8 58L1 50ZM16 24L28 28L10 58L1 50Z", F.shade(c, -0.2), K, 2.2) + `<g fill="#ffd12e" stroke="${K}" stroke-width="2"><circle cx="-9" cy="68" r="3.500"/><circle cx="11" cy="68" r="3.500"/><circle cx="-10" cy="82" r="3.500"/><circle cx="12" cy="82" r="3.500"/></g>`,
    kleid: c => vol("M-28 34Q-32 24-18 24H20Q34 24 30 34L26 58L46 110Q24 118 1 112Q-22 118-44 110L-24 58Z", c, sh("M12 20H52V120H16Z", 0.18) + `<path d="M-50 98Q1 108 52 98V106Q1 116-50 106Z" fill="#fff" opacity=".75"/>`, hi("M-22 60L-34 96L-26 98L-14 60Z", 0.25)) + p("M-26 54H28V62H-26Z", "#fff6e2", K, 2.2),
    schuerze: c => vol("M-28 34Q-32 24-18 24H20Q34 24 30 34L28 58L42 108Q20 114 1 110Q-20 114-40 108L-26 58Z", c, sh("M12 20H52V120H18Z", 0.18)) + vol("M-16 42H18L20 60L28 100Q1 108-26 100L-18 60Z", "#fff6e2", sh("M8 40H32V108H12Z", 0.12)) + ln("M-16 42L-14 26M18 42L16 26", "#fff6e2", 5) + p("M-8 76h18v14q-9 6-18 0Z", "#ff5a7a", K, 2.2),
    overall: c => vol(TORSO, "#fff", sh("M12 20H42V90H18Z", 0.12)) + vol("M-20 46H22L36 84H-34Z", c, sh("M10 40H42V90H14Z")) + ln("M-18 48L-20 26M20 48L22 26", c, 7) + p("M-8 54H10V66H-8Z", F.shade(c, 0.2), K, 2.2) + `<circle cx="-18" cy="48" r="3.200" fill="#ffd12e" stroke="${K}" stroke-width="2"/><circle cx="20" cy="48" r="3.200" fill="#ffd12e" stroke="${K}" stroke-width="2"/>`,
    robe: c => vol("M-26 26H28L48 122Q1 134-46 122Z", c, sh("M12 20H56V132H20Z", 0.2), hi("M-22 34L-36 108L-28 110L-14 34Z", 0.2)) + p("M-6 26H8L12 127Q1 129-10 127Z", "#ffd12e", K, 2.2) + p("M-20 24Q1 40 22 24L18 38Q1 50-16 38Z", "#fff6e2", K, 2.2)
  };
  const LONG = { kleid: 1, schuerze: 1, robe: 1, mantel: 1 };
  const arm = (d, c) => ln(d, K, 18) + ln(d, c, 13);
  const hand = (x, y, skin) => vol(el(x, y, 8.5), skin, sh(el(x + 4, y + 4, 7), 0.15));
  /* Gegenstände: Ursprung = Hand */
  const PROP = {
    tea: () => ln("M18-14Q38-14 33 4Q28 14 16 6", K, 8) + ln("M18-14Q38-14 33 4Q28 14 16 6", "#ff5a7a", 3.6) + p("M-18-8L-34-22L-36-13L-20 6Z", "#ff5a7a") + vol("M-22-2Q-22-24 0-24Q22-24 22-2Q22 14 0 14Q-22 14-22-2Z", "#ff5a7a", sh("M6-26V18H26V-26Z", 0.18) + `<path d="M-24-8Q0 0 24-8V0Q0 8-24 0Z" fill="#fff"/>`, hi("M-16-4Q-16-18-4-20Q-11-12-11-2Z", 0.6)) + p("M-12-22Q0-34 12-22Z", "#ffd12e") + p(el(0, -32, 4), "#ffd12e", K, 2.2),
    glass: () => `<g transform="rotate(-38)">${vol("M-10-8H18V8H-10Z", "#8a4a20", sh("M-10 1H18V9H-10Z"))}${vol("M18-10H40V10H18Z", "url(#gGold)", sh("M18 2H40V12H18Z"))}${p("M40-13H47V13H40Z", "#ffd12e")}</g>`,
    lamp: () => ln("M0 0V10M-9 18Q0 2 9 18", K, 3.4) + vol("M-13 18H13L16 48H-16Z", "#fff3a0", `<path d="M0 26C7 34 6 44 0 45C-6 44-7 36 0 26Z" fill="#ff8a1e"/>`) + p("M-15 14H15V20H-15ZM-18 46H18V53H-18Z", "#33415f"),
    keys: () => p("M-9 4a10 10 0 1 0 18 0a10 10 0 1 0-18 0Z", "none", "#5a5570", 4) + [[-8, 14, 20], [2, 18, 0], [10, 13, -24]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${p("M-4 0a4 4 0 1 1 8 0a4 4 0 0 1-2 3V18H4V22H-2V3A4 4 0 0 1-4 0Z", "#ffd12e", K, 2)}</g>`).join(""),
    coins: () => vol("M-10-14Q-22 4-14 16Q0 22 14 16Q22 4 10-14Q0-10-10-14Z", "#c4743a", sh("M4-16V24H22V-16Z")) + p("M-14-20Q0-14 14-20L9-12Q0-8-9-12Z", "#e39a58") + `<circle cx="0" cy="4" r="7" fill="#ffd12e" stroke="${K}" stroke-width="2.200"/>` + ln("M0 0v8", K, 2),
    oar: () => ln("M4 74L-4-62", K, 9) + ln("M4 74L-4-62", "#c97b3c", 4.6) + vol("M-13-64Q-16-98-6-104Q6-98 5-64Q-4-58-13-64Z", "#ff5a3c", sh("M-3-106V-58H10V-106Z")),
    staff: () => ln("M4 76V-46", K, 9) + ln("M4 76V-46", "#8a4a20", 4.6) + p(el(4, -52, 9), "url(#gGold)"),
    cane: () => ln("M2 72V-4Q2-18 14-14", K, 8.5) + ln("M2 72V-4Q2-18 14-14", "#33415f", 4.2),
    book: () => vol("M-22-22H14V18H-22Z", "#c8302a", sh("M4-24V20H18V-24Z")) + p("M14-22H20V18H14Z", "#fff6e2", K, 2.2) + p("M-14-12H6V-2H-14Z", "#ffd12e", K, 2.2),
    paper: () => vol("M-14-34H18L22 14H-10Z", "#fff6e2", "", "") + ln("M-7-24H12M-6-15H14M-5-6H9", "#8a6a50", 2.6) + p(el(12, 6, 6), "#ff4f3c", K, 2),
    quill: () => vol("M0 0C-4-24 8-48 30-56C28-34 20-14 0 0Z", "#fff", sh("M0 0C8-20 18-40 30-56L34-20Z", 0.15)) + ln("M-5 9L16-32", K, 2.4),
    wrench: () => `<g transform="rotate(24)">${vol("M-5 14V-24Q-16-32-12-46L-3-38H4L12-46Q17-32 6-24V14Q0 20-5 14Z", "#b9c4d6", sh("M1-46H18V20H1Z"))}</g>`,
    mic: () => vol("M-5 0H6L4 24H-3Z", "#33415f") + vol(el(0, -10, 12), "#b9c4d6", sh(el(5, -6, 10), 0.2) + ln("M-10-14L6 0M-8-4L10-10M-4-20L10-4", K, 1.4)),
    radio: () => ln("M10-20L18-44", K, 3.2) + p(el(18, -45, 3), "#ff4f3c", K, 2) + vol("M-15-22H16V22H-15Z", "#4f8f5a", sh("M5-24V24H18V-24Z")) + p("M-9-15H10V-4H-9Z", "#dff5a0", K, 2.2) + ln("M-7 4H8M-7 10H8M-7 16H8", K, 2),
    honey: () => vol("M-14-14H14Q20 4 14 18H-14Q-20 4-14-14Z", "#ffb01e", sh("M5-16V20H20V-16Z", 0.16), hi("M-10-10Q-14 4-10 14L-5 14Q-9 4-5-10Z", 0.6)) + p("M-15-22H15V-13H-15Z", "#fff6e2"),
    apple: () => vol("M0-10C-10-18-18-8-15 4C-12 15-5 17 0 14C5 17 12 15 15 4C18-8 10-18 0-10Z", "#ff4f3c", sh("M5-16V20H20V-16Z"), hi(el(-7, -4, 3.5, 5), 0.6)) + ln("M0-10Q0-18 4-21", K, 3) + p("M3-17Q12-24 16-16Q9-11 3-17Z", "#5fce2e", K, 2),
    flower: () => ln("M0 22V-14", "#2f8f34", 5) + p(el(0, -30, 7) + el(10, -22, 7) + el(6, -11, 7) + el(-6, -11, 7) + el(-10, -22, 7), "#ff7ab0") + p(el(0, -19, 6), "#ffd12e", K, 2.2) + p("M0 8Q12-2 16 8Q8 14 0 8Z", "#5fce2e", K, 2.2),
    vane: () => ln("M0 40V-30M-20-20H20", K, 3.6) + p("M-26-28L-8-20L-26-12Z", "#ff4f3c") + p("M20-26h12v12H20Z", "#ffd12e") + p(el(0, -34, 5), "#ffd12e", K, 2.2),
    gavel: () => ln("M0 16L10-20", K, 8.500) + ln("M0 16L10-20", "#c97b3c", 4.2) + `<g transform="translate(11-24) rotate(16)">${vol("M-18-10H18V10H-18Z", "#8a4a20", sh("M-18 2H18V12H-18Z"))}${p("M-13-10V10M13-10V10", "none", "#ffd12e", 4)}</g>`,
    map: () => vol("M-26-20L-9-26L9-18L26-24V14L9 20L-9 12L-26 18Z", "#ffe9b0", sh("M-9-28L9-18V22L-9 12Z", 0.12)) + ln("M-18 6Q-8-10 2 0T18-8", "#e8372c", 2.8) + ln("M14-14l8 8m0-8l-8 8", "#e8372c", 3),
    fish: () => ln("M0 0L30-70", K, 6) + ln("M0 0L30-70", "#c97b3c", 2.6) + ln("M30-70Q50-50 46-14", K, 1.8) + p("M46-14Q36-6 42 8L36 16H54L48 8Q56-6 46-14Z", "#3fa9f5", K, 2.2)
  };
  const parrot = () =>
    `<g transform="translate(-44 6)">${p("M6 10L14 46L-2 40Z", "#1f7fe0")}${vol("M-14-12Q-14-30 2-30Q18-28 16-6Q14 18 0 22Q-16 12-14-12Z", "#ff4f3c", `<path d="M2-6Q18-4 16 14Q6 20 0 16Z" fill="#ffd12e"/><path d="M4 4Q18 6 12 22H2Z" fill="#1f7fe0"/>`, "")}${p("M-13-20Q-26-18-22-6Q-16-6-11-12Z", "#ffe9b0", K, 2.2)}<circle cx="-4" cy="-19" r="4.500" fill="#fff" stroke="${K}" stroke-width="2"/><circle cx="-5" cy="-19" r="1.800" fill="${K}"/></g>`;

  /* Ganze Figur. a = Aussehen (wie F.face), x = { mood, hat, hatC, fit, shirt, pants, prop, pet, pose } */
  F.figureG = function (a, x = {}) {
    a = F.avValid(a) ? a : F.AV_DEFAULT;
    const fit = x.fit || "ringel",
      c = /^#[0-9a-f]{6}$/i.test(x.shirt || "") ? x.shirt : "#ff4f3c";
    const P = parts(Object.assign({}, a, { lash: x.lash, old: x.old, look: x.look }), x),
      sleeve = fit === "ringel" || fit === "weste" || fit === "overall" ? "#fff" : fit === "schuerze" ? c : F.shade(c, 0.06);
    const pants = x.pants || "#2b57a6";
    const legs = LONG[fit]
      ? fit === "robe" ? "" : p("M-18 100H-3V122H-18ZM5 100H20V122H5Z", fit === "mantel" ? pants : P.skin)
      : vol("M-34 82H36L30 116H5L1 98L-3 116H-28Z", pants, sh("M10 78H40V120H14Z", 0.2));
    const boots = fit === "robe" ? p("M-30 130Q-30 120-16 120H-4V130ZM32 130Q32 120 18 120H6V130Z", "#5a2b12") : vol("M-32 130Q-34 118-22 114H-3V130ZM34 130Q36 118 24 114H5V130Z", "#7a3f18", sh("M-32 125H36V132H-32Z", 0.25));
    const pose = x.pose || (x.prop ? "hold" : "wave");
    const pr = x.prop && PROP[x.prop] ? PROP[x.prop]() : "";
    // Körper strecken: Schultern bleiben bei y = 24, Hände und Gegenstände ohne Verzerrung danach setzen
    // Statur je Figur: x.b = [Breite, Höhe, Kopf, Neigung in Grad]
    const [bw, bh, bk, lean] = x.b || [1, 1, 1, 0];
    const SX = 1.06 * bw,
      SY = 1.32 * bh,
      by = y => 24 + (y - 24) * SY;
    // Linker Arm: Hand an der Hüfte (Standard), hängend oder mit Faust in der Seite
    const [ld, lx, ly] = { down: ["M-27 38Q-40 54-39 78", -39, 82], hip: ["M-27 38L-56 58L-34 72", -33, 72] }[x.armL] || ["M-27 38Q-48 50-42 64Q-38 71-30 70", -30, 70];
    const armL = arm(ld, sleeve);
    const R = pose === "hold" ? [54, 56, "M29 38Q42 46 52 56"] : [56, 14, "M29 38Q50 38 56 18"];
    const hx = R[0] * SX,
      hy = by(R[1]);
    const cape = x.cape ? p("M-26 28Q-58 80-50 116Q-20 124 1 116Q30 124 54 116Q58 80 28 28Z", x.cape) : "";
    const HEAD = g => `<g transform="translate(0.300 7) scale(${(0.77 * bk).toFixed(3)})">${g}</g>`;
    const B = g => `<g transform="translate(0 ${(24 - 24 * SY).toFixed(2)}) scale(${SX} ${SY})">${g}</g>`;
    const lift = 164 - by(130); // Füße bleiben am Boden, der Kopf wandert
    return `<ellipse cx="3" cy="163" rx="${(46 * bw).toFixed(1)}" ry="9" fill="#2a1a30" opacity=".28"/><g transform="translate(0 ${lift.toFixed(1)}) rotate(${lean} 0 ${by(130).toFixed(1)})">${B(cape)}${HEAD(P.back)}${B(legs + boots + armL)}${hand(lx * SX, by(ly), P.skin)}${vol("M-10 16H12V36Q1 46-10 36Z", P.skin, sh("M-14 12H16V32Q1 40-14 31Z", 0.28))}${B((OUTFIT[fit] || OUTFIT.ringel)(c))}${x.scarf ? p("M-22 25Q1 41 24 25L22 38Q1 52-20 38Z", x.scarf) + p("M12 40L24 64L12 66L4 44Z", x.scarf) : ""}${x.pet ? at((-26 * (bw - 1)).toFixed(1), 0, 1, parrot()) : ""}${HEAD(P.head)}${B(arm(R[2], sleeve))}${pr ? at(hx.toFixed(1), hy.toFixed(1), bh.toFixed(2), pr) : ""}${hand(hx, hy, P.skin)}</g>`;
  };
  F.figure = (a, x = {}, h = 160) =>
    `<svg class="fig" width="${Math.round(h * 0.62)}" height="${h}" viewBox="-76 -78 172 252" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${F.figureG(a, x)}</svg>`;

  /* Gesicht im runden Rahmen. a = Aussehen, bg = Hintergrundfarbe, mood = Stimmung, extra = { crown, shirt, hat, fit … } */
  F.face = function (a, bg, mood = "calm", size = 64, extra = {}) {
    a = F.avValid(a) ? a : F.AV_DEFAULT;
    // Farbe kommt auch aus Liga-Tabelle und Import: nur #rrggbb zulassen (B-054)
    bg = /^#[0-9a-f]{6}$/i.test(bg) ? bg : "#25a5e8";
    const id = "fc" + ++UID;
    const x = Object.assign({}, extra, { mood });
    const P = parts(Object.assign({}, a, { lash: x.lash, old: x.old, look: x.look }), x),
      c = /^#[0-9a-f]{6}$/i.test(extra.shirt || "") ? extra.shirt : "#ff4f3c";
    const body = (OUTFIT[extra.fit] || (extra.shirt ? OUTFIT.hemd : OUTFIT.ringel))(c);
    return `<svg class="face" width="${size}" height="${size}" viewBox="-61 -92 124 124" aria-hidden="true"><clipPath id="${id}"><circle cx="1" cy="-30" r="62"/></clipPath><g clip-path="url(#${id})"><path d="M-70-100H70V40H-70Z" fill="${bg}"/><path d="M1-30L-90-70V-110H-40ZM1-30L0-120H50ZM1-30L90-70V-20ZM1-30L-90-10V30Z" fill="#fff" opacity=".18"/>${P.back}${arm("M-27 40Q-44 50-42 70", extra.fit === "hemd" || extra.shirt ? c : "#fff")}${arm("M29 40Q46 50 44 70", extra.fit === "hemd" || extra.shirt ? c : "#fff")}${body}${P.head}</g></svg>`;
  };

  /* ---------- Besetzung der Story ----------
     Aussehen je Boss und Figur: av = Gesicht, b = Statur, look = Zug um den Mund, armL = linker Arm, übrige Felder wie F.figureG */
  const A = (s, h, hc, g = 0, b = 0, e = 0) => ({ s, h, hc, g, b, e });
  F.CAST = {
    "A1.1": { av: A(1, 0, 4, 0, 2, 1), b: [1.12, 0.98, 1, 0], look: "smirk", armL: "down", hat: 1, fit: "mantel", shirt: "#2f6fc2", prop: "keys" },
    "A1.2": { av: A(4, 2, 5), b: [1.16, 0.9, 1.02, 0], armL: "hip", old: 1, lash: 1, hat: 6, hatC: "#ff9a1e", fit: "schuerze", shirt: "#18a79b", prop: "tea", earring: 1 },
    "A1.3": { av: A(2, 1, 0, 0, 3), b: [0.92, 1.06, 0.96, 0], look: "smirk", armL: "hip", hat: 9, hatC: "#e8372c", fit: "weste", shirt: "#8f4fc9", prop: "coins" },
    "A1.4": { av: A(0, 4, 6, 1, 0, 1), b: [0.92, 0.88, 1, 4], look: "flat", old: 1, lash: 1, fit: "kleid", shirt: "#e8372c", prop: "lamp", scarf: "#ffc524" },
    "A1.5": { av: A(1, 9, 3, 0, 1, 1), b: [1.1, 1.08, 0.94, 0], armL: "down", hat: 8, hatC: "#2fa84f", fit: "ringel", shirt: "#2f6fc2", prop: "oar", pants: "#8a5a2c" },
    "A1.6": { av: A(3, 6, 0), b: [0.94, 1.06, 0.94, 0], look: "flat", armL: "down", lash: 1, hat: 3, fit: "mantel", shirt: "#1d3a72", prop: "map" },
    "A2.1": { av: A(0, 6, 3, 2, 0, 2), b: [0.92, 1, 0.96, 0], look: "smirk", armL: "hip", lash: 1, hat: 4, fit: "weste", shirt: "#6a8f3a", prop: "glass", pet: 1 },
    "A2.2": { av: A(1, 8, 2, 0, 2), b: [1.2, 1, 0.98, 0], armL: "hip", hat: 9, hatC: "#2fa84f", fit: "overall", shirt: "#2f6fc2", prop: "apple" },
    "A2.3": { av: A(3, 5, 0), b: [1.02, 0.96, 0.98, 0], look: "smirk", armL: "hip", lash: 1, hat: 6, hatC: "#25b7ff", fit: "kleid", shirt: "#8f4fc9", prop: "coins", earring: 1 },
    "A2.4": { av: A(0, 7, 6, 0, 3), b: [1.06, 0.88, 1.02, 4], look: "flat", armL: "down", old: 1, hat: 8, hatC: "#fff6e2", fit: "overall", shirt: "#c98a40", prop: "vane" },
    "A2.5": { av: A(1, 3, 4), b: [0.92, 1.04, 0.95, 0], armL: "down", lash: 1, hat: 9, hatC: "#ffb01e", fit: "schuerze", shirt: "#f2a900", prop: "honey" },
    "A2.6": { av: A(2, 1, 5, 1, 2), b: [0.9, 1.08, 0.96, 3], look: "flat", old: 1, fit: "weste", shirt: "#7a3fb0", prop: "lamp", scarf: "#ff5a3c" },
    "B1.1": { av: A(1, 7, 5, 0, 2, 1), b: [1.1, 0.96, 1, 3], look: "frown", armL: "down", old: 1, hat: 2, fit: "mantel", shirt: "#ffb01e", prop: "vane" },
    "B1.2": { av: A(2, 5, 1), b: [0.94, 1.06, 0.94, 0], look: "flat", armL: "hip", lash: 1, hat: 3, fit: "mantel", shirt: "#16827a", prop: "paper" },
    "B1.3": { av: A(0, 0, 1, 0, 2), b: [1.24, 1.04, 0.94, 0], look: "frown", armL: "hip", hat: 15, fit: "overall", shirt: "#e8372c", prop: "wrench" },
    "B1.4": { av: A(3, 3, 4), b: [0.96, 1.1, 0.92, 0], look: "smirk", armL: "down", lash: 1, hat: 11, fit: "hemd", shirt: "#1b6f8f", prop: "lamp", pants: "#13506a" },
    "B1.5": { av: A(1, 1, 4, 1, 1), b: [0.92, 0.96, 1, 0], armL: "down", hat: 13, fit: "ringel", shirt: "#2fa84f", prop: "radio" },
    "B1.6": { av: A(0, 6, 6, 0, 0, 1), b: [0.98, 1.08, 0.92, 0], look: "frown", armL: "down", old: 1, lash: 1, hat: 7, hatC: "#1d3a72", fit: "mantel", shirt: "#1d3a72", prop: "glass" },
    "B2.1": { av: A(4, 4, 0), b: [0.88, 1.12, 0.9, 0], look: "flat", armL: "hip", lash: 1, fit: "mantel", shirt: "#b3264a", prop: "paper", earring: 1 },
    "B2.2": { av: A(1, 7, 5, 0, 3), b: [1.2, 0.98, 0.98, 0], look: "frown", armL: "down", old: 1, fit: "robe", shirt: "#8a1f3c", prop: "gavel" },
    "B2.3": { av: A(2, 5, 0, 2), b: [1.04, 0.98, 0.96, 0], look: "smirk", armL: "hip", lash: 1, hat: 15, fit: "overall", shirt: "#ff8a1e", prop: "wrench" },
    "B2.4": { av: A(5, 0, 0, 2, 3), b: [0.94, 1.12, 0.9, 0], look: "smirk", armL: "down", fit: "weste", shirt: "#33415f", prop: "quill" },
    "B2.5": { av: A(0, 3, 0, 1, 0, 1), b: [0.86, 1.1, 0.92, 0], look: "flat", armL: "down", lash: 1, fit: "robe", shirt: "#2b3a8f", prop: "glass" },
    "B2.6": { av: A(1, 1, 5, 2), b: [0.88, 1.08, 0.92, 2], look: "frown", armL: "down", old: 1, hat: 10, hatC: "#33415f", fit: "mantel", shirt: "#33415f", prop: "book" },
    "C1.1": { av: A(0, 0, 5, 0, 2, 1), b: [0.92, 1.08, 0.95, 5], look: "flat", armL: "down", old: 1, hat: 14, hatC: "#6a74a8", fit: "robe", shirt: "#6a74a8", prop: "lamp" },
    "C1.2": { av: A(4, 3, 0), b: [0.94, 1.1, 0.9, 0], armL: "hip", lash: 1, hat: 12, fit: "kleid", shirt: "#d6348a", prop: "mic", earring: 1 },
    "C1.3": { av: A(1, 7, 6, 1, 2), b: [1.16, 0.94, 1, 3], look: "flat", armL: "down", old: 1, fit: "robe", shirt: "#6b3f1e", prop: "book" },
    "C1.4": { av: A(3, 2, 4), b: [1.02, 1, 0.95, 0], look: "smirk", armL: "hip", lash: 1, hat: 12, fit: "schuerze", shirt: "#2fa84f", prop: "flower" },
    "C1.5": { av: A(5, 8, 5, 0, 2), b: [1.12, 1.12, 0.9, 0], look: "frown", armL: "down", old: 1, hat: 3, fit: "mantel", shirt: "#4a4470", prop: "lamp" },
    "C1.6": { av: A(2, 4, 6), b: [0.86, 1, 0.96, 4], look: "smirk", armL: "down", old: 1, lash: 1, fit: "robe", shirt: "#16827a", prop: "staff", earring: 1 },
    "end:A1": { av: A(1, 7, 5, 0, 3, 1), b: [1.32, 0.94, 1.02, -2], look: "smirk", armL: "hip", old: 1, hat: 3, fit: "mantel", shirt: "#c8302a", prop: "cane", pet: 1 },
    "end:A2": { av: A(0, 5, 0, 2), b: [0.8, 1.2, 0.86, 0], look: "flat", armL: "down", lash: 1, hat: 10, hatC: "#4a4458", fit: "mantel", shirt: "#4a4458", prop: "paper", scarf: "#8f4fc9" },
    "end:B1": { av: A(2, 3, 0, 0, 2), b: [1.36, 1.16, 0.92, 0], look: "frown", armL: "hip", hat: 7, hatC: "#5a1f2c", fit: "mantel", shirt: "#8a1f2c", prop: "glass", pet: 1 },
    "end:B2": { av: A(0, 2, 6, 1, 3), b: [0.82, 1.1, 0.94, 6], look: "smirk", armL: "down", old: 1, hat: 10, hatC: "#1f5a4a", fit: "mantel", shirt: "#1f5a4a", prop: "book" },
    "end:C1": { av: A(0, 5, 5), b: [0.86, 1.2, 0.84, 0], look: "smirk", armL: "down", old: 1, lash: 1, fit: "mantel", shirt: "#2a2440", prop: "cane", cape: "#8f1f5a", scarf: "#ff4f8a", earring: 1 },
    tomas: { av: A(2, 7, 6, 0, 2, 1), b: [1.12, 0.94, 1.02, 4], look: "smirk", armL: "down", old: 1, hat: 1, fit: "ringel", shirt: "#2f6fc2", prop: "staff", pants: "#6b4a2c" },
    marlen: { av: A(1, 6, 4, 1, 0, 2), b: [0.9, 1.08, 0.92, 0], look: "smirk", armL: "hip", lash: 1, hat: 4, fit: "weste", shirt: "#18a79b", prop: "map" },
    crane: { av: A(0, 5, 5), b: [0.86, 1.2, 0.84, 0], look: "smirk", armL: "down", old: 1, lash: 1, fit: "mantel", shirt: "#2a2440", prop: "cane", cape: "#8f1f5a", scarf: "#ff4f8a", earring: 1 },
    bo: { av: A(4, 2, 0, 1), b: [0.98, 0.98, 0.96, 0], armL: "down", lash: 1, hat: 13, fit: "hemd", shirt: "#ff9a1e", prop: "radio" }
  };
  const NPC = [["weste", "#2f6fc2"], ["hemd", "#2fa84f"], ["ringel", "#8f4fc9"], ["mantel", "#16827a"], ["hemd", "#ff8a1e"], ["overall", "#e8372c"]];
  const castOf = key => {
    if (F.CAST[key]) return F.CAST[key];
    const [fit, shirt] = NPC[F.hash("fit:" + key) % NPC.length];
    const h = F.hash("statur:" + key);
    return { av: F.avFromSeed("npc:" + key), fit, shirt, b: [0.9 + (h % 5) * 0.06, 0.94 + (h % 4) * 0.05, 0.95, 0], look: ["smirk", "", "flat"][h % 3], armL: ["down", "hip", ""][h % 3] };
  };
  F.castFace = (key, bg, mood, size) => {
    const c = castOf(key);
    return F.face(c.av, bg, mood, size, c);
  };
  F.castFigure = (key, mood, h) => {
    const c = castOf(key);
    return F.figure(c.av, Object.assign({}, c, { mood }), h);
  };
  /* Spielfigur des aktuellen Profils in voller Größe */
  F.heroX = (S, mood = "happy") => {
    const o = (S && S.av && S.av.o) || 0;
    const fits = ["ringel", "ringel", "hemd", "mantel", "weste", "robe"];
    return { mood, fit: fits[o] || "ringel", shirt: (F.OUTFITS[o] || {}).c || "#ff4f3c", hat: (S && S.av && S.av.ht) || 0 };
  };
  F.hero = (mood, h, pose) => F.figure(F.S && F.S.av, Object.assign(F.heroX(F.S, mood), pose ? { pose } : {}), h);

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
