/* Fluenta – Inhalte laden und aufbereiten.
   Inhaltsdateien liegen in /content und rufen Fluenta.pack({...}) auf.
   Welche Dateien geladen werden, steht in content/manifest.js.
   Script-Tags statt fetch(), damit es auch direkt aus dem OneDrive-Ordner (file://) läuft. */
"use strict";
(function (F) {
  const C = (F.C = {
    packs: [],
    topics: [],
    tb: {},
    items: [],
    ib: {},
    v: [],
    vb: {},
    problems: [],
    lang: null,
    reads: [],
    rb: {},
    sets: {},
    curr: null,
    stages: [],
    units: {},
    story: null,
    accept: null,
    writing: null
  });
  let currDef = null;
  let manifestFiles = null;
  F.LANGS = [];
  F.L = { code: "en", name: "Englisch", native: "English", speech: "en-GB", folder: "en" };

  window.Fluenta = {
    languages(list) {
      F.LANGS = Array.isArray(list) ? list : [];
    },
    manifest(files) {
      manifestFiles = files;
    },
    curriculum(list) {
      currDef = list;
    },
    story(def) {
      C.story = def;
    },
    /* weitere richtige Antworten, amerikanische Schreibweisen, bekannte Wörter (content/<sprache>/accept.js) */
    accept(def) {
      C.accept = def;
    },
    /* Schreibaufträge je Insel (content/<sprache>/writing.js, F-092) */
    writing(def) {
      C.writing = def;
    },
    pack(p) {
      C.packs.push(p);
    }
  };

  function loadScript(src) {
    return new Promise(res => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = () => {
        s.remove();
        res(true);
      };
      s.onerror = () => {
        C.problems.push("Datei fehlt oder ist fehlerhaft: " + src);
        s.remove();
        res(false);
      };
      document.head.appendChild(s);
    });
  }
  const bust = () => (location.protocol.startsWith("http") ? "?v=" + (window.FLUENTA_VERSION || "1") : "");

  F.loadLanguages = async function () {
    await loadScript("content/languages.js" + bust());
    if (!F.LANGS.length) F.LANGS = [F.L];
  };
  F.langInfo = code => F.LANGS.find(l => l.code === code) || F.LANGS[0];

  /* Inhalte einer Sprache laden (Ordner content/<folder>/ + eigene importierte Pakete) */
  F.loadContent = async function (code) {
    const L = F.langInfo(code);
    F.L = L;
    if (F.pickVoice) F.pickVoice();
    if (C.lang === L.code && C.topics.length) return;
    C.packs = [];
    C.problems = [];
    manifestFiles = null;
    currDef = null;
    C.story = null;
    C.writing = null;
    await loadScript("content/" + L.folder + "/manifest.js" + bust());
    if (!manifestFiles) {
      C.problems.push("content/" + L.folder + "/manifest.js fehlt");
      manifestFiles = [];
    }
    const files = manifestFiles.slice();
    await Promise.all(files.map(f => loadScript("content/" + L.folder + "/" + f + bust())));
    for (const p of F.customPacks(L.code)) C.packs.push(p);
    C.lang = L.code;
    build();
  };

  /* Eigene Pakete, direkt in der App importiert (nur auf diesem Gerät) */
  const kCustom = code => "fluenta.custom." + code;
  F.customPacks = code => {
    try {
      return JSON.parse(localStorage.getItem(kCustom(code)) || "[]");
    } catch (e) {
      return [];
    }
  };
  /* Import läuft isoliert in einem Sandbox-iframe (eigener, leerer Ursprung): Eine fremde Paketdatei kann dort
     Code enthalten, kommt aber weder an den Spielstand (localStorage) noch an die Liga-Adresse.
     Zurück kommen nur reine Daten (JSON). */
  const SANDBOX = `<script>onmessage=e=>{const got=[];const stub={pack:p=>got.push(p),manifest(){},languages(){},curriculum(){},story(){},accept(){}};
    try{const t=String(e.data).trim();if(t.startsWith("{"))got.push(JSON.parse(t));else new Function("Fluenta",t)(stub);
    parent.postMessage({ok:1,packs:JSON.parse(JSON.stringify(got))},"*")}catch(x){parent.postMessage({ok:0,err:String(x&&x.message||x)},"*")}}<\/script>`;
  function evalIsolated(text) {
    return new Promise((resolve, reject) => {
      const fr = document.createElement("iframe");
      fr.sandbox = "allow-scripts";
      fr.hidden = true;
      fr.srcdoc = SANDBOX;
      const done = () => {
        clearTimeout(t);
        removeEventListener("message", onMsg);
        fr.remove();
      };
      const onMsg = e => {
        if (e.source !== fr.contentWindow) return;
        done();
        e.data && e.data.ok ? resolve(e.data.packs) : reject(new Error((e.data && e.data.err) || "Datei unlesbar"));
      };
      const t = setTimeout(() => {
        done();
        reject(new Error("Zeitüberschreitung beim Lesen der Datei"));
      }, 5000);
      addEventListener("message", onMsg);
      fr.onload = () => fr.contentWindow.postMessage(text, "*");
      document.body.appendChild(fr);
    });
  }
  const isPack = p =>
    p &&
    typeof p === "object" &&
    !Array.isArray(p) &&
    ["topics", "vocab", "dialogs", "reads"].every(k => p[k] === undefined || Array.isArray(p[k]));
  F.importPackText = async function (text, code) {
    if (String(text).length > 3e6) throw new Error("Datei zu groß (max. 3 MB)");
    const got = (await evalIsolated(String(text))).filter(isPack);
    if (!got.length) throw new Error("Keine Fluenta.pack(...)-Angabe gefunden");
    const list = F.customPacks(code).filter(p => !got.some(g => g.id === p.id));
    for (const p of got) {
      if (!p.id || typeof p.id !== "string") p.id = "eigen-" + F.uid();
      list.push(p);
    }
    localStorage.setItem(kCustom(code), JSON.stringify(list));
    C.lang = null; // neu aufbauen
    return got;
  };
  F.removeCustomPack = function (id, code) {
    localStorage.setItem(kCustom(code), JSON.stringify(F.customPacks(code).filter(p => p.id !== id)));
    C.lang = null;
  };

  const KIND = it => (it.m ? "m" : it.g ? "g" : it.s ? "s" : it.e ? "e" : it.t ? "t" : null);

  function validItem(it, where) {
    const k = KIND(it);
    const bad = msg => {
      C.problems.push(where + ": " + msg);
      return false;
    };
    if (!k) return bad("unbekannter Aufgabentyp");
    if (k === "m") {
      if (!it.m.includes("___")) return bad("m ohne ___");
      if (!Array.isArray(it.o) || it.o.length < 2) return bad("m braucht o[]");
      if (it.w && it.w.length !== it.o.length) return bad("m: w und o ungleich lang");
    }
    if (k === "g" && (!it.g.includes("___") || !Array.isArray(it.a) || !it.a.length))
      return bad("g braucht ___ und a[]");
    if (k === "t" && (!Array.isArray(it.a) || !it.a.length)) return bad("t braucht a[]");
    if (k === "e") {
      const n = it.e.split(" ").length;
      if (typeof it.x !== "number" || it.x < 0 || it.x >= n) return bad("e: x außerhalb des Satzes");
      if (!it.f || !it.why) return bad("e braucht f und why");
    }
    if (it.tr)
      for (const p of it.tr) {
        try {
          new RegExp(p[0], "i");
        } catch (e) {
          return bad("ungültiger Regex " + p[0]);
        }
      }
    return true;
  }

  function addV(w, lv, rub, src, set) {
    const [en, de, ex, note] = w;
    if (!en || !de) {
      C.problems.push("Vokabel ohne en/de in " + src);
      return;
    }
    const id = "v:" + F.slug(en);
    const ex0 = C.vb[id];
    if (ex0) {
      if (rub && !ex0.rubs.includes(rub)) ex0.rubs.push(rub);
      if (set && !ex0.set) ex0.set = set;
      return;
    }
    const o = {
      id,
      kind: "v",
      en,
      de,
      ex: ex || "",
      note: note || "",
      lv,
      rubs: rub ? [rub] : ["alltag"],
      src,
      set: set || ""
    };
    C.v.push(o);
    C.vb[id] = o;
  }

  function build() {
    C.topics = [];
    C.tb = {};
    C.items = [];
    C.ib = {};
    C.v = [];
    C.vb = {};
    C.reads = [];
    C.rb = {};
    C.sets = {};
    for (const p of C.packs) {
      for (const t of p.topics || []) {
        if (!t.id || !F.LV.includes(t.lv)) {
          C.problems.push("Thema ohne id/lv in " + p.id);
          continue;
        }
        if (C.tb[t.id]) {
          C.problems.push("doppelte Themen-id " + t.id);
          continue;
        }
        const tt = {
          id: t.id,
          lv: t.lv,
          title: t.title,
          tip: t.tip || "",
          rule: t.rule || "",
          ex: t.ex || [],
          pack: p.id,
          order: C.topics.length
        };
        C.topics.push(tt);
        C.tb[tt.id] = tt;
        (t.items || []).forEach((it, i) => {
          const where = t.id + "#" + i;
          if (!validItem(it, where)) return;
          const id = it.id || t.id + ":" + i; // feste id (B-064), sonst berechnet
          const o = Object.assign({}, it, { id, kind: KIND(it), topic: t.id, lv: t.lv });
          C.items.push(o);
          C.ib[id] = o;
        });
      }
      for (const g of p.vocab || []) {
        const lv = F.LV.includes(g.lv) ? g.lv : "A2";
        if (g.set && !C.sets[g.set]) C.sets[g.set] = { id: g.set, title: g.title || g.set, lv, rub: g.rub || "alltag" };
        for (const w of g.words || []) addV(w, lv, g.rub, p.id, g.set);
      }
      for (const r of p.reads || []) {
        if (!r.id || !r.text || !Array.isArray(r.q)) {
          C.problems.push("Lesetext fehlerhaft in " + p.id);
          continue;
        }
        if (C.rb[r.id]) {
          C.problems.push("doppelte Lesetext-id " + r.id);
          continue;
        }
        const rd = {
          id: r.id,
          lv: F.LV.includes(r.lv) ? r.lv : "B1",
          rub: r.rub || "alltag",
          title: r.title || "",
          text: r.text,
          listen: !!r.listen,
          qs: []
        };
        r.q.forEach((x, i) => {
          if (!x.q || !Array.isArray(x.o) || x.o.length < 2) {
            C.problems.push("Lesefrage fehlerhaft " + r.id + "#" + i);
            return;
          }
          const id = x.id || "r:" + r.id + ":" + i; // feste id (B-064), sonst berechnet
          const o = { id, kind: "rd", read: r.id, q: x.q, o: x.o, w: x.w || [], lv: rd.lv, rubs: [rd.rub] };
          C.items.push(o);
          C.ib[id] = o;
          rd.qs.push(o);
        });
        C.reads.push(rd);
        C.rb[rd.id] = rd;
      }
      (p.dialogs || []).forEach((d, i) => {
        if (!d.c || !Array.isArray(d.o) || d.o.length < 2) {
          C.problems.push("Dialog fehlerhaft " + p.id + "#" + i);
          return;
        }
        const id = d.id || "d:" + p.id + ":" + i; // feste id (B-064), sonst berechnet
        const o = Object.assign({}, d, {
          id,
          kind: "dlg",
          lv: F.LV.includes(d.lv) ? d.lv : "A2",
          rubs: [d.rub || "smalltalk"]
        });
        C.items.push(o);
        C.ib[id] = o;
      });
    }
    autoSets();
    buildCurriculum();
    if (C.problems.length) console.warn("Fluenta Inhaltsprobleme:", C.problems);
  }

  /* Wörter ohne eigenes Set werden in Häppchen à 15 aufgeteilt: Set-ID "A1-alltag-1" usw. */
  const CHUNK = 15;
  function autoSets() {
    const groups = {};
    for (const v of C.v)
      if (!v.set) {
        const k = v.lv + "-" + v.rubs[0];
        (groups[k] = groups[k] || []).push(v);
      }
    for (const k in groups) {
      const list = groups[k];
      const n = Math.max(1, Math.round(list.length / CHUNK));
      const size = Math.ceil(list.length / n);
      for (let i = 0; i < n; i++) {
        const id = k + "-" + (i + 1);
        const [lv, rub] = k.split("-");
        C.sets[id] = {
          id,
          lv,
          rub,
          title: (F.RUB[rub] ? F.RUB[rub].n : rub) + (n > 1 ? " " + (i + 1) : ""),
          auto: true
        };
        list.slice(i * size, (i + 1) * size).forEach(v => {
          v.set = id;
        });
      }
    }
    for (const id in C.sets) C.sets[id].words = C.v.filter(v => v.set === id);
  }

  /* ---------- Lernpfad: Niveaus → Stufen → Einheiten ----------
     Einheit-Referenzen: "g:<thema>", "v:<set>", "r:<lesetext>". Schlüssel im Spielstand:
     Grammatik = Themen-ID (kompatibel zu älteren Spielständen), sonst die Referenz selbst. */
  F.unitKey = ref => (ref.startsWith("g:") ? ref.slice(2) : ref);
  const KINDN = { g: "Grammatik", v: "Wortschatz", r: "Lesen & Dialoge" };
  function unitInfo(ref, stage, optional) {
    const [k, id] = [ref.slice(0, 1), ref.slice(2)];
    if (k === "g") {
      const t = C.tb[id];
      if (!t) return null;
      return { ref, key: id, kind: "g", kn: KINDN.g, title: t.title, sub: t.tip, lv: t.lv, stage: stage.id, optional };
    }
    if (k === "v") {
      const st = C.sets[id];
      if (!st || !st.words.length) return null;
      return {
        ref,
        key: ref,
        kind: "v",
        kn: KINDN.v,
        title: st.title,
        sub: st.words.length + " Wörter · " + (F.RUB[st.rub] ? F.RUB[st.rub].n : ""),
        lv: st.lv,
        rub: st.rub,
        stage: stage.id,
        optional,
        set: id
      };
    }
    if (k === "r") {
      const r = C.rb[id];
      if (!r) return null;
      return {
        ref,
        key: ref,
        kind: "r",
        kn: r.listen ? "Hören" : KINDN.r,
        listen: r.listen,
        title: r.title,
        sub: r.qs.length + (r.listen ? " Fragen zum Gehörten" : " Fragen zum Text + Dialoge"),
        lv: r.lv,
        rub: r.rub,
        stage: stage.id,
        optional,
        read: id
      };
    }
    return null;
  }
  function buildCurriculum() {
    C.stages = [];
    C.units = {};
    const def = Array.isArray(currDef) ? currDef : [];
    const used = new Set();
    for (const s of def) {
      if (!s.id || !F.LV.includes(s.lv)) {
        C.problems.push("Stufe ohne id/lv im Lernpfad");
        continue;
      }
      const st = { id: s.id, lv: s.lv, title: s.title || s.id, can: s.can || "", fight: s.fight || "mix", units: [], extra: [] };
      for (const ref of s.units || []) {
        const u = unitInfo(ref, st, false);
        if (u) {
          st.units.push(u);
          C.units[u.key] = u;
          used.add(ref);
        } else C.problems.push("Lernpfad: Einheit fehlt " + ref);
      }
      for (const ref of s.extra || []) {
        const u = unitInfo(ref, st, true);
        if (u) {
          st.extra.push(u);
          C.units[u.key] = u;
          used.add(ref);
        } else C.problems.push("Lernpfad: Extra fehlt " + ref);
      }
      C.stages.push(st);
    }
    // Alles, was im Lernpfad fehlt (z. B. importierte Pakete), wird automatisch an die letzte Stufe des Niveaus angehängt
    for (const lv of F.LV) {
      let last = C.stages.filter(s => s.lv === lv).pop();
      if (!last) {
        last = { id: lv + ".1", lv, title: F.LVN[lv], can: "", units: [], extra: [] };
        C.stages.push(last);
      }
      const add = ref => {
        if (used.has(ref)) return;
        const u = unitInfo(ref, last, false);
        if (!u) return;
        const opt = u.kind === "v" && ["business", "technik", "ingenieur"].includes(u.rub);
        u.optional = opt;
        (opt ? last.extra : last.units).push(u);
        C.units[u.key] = u;
        used.add(ref);
      };
      C.topics.filter(t => t.lv === lv).forEach(t => add("g:" + t.id));
      Object.values(C.sets)
        .filter(x => x.lv === lv)
        .forEach(x => add("v:" + x.id));
      C.reads.filter(r => r.lv === lv).forEach(r => add("r:" + r.id));
    }
    C.stages.sort((a, b) => F.LV.indexOf(a.lv) - F.LV.indexOf(b.lv));
  }
  F.stagesOf = lv => C.stages.filter(s => s.lv === lv);
  F.stageById = id => C.stages.find(s => s.id === id);
  F.unitsOfStage = (st, withExtra) =>
    st.units.concat(withExtra ? st.extra.filter(u => F.hasRub && F.hasRub(u.rub)) : []);
  F.wordsOfUnit = u => (C.sets[u.set] || { words: [] }).words;

  F.topicsOf = lv => C.topics.filter(t => t.lv === lv);
  F.itemsOfTopic = id => C.items.filter(i => i.topic === id);
  F.find = id => C.ib[id] || C.vb[id] || null;

  /* Vokabel-Hilfen */
  F.vCores = en =>
    String(en)
      .replace(/\(.*?\)/g, " ")
      .split(/\s*\/\s*/)
      .map(x =>
        x
          .replace(/\+\s*-ing/g, "")
          .replace(/\b(sth|sb)\b/g, "")
          .replace(/\.\.\./g, " ")
          .replace(/\s+/g, " ")
          .trim()
      )
      .filter(Boolean);
  F.vDisplay = v => F.vCores(v.en)[0] || v.en;
  F.isVerb = v => /^to\s/i.test(v.en);
  F.isPhrase = v => /[?!.]$/.test(v.en) || v.en.split(" ").length > 4;
  F.vAccept = function (v) {
    const out = new Set();
    for (const c of F.vCores(v.en)) {
      out.add(c);
      out.add(c.replace(/^(to|the|a|an)\s+/i, ""));
    }
    F.vAlts(v).forEach(c => {
      out.add(c);
      out.add(c.replace(/^(to|the|a|an)\s+/i, ""));
    });
    return [...out];
  };
  /* Weitere richtige Antworten laut accept.js (z. B. hello: hi, hey) */
  F.vAlts = v => {
    const a = C.accept && C.accept.alt && C.accept.alt[v.en];
    return a ? a.split("|") : [];
  };
  /* Echte englische Wörter aus allen Inhalten: Wer eines davon tippt, hat sich nicht vertippt, sondern ein anderes
     Wort gemeint (B-103). Fehler-Aufgaben (e) und falsche Optionen bleiben draußen. */
  let known = null;
  F.isKnownWord = function (w) {
    if (!known || known.n !== C.v.length + C.items.length) {
      const set = new Set();
      const add = t => (String(t || "").toLowerCase().match(/[a-z']{4,}/g) || []).forEach(x => set.add(x));
      for (const v of C.v) add(v.en + " " + v.ex);
      for (const i of C.items) {
        if (i.kind === "s") add(i.s);
        if (i.kind === "g" || i.kind === "t") i.a.forEach(add);
        if (i.kind === "g") add(i.g);
        if (i.kind === "m") add(i.m + " " + i.o[0]);
        if (i.kind === "dlg") add(i.c + " " + i.o[0]);
      }
      for (const r of C.reads) add(r.text);
      const A = C.accept || {};
      add(A.words);
      for (const k in A.alt || {}) add(A.alt[k]);
      for (const k in A.us || {}) set.delete(k);
      known = { n: C.v.length + C.items.length, set };
    }
    return known.set.has(w);
  };
  F.gapFor = function (v) {
    const core = F.vCores(v.en)[0] || "";
    const base = core.replace(/^(to|the|a|an)\s+/i, "");
    if (!v.ex || base.split(" ").length > 3 || F.isPhrase(v)) return null;
    const irr = {
      go: "went|gone|goes",
      buy: "bought",
      send: "sent",
      take: "took|taken",
      see: "saw|seen",
      make: "made",
      leave: "left",
      spend: "spent",
      win: "won",
      lend: "lent",
      forget: "forgot|forgotten",
      get: "got",
      come: "came",
      run: "ran",
      put: "put",
      think: "thought",
      bring: "brought",
      pay: "paid",
      say: "said",
      tell: "told",
      find: "found",
      keep: "kept",
      feel: "felt",
      meet: "met",
      sell: "sold",
      write: "wrote|written",
      eat: "ate|eaten",
      drink: "drank",
      speak: "spoke|spoken",
      understand: "understood",
      know: "knew|known",
      have: "has|had"
    };
    const b = base.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const first = base.split(" ")[0];
    const alts = [
      b,
      b + "s",
      b + "es",
      b + "ed",
      b + "d",
      b + "ing",
      b.replace(/e$/, "") + "ing",
      b.replace(/y$/, "ied"),
      b.replace(/y$/, "ies")
    ];
    if (irr[first])
      irr[first].split("|").forEach(f => alts.push(base.replace(first, f).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    for (const f of alts) {
      const re = new RegExp("\\b" + f + "\\b", "i");
      const m = v.ex.match(re);
      if (m) return { form: m[0], sent: v.ex.replace(re, "___") };
    }
    return null;
  };
})(window.F);
