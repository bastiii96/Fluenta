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
  F.COLORS = ["#25a5e8", "#ff6b4d", "#35b86b", "#ffb52e", "#e8559a", "#17b3b3", "#8f6be0", "#c98a52"];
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
    cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5M8 15l3 3 5-5"/>'),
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
    { n: "Schlapphut" },
    { n: "Lotsenmütze", need: 2 },
    { n: "Südwester", need: 4 },
    { n: "Kapitänsmütze", need: 8 },
    { n: "Entdeckerhut", need: 12 },
    { n: "Krone der Worte", need: 16 },
    { n: "Kopftuch", day: 7 },
    { n: "Dreispitz", day: 30 },
    { n: "Admiralshut", day: 100 }
  ];
  /* Rahmen ums Gesicht (F-094): day = Tage in Folge, box = Proviantkisten, price = Kristalle im Shop. Zeichnung: js/bilder.js */
  F.FRAMES = [
    { n: "Ohne" },
    { n: "Tau", day: 3 },
    { n: "Koralle", day: 14 },
    { n: "Gold", day: 60 },
    { n: "Bullauge", box: 4 },
    { n: "Welle", box: 12 },
    { n: "Kompass", box: 26 },
    { n: "Messing", price: 150 },
    { n: "Smaragd", price: 300 },
    { n: "Nachthimmel", price: 500 }
  ];
  F.outfitOf = S => F.heroX(S); // js/bilder.js
  /* Eigene Spielfigur als Porträt */
  F.mascot = (mood = "happy", size = 64) => F.face(F.S && F.S.av, F.S ? F.S.color : F.COLORS[0], mood, size, F.heroX(F.S));
  /* Avatar-Kreis für Listen: av = Konfiguration oder Startwert (z. B. Name/ID) */
  F.avatar = function (name, color, cls, av) {
    const cfg = F.avValid(av) ? av : F.avFromSeed(av || name || "?");
    const px = cls === "lg" ? 72 : cls === "sm" ? 34 : 44;
    return `<span class="av ${cls || ""}">${F.face(cfg, color || F.COLORS[0], "calm", px, F.outfitOf({ av: cfg }))}</span>`;
  };
})(window.F);
