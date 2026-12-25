/* Fluenta – Figuren im Comicstil: Köpfe, Körper mit Gelenken, Kleidung, Gegenstände, Besetzung der Story (E-057, E-061).
   Jede Figur hat Schultern, Ellbogen, Hüfte und Knie. Haltung und Gewicht kommen aus POSE, nicht aus einer Schablone.
   Baut auf js/art.js auf. Alles eigener SVG-Code, offline und ohne fremde Dateien. */
"use strict";
(function (F) {
  const { K, p, ln, sh, hi, el, at, vol, blobs, uid } = F.art;
  const f1 = n => Math.round(n * 10) / 10;

  /* ================= Kopf =================
     Mittelpunkt etwa bei 0/-15, Kinn bei y = 34. Kiefer und Nase je Figur verschieden, damit niemand wie der andere aussieht. */
  const TOP = "M-40-24C-42-62 44-62 42-24";
  const JAW = [
    "C43-4 38 12 27 23Q16 34 2 34Q-12 34-25 23C-37 12-41-4-40-24Z", // oval
    "C43-6 43 10 35 23Q25 35 2 35Q-21 35-32 23C-41 10-41-6-40-24Z", // kantig
    "C42-6 36 9 23 26Q13 38 2 38Q-9 38-21 26C-34 9-40-6-40-24Z", // schmal
    "C46 0 41 17 29 27Q17 35 2 35Q-14 35-27 27C-39 17-44 0-40-24Z" // rund
  ];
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
  /* Kopfbedeckungen: 1–5 zum Freischalten (F.HATS), 6–16 nur für Figuren der Story */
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
      16: () => ln("M-40-14H-46M42-14H48", K, 11) + `<path d="M-33-27Q1-35 35-27Q41-6 27 3Q12 5 1-5Q-10 5-25 3Q-39-6-33-27Z" fill="#7fe3f2" fill-opacity=".34"/>` + p("M-33-27Q1-35 35-27Q41-6 27 3Q12 5 1-5Q-10 5-25 3Q-39-6-33-27Z", "none", K, 9) + p("M-33-27Q1-35 35-27Q41-6 27 3Q12 5 1-5Q-10 5-25 3Q-39-6-33-27Z", "none", "#ffb01e", 4.4) + ln("M12 20Q40 24 52 44", K, 9) + ln("M12 20Q40 24 52 44", "#4a5570", 4.6) + vol("M-13 12H15Q19 20 15 28H-13Q-17 20-13 12Z", "#4a5570", hi("M-9 15H11V18H-9Z", 0.4)) + p(el(1, 20, 4.5), "#ffb01e", K, 1.8), // Taucherbrille und Atemregler
      12: () => [[-38, -40, "#ff7ab0"], [-24, -52, "#ffd12e"], [-6, -59, "#fff"], [13, -59, "#ff7ab0"], [30, -51, "#ffd12e"], [42, -39, "#fff"]].map(([x, y, f]) => p(el(x, y - 7, 5) + el(x + 7, y - 1, 5) + el(x + 4, y + 7, 5) + el(x - 4, y + 7, 5) + el(x - 7, y - 1, 5), f, K, 2) + p(el(x, y, 3.6), "#ff9a1e", K, 1.6)).join(""),
      13: () => ln("M-44-14C-52-88 54-88 46-14", K, 13) + ln("M-44-14C-52-88 54-88 46-14", "#ff5a3c", 6.5) + vol("M-54-28Q-38-32-38-14Q-38 4-54 0Q-60-14-54-28Z", "#33415f") + vol("M56-28Q40-32 40-14Q40 4 56 0Q62-14 56-28Z", "#33415f"),
      14: () => p("M-56 34C-66-40-44-88 1-88C46-88 68-40 58 34C50 10 48-6 44-22C36-54-34-54-42-22C-46-6-48 10-56 34Z", c) + hi("M-44-34C-38-62-20-76-4-79C-22-66-32-52-36-34Z", 0.25),
      15: () => vol("M-44-40C-46-84 48-84 46-40Z", "#ffc524", sh("M14-84C30-64 34-52 32-36H56V-84Z") + `<path d="M-8-82h18v44H-8Z" fill="#ff9a1e"/>`, hi("M-34-46C-30-64-20-71-12-73C-22-60-24-54-24-44Z", 0.6)) + p("M-52-42Q1-56 54-42Q56-32 50-32Q1-44-48-32Q-54-32-52-42Z", "#ffb01e")
    })[n]?.() || "";

  const NOSE = [
    ["M0-12Q5-3 9 2Q9 8 2 8Q-5 8-5 3", "M0-12Q5-3 9 2Q9 8 2 8L0 0Z"],
    ["M2-6Q8-1 9 3Q8 8 2 7.500Q-3 7-3 3", "M2-6Q8-1 9 3Q8 8 2 8Z"],
    ["M-1-14Q9-9 12 1Q12 6 7 6Q2 9-3 6", "M-1-14Q9-9 12 1Q12 7 5 7L2-2Z"],
    ["M1-10Q4-3 12 3Q12 9 3 9Q-8 9-8 3Q-7 0-4 0", "M1-10Q4-3 12 3Q12 9 3 9L1 0Z"]
  ];
  /* Augen, Brauen und Mund je Stimmung */
  function features(a, mood, skin, hair, eyeC) {
    const L = -14,
      R = 18,
      Y = -14;
    const [ox, oy] = { happy: [1, 0.3], calm: [1.5, 0.8], sad: [0, 2.5], wow: [0.5, 0], think: [3, -3], grim: [2, 0.5] }[mood] || [1, 0];
    const big = mood === "wow" ? 1.22 : 1,
      top = { grim: 5, sad: 5.2, happy: 6.4, wow: 9 }[mood] || 5.4;
    const dark = F.shade(skin, -0.42);
    const eye = (x, s) => {
      const id = "vo" + uid(),
        w = 9.4 * big;
      const upL = Y - top + (mood === "grim" ? (s < 0 ? -1 : 3.4) : mood === "sad" ? (s < 0 ? 3 : -0.5) : 0.6),
        upR = Y - top + (mood === "grim" ? (s < 0 ? 3.4 : -1) : mood === "sad" ? (s < 0 ? -0.5 : 3) : 0.6);
      const d = `M${f1(x - w)} ${Y + 1}Q${f1(x - w * 0.6)} ${f1(upL)} ${x} ${f1((upL + upR) / 2 - 1)}Q${f1(x + w * 0.62)} ${f1(upR)} ${f1(x + w)} ${Y + 1}Q${f1(x + w * 0.5)} ${f1(Y + 6.6 * big)} ${x} ${f1(Y + 6.8 * big)}Q${f1(x - w * 0.5)} ${f1(Y + 6.6 * big)} ${f1(x - w)} ${Y + 1}Z`;
      const lash = `M${f1(x - w - (a.lash && s < 0 ? 3.5 : 0.8))} ${f1(Y + (a.lash && s < 0 ? -2 : 1.4))}L${f1(x - w)} ${Y + 1}Q${f1(x - w * 0.6)} ${f1(upL)} ${x} ${f1((upL + upR) / 2 - 1)}Q${f1(x + w * 0.62)} ${f1(upR)} ${f1(x + w)} ${Y + 1}L${f1(x + w + (a.lash && s > 0 ? 3.5 : 0.8))} ${f1(Y + (a.lash && s > 0 ? -2 : 1.4))}`;
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#fff"/><g clip-path="url(#${id})"><circle cx="${f1(x + ox)}" cy="${f1(Y + oy)}" r="5.700" fill="${eyeC}"/><circle cx="${f1(x + ox)}" cy="${f1(Y + oy)}" r="3.100" fill="#180a06"/><path d="M${x - 12} ${Y - 14}h24v${f1(16 - top + 2.6)}h-24Z" fill="#2a0f2e" opacity=".22"/><circle cx="${f1(x + ox - 1.9)}" cy="${f1(Y + oy - 2.2)}" r="1.700" fill="#fff"/></g><path d="${d}" fill="none" stroke="${dark}" stroke-width="1.600"/>${ln(lash, K, a.lash ? 4.2 : 3.4)}`;
    };
    const lidline = mood === "wow" ? "" : ln(`M${L - 7} ${f1(Y - top - 2.4)}Q${L} ${f1(Y - top - 4.4)} ${L + 7} ${f1(Y - top - 2)}M${R - 7} ${f1(Y - top - 2)}Q${R} ${f1(Y - top - 4.4)} ${R + 7} ${f1(Y - top - 2.4)}`, dark, 1.6);
    const bags = a.old ? ln(`M${L - 7} ${Y + 10}q7 3.500 13 0M${R - 6} ${Y + 10}q7 3.500 13 0`, dark, 1.6) : "";
    const eyes = eye(L, -1) + eye(R, 1) + lidline + bags;
    const bc = F.shade(hair, hair === "#2b2220" ? 0 : -0.25);
    const B = {
      grim: ["M-28-33Q-17-34-5-24L-6-20Q-17-28-27-29Z", "M9-24Q21-34 32-33L31-29Q21-28 10-20Z"],
      sad: ["M-28-27Q-18-31-7-37L-6-33Q-17-26-27-23Z", "M11-37Q22-31 32-27L31-23Q21-26 10-33Z"],
      wow: ["M-27-34Q-17-45-5-39L-6-35Q-16-40-26-31Z", "M9-39Q21-45 31-34L30-31Q20-40 10-35Z"],
      think: ["M-27-26Q-16-32-5-28L-6-24Q-16-28-26-23Z", "M9-34Q21-43 32-33L31-30Q21-38 10-30Z"],
      happy: ["M-27-29Q-17-37-5-31L-6-27Q-16-32-26-26Z", "M9-31Q21-37 31-29L30-26Q20-32 10-27Z"]
    }[mood] || ["M-27-27Q-17-34-5-29L-6-25Q-16-29-26-24Z", "M9-29Q21-34 31-27L30-24Q20-29 10-25Z"];
    const brows = B.map(d => p(d, bc, bc, a.lash ? 0.8 : 2)).join("");
    const lip = a.lash ? F.shade(skin, -0.3) : dark;
    const teeth = `<path d="M-18 6Q2 13 24 4V11Q4 18-18 12Z" fill="#fff"/>`;
    const grin = vol("M-14 12Q3 17 21 9Q18 23 5 24Q-9 24-14 12Z", "#7a1c22", teeth, `<ellipse cx="6" cy="24" rx="9" ry="4" fill="#e85f6a"/>`, 2.4) + ln("M-17 11l3 1M21 9l3-2.500", K, 2.6);
    // Eigener Zug um den Mund: schief, gerade oder nach unten. Gilt nur in ruhigen und strengen Momenten.
    const under = (x, y) => ln(`M${x} ${y}q5 2 10 0`, dark, 1.6);
    const look = ["calm", "happy", "grim"].includes(mood) && { smirk: ln("M-10 14Q6 19 20 8", K, 3) + ln("M18 5q4.500 1 4.500 5", K, 2.2) + under(1, 23), flat: ln("M-10 14Q3 13 16 14", K, 3) + under(-2, 21), frown: ln("M-11 18Q3 10 17 17", K, 3) + under(-1, 23) }[a.look];
    const mouth =
      look ||
      {
        happy: grin,
        sad: ln("M-9 19Q3 9 15 18", K, 3) + under(-2, 24),
        wow: vol(el(3, 17, 7, 8), "#7a1c22", `<ellipse cx="3" cy="24" rx="7" ry="4.500" fill="#e85f6a"/>`, "", 2.4),
        think: ln("M-7 15Q5 10 14 15", K, 3) + under(-1, 22),
        grim: vol("M-14 12Q4 15 21 8Q19 21 5 21Q-8 21-14 12Z", "#fff", `<path d="M-20 16Q4 19 26 12M-5 8v16M5 8v16M14 6v16" stroke="${K}" stroke-width="1.300" fill="none"/>`, "", 2.4)
      }[mood] ||
      ln("M-10 13Q4 19 17 11", K, 3) + under(-1, 22);
    const lipstick = a.lash && !look && mood !== "happy" && mood !== "grim" && mood !== "wow" ? "" : a.lash && look ? p("M-3 15Q4 18 11 14Q6 20 4 20Q0 20-3 15Z", lip, "none") : "";
    const hd = F.shade(hair, -0.22),
      hl = F.shade(hair, 0.2);
    const beard =
      {
        1: `<path d="M-39-2C-38 18-22 33 2 34C26 33 39 18 41-2C34 7 20 5 3 6C-14 5-30 7-39-2Z" fill="${hair}" opacity=".3"/>`,
        2: vol("M-41-12C-45 18-30 42-14 49Q-8 47-4 53Q2 48 7 54Q12 47 19 48C36 40 47 18 43-12C39 2 30 7 21 5Q2-4-17 5C-27 7-37 2-41-12Z", hair, sh("M24-14C30 20 20 42 2 56H52V-14Z", 0.2) + ln("M-29 16Q-26 30-17 40M-14 26Q-12 36-5 44M20 26Q17 37 9 45M33 14Q31 29 22 39", hd, 2), ln("M-35 8Q-33 24-25 33M-21 20Q-19 32-11 40", hl, 2.2))
      }[a.b] || "";
    const mou = a.b === 3 || a.b === 2 ? vol("M2 3C-8-4-22 0-30 13C-25 12-23 14-20 17C-12 16-4 14 2 9C9 14 18 16 25 16C27 13 29 11 34 12C27-1 12-4 2 3Z", hair, sh("M8 9Q20 14 34 10V22H4Z", 0.18) + ln("M-22 11Q-12 5-2 6M26 10Q17 5 7 6", hd, 1.6), "", 2.4) : "";
    const [nl, ns] = NOSE[a.nose || 0];
    const nose = `<path d="${ns}" fill="${F.shade(skin, -0.16)}"/>` + ln(nl, K, 2.3);
    const age = a.old ? ln("M-26 1q2 6-1 11M32 0q-2 6 1 11M-31-15l-5-3M36-15l5-3M-11-43q13-4 27 0M-7-49q10-3 20 0", dark, 1.7) : "";
    const cheeks = `<ellipse cx="-24" cy="4" rx="8" ry="5" fill="#d8432e" opacity=".18"/><ellipse cx="29" cy="4" rx="7" ry="5" fill="#d8432e" opacity=".18"/>`;
    const lens = (d, l) => `<path d="${d}" fill="#cdf3ff" fill-opacity=".22" stroke="${K}" stroke-width="3.200"/>` + `<path d="${l}" stroke="#fff" stroke-width="2.600" opacity=".7" stroke-linecap="round"/>`;
    const glass =
      a.g === 1
        ? lens(el(L, Y, 14), "M-22-18l7-6") + lens(el(R, Y, 14), "M10-18l7-6") + ln("M0-17q2-2 4 0M-28-17-39-20M32-17 41-20", K, 3)
        : a.g === 2
          ? lens("M-30-26H-1L-2-7Q-3-2-9-2H-22Q-28-2-29-7Z", "M-25-20l5-4") + lens("M5-26H34L33-7Q32-2 26-2H13Q7-2 6-7Z", "M10-20l5-4") + ln("M-1-21H5M-30-22-39-23M34-22 41-23", K, 3.2)
          : "";
    return `${cheeks}${eyes}${beard}${a.b === 2 && mood !== "happy" && mood !== "wow" ? "" : mouth}${lipstick}${mou}${nose}${age}${glass}${brows}`;
  }
  /* x.jaw, x.nose: eigene Gesichtszüge; ohne Angabe aus dem Aussehen abgeleitet, damit dieselbe Figur immer gleich aussieht */
  function parts(a, x) {
    const skin = F.AV.skin[a.s % 6],
      hair = F.AV.hair[a.hc % F.AV.hair.length],
      h = a.h % F.AV.styles.length;
    const hat = x.crown ? 5 : x.hat || 0,
      hc = x.hatC || "#ff5a3c";
    const jaw = x.jaw ?? (a.b ? 1 : [3, 4, 5, 6].includes(h) ? 2 : 0),
      nose = x.nose ?? (a.s + a.h) % 2;
    const covered = [1, 2, 3, 6, 8, 9, 10, 15, 14].includes(hat); // Hut verdeckt das Haar oben
    const back = (hat === 14 ? hatSvg(14, hc) : "") + (hat === 14 ? "" : hairBack(h, hair));
    const ears = hat === 14 ? "" : [-41, 43].map((cx, i) => vol(el(cx, -9, 7, 9.5), skin, sh(el(cx + 2, -7, 4, 6), 0.18), "", 2.6) + ln(i ? "M42-13q4 3 1 8" : "M-40-13q-4 3-1 8", F.shade(skin, -0.42), 1.6)).join("");
    const shadeHair = covered ? sh("M-44-60H46V-26Q1-40-44-26Z", 0.2) : [7, 8].includes(h) ? "" : sh("M-44-60H46V-30Q24-42 2-41Q-20-40-44-28Z", 0.16);
    const head =
      ears +
      vol(TOP + JAW[jaw], skin, sh("M27-62C39-22 37 6 14 40H56V-62Z", 0.13) + sh("M-18 30Q2 24 24 28V44H-22Z", 0.1) + shadeHair, hi("M-38-22C-38-6-34 8-27 18C-31 4-33-10-31-26Z", 0.28), 3) +
      features(Object.assign({}, a, { nose }), x.mood || "calm", skin, hair, F.AV.eyes[(a.e || 0) % 4]) +
      (hat === 14 ? "" : covered ? (h === 2 ? blobs([[-42, -30, 10], [44, -30, 10]], hair) : h === 7 || h === 8 ? "" : p("M-44-34C-46-22-44-12-40-5L-34-34ZM46-34C48-22 46-12 42-5L36-34Z", hair)) : hairFront(h, hair) + strands(h, hair)) +
      (hat === 14 ? "" : hatSvg(hat, hc)) +
      (x.earring ? `<circle cx="-42" cy="5" r="4.500" fill="#ffd12e" stroke="${K}" stroke-width="2.200"/><circle cx="44" cy="5" r="4.500" fill="#ffd12e" stroke="${K}" stroke-width="2.200"/>` : "");
    return { skin, back, head };
  }
  /* Haarsträhnen: geben der Frisur Richtung */
  const strands = (h, c) => {
    const d = { 0: "M-30-56Q-18-66 0-67M-8-60Q10-66 28-55", 1: "M-14-62Q8-70 30-52M-10-56Q14-60 36-38", 3: "M4-66Q-26-58-38-28M8-64Q34-54 41-28", 4: "M2-70V-52M-8-69Q-22-60-30-44M12-69Q26-60 34-44", 5: "M2-70Q-28-62-41-28M8-70Q36-60 45-26", 6: "M6-68Q-22-62-36-36M14-68Q32-58 40-34", 9: "M-6-70Q-32-62-41-30M12-70Q36-60 43-30" }[h];
    return d ? ln(d, F.shade(c, c === "#2b2220" ? 0.18 : -0.24), 2) : "";
  };

  /* ================= Körper =================
     Boden bei y = 164, Hüfte 88, Schultern 38, Kinn 22. Körperbreite, Größe, Kopf und Neigung je Figur: x.b. */
  const pt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  /* Gliedmaße als Schlauch mit wechselnder Dicke */
  function tube(pts, rs) {
    const L = [],
      R = [],
      n = pts.length;
    pts.forEach((q, i) => {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      L.push([q[0] + (dy / l) * rs[i], q[1] - (dx / l) * rs[i]]);
      R.push([q[0] - (dy / l) * rs[i], q[1] + (dx / l) * rs[i]]);
    });
    const e = pts[n - 1],
      v = pts[n - 2],
      l = Math.hypot(e[0] - v[0], e[1] - v[1]) || 1,
      s = pts[0],
      w = pts[1],
      m = Math.hypot(w[0] - s[0], w[1] - s[1]) || 1;
    const cap = [e[0] + ((e[0] - v[0]) / l) * rs[n - 1] * 0.45, e[1] + ((e[1] - v[1]) / l) * rs[n - 1] * 0.45],
      cup = [s[0] - ((w[0] - s[0]) / m) * rs[0] * 0.8, s[1] - ((w[1] - s[1]) / m) * rs[0] * 0.8];
    return F.smooth([cup, ...L, cap, ...R.reverse()], true);
  }
  /* Gelenk aus Anfang, Ziel und zwei Längen; side = Richtung, in die es knickt */
  function joint(s, h, l1, l2, side) {
    let dx = h[0] - s[0],
      dy = h[1] - s[1],
      d = Math.hypot(dx, dy) || 1;
    const max = (l1 + l2) * 0.985;
    if (d > max) {
      h = [s[0] + (dx / d) * max, s[1] + (dy / d) * max];
      dx = h[0] - s[0];
      dy = h[1] - s[1];
      d = max;
    }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d),
      q = Math.sqrt(Math.max(0, l1 * l1 - a * a));
    return { e: [s[0] + (dx / d) * a + (dy / d) * q * side, s[1] + (dy / d) * a - (dx / d) * q * side], h };
  }
  const limb = (s, e, h, r, c, o = {}) => {
    const pts = [s, pt(s, e, 0.55), pt(pt(s, e, 0.92), pt(e, h, 0.08), 0.5), pt(e, h, 0.45), h],
      rs = [r[0], (r[0] + r[1]) / 2 + 0.4, r[1], (r[1] + r[2]) / 2 + 0.3, r[2]];
    const d = tube(pts, rs);
    const off = pts.map(q => [q[0] + r[1] * 0.75, q[1] + 1.5]);
    return vol(d, c, (o.in || "") + `<path d="${tube(off, rs)}" fill="#2a0f2e" opacity=".18"/>`, o.fold ? ln(`M${f1(e[0] - 4)} ${f1(e[1] - 3)}q4 1 6 5M${f1(e[0] - 3)} ${f1(e[1] + 3)}q3 0 5 3`, F.shade(c, -0.32), 1.6) : "", 2.6);
  };
  /* Hände: x-Achse zeigt vom Handgelenk zu den Fingern */
  const HAND = {
    fist: [vol2 => vol2("M-7-6.500Q-2-9.500 5-9Q11-7.500 11.500 0Q11 7.500 5 9Q-2 9.500-7 6.500Q-9 0-7-6.500Z"), "M4-4.500H11M4 0H11.500M4 4.500H11", "M-5-6Q1-10 6-6.500Q6.500-2.500 1-2Q-4-1.500-6-2.500Z"],
    rest: [vol2 => vol2("M-6-6Q1-8.500 8-6.500Q15-4.500 17-1Q17.500 2.500 14 3.500Q14 6.500 9 7Q1 8.500-6 6Q-8 0-6-6Z"), "M8-2.500L15-0.500M7 1.500L13.500 3.500", "M-2-6Q3-12 9-10Q11-7 6-5Q2-3.500-1-3Z"],
    open: [vol2 => ["M4-6L15-11", "M6-2.500L20-4", "M6 2L19.500 3.500", "M4 5.500L15 10"].map(d => ln(d, K, 8) ).join("") + ["M4-6L15-11", "M6-2.500L20-4", "M6 2L19.500 3.500", "M4 5.500L15 10"].map(d => ln(d, "SKIN", 4.6)).join("") + vol2("M-7-6Q0-9 7-8Q10 0 7 8Q0 9-7 6Q-9 0-7-6Z"), "", "M-3-6Q-2-14 5-16Q9-15 7-11Q4-8 3-4Z"],
    point: [vol2 => ln("M4-4L22-6", K, 8.4) + ln("M4-4L22-6", "SKIN", 5) + vol2("M-7-6.500Q-2-9 4-8.500Q9-6 9 0Q9 6 4 8.500Q-2 9-7 6.500Q-9 0-7-6.500Z"), "M3 0H9M3 4.500H8", "M-5-6Q0-10 5-7Q6-3.500 1-2.500Q-4-1.500-6-2.500Z"]
  };
  const handG = (t, x, y, ang, skin, s = 1, flip = 1) => {
    const [body, lines, thumb] = HAND[t] || HAND.rest;
    const v2 = d => vol(d, skin, sh("M-10 3Q4 6 20 1V14H-10Z", 0.16), "", 2.4);
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)}) scale(${s} ${f1(s * flip)})">${body(v2).replace(/SKIN/g, skin)}${lines ? ln(lines, F.shade(skin, -0.45), 1.6) : ""}${p(thumb, skin, K, 2.2)}</g>`;
  };
  const ANG = (a, b) => (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

  /* Haltungen. Hand = [x, y, Handform, Knick] mit Schulterbreite 26; vorn = Arm liegt vor dem Körper */
  const ARM_L = {
    down: [-34, 95, "rest", -1],
    hip: [-22, 82, "fist", -1],
    ease: [-37, 90, "rest", -1],
    up: [-47, 6, "open", 1],
    cross: [16, 66, "rest", -1, 1],
    back: [-14, 90, "", -1],
    chest: [6, 56, "rest", -1, 1],
    both: [24, 76, "rest", -1, 1], // zweite Hand am Gegenstand
    front: [-1, 74, "fist", -1, 1], // beide Hände auf dem Stock vor dem Bauch
    brow: [-20, -7, "rest", 1, 1], // Hand über den Augen
    ear: [-23, 4, "open", 1],
    hat: [-25, -14, "rest", 1, 1],
    open: [-55, 52, "open", -1], // einladend zur Seite
    raise: [-54, 6, "point", 1] // Zeigefinger hoch
  };
  const ARM_R = {
    hold: [47, 70, "fist", -1],
    low: [42, 88, "fist", -1],
    high: [51, 30, "fist", -1],
    palm: [46, 74, "rest", -1],
    wave: [47, 4, "open", -1],
    fist: [41, -2, "fist", -1],
    down: [36, 95, "rest", 1],
    hip: [24, 82, "fist", 1],
    chin: [10, 34, "fist", 1, 1],
    point: [57, 40, "point", -1],
    cross: [-13, 63, "rest", 1, 1],
    stick: [44, 72, "fist", -1],
    near: [35, 74, "rest", -1],
    front: [4, 73, "fist", 1, 1],
    out: [58, 44, "fist", -1],
    chinp: [22, 46, "fist", 1, 1]
  };
  const LIFT = 10; // Rumpf sitzt höher als gezeichnet: erwachsene Beinlänge
  /* Beine: Hüftversatz, linker Fuß, rechter Fuß; dazu je Bein [Fußhöhe, Knie nach außen] und Zehenrichtung */
  const LEGS = {
    easy: [-2, -14, 17],
    firm: [0, -19, 21],
    lean: [-5, -10, 20],
    step: [3, -26, 14],
    shy: [2, -9, 13],
    wide: [0, -27, 29, [0, 4], [0, 4]],
    stride: [-3, -27, 24, [0, -4], [0, 7]],
    cross: [-5, -4, -15, [0, 0], [0, 5], -1, -1],
    rest: [4, -19, 7, [0, 5], [0, 0]],
    up: [-3, -14, 25, [0, 0], [31, 12]] // rechter Fuß auf einer Kiste, nur mit Hose
  };
  const crate = x => at(x, 163, 1, vol("M-19-29H21V1H-19Z", "#c78a4a", sh("M8-30H22V2H8Z", 0.2) + ln("M-19-19H21M-19-9H21", "#7a4a22", 2) + ln("M-13-29V1M15-29V1", "#7a4a22", 2.6), hi("M-17-27H19V-24H-17Z", 0.35), 2.8));
  const BOOTS = ["#7a3f18", "#4a3428", "#33415f", "#8a4a20", "#5a2b12"];
  const PANTS = { ringel: "#6b4a2c", hemd: "#2f4a78", weste: "#4a3a5a", mantel: "#3a4560" };
  const boot = (x, y, dir, c, tall) =>
    `<g transform="translate(${f1(x)} ${f1(y)}) scale(${dir * 0.9} 0.94)">${vol(`M-7-${tall ? 25 : 13}Q1-${tall ? 28 : 15} 9-${tall ? 25 : 13}L9-9Q18-8 21-3Q22 1 20 2H-8Q-9-4-7-${tall ? 25 : 13}Z`, c, sh(`M-10-3Q6 0 24-4V4H-10Z`, 0.28), hi("M10-7Q16-6 18-3Q13-5 8-5Z", 0.4), 2.6)}${p(`M-9 0H21Q22 4 19 4H-8Q-10 4-9 0Z`, F.shade(c, -0.4), K, 2)}${p(`M-9-${tall ? 27 : 15}Q1-${tall ? 31 : 18} 11-${tall ? 27 : 15}V-${tall ? 21 : 10}Q1-${tall ? 25 : 13}-9-${tall ? 21 : 10}Z`, F.shade(c, 0.18), K, 2)}</g>`;

  /* ---------- Kleidung ---------- */
  /* Rumpf: s Schulter, w Taille, h Hüfte (halbe Breiten), b Bauch */
  const trunk = (m, y1 = 100) => {
    const { s, w, h, b } = m;
    return `M-9 27C-15 31-${f1(s - 3)} 29-${f1(s)} 38C-${f1(s + 1)} 50-${f1(w + b)} 62-${f1(w + b)} ${b ? 78 : 74}C-${f1(w + b)} 88-${f1(h)} 92-${f1(h)} ${y1}Q1 ${y1 + 5} ${f1(h + 2)} ${y1}C${f1(h + 2)} 92 ${f1(w + b + 2)} 88 ${f1(w + b + 2)} ${b ? 78 : 74}C${f1(w + b + 2)} 62 ${f1(s + 3)} 50 ${f1(s + 2)} 38C${f1(s - 1)} 29 17 31 11 27Q1 33-9 27Z`;
  };
  const tsh = m => sh(`M${f1(m.s * 0.45)} 24Q${f1(m.w * 0.35)} 64 ${f1(m.h * 0.5)} 108H60V24Z`, 0.17);
  const thi = m => hi(`M-${f1(m.s - 4)} 38Q-${f1(m.w + m.b - 3)} 60-${f1(m.w + m.b - 4)} 80L-${f1(m.w + m.b - 8)} 80Q-${f1(m.w + m.b - 8)} 58-${f1(m.s - 9)} 38Z`, 0.26);
  /* Rock oder Mantelschoß mit Falten und gewelltem Saum */
  const skirt = (a, z, y0, y1, c, o = {}) => {
    const n = 4;
    const path = `M-${f1(a)} ${y0}Q-${f1(a + 3)} ${f1((y0 + y1) / 2)}-${f1(z - 1)} ${y1}` + Array.from({ length: n }, (_, i) => {
      const x0 = -z + (2 * z * i) / n, x1 = -z + (2 * z * (i + 1)) / n;
      return `Q${f1((x0 + x1) / 2 + 1)} ${f1(y1 + (i % 2 ? 8 : 4))} ${f1(x1 + 1)} ${f1(y1 + (i === n - 1 ? 0 : 2))}`;
    }).join("") + `Q${f1(a + 5)} ${f1((y0 + y1) / 2)} ${f1(a + 2)} ${y0}Z`;
    const folds = [-0.52, -0.05, 0.46].map((k, i) => ln(`M${f1(k * a)} ${f1(y0 + (y1 - y0) * (i === 1 ? 0.45 : 0.25))}Q${f1(k * (a + z) * 0.52)} ${f1((y0 + y1) / 2 + 4)} ${f1(k * z)} ${f1(y1 - 1)}`, F.shade(c, -0.3), 1.9)).join("");
    return vol(path, c, (o.in || "") + folds + sh(`M${f1(a * 0.4)} ${y0 - 4}Q${f1(z * 0.36)} ${f1((y0 + y1) / 2)} ${f1(z * 0.5)} ${y1 + 12}H${z + 20}V${y0 - 4}Z`, 0.17), hi(`M-${f1(a - 3)} ${y0 + 4}Q-${f1(a + 1)} ${f1((y0 + y1) / 2)}-${f1(z - 6)} ${y1 - 3}L-${f1(z - 11)} ${y1 - 3}Q-${f1(a - 4)} ${f1((y0 + y1) / 2)}-${f1(a - 7)} ${y0 + 4}Z`, 0.22));
  };
  const btn = (x, y, r = 2.7) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#ffd12e" stroke="${K}" stroke-width="1.700"/>`;
  const belt = (m, y, c = "#7a3f18", buckle = 1) => {
    const w = m.w + m.b;
    return p(`M-${f1(w + 1)} ${y}Q1 ${y + 6} ${f1(w + 3)} ${y}L${f1(w + 4)} ${y + 7}Q1 ${y + 13}-${f1(w + 2)} ${y + 7}Z`, c, K, 2.2) + (buckle ? p(`M-5 ${y + 2.5}H7V${y + 11.5}H-5Z`, "#ffd12e", K, 2) + p(`M-1.500 ${y + 5}H3.500V${y + 9}H-1.500Z`, c, K, 1.4) : "");
  };
  const collar = (c, y = 0) => p(`M-10 ${25 + y}L-15 ${31 + y}L-6 ${41 + y}L1 ${33 + y}ZM12 ${25 + y}L17 ${31 + y}L8 ${41 + y}L1 ${33 + y}Z`, c, K, 2);
  const seam = (d, c) => ln(d, F.shade(c, -0.32), 1.8);
  /* Jedes Kleidungsstück liefert: hinten (Schoß), Rumpf, Ärmelfarbe und Ärmelart (l lang, r hochgekrempelt, w weit) */
  const WEAR = {
    ringel: (c, m) => ({
      top: vol(trunk(m), "#fff6e2", [36, 51, 66, 81, 96].map(y => `<path d="M-48 ${y}Q1 ${y + 9} 50 ${y}V${y + 7}Q1 ${y + 16}-48 ${y + 7}Z" fill="${c}"/>`).join("") + tsh(m), thi(m)) + p("M-10 25Q1 33 12 25L14 30Q1 39-12 30Z", c, K, 2) + seam(`M-${m.w + m.b - 5} 82q6 3 10 1M${m.w + m.b - 4} 78q-6 4-10 3`, "#b08a70"),
      arm: "#fff6e2",
      cut: "l",
      stripe: c
    }),
    hemd: (c, m) => ({ top: vol(trunk(m), c, tsh(m), thi(m)) + ln("M1 36V100", F.shade(c, -0.35), 2) + btn(1, 48, 2) + btn(1, 62, 2) + p(`M-${f1(m.s * 0.68)} 50h12v11q-6 4-12 0Z`, F.shade(c, 0.12), K, 1.8) + collar(F.shade(c, 0.22)) + belt(m, 90), arm: c, cut: "r" }),
    weste: (c, m) => ({
      top:
        vol(trunk(m), "#fff6e2", tsh(m), "") + seam("M-4 44Q-7 60-5 78M7 46Q9 60 7 76", "#c9b48a") + collar("#fff") +
        vol(`M-13 28C-17 31-${f1(m.s - 3)} 29-${f1(m.s)} 38C-${f1(m.s + 1)} 50-${f1(m.w + m.b)} 62-${f1(m.w + m.b)} 78L-${f1(m.h)} 97L-9 103Q-3 74-10 48Z`, c, sh("M-14 40Q-6 74-10 104H4V40Z", 0.14), hi(`M-${f1(m.s - 4)} 40L-${f1(m.w + m.b - 4)} 76l4 0L-${f1(m.s - 9)} 40Z`, 0.3)) +
        vol(`M15 28C19 31 ${f1(m.s - 1)} 29 ${f1(m.s + 2)} 38C${f1(m.s + 3)} 50 ${f1(m.w + m.b + 2)} 62 ${f1(m.w + m.b + 2)} 78L${f1(m.h + 2)} 97L11 103Q5 74 12 48Z`, c, sh(`M${f1(m.s * 0.55)} 28L12 104H60V28Z`, 0.18)) +
        belt(m, 82) + btn(-11, 62, 2) + btn(-10, 73, 2) + p(`M${f1(m.w * 0.5)} 60h9M${f1(m.w * 0.5)} 60v5h9v-5`, "none", F.shade(c, -0.4), 1.8),
      arm: "#fff6e2",
      cut: "r"
    }),
    mantel: (c, m) => {
      const w = m.w + m.b,
        z = w + 13;
      const tail = (k, d) => vol(d, c, sh(k < 0 ? "M-14 80L-6 146H4V80Z" : `M${f1(w * 0.5)} 78L${f1(w * 0.8)} 150H70V78Z`, 0.17) + ln(k < 0 ? `M-${f1(w * 0.55)} 92L-${f1(w * 0.75)} 134` : `M${f1(w * 0.6)} 92L${f1(w * 0.82)} 134`, F.shade(c, -0.32), 1.9), k < 0 ? hi(`M-${f1(w - 3)} 86L-${f1(z - 5)} 130l5 1L-${f1(w - 8)} 86Z`, 0.2) : "");
      return {
        top:
          tail(-1, `M-${f1(w)} 78L-${f1(z)} 134Q-${f1(z * 0.6)} 142-9 138Q-7 108 0 86Z`) +
          tail(1, `M${f1(w + 2)} 78L${f1(z + 2)} 134Q${f1(z * 0.6)} 142 12 138Q9 108 0 86Z`) +
          vol(trunk(m, 88), c, tsh(m), thi(m)) +
          p("M-10 27Q1 34 12 27L3 58H0Z", "#fff6e2", K, 2) + p("M-3 33H5L7 38L1 54L-4 38Z", F.shade(c, -0.45), K, 1.8) +
          p("M-11 25L-21 33L-13 40L-16 44L0 66L1 60Q-3 40-11 25ZM13 25L23 33L15 40L18 44L2 66L1 60Q5 40 13 25Z", F.shade(c, -0.2), K, 2.2) +
          ln("M1 64V88", K, 2.2) + [70, 82].map(y => btn(-9, y) + btn(11, y)).join("") +
          p(`M-${f1(w + 1)} 97l${f1(w * 0.55)} 4l0 6l-${f1(w * 0.55 + 1)}-4ZM${f1(w + 4)} 97l-${f1(w * 0.55)} 4l0 6l${f1(w * 0.55 + 1)}-4Z`, F.shade(c, -0.14), K, 1.9),
        arm: c,
        cut: "l",
        cuff: F.shade(c, -0.2)
      };
    },
    kleid: (c, m) => {
      const w = m.w + m.b;
      return { skirt: skirt(w, w + 15, 80, 146, c), top: vol(trunk(m, 84), c, tsh(m), thi(m)) + p("M-10 25Q1 33 12 25L15 33Q1 46-13 33Z", "#fff6e2", K, 2) + seam("M-10 46Q-8 62-12 78M12 46Q10 62 14 78", c) + p(`M-${f1(w + 1)} 76Q1 82 ${f1(w + 3)} 76L${f1(w + 4)} 84Q1 91-${f1(w + 2)} 84Z`, F.shade(c, -0.35), K, 2.2) + p("M10 82L22 104L14 105L6 86Z", F.shade(c, -0.35), K, 2), arm: c, cut: "l", cuff: "#fff6e2", bare: 1 };
    },
    schuerze: (c, m) => {
      const w = m.w + m.b;
      return {
        skirt: skirt(w, w + 13, 80, 144, c),
        top:
          vol(trunk(m, 84), c, tsh(m), thi(m)) + collar(F.shade(c, 0.25)) +
          vol(`M-12 48H14L${f1(w * 0.7)} 78Q${f1(w + 2)} 104 ${f1(w * 0.86)} 126Q1 134-${f1(w * 0.8)} 126Q-${f1(w)} 104-${f1(w * 0.62)} 78Z`, "#fff6e2", sh(`M8 46Q8 90 14 134H50V46Z`, 0.12) + seam("M-9 90Q-10 110-12 126M9 92Q10 110 13 124", "#c9b48a")) +
          p("M-12 48L-13 30M14 48L15 30", "none", "#fff6e2", 4) + p(`M-${f1(w + 1)} 77Q1 84 ${f1(w + 3)} 77V83Q1 90-${f1(w + 1)} 83Z`, "#e9d3a6", K, 2) + p("M-10 98h22v13q-11 8-22 0Z", F.shade(c, 0.35), K, 2) + seam("M-10 102Q1 106 12 102", c),
        arm: c,
        cut: "r",
        bare: 1
      };
    },
    overall: (c, m) => ({
      top:
        vol(trunk(m), F.hash(c) % 2 ? "#fff6e2" : "#e9dcc4", tsh(m), "") + p("M-10 25Q1 33 12 25L13 30Q1 38-11 30Z", "#e0cfae", K, 2) +
        vol(`M-13 52H15L18 72Q${f1(m.w + m.b)} 76 ${f1(m.w + m.b + 3)} 82L${f1(m.h + 3)} 102Q1 108-${f1(m.h + 1)} 102L-${f1(m.w + m.b + 1)} 82Q-${f1(m.w + m.b - 2)} 76-16 72Z`, c, tsh(m), thi(m)) +
        ln(`M-12 54L-17 30M14 54L19 30`, K, 8.4) + ln(`M-12 54L-17 30M14 54L19 30`, c, 4.6) + btn(-12, 56) + btn(14, 56) + p("M-7 62H9V74Q1 78-7 74Z", F.shade(c, 0.18), K, 2) + seam(`M-${f1(m.w)} 90q7 5 13 5M${f1(m.w + 2)} 90q-7 5-13 5`, c),
      arm: F.hash(c) % 2 ? "#fff6e2" : "#e9dcc4",
      cut: "r",
      pants: c
    }),
    robe: (c, m) => {
      const w = m.w + m.b;
      return {
        skirt: skirt(w, w + 13, 78, m.hem ? m.hem(155) : 154, c),
        top: vol(trunk(m, 84), c, tsh(m), thi(m)) + p("M-9 26L-15 30Q-10 60-9 82L-11 156L-1 158L0 60ZM11 26L17 30Q12 60 11 82L13 156L3 158L2 60Z", "#e8b83a", K, 2.2) + ln("M-9 134L-2 137M5 137L12 134M-9 128L-2 131M5 131L12 128", K, 1.6) + p(`M-${f1(w + 1)} 78Q1 85 ${f1(w + 3)} 78L${f1(w + 3)} 85Q1 92-${f1(w + 1)} 85Z`, F.shade(c, -0.35), K, 2.2) + p("M-10 25Q1 32 12 25L14 30Q1 40-12 30Z", "#fff6e2", K, 2),
        arm: c,
        cut: "w",
        long: 1
      };
    }
  };
  /* Gegenstände: Ursprung = Hand */
  const PROP = {
    tea: () => ln("M18-14Q38-14 33 4Q28 14 16 6", K, 8) + ln("M18-14Q38-14 33 4Q28 14 16 6", "#ff5a7a", 3.6) + p("M-18-8L-34-22L-36-13L-20 6Z", "#ff5a7a") + vol("M-22-2Q-22-24 0-24Q22-24 22-2Q22 14 0 14Q-22 14-22-2Z", "#ff5a7a", sh("M6-26V18H26V-26Z", 0.18) + `<path d="M-24-8Q0 0 24-8V0Q0 8-24 0Z" fill="#fff"/>`, hi("M-16-4Q-16-18-4-20Q-11-12-11-2Z", 0.6)) + p("M-12-22Q0-34 12-22Z", "#ffd12e") + p(el(0, -32, 4), "#ffd12e", K, 2.2),
    glass: () => `<g transform="rotate(-38)">${vol("M-10-8H18V8H-10Z", "#8a4a20", sh("M-10 1H18V9H-10Z"))}${vol("M18-10H40V10H18Z", "url(#gGold)", sh("M18 2H40V12H18Z"))}${p("M40-13H47V13H40Z", "#ffd12e")}</g>`,
    lamp: () => ln("M0 0V10M-9 18Q0 2 9 18", K, 3.4) + vol("M-13 18H13L16 48H-16Z", "#fff3a0", `<path d="M0 26C7 34 6 44 0 45C-6 44-7 36 0 26Z" fill="#ff8a1e"/>`) + p("M-15 14H15V20H-15ZM-18 46H18V53H-18Z", "#33415f"),
    torch: () => `<g transform="rotate(12)">${vol("M-12-7H14V7H-12Z", "#ffd12e", sh("M-14 1H16V9H-14Z"))}${vol("M14-11H24Q27 0 24 11H14Z", "#33415f", sh("M14 2H28V13H14Z"))}${p("M25-9Q31 0 25 9Z", "#eafffb", K, 2)}</g>`,
    oil: () => vol("M-15-4Q-15-14 0-15Q15-14 15-4L17 16H-17Z", "url(#gGold)", sh("M4-17V18H20V-17Z", 0.18), hi("M-11-3Q-10-10-4-11L-8 12H-13Z", 0.5)) + ln("M13 6Q26 4 34-20", K, 6.5) + ln("M13 6Q26 4 34-20", "#e8b83a", 3) + ln("M-9-14Q0-32 9-14", K, 3.4),
    scroll: () => vol("M-17-30H17V62Q19 74 8 72Q4 66 8 62H-12Q-17 62-17 56Z", "#fff6e2", sh("M8-32V66H20V-32Z", 0.12)) + ln("M-10-18H10M-10-9H7M-10 0H10M-10 9H4M-10 18H10M-10 27H8M-10 36H10", "#8a6a50", 2.4) + p(el(5, 49, 6), "#ff4f3c", K, 2) + p("M-21-36H21V-28H-21Z", "#c97b3c", K, 2.4),
    openbook: () => vol("M0-8Q-14-20-32-13V13Q-14 6 0 16Q14 6 32 13V-13Q14-20 0-8Z", "#fff6e2", sh("M0-8Q14-20 32-13V13Q14 6 0 16Z", 0.12)) + ln("M0-8V16", K, 2.2) + ln("M-26-6Q-15-10-6-4M-26 1Q-15-3-6 3M6-4Q15-10 26-6M6 3Q15-3 26 1", "#8a6a50", 2) + p("M-34-13V17Q-14 10 0 20Q14 10 34 17V-13", "none", "#c8302a", 3.4),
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

  /* Wie ein Gegenstand gehalten wird: Armhaltung, Versatz [x, y, Spiegelung], Hand davor (1) oder dahinter (0) */
  const GRIP = {
    tea: ["hold", 27, 6, -1, 1], glass: ["hold", 0, 0, 1, 1], lamp: ["high", 0, 4, 1, 1], keys: ["low", 0, 5, 1, 1], coins: ["palm", 7, -16, 1, 1], oar: ["stick", 0, 0, 1, 1], staff: ["stick", 0, 0, 1, 1], cane: ["low", 0, 2, 1, 1],
    book: ["hold", 6, -6, 1, 0], paper: ["hold", 6, -4, 1, 0], quill: ["hold", 2, -2, 1, 1], wrench: ["hold", 2, 0, 1, 1], mic: ["high", 0, -4, 1, 1], radio: ["hold", 0, -6, 1, 1], honey: ["palm", 9, -17, 1, 1], apple: ["palm", 10, -13, 1, 1], flower: ["hold", 2, -4, 1, 1], vane: ["stick", 0, -4, 1, 1], gavel: ["high", 0, 0, 1, 1], map: ["hold", 10, -4, 1, 0], fish: ["stick", 0, 0, 1, 1],
    torch: ["hold", 4, 0, 1, 1], oil: ["low", 2, 14, 1, 1], scroll: ["high", 0, 6, 1, 1], openbook: ["near", -6, -8, 1, 0]
  };
  const MOOD = {
    // ohne Gegenstand: Haltung folgt der Stimmung
    happy: { l: "hip", r: "wave", tilt: -4 },
    calm: { l: "hip", r: "down", tilt: 0 },
    think: { l: "cross", r: "chin", tilt: 7 },
    wow: { l: "up", r: "wave", tilt: -3 },
    sad: { l: "down", r: "down", tilt: 9 },
    grim: { l: "hip", r: "point", tilt: 3 }
  };

  /* Ganze Figur. a = Aussehen (wie F.face), x = { mood, hat, hatC, fit, shirt, pants, prop, pet, pose, armL, legs, jaw, nose } */
  F.figureG = function (a, x = {}) {
    a = F.avValid(a) ? a : F.AV_DEFAULT;
    const fit = WEAR[x.fit] ? x.fit : "ringel",
      c = /^#[0-9a-f]{6}$/i.test(x.shirt || "") ? x.shirt : "#ff4f3c",
      mood = x.mood || "calm";
    const P = parts(Object.assign({}, a, { lash: x.lash, old: x.old, look: x.look }), x);
    const [bw, bh, bk, lean0] = x.b || [1, 1, 1, 0];
    const H = 1 + (bh - 1) * 0.72,
      Y = y => 164 - (164 - y) * H;
    const fem = x.lash ? 1 : 0;
    const m = { s: (fem ? 21.5 : 26) * (0.35 + bw * 0.65), w: (fem ? 15.5 : 19.5) * bw, h: (fem ? 20 : 20.5) * (0.3 + bw * 0.7), b: Math.max(0, bw - 1.05) * 22 };
    const g = x.prop && PROP[x.prop] ? GRIP[x.prop] : null,
      M = MOOD[mood] || MOOD.calm;
    const hit = mood === "wow" && g;
    let al = ARM_L[hit ? "up" : x.armL || (g ? "ease" : M.l)] || ARM_L.ease,
      ar = ARM_R[x.pose === "wave" ? "wave" : x.pose && ARM_R[x.pose] ? x.pose : g ? x.armR || g[0] : M.r] || ARM_R.down;
    if (mood === "sad" && g) al = ARM_L.down;
    const lg = LEGS[x.legs] || LEGS[hit ? "step" : ["easy", "firm", "lean"][F.hash(c + a.h + a.s + fit) % 3]];
    const up = Y(98 - LIFT) - 98;
    m.hem = y => y - up; // Saum in Bodenhöhe, egal wie groß die Figur ist
    const wear = WEAR[fit](c, m);
    const k = (m.s + 4) / 30; // breite Schultern: Hände weiter außen
    const lean = lean0 + (hit ? -6 : mood === "sad" ? 3 : 0),
      tilt = (g ? { wow: -8, sad: 8, happy: -3, grim: 3 }[mood] || 0 : M.tilt) + (x.tilt || 0);
    /* Beine */
    const pants = wear.pants || x.pants || PANTS[fit] || "#3a4560",
      bc = x.boots || BOOTS[F.hash(fit + c + a.hc) % BOOTS.length];
    const hipY = Y(97 - LIFT),
      fw = 0.5 + bw * 0.5;
    const leg = (hx, fx, side, o, dir) => {
      const dy = (o && o[0]) || 0,
        foot = [fx * fw * (wear.bare ? 0.72 : 1), 156 - dy],
        kn = [(hx + foot[0]) / 2 + side * (2.5 + ((o && o[1]) || 0)), (hipY + 156) / 2 - 2 - dy * 0.85];
      const r = wear.bare ? [7, 6.5, 5.5] : [m.h * 0.56, m.h * 0.45, m.h * 0.4 + 0.8];
      return limb([hx, hipY], kn, [foot[0], 146 - dy], r, wear.bare ? F.shade(pants === "#3a4560" ? "#4a3a5a" : pants, 0) : pants, { fold: !wear.bare }) + boot(foot[0], 161 - dy, dir || side, bc, !wear.bare && F.hash(c + fit) % 2);
    };
    const legs = wear.long ? boot(-11, 161, -1, bc) + boot(13, 161, 1, bc) : leg(-m.h * 0.48, lg[1], -1, lg[3], lg[5]) + (lg === LEGS.up ? crate(lg[2] * fw + 4) : "") + leg(m.h * 0.48 + 2, lg[2], 1, lg[4], lg[6]);
    /* Arme */
    const arm = (def, side) => {
      const s = [side < 0 ? -m.s + 5 : m.s - 3, 39];
      const tx = side * def[0] > 0 && !def[4] ? (Math.abs(def[0]) > 30 ? def[0] * k : side * Math.max(Math.abs(def[0]), m.w + m.b + 2)) : def[0];
      const { e, h } = joint(s, [tx, def[1]], 28, 26, def[3]);
      const wide = wear.cut === "w",
        r = fem ? [8.6, 7.2, 6.2] : [10, 8.4, 7.2],
        cuff = pt(e, h, wide ? 0.72 : 0.78);
      let o = "";
      const ang = def[2] === "fist" && ["stick", "hold", "high", "low"].includes(g ? x.armR || g[0] : "") && side > 0 && g ? 0 : ANG(e, h);
      const hnd = def[2] ? handG(def[2], h[0] + Math.cos((ANG(e, h) * Math.PI) / 180) * 2, h[1] + Math.sin((ANG(e, h) * Math.PI) / 180) * 2, ang, P.skin, fem ? 0.86 : 0.98, side) : "";
      if (wear.cut === "r") {
        const q = pt(e, h, 0.16);
        o = limb(e, pt(e, h, 0.5), h, [r[1] - 1, r[1] - 1.2, r[2] - 1.6], P.skin) + limb(s, e, q, [r[0], r[1] + 1, r[1] + 0.6], wear.arm, { fold: 1 }) + `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f1(ANG(e, h))})">${p(`M-4-${f1(r[1] + 2.4)}H3Q5 0 3 ${f1(r[1] + 2.4)}H-4Q-2 0-4-${f1(r[1] + 2.4)}Z`, F.shade(wear.arm, -0.1), K, 2.2)}</g>`;
      }
      else {
        const ring = (u, v, t, w) => { const q = pt(u, v, t); return `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f1(ANG(u, v))})"><path d="M-${w}-15V15H${w}V-15Z" fill="${wear.stripe}"/></g>`; };
        const st = wear.stripe ? [0.12, 0.48, 0.84].map(t => ring(s, e, t, 3)).join("") + [0.3, 0.66].map(t => ring(e, h, t, 2.800)).join("") : "";
        o = limb(s, e, cuff, wide ? [r[0], r[1] + 2, r[2] + 6] : r, wear.arm, { in: st, fold: 1 });
        const q = pt(e, h, wide ? 0.74 : 0.76);
        o += `<g transform="translate(${f1(q[0])} ${f1(q[1])}) rotate(${f1(ANG(e, h))})">${p(wide ? "M-3-13Q2-15 3-13V13Q2 15-3 13Q-5 0-3-13Z" : `M-3.500-${r[2] + 1.6}H3.500Q5 0 3.500 ${r[2] + 1.6}H-3.500Q-2 0-3.500-${r[2] + 1.6}Z`, wide ? "#e8b83a" : wear.cuff || wear.stripe || F.shade(wear.arm, -0.18), K, 2.2)}</g>`;
      }
      return { o, hnd, h };
    };
    const A = arm(al, -1),
      R = arm(ar, 1);
    // Stock, Ruder und Stab stehen auf dem Boden, egal wie groß die Figur ist
    const foot = { staff: 76, oar: 74, cane: 72 }[x.prop];
    const pr = g ? `<g transform="translate(${f1(R.h[0] + g[1])} ${f1(foot && mood !== "wow" ? m.hem(163) - foot : R.h[1] + g[2])}) scale(${g[3]} 1)">${PROP[x.prop]()}</g>` : "";
    const bodyT = `translate(${lg[0]} ${f1(up)})`; // Rumpf wächst nicht, die Beine tragen die Größe
    const hs = 0.62 * (0.35 + bk * 0.65);
    const head = gg => `<g transform="translate(1.500 ${f1(23 - 34 * hs)}) rotate(${f1(tilt)} 0 ${f1(26 * hs)}) scale(${hs.toFixed(3)})">${gg}</g>`;
    const cape = x.cape ? skirt(m.s - 2, m.s + 15, 32, 144, x.cape) : "";
    const neck = vol("M-8 14H10V31Q1 38-8 31Z", P.skin, sh("M-14 12H16V27Q1 34-14 25Z", 0.28));
    const scarf = x.scarf ? p("M10 34L23 56L13 60L3 38Z", x.scarf) + vol("M-13 23Q1 36 15 23L16 32Q1 46-14 32Z", x.scarf, sh("M4 22H20V44H2Z", 0.16)) : "";
    const tank = x.tank ? vol("M-15 30Q-15 20-6 20Q3 20 3 30V84H-15Z", "#ffb01e", sh("M-5 18V86H5V18Z", 0.2), hi("M-12 30V78H-9V28Z", 0.5)) + p("M-10 12H-2V21H-10Z", "#b9c4d6", K, 2.2) : "";
    const T = gg => `<g transform="${bodyT}">${gg}</g>`;
    const armFrontL = al[4],
      armFrontR = ar[4];
    return `<ellipse cx="4" cy="163" rx="${f1(40 * (0.4 + bw * 0.6))}" ry="7" fill="#2a1a30" opacity=".28"/><g transform="rotate(${lean} 0 164)">${T(cape + (tank && at(f1(-m.s + 2), 4, 1, tank)) + head(P.back) + (armFrontL ? "" : A.o + A.hnd))}${legs}${T((wear.skirt || "") + neck + wear.top + scarf + (x.pet ? at(f1(-m.s + 25), 2, 0.92, parrot()) : "") + head(P.head) + (armFrontL ? A.o + A.hnd : "") + (g && !g[4] ? R.o + R.hnd + pr + handThumb(R.h, P.skin) : R.o + pr + R.hnd))}</g>`;
  };
  const handThumb = (h, skin) => `<g transform="translate(${f1(h[0])} ${f1(h[1])})">${p("M-6 5Q-6-2 1-4Q8-5 8-1Q7 2 2 3Q1 8-3 9Z", skin, K, 2.2)}</g>`;
  F.figure = (a, x = {}, h = 160) =>
    `<svg class="fig" width="${Math.round(h * 0.62)}" height="${h}" viewBox="-76 -78 172 252" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${F.figureG(a, x)}</svg>`;

  /* Gesicht im runden Rahmen. a = Aussehen, bg = Hintergrundfarbe, mood = Stimmung, extra = { crown, shirt, hat, fit … } */
  F.face = function (a, bg, mood = "calm", size = 64, extra = {}) {
    a = F.avValid(a) ? a : F.AV_DEFAULT;
    // Farbe kommt auch aus Liga-Tabelle und Import: nur #rrggbb zulassen (B-054)
    bg = /^#[0-9a-f]{6}$/i.test(bg) ? bg : "#25a5e8";
    const id = "fc" + uid();
    const x = Object.assign({}, extra, { mood });
    const P = parts(Object.assign({}, a, { lash: x.lash, old: x.old, look: x.look }), x),
      c = /^#[0-9a-f]{6}$/i.test(extra.shirt || "") ? extra.shirt : "#ff4f3c";
    const m = { s: 28, w: 24, h: 24, b: 0 };
    const w = (WEAR[extra.fit] || (extra.shirt ? WEAR.hemd : WEAR.ringel))(c, m);
    const body = `<g transform="translate(-0.500-2) scale(1.55)">${limb([-24, 39], [-32, 60], [-34, 80], [10, 9, 8], w.arm)}${limb([26, 39], [34, 60], [36, 80], [10, 9, 8], w.arm)}${vol("M-8 8H10V31Q1 38-8 31Z", P.skin, sh("M-14 8H16V26Q1 33-14 25Z", 0.28))}${w.top}</g>`;
    return `<svg class="face" width="${size}" height="${size}" viewBox="-61 -92 124 124" aria-hidden="true"><clipPath id="${id}"><circle cx="1" cy="-30" r="62"/></clipPath><g clip-path="url(#${id})"><path d="M-70-100H70V40H-70Z" fill="${bg}"/><path d="M1-30L-90-70V-110H-40ZM1-30L0-120H50ZM1-30L90-70V-20ZM1-30L-90-10V30Z" fill="#fff" opacity=".18"/><g transform="translate(0 -8)">${P.back}<g transform="translate(0 -9)">${body}</g>${P.head}</g></g></svg>`;
  };

  /* ---------- Besetzung der Story ----------
     Aussehen je Boss und Figur: av = Gesicht, b = Statur, look = Zug um den Mund, armL/armR = Arme, jaw = Kiefer, nose = Nase, legs = Stand, übrige Felder wie F.figureG */
  const A = (s, h, hc, g = 0, b = 0, e = 0) => ({ s, h, hc, g, b, e });
  F.CAST = {
    "A1.1": { av: A(1, 0, 4, 0, 2, 1), b: [1.12, 0.98, 1, 0], look: "smirk", hat: 1, fit: "mantel", shirt: "#2f6fc2", prop: "keys", armL: "hip", armR: "high", legs: "wide", tilt: -4 },
    "A1.2": { av: A(4, 2, 5), b: [1.16, 0.9, 1.02, 0], old: 1, lash: 1, hat: 6, hatC: "#ff9a1e", fit: "schuerze", shirt: "#18a79b", prop: "tea", earring: 1, nose: 3, jaw: 3, armL: "hip", legs: "rest", tilt: -6 },
    "A1.3": { av: A(2, 1, 0, 0, 3), b: [0.92, 1.06, 0.96, 0], look: "smirk", hat: 9, hatC: "#e8372c", fit: "weste", shirt: "#8f4fc9", prop: "coins", nose: 2, armL: "open", legs: "stride", pet: 1, tilt: 5 },
    "A1.4": { av: A(0, 4, 6, 1, 0, 1), b: [0.92, 0.88, 1, 4], look: "flat", old: 1, lash: 1, fit: "kleid", shirt: "#e8372c", prop: "lamp", scarf: "#ffc524", nose: 1, legs: "shy", armR: "high", armL: "chest" },
    "A1.5": { av: A(1, 9, 3, 0, 1, 1), b: [1.1, 1.08, 0.94, 0], hat: 8, hatC: "#2fa84f", fit: "ringel", shirt: "#2f6fc2", prop: "oar", pants: "#8a5a2c", nose: 0, armL: "hip", legs: "cross", tilt: -5 },
    "A1.6": { av: A(3, 6, 0), b: [0.94, 1.06, 0.94, 0], look: "flat", lash: 1, hat: 3, fit: "mantel", shirt: "#1d3a72", prop: "map", nose: 0, armL: "both", legs: "firm", tilt: 4 },
    "A2.1": { av: A(0, 6, 3, 2, 0, 2), b: [0.92, 1, 0.96, 0], look: "smirk", lash: 1, hat: 4, fit: "weste", shirt: "#6a8f3a", prop: "glass", nose: 1, armL: "brow", legs: "up", tilt: -3 },
    "A2.2": { av: A(1, 8, 2, 0, 2), b: [1.2, 1, 0.98, 0], hat: 9, hatC: "#2fa84f", fit: "overall", shirt: "#2f6fc2", prop: "apple", nose: 3, armL: "hip", armR: "palm", legs: "wide" },
    "A2.3": { av: A(3, 5, 0), b: [1.02, 0.96, 0.98, 0], look: "smirk", lash: 1, hat: 6, hatC: "#25b7ff", fit: "kleid", shirt: "#8f4fc9", prop: "coins", earring: 1, nose: 0, jaw: 3, armL: "chest", legs: "cross", tilt: 6 },
    "A2.4": { av: A(0, 7, 6, 0, 3), b: [1.06, 0.88, 1.02, 4], look: "flat", old: 1, hat: 8, hatC: "#fff6e2", fit: "overall", shirt: "#c98a40", prop: "vane", nose: 2, jaw: 3, armL: "hat", legs: "stride" },
    "A2.5": { av: A(1, 3, 4), b: [0.92, 1.04, 0.95, 0], lash: 1, hat: 9, hatC: "#ffb01e", fit: "schuerze", shirt: "#f2a900", prop: "honey", nose: 1, armL: "both", legs: "rest", tilt: -6 },
    "A2.6": { av: A(2, 1, 5, 1, 2), b: [0.9, 1.08, 0.96, 3], look: "flat", old: 1, fit: "weste", shirt: "#7a3fb0", prop: "lamp", scarf: "#ff5a3c", nose: 2, jaw: 2, legs: "shy", armL: "back", tilt: 5 },
    "B1.1": { av: A(1, 7, 5, 0, 2, 1), b: [1.1, 0.96, 1, 3], look: "frown", old: 1, hat: 2, fit: "mantel", shirt: "#ffb01e", prop: "vane", nose: 3, armL: "raise", legs: "stride" },
    "B1.2": { av: A(2, 5, 1), b: [0.94, 1.06, 0.94, 0], look: "flat", lash: 1, hat: 3, fit: "mantel", shirt: "#16827a", prop: "paper", nose: 2, armL: "both", legs: "rest", tilt: 5 },
    "B1.3": { av: A(0, 0, 1, 0, 2), b: [1.24, 1.04, 0.94, 0], look: "frown", hat: 15, fit: "overall", shirt: "#e8372c", nose: 3, armL: "cross", pose: "cross", legs: "wide", tilt: 3 },
    "B1.4": { av: A(3, 3, 4), b: [0.96, 1.1, 0.92, 0], look: "smirk", lash: 1, hat: 11, fit: "hemd", shirt: "#1b6f8f", pants: "#13506a", nose: 3, armL: "hip", prop: "torch", tank: 1, legs: "stride" },
    "B1.5": { av: A(1, 1, 4, 1, 1), b: [0.92, 0.96, 1, 0], hat: 13, fit: "ringel", shirt: "#2fa84f", prop: "radio", nose: 1, jaw: 0, armL: "ear", legs: "rest", tilt: -6 },
    "B1.6": { av: A(0, 6, 6, 0, 0, 1), b: [0.98, 1.08, 0.92, 0], look: "frown", old: 1, lash: 1, hat: 7, hatC: "#1d3a72", fit: "mantel", shirt: "#1d3a72", prop: "glass", nose: 2, armL: "back", legs: "up" },
    "B2.1": { av: A(4, 4, 0), b: [0.88, 1.12, 0.9, 0], look: "flat", lash: 1, fit: "mantel", shirt: "#b3264a", prop: "paper", earring: 1, nose: 0, armL: "hip", legs: "cross", tilt: -5 },
    "B2.2": { av: A(1, 7, 5, 0, 3), b: [1.2, 0.98, 0.98, 0], look: "frown", old: 1, fit: "robe", shirt: "#8a1f3c", prop: "gavel", nose: 3, jaw: 3, armL: "chest" },
    "B2.3": { av: A(2, 5, 0, 2), b: [1.04, 0.98, 0.96, 0], look: "smirk", lash: 1, hat: 15, fit: "overall", shirt: "#ff8a1e", prop: "wrench", nose: 1, jaw: 1, armL: "hip", legs: "up", tilt: -4 },
    "B2.4": { av: A(5, 0, 0, 2, 3), b: [0.94, 1.12, 0.9, 0], look: "smirk", fit: "weste", shirt: "#33415f", prop: "quill", nose: 3, jaw: 2, armL: "cross", armR: "chinp", legs: "lean", tilt: 7 },
    "B2.5": { av: A(0, 3, 0, 1, 0, 1), b: [0.86, 1.1, 0.92, 0], look: "flat", lash: 1, fit: "robe", shirt: "#2b3a8f", prop: "glass", nose: 2, armL: "raise", tilt: -6 },
    "B2.6": { av: A(1, 1, 5, 2), b: [0.88, 1.08, 0.92, 2], look: "frown", old: 1, hat: 10, hatC: "#33415f", fit: "mantel", shirt: "#33415f", prop: "book", nose: 2, jaw: 2, legs: "shy", armL: "both", tilt: 4 },
    "C1.1": { av: A(0, 0, 5, 0, 2, 1), b: [0.92, 1.08, 0.95, 5], look: "flat", old: 1, hat: 14, hatC: "#6a74a8", fit: "robe", shirt: "#6a74a8", nose: 2, armL: "down", prop: "oar", tilt: 4 },
    "C1.2": { av: A(4, 3, 0), b: [0.94, 1.1, 0.9, 0], lash: 1, hat: 12, fit: "kleid", shirt: "#d6348a", prop: "mic", earring: 1, nose: 3, armL: "open", legs: "stride", tilt: -7 },
    "C1.3": { av: A(1, 7, 6, 1, 2), b: [1.16, 0.94, 1, 3], look: "flat", old: 1, fit: "robe", shirt: "#6b3f1e", nose: 3, jaw: 3, armL: "raise", prop: "openbook", tilt: 6 },
    "C1.4": { av: A(3, 2, 4), b: [1.02, 1, 0.95, 0], look: "smirk", lash: 1, hat: 12, fit: "schuerze", shirt: "#2fa84f", prop: "flower", nose: 3, jaw: 3, armL: "back", legs: "rest", tilt: -7 },
    "C1.5": { av: A(5, 8, 5, 0, 2), b: [1.12, 1.12, 0.9, 0], look: "frown", old: 1, hat: 3, fit: "mantel", shirt: "#4a4470", nose: 3, armL: "hip", prop: "oil", legs: "wide" },
    "C1.6": { av: A(2, 4, 6), b: [0.86, 1, 0.96, 4], look: "smirk", old: 1, lash: 1, fit: "robe", shirt: "#16827a", prop: "staff", earring: 1, nose: 2, armL: "open", tilt: -3 },
    "end:A1": { av: A(1, 7, 5, 0, 3, 1), b: [1.32, 0.94, 1.02, -2], look: "smirk", old: 1, hat: 3, fit: "mantel", shirt: "#c8302a", prop: "cane", nose: 3, jaw: 3, armL: "front", armR: "front", legs: "wide" },
    "end:A2": { av: A(0, 5, 0, 2), b: [0.8, 1.2, 0.86, 0], look: "flat", lash: 1, hat: 10, hatC: "#4a4458", fit: "mantel", shirt: "#4a4458", scarf: "#8f4fc9", nose: 2, legs: "shy", armL: "raise", prop: "scroll", tilt: -4 },
    "end:B1": { av: A(2, 3, 0, 0, 2), b: [1.36, 1.16, 0.92, 0], look: "frown", hat: 7, hatC: "#5a1f2c", fit: "mantel", shirt: "#8a1f2c", prop: "glass", nose: 2, armL: "hip", armR: "out", legs: "up", tilt: -3 },
    "end:B2": { av: A(0, 2, 6, 1, 3), b: [0.82, 1.1, 0.94, 6], look: "smirk", old: 1, hat: 10, hatC: "#1f5a4a", fit: "mantel", shirt: "#1f5a4a", nose: 2, jaw: 2, armL: "raise", prop: "openbook", legs: "stride", tilt: 6 },
    "end:C1": { av: A(0, 5, 5), b: [0.86, 1.2, 0.84, 0], look: "smirk", old: 1, lash: 1, fit: "mantel", shirt: "#2a2440", prop: "cane", cape: "#8f1f5a", scarf: "#ff4f8a", earring: 1, nose: 2, armL: "chest", armR: "low", legs: "stride", tilt: -5 },
    tomas: { av: A(2, 7, 6, 0, 2, 1), b: [1.12, 0.94, 1.02, 4], look: "smirk", old: 1, hat: 1, fit: "ringel", shirt: "#2f6fc2", prop: "staff", pants: "#6b4a2c", nose: 3, armL: "hip", legs: "cross" },
    marlen: { av: A(1, 6, 4, 1, 0, 2), b: [0.9, 1.08, 0.92, 0], look: "smirk", lash: 1, hat: 4, fit: "weste", shirt: "#18a79b", prop: "map", nose: 0, armL: "hip", legs: "up", tilt: -4 },
    crane: { av: A(0, 5, 5), b: [0.86, 1.2, 0.84, 0], look: "smirk", old: 1, lash: 1, fit: "mantel", shirt: "#2a2440", prop: "cane", cape: "#8f1f5a", scarf: "#ff4f8a", earring: 1, nose: 2, armL: "chest", armR: "low", legs: "stride", tilt: -5 },
    bo: { av: A(4, 2, 0, 1), b: [0.98, 0.98, 0.96, 0], lash: 1, hat: 13, fit: "hemd", shirt: "#ff9a1e", prop: "radio", nose: 3, jaw: 0, armL: "ear", legs: "rest", tilt: -5 }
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
  /* Figur der Story als Gruppe für Szenenbilder; x überschreibt Haltung, Gegenstand usw. */
  F.castG = (key, mood, x) => {
    const c = castOf(key);
    // Im Bild steht die Figur auf ihrem eigenen Boden: keine Kiste mitbringen
    const legs = c.legs === "up" ? "stride" : c.legs;
    return F.figureG((x && x.av) || c.av, Object.assign({}, c, { mood, legs }, x));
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
  F.heroG = (mood, x) => F.figureG(F.S && F.S.av, Object.assign(F.heroX(F.S, mood), x));
  F.hero = (mood, h, pose) => F.figure(F.S && F.S.av, Object.assign(F.heroX(F.S, mood), pose ? { pose } : {}), h);

})(window.F);
