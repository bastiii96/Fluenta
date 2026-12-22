/* Fluenta – Hilfsfunktionen. Globaler Namensraum F. */
"use strict";
window.F = window.F || {};
(function (F) {
  F.$ = s => document.querySelector(s);
  F.$$ = s => Array.from(document.querySelectorAll(s));
  F.esc = s =>
    String(s ?? "").replace(
      /[&<>"']/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
  F.LV = ["A1", "A2", "B1", "B2", "C1"];
  F.LVN = { A1: "Einstieg", A2: "Grundlagen", B1: "Mittelstufe", B2: "Selbstständig", C1: "Fortgeschritten" };
  // Richtwerte Cambridge English (kumulierte angeleitete Lernstunden)
  F.GLH = { A1: [90, 100], A2: [180, 200], B1: [350, 400], B2: [500, 600], C1: [700, 800] };

  F.RUB = {
    alltag: { n: "Alltag & Wohnen", d: "Familie, Wohnung, Termine, Freizeit", ic: "home" },
    essen: { n: "Essen & Einkaufen", d: "Restaurant, Supermarkt, Kochen, Bezahlen", ic: "cart" },
    reisen: { n: "Reisen & Urlaub", d: "Hotel, Flughafen, Wege, Ausflüge", ic: "plane" },
    smalltalk: { n: "Gespräche & Small Talk", d: "Floskeln, Reaktionen, Meinungen", ic: "chat" },
    business: { n: "Beruf & Büro", d: "E-Mails, Meetings, Telefonate, Kunden", ic: "brief" },
    technik: { n: "Technik & Handwerk", d: "Werkzeug, Bauteile, Maße, Fehler", ic: "gear" },
    ingenieur: { n: "Ingenieurwesen", d: "Konstruktion, Nutzlast, Rahmen, Toleranzen, Berechnung", ic: "ruler" },
    gesundheit: { n: "Gesundheit & Notfall", d: "Arzt, Apotheke, Beschwerden, Hilfe", ic: "heart" },
    pruefung: { n: "Prüfung & Zertifikat", d: "Mehr Grammatik und Fehlersuche (z. B. Cambridge, TOEIC)", ic: "cert" }
  };

  const pad = n => String(n).padStart(2, "0");
  F.iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  F.today = () => F.iso(new Date());
  F.addDays = (s, n) => {
    const d = s ? new Date(s + "T12:00:00") : new Date();
    d.setDate(d.getDate() + n);
    return F.iso(d);
  };
  F.dayDiff = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  F.weekOf = function (d) {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
    const day = (x.getDay() + 6) % 7;
    const mon = new Date(x);
    mon.setDate(x.getDate() - day);
    const th = new Date(mon);
    th.setDate(mon.getDate() + 3);
    const y = th.getFullYear();
    const j1 = new Date(y, 0, 4, 12);
    const wk = 1 + Math.round(((th - j1) / 864e5 - 3 + ((j1.getDay() + 6) % 7)) / 7);
    return {
      id: y + "-W" + pad(wk),
      mon: F.iso(mon),
      days: Array.from({ length: 7 }, (_, i) => F.addDays(F.iso(mon), i))
    };
  };
  F.weekById = function (id) {
    const [y, w] = id.split("-W").map(Number);
    const j4 = new Date(y, 0, 4, 12);
    const mon = new Date(j4);
    mon.setDate(j4.getDate() - ((j4.getDay() + 6) % 7) + (w - 1) * 7);
    return F.weekOf(mon);
  };

  F.hash = function (s) {
    let h = 2166136261;
    s = String(s);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  F.rng = function (seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  F.shuffle = function (a, r = Math.random) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  F.sample = (a, n, r) => F.shuffle(a, r).slice(0, n);
  F.wpick = function (pairs) {
    let t = 0;
    for (const [, w] of pairs) t += Math.max(0, w);
    let x = Math.random() * t;
    for (const [v, w] of pairs) {
      x -= Math.max(0, w);
      if (x <= 0) return v;
    }
    return pairs[0][0];
  };
  F.slug = s =>
    String(s)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
  F.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  F.clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  F.toast = function (msg, kind) {
    const d = document.createElement("div");
    d.className = "toast" + (kind ? " " + kind : "");
    d.textContent = msg;
    document.body.appendChild(d);
    setTimeout(() => d.classList.add("out"), 2400);
    setTimeout(() => d.remove(), 2800);
  };

  /* Überlagerungen (Lektion, Sheet): alles dahinter wird inert, damit Tastatur und Screenreader
     im Vordergrund bleiben. Esc schließt das oberste Element. */
  F.syncInert = function () {
    const sheet = !document.getElementById("sheet").hidden;
    const lesson = !document.getElementById("lesson").hidden;
    for (const id of ["app", "tabs"]) document.getElementById(id).inert = sheet || lesson;
    document.getElementById("lesson").inert = sheet && lesson;
  };
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || e.isComposing) return;
    if (!document.getElementById("sheet").hidden) {
      e.preventDefault();
      F.closeSheet();
    } else if (!document.getElementById("lesson").hidden) {
      const x = document.getElementById("lsX");
      if (x) {
        e.preventDefault();
        x.click();
      }
    }
  });

  /* Farben & Avatare */
  F.COLORS = ["#5b4cf5", "#ff6b4a", "#17b890", "#f5a623", "#e84393", "#2d9cdb", "#8e5cf7", "#ef5350"];
  F.initials = n =>
    (
      String(n || "?")
        .trim()
        .split(/\s+/)
        .map(w => w[0])
        .join("")
        .slice(0, 2) || "?"
    ).toUpperCase();

  /* Icons (eigene, schlichte SVG) */
  const sv = (p, f) =>
    `<svg viewBox="0 0 24 24" ${f ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'} aria-hidden="true">${p}</svg>`;
  F.IC = {
    star: sv('<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/>', 1),
    fire: sv('<path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5 0 2 1 3 2 3 0-3-1-6 .5-9z"/>', 1),
    bolt: sv('<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', 1),
    gem: sv('<path d="M6 3h12l4 6-10 12L2 9z"/>', 1),
    lock: sv('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
    x: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    ok: sv('<path d="M5 12.5l4.5 4.5L19 7"/>'),
    sound: sv('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
    rep: sv('<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>'),
    book: sv('<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/>'),
    ear: sv('<path d="M6 9a6 6 0 1 1 12 0c0 4-4 5-4 9a3 3 0 0 1-6 0"/><path d="M10 9a2 2 0 1 1 4 0"/>'),
    chat: sv('<path d="M4 5h16v11H9l-5 4z"/>'),
    err: sv('<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    cards: sv('<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v12"/>'),
    trophy: sv(
      '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>'
    ),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    path: sv(
      '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>'
    ),
    dumbbell: sv('<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>'),
    swords: sv(
      '<path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5L21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/>'
    ),
    home: sv('<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'),
    cart: sv('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h12L22 7H6"/>'),
    plane: sv(
      '<path d="M10.5 13.5L3 11l1.5-2 8 1 4.5-5a2 2 0 0 1 3 3l-5 4.5 1 8-2 1.5-2.5-7.5-3 3V21l-1.5 1-1-3.5L4 17.5l1-1.5h2.5z"/>'
    ),
    brief: sv(
      '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>'
    ),
    gear: sv(
      '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'
    ),
    heart: sv(
      '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'
    ),
    cert: sv('<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>'),
    ruler: sv('<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>'),
    bot: sv('<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13v1M15 13v1M9 17h6"/>'),
    sync: sv('<path d="M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M3 21v-5h5"/>'),
    share: sv(
      '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'
    ),
    bulb: sv('<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>'),
    map: sv('<path d="M9 4L3 6.5v14L9 18l6 2.5 6-2.5V4l-6 2.5zM9 4v14M15 6.5v14"/>'),
    scroll: sv('<path d="M6 3h11a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2z"/><path d="M8 8h7M8 12h7M8 16h4"/>'),
    flag: sv('<path d="M5 21V4M5 5h13l-3 4 3 4H5"/>'),
    arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    back: sv('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
    logout: sv('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    edit: sv('<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>')
  };
  F.stars = n =>
    '<span class="stars">' +
    [0, 1, 2].map(i => `<span class="${i < n ? "" : "off"}">${F.IC.star}</span>`).join("") +
    "</span>";

  /* ================= Avatare: menschliche Gesichter (eigene SVG, offline) =================
     Konfiguration: { s: Hautton, h: Frisur, hc: Haarfarbe, g: Brille, b: Bart, e: Augenfarbe }
     Hintergrund = Profilfarbe. Stimmungen: happy, sad, wow, think, calm. */
  F.AV = {
    skin: ["#f6d7c3", "#eec1a0", "#d9a27c", "#b97c55", "#8d5a3b", "#5e3b28"],
    hair: ["#2b2220", "#5a3a26", "#8c5f3a", "#d8b26e", "#b6532f", "#a7a7ad", "#e9e4dc"],
    hairN: ["Schwarz", "Dunkelbraun", "Braun", "Blond", "Rot", "Grau", "Weiß"],
    styles: ["Kurz", "Seitenscheitel", "Locken", "Lang", "Dutt", "Bob", "Zopf", "Glatze", "Stoppeln", "Pony"],
    glasses: ["Keine", "Rund", "Eckig"],
    beards: ["Kein Bart", "Dreitagebart", "Vollbart", "Schnurrbart"],
    eyes: ["#3b2a20", "#3c6e9e", "#4f7a4a", "#6b5a3a"]
  };
  F.AV_DEFAULT = { s: 1, h: 1, hc: 1, g: 0, b: 0, e: 0 };
  /* Startauswahl im Profil (Vorschläge, alle frei anpassbar) */
  F.AV_PRESETS = [
    { s: 1, h: 1, hc: 1, g: 0, b: 1, e: 1 },
    { s: 0, h: 3, hc: 3, g: 0, b: 0, e: 1 },
    { s: 3, h: 2, hc: 0, g: 0, b: 0, e: 0 },
    { s: 2, h: 0, hc: 0, g: 2, b: 2, e: 0 },
    { s: 0, h: 5, hc: 4, g: 1, b: 0, e: 2 },
    { s: 4, h: 4, hc: 0, g: 0, b: 0, e: 0 },
    { s: 1, h: 7, hc: 5, g: 2, b: 3, e: 1 },
    { s: 2, h: 6, hc: 2, g: 0, b: 0, e: 3 },
    { s: 5, h: 8, hc: 0, g: 0, b: 1, e: 0 },
    { s: 0, h: 9, hc: 3, g: 1, b: 0, e: 1 },
    { s: 3, h: 3, hc: 1, g: 0, b: 0, e: 0 },
    { s: 1, h: 0, hc: 6, g: 1, b: 2, e: 1 }
  ];
  F.avFromSeed = function (seed) {
    const r = F.rng(F.hash("av:" + seed));
    const pick = n => Math.floor(r() * n);
    const h = pick(F.AV.styles.length);
    const male = [0, 1, 7, 8].includes(h);
    return {
      s: pick(6),
      h,
      hc: [0, 1, 2, 3, 4, 0, 1, 5][pick(8)],
      g: r() < 0.25 ? 1 + pick(2) : 0,
      b: male && r() < 0.45 ? 1 + pick(3) : 0,
      e: pick(4)
    };
  };
  F.parseAv = function (x) {
    try {
      const o = typeof x === "string" ? JSON.parse(x) : x;
      return F.avValid(o) ? o : null;
    } catch (e) {
      return null;
    }
  };
  F.avValid = a => a && typeof a === "object" && [a.s, a.h, a.hc].every(x => Number.isInteger(x));

  function shade(hex, f) {
    // f < 0 dunkler, > 0 heller
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16,
      g = (n >> 8) & 255,
      b = n & 255;
    const t = f < 0 ? 0 : 255,
      p = Math.abs(f);
    r = Math.round((t - r) * p + r);
    g = Math.round((t - g) * p + g);
    b = Math.round((t - b) * p + b);
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  F.shade = shade;
  let FACEID = 0;
  /* Gesicht als SVG. a = Konfiguration, bg = Hintergrundfarbe, mood = Stimmung, extra = { crown, boss } */
  F.face = function (a, bg, mood = "calm", size = 64, extra = {}) {
    a = F.avValid(a) ? a : F.AV_DEFAULT;
    // Farbe kommt auch aus Liga-Tabelle und Import: nur #rrggbb zulassen (B-054)
    bg = /^#[0-9a-f]{6}$/i.test(bg) ? bg : "#5b4cf5";
    const id = "fc" + ++FACEID;
    const skin = F.AV.skin[a.s % 6],
      sk2 = shade(skin, -0.12),
      hair = F.AV.hair[a.hc % F.AV.hair.length],
      hair2 = shade(hair, -0.25);
    const ink = "#2a1f2d",
      eye = F.AV.eyes[(a.e || 0) % 4];
    const h = a.h % F.AV.styles.length;
    const shirt = extra.shirt || shade(bg || "#5b4cf5", -0.35);
    // Haare hinten (lange Frisuren)
    const back =
      {
        3: `<path d="M23 44 C21 22 35 13 50 13 C65 13 79 22 77 44 L80 84 C66 90 34 90 20 84Z" fill="${hair}"/>`,
        5: `<path d="M24 44 C22 23 36 14 50 14 C64 14 78 23 76 44 L77 66 C70 70 30 70 23 66Z" fill="${hair}"/>`,
        6: `<path d="M70 40 C82 46 84 66 76 80 C74 70 72 60 66 52Z" fill="${hair}"/>`,
        2: `<path d="M22 50 C14 30 30 10 50 11 C70 10 86 30 78 50 C80 60 74 64 70 60 L30 60 C26 64 20 60 22 50Z" fill="${hair}"/>`
      }[h] || "";
    // Haare vorne
    const front = {
      0: `<path d="M27 40 C27 22 38 16 50 16 C63 16 74 22 73 40 C70 32 64 28 56 29 C48 30 38 28 31 33 C29 35 28 38 27 40Z" fill="${hair}"/>`,
      1: `<path d="M27 42 C25 22 38 15 51 15 C64 15 75 23 73 42 C72 34 68 30 62 27 C52 33 40 34 30 33 C28 36 27 39 27 42Z" fill="${hair}"/><path d="M62 27 C56 31 48 33 41 33" stroke="${hair2}" stroke-width="1.4" fill="none" opacity=".5"/>`,
      2: `<path d="M26 42 C22 26 34 16 50 16 C66 16 78 26 74 42 C72 34 66 34 64 30 C60 34 54 32 50 29 C46 32 40 34 36 30 C34 34 28 34 26 42Z" fill="${hair}"/><g fill="${hair}"><circle cx="30" cy="30" r="7"/><circle cx="40" cy="22" r="8"/><circle cx="52" cy="19" r="8"/><circle cx="63" cy="23" r="8"/><circle cx="71" cy="31" r="7"/></g>`,
      3: `<path d="M27 46 C24 24 37 16 50 16 C63 16 76 24 73 46 C70 34 64 28 55 27 C50 32 40 34 31 36 C29 39 28 42 27 46Z" fill="${hair}"/>`,
      4: `<circle cx="50" cy="16" r="8" fill="${hair}"/><path d="M27 41 C26 23 38 17 50 17 C62 17 74 23 73 41 C70 31 62 26 50 26 C38 26 30 31 27 41Z" fill="${hair}"/>`,
      5: `<path d="M26 46 C23 24 37 16 50 16 C63 16 77 24 74 46 C72 36 68 32 64 30 C58 34 42 34 36 30 C32 32 28 36 26 46Z" fill="${hair}"/>`,
      6: `<path d="M27 42 C26 23 38 17 50 17 C62 17 74 23 73 42 C70 31 62 27 50 27 C38 27 30 31 27 42Z" fill="${hair}"/><circle cx="72" cy="38" r="3" fill="${hair2}"/>`,
      7: `<path d="M27 46 C26 42 27 38 29 36 C30 40 30 44 29 48Z M73 46 C74 42 73 38 71 36 C70 40 70 44 71 48Z" fill="${hair}"/>`,
      8: `<path d="M28 38 C28 22 39 18 50 18 C61 18 72 22 72 38 C64 30 36 30 28 38Z" fill="${hair}" opacity=".85"/>`,
      9: `<path d="M27 44 C25 22 38 15 50 15 C62 15 75 22 73 44 C72 38 70 36 68 36 L32 36 C30 36 28 38 27 44Z" fill="${hair}"/><path d="M32 36 L68 36" stroke="${hair2}" stroke-width="1" opacity=".4"/>`
    }[h];
    // Augen, Brauen, Mund je Stimmung
    const E = { l: 41, r: 59, y: 47 };
    let eyes, brows, mouth;
    const pupil = (x, y, r) =>
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="${eye}"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.28}" fill="#fff"/>`;
    const browC = hair === "#e9e4dc" || hair === "#a7a7ad" ? shade(hair, -0.35) : hair2;
    if (mood === "happy") {
      eyes = `<path d="M${E.l - 4} ${E.y + 1} Q${E.l} ${E.y - 4} ${E.l + 4} ${E.y + 1}M${E.r - 4} ${E.y + 1} Q${E.r} ${E.y - 4} ${E.r + 4} ${E.y + 1}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
      brows = `<path d="M${E.l - 5} ${E.y - 7} Q${E.l} ${E.y - 10} ${E.l + 5} ${E.y - 8}M${E.r - 5} ${E.y - 8} Q${E.r} ${E.y - 10} ${E.r + 5} ${E.y - 7}" stroke="${browC}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M42 59 Q50 67 58 59 Q50 62 42 59Z" fill="#7a2e3a" stroke="#7a2e3a" stroke-width="1.6" stroke-linejoin="round"/><path d="M45 60.5 Q50 62.2 55 60.5" stroke="#fff" stroke-width="1.6" fill="none"/>`;
    } else if (mood === "sad") {
      eyes = pupil(E.l, E.y + 1, 2.6) + pupil(E.r, E.y + 1, 2.6);
      brows = `<path d="M${E.l - 5} ${E.y - 6} L${E.l + 4} ${E.y - 9}M${E.r - 4} ${E.y - 9} L${E.r + 5} ${E.y - 6}" stroke="${browC}" stroke-width="2.2" stroke-linecap="round"/>`;
      mouth = `<path d="M44 63 Q50 58 56 63" stroke="#7a2e3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    } else if (mood === "wow") {
      eyes = pupil(E.l, E.y, 3.2) + pupil(E.r, E.y, 3.2);
      brows = `<path d="M${E.l - 5} ${E.y - 10} Q${E.l} ${E.y - 13} ${E.l + 5} ${E.y - 10}M${E.r - 5} ${E.y - 10} Q${E.r} ${E.y - 13} ${E.r + 5} ${E.y - 10}" stroke="${browC}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      mouth = `<ellipse cx="50" cy="61" rx="3.6" ry="4.4" fill="#7a2e3a"/>`;
    } else if (mood === "think") {
      eyes = pupil(E.l + 1, E.y - 1, 2.5) + pupil(E.r + 1, E.y - 1, 2.5);
      brows = `<path d="M${E.l - 5} ${E.y - 8} L${E.l + 5} ${E.y - 8}M${E.r - 5} ${E.y - 10} Q${E.r} ${E.y - 12} ${E.r + 5} ${E.y - 9}" stroke="${browC}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M45 61 Q51 59 56 61.5" stroke="#7a2e3a" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    } else if (mood === "grim") {
      // Boss
      eyes = pupil(E.l, E.y, 2.6) + pupil(E.r, E.y, 2.6);
      brows = `<path d="M${E.l - 6} ${E.y - 9} L${E.l + 5} ${E.y - 5}M${E.r - 5} ${E.y - 5} L${E.r + 6} ${E.y - 9}" stroke="${browC}" stroke-width="2.8" stroke-linecap="round"/>`;
      mouth = `<path d="M43 61 Q50 65 57 60" stroke="#7a2e3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    } else {
      eyes = pupil(E.l, E.y, 2.6) + pupil(E.r, E.y, 2.6);
      brows = `<path d="M${E.l - 5} ${E.y - 8} Q${E.l} ${E.y - 10} ${E.l + 5} ${E.y - 8}M${E.r - 5} ${E.y - 8} Q${E.r} ${E.y - 10} ${E.r + 5} ${E.y - 8}" stroke="${browC}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M43 59.5 Q50 65 57 59.5" stroke="#7a2e3a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    }
    const beard =
      {
        1: `<path d="M29 54 C30 66 40 74 50 74 C60 74 70 66 71 54 C68 62 60 67 50 67 C40 67 32 62 29 54Z" fill="${hair}" opacity=".35"/>`,
        2: `<path d="M28 50 C28 68 38 78 50 78 C62 78 72 68 72 50 C70 56 66 58 62 57 C58 63 42 63 38 57 C34 58 30 56 28 50Z" fill="${hair}"/><path d="M43 59 Q50 64 57 59" stroke="#7a2e3a" stroke-width="2" fill="none" stroke-linecap="round"/>`,
        3: `<path d="M40 57 C44 53 48 55 50 56 C52 55 56 53 60 57 C56 58 52 58 50 57.5 C48 58 44 58 40 57Z" fill="${hair}"/>`
      }[a.b] || "";
    const glass =
      a.g === 1
        ? `<g fill="none" stroke="${ink}" stroke-width="1.8"><circle cx="${E.l}" cy="${E.y}" r="6.5"/><circle cx="${E.r}" cy="${E.y}" r="6.5"/><path d="M${E.l + 6.5} ${E.y} Q50 ${E.y - 2} ${E.r - 6.5} ${E.y}M${E.l - 6.5} ${E.y - 1} L28 ${E.y - 3}M${E.r + 6.5} ${E.y - 1} L72 ${E.y - 3}"/></g>`
        : a.g === 2
          ? `<g fill="none" stroke="${ink}" stroke-width="2"><rect x="${E.l - 7.5}" y="${E.y - 5.5}" width="15" height="11" rx="3"/><rect x="${E.r - 7.5}" y="${E.y - 5.5}" width="15" height="11" rx="3"/><path d="M${E.l + 7.5} ${E.y - 1} L${E.r - 7.5} ${E.y - 1}M${E.l - 7.5} ${E.y - 2} L28 ${E.y - 3}M${E.r + 7.5} ${E.y - 2} L72 ${E.y - 3}"/></g>`
          : "";
    const crown = extra.crown
      ? `<path d="M35 21 L38 9 L44 16 L50 7 L56 16 L62 9 L65 21Z" fill="#ffc531" stroke="#c98a00" stroke-width="1.5" stroke-linejoin="round"/><circle cx="50" cy="15" r="2" fill="#ff6b4a"/>`
      : "";
    const hats = [
      "",
      `<path d="M26 31C26 17 74 17 74 31Z" fill="#24507a"/><path d="M24 31h52v5H24Z" fill="#16365a"/><path d="M50 36c14 0 22 1 27 5-9 1-18 0-27-1Z" fill="#16365a"/>`,
      `<path d="M27 30C27 10 73 10 73 30Z" fill="#ffc531"/><path d="M17 36C22 28 78 28 83 36 70 32 30 32 17 36Z" fill="#e5a800"/>`,
      `<path d="M22 24C26 10 74 10 78 24L72 32H28Z" fill="#fff"/><path d="M27 29h46v6H27Z" fill="#1c2340"/><path d="M30 35h40c-4 5-36 5-40 0Z" fill="#0f142a"/><circle cx="50" cy="26" r="4.5" fill="#ffc531"/>`,
      `<path d="M31 30C31 10 42 13 50 16 58 13 69 10 69 30Z" fill="#a67c3d"/><path d="M14 33C30 27 70 27 86 33 70 39 30 39 14 33Z" fill="#8a6a3a"/><path d="M31 27h38v4H31Z" fill="#5a4326"/>`,
      `<path d="M30 30 33 12l10 9 7-12 7 12 10-9 3 18Z" fill="#ffc531" stroke="#c98a00" stroke-width="1.5"/><circle cx="50" cy="23" r="3" fill="#8f73e6"/>`
    ];
    const hat = hats[extra.hat] || "";
    return `<svg class="face" width="${size}" height="${size}" viewBox="7 6 86 86" aria-hidden="true"><defs><clipPath id="${id}"><circle cx="50" cy="49" r="43"/></clipPath></defs>
      <g clip-path="url(#${id})"><rect width="100" height="100" fill="${bg || "#5b4cf5"}"/>${back}
      <path d="M12 104 C14 84 30 76 50 76 C70 76 86 84 88 104Z" fill="${shirt}"/>
      <path d="M42 62 L42 78 Q50 84 58 78 L58 62Z" fill="${sk2}"/>
      <circle cx="27" cy="50" r="5.5" fill="${sk2}"/><circle cx="73" cy="50" r="5.5" fill="${sk2}"/>
      <ellipse cx="50" cy="47" rx="23" ry="26" fill="${skin}"/>
      <circle cx="36" cy="56" r="4" fill="#ff8a7a" opacity=".22"/><circle cx="64" cy="56" r="4" fill="#ff8a7a" opacity=".22"/>
      ${brows}${eyes}<path d="M50 50 Q47.5 55.5 51 56" stroke="${sk2}" stroke-width="2" fill="none" stroke-linecap="round"/>${mouth}${beard}${front}${glass}</g>${hat}${crown}</svg>`;
  };
  /* Gesicht des aktuellen Profils (ersetzt das alte Maskottchen in Lektionen) */
  /* Kleidung der Spielfigur: nur Aussehen, freigeschaltet durch besiegte Bosse (F-085) */
  F.OUTFITS = [
    { n: "Schlicht", c: "" },
    { n: "Matrose", c: "#24507a", need: 1 },
    { n: "Ölzeug", c: "#ffc531", need: 3 },
    { n: "Offizier", c: "#1c2340", need: 6 },
    { n: "Entdecker", c: "#8a6a3a", need: 10 },
    { n: "Nebelmantel", c: "#6a69bd", need: 14 }
  ];
  F.HATS = [
    { n: "Kein Hut" },
    { n: "Lotsenmütze", need: 2 },
    { n: "Südwester", need: 4 },
    { n: "Kapitänsmütze", need: 8 },
    { n: "Entdeckerhut", need: 12 },
    { n: "Krone der Worte", need: 16 }
  ];
  F.outfitOf = S => ({ shirt: (F.OUTFITS[(S.av && S.av.o) || 0] || {}).c || undefined, hat: (S.av && S.av.ht) || 0 });
  F.mascot = function (mood = "happy", size = 64) {
    const S = F.S;
    return F.face(S && S.av, S ? S.color : "#5b4cf5", mood === "happy" ? "happy" : mood, size, S ? F.outfitOf(S) : {});
  };
  /* Logo: Sprechblase der Marke (bleibt als App-Symbol) */
  F.bubble = function (size = 28) {
    return `<svg class="mascot" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M8 14a10 10 0 0 1 10-10h28a10 10 0 0 1 10 10v24a10 10 0 0 1-10 10H26l-12 10v-10.5A10 10 0 0 1 8 38z" fill="#5b4cf5"/>
      <path d="M12 15a7 7 0 0 1 7-7h26a7 7 0 0 1 7 7v22a7 7 0 0 1-7 7H19a7 7 0 0 1-7-7z" fill="#fff"/>
      <path d="M21 27q3-4 6 0M37 27q3-4 6 0" stroke="#24183d" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M24 37c3 4 13 4 16 0" stroke="#24183d" stroke-width="3" fill="none" stroke-linecap="round"/>
    </svg>`;
  };
  /* Avatar-Kreis für Listen: av = Konfiguration oder Startwert (z. B. Name/ID) */
  F.avatar = function (name, color, cls, av) {
    const cfg = F.avValid(av) ? av : F.avFromSeed(av || name || "?");
    const px = cls === "lg" ? 72 : cls === "sm" ? 34 : 44;
    return `<span class="av ${cls || ""}">${F.face(cfg, color || F.COLORS[0], "calm", px, F.outfitOf({ av: cfg }))}</span>`;
  };
  F.logo = (size = 28) => `<span class="logo">${F.bubble(size)}<b>Fluenta</b></span>`;
})(window.F);
