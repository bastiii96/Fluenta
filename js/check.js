/* Fluenta – Antworten vergleichen (Kurzformen, Tippfehler, Wort-Diff) */
"use strict";
(function (F) {
  const baseNorm = s =>
    String(s || "")
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[“”"]/g, "")
      .replace(/[.,!?;:()]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  function expand(s) {
    s = s
      .replace(/\b(do|does|did|is|are|was|were|has|have|had|would|should|could|must|need)nt\b/g, "$1n't")
      .replace(/\b(can|won|don)t\b/g, "$1't")
      .replace(/\bim\b/g, "i'm")
      .replace(/\b(i|you|we|they)ve\b/g, "$1've")
      .replace(/\b(you|they|we)re\b/g, "$1're");
    return s
      .replace(/\bwon't\b/g, "will not")
      .replace(/\bcan't\b/g, "cannot")
      .replace(/\bcan not\b/g, "cannot")
      .replace(/\bshan't\b/g, "shall not")
      .replace(/n't\b/g, " not")
      .replace(/'ll\b/g, " will")
      .replace(/'re\b/g, " are")
      .replace(/'m\b/g, " am")
      .replace(/'ve\b/g, " have")
      .replace(/\bo'clock\b/g, "oclock")
      .replace(/\b(someone|somebody)\b/g, "sb") // Wörterbuch-Kürzel sb, sth zählen wie das ausgeschriebene Wort
      .replace(/\bsomething\b/g, "sth")
      .replace(/[a-z]+/g, w => (US && Object.hasOwn(US, w) ? US[w] : w))
      .replace(/\s+/g, " ")
      .trim();
  }
  let US = null; // amerikanische Schreibweise zählt überall als richtig (accept.js)
  function variants(s) {
    US = (F.C && F.C.accept && F.C.accept.us) || null;
    const b = expand(baseNorm(s));
    const out = new Set();
    const dv = b.includes("'d") ? [b.replace(/'d\b/g, " would"), b.replace(/'d\b/g, " had")] : [b];
    for (const x of dv) {
      if (/'s\b/.test(x)) {
        out.add(
          x.replace(/\b(he|she|it|that|there|what|who|where|how|let)'s\b/g, (m, w) =>
            w === "let" ? "let us" : w + " is"
          )
        );
        out.add(x.replace(/\b(he|she|it|that|there|what|who|where|how)'s\b/g, "$1 has"));
        out.add(x);
      } else out.add(x);
    }
    return [...out].map(x => x.replace(/\s+/g, " ").trim());
  }
  F.norm = baseNorm;
  F.variants = variants;
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length,
      n = b.length;
    if (!m) return n;
    if (!n) return m;
    let p = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[n];
  }
  F.lev = lev;
  F.matchAny = function (ans, accepted) {
    const av = variants(ans);
    for (const a of accepted) {
      const bv = variants(a);
      for (const x of av) if (bv.includes(x)) return a;
    }
    return null;
  };
  const GRAM = /^(a|an|the|in|on|at|is|are|am|was|were|do|does|did|has|have|had|to|for|of|by|will|would|not)$/;
  /* Tippfehler: genau ein Wort weicht ab, Abstand klein, kein Grammatik-Unterschied */
  F.typoOf = function (ans, accepted, strict) {
    const av = variants(ans)[0].split(" ");
    for (const a of accepted) {
      const bw = variants(a)[0].split(" ");
      if (bw.length !== av.length) continue;
      const diffs = [];
      for (let i = 0; i < bw.length; i++) if (bw[i] !== av[i]) diffs.push([av[i], bw[i]]);
      if (diffs.length !== 1) continue;
      const [x, y] = diffs[0];
      const d = lev(x, y);
      const minL = Math.min(x.length, y.length);
      const gram =
        strict &&
        (x + "s" === y ||
          y + "s" === x ||
          x + "es" === y ||
          y + "es" === x ||
          x + "d" === y ||
          y + "d" === x ||
          x + "ed" === y ||
          y + "ed" === x ||
          GRAM.test(x) ||
          GRAM.test(y));
      if (gram) continue;
      // Ein anderes echtes Wort ist kein Tippfehler (B-103), auch nicht Einzahl statt Mehrzahl: minute/minutes, parent/parents (B-110)
      if ([x + "s", x + "es"].includes(y) || [y + "s", y + "es"].includes(x)) continue;
      if (F.isKnownWord && F.isKnownWord(x)) continue;
      if (d === 1 && minL >= 4) return a;
      if (!strict && d <= (minL >= 9 ? 2 : 1) && minL >= 4) return a;
    }
    return null;
  };
  F.closest = function (ans, accepted) {
    const a = variants(ans)[0];
    let b = accepted[0],
      bd = 1e9;
    for (const x of accepted) {
      const d = lev(a, variants(x)[0]);
      if (d < bd) {
        bd = d;
        b = x;
      }
    }
    return b;
  };
  F.wordDiff = function (ans, target) {
    const A = baseNorm(ans).split(" ").filter(Boolean),
      B = String(target)
        .replace(/[.?!]$/, "")
        .split(" ");
    const Bn = B.map(w => baseNorm(w));
    const m = A.length,
      n = B.length,
      Lm = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--)
      for (let j = n - 1; j >= 0; j--)
        Lm[i][j] = A[i] === Bn[j] ? Lm[i + 1][j + 1] + 1 : Math.max(Lm[i + 1][j], Lm[i][j + 1]);
    let i = 0,
      j = 0;
    const ua = [],
      ta = [];
    while (i < m && j < n) {
      if (A[i] === Bn[j]) {
        ua.push(F.esc(A[i]));
        ta.push(F.esc(B[j]));
        i++;
        j++;
      } else if (Lm[i + 1][j] >= Lm[i][j + 1]) {
        ua.push("<del>" + F.esc(A[i]) + "</del>");
        i++;
      } else {
        ta.push("<ins>" + F.esc(B[j]) + "</ins>");
        j++;
      }
    }
    while (i < m) ua.push("<del>" + F.esc(A[i++]) + "</del>");
    while (j < n) ta.push("<ins>" + F.esc(B[j++]) + "</ins>");
    return { you: ua.join(" "), right: ta.join(" ") };
  };
  /* Satzbau: Varianten akzeptieren (alt[]) */
  /* Typische Fehler in freien Texten (F-092). Nur Muster, die fast nie falschen Alarm geben. Kein Urteil über den Text. */
  const SLIPS = [
    [/(?:^|[^\w'’.])i(?=[\s,'’]|$)/, "Ich heißt immer I, auch mitten im Satz."],
    [/\b(?:informations|advices|homeworks|furnitures|equipments|knowledges)\b/i, "Dieses Wort hat keine Mehrzahl mit -s: information, advice, homework, furniture."],
    [/\bI(?:'|’)?\s?a?m agree\b/, "Ich stimme zu heißt I agree, ohne am."],
    [/(?:^|[.!?]\s+|\b(?:and|but|because)\s)(?:he|she) (?:have|go|like|live|work|want|need|know|think|say|make|do)\b/i, "Bei he und she bekommt das Verb in der Gegenwart ein -s: she lives, he has."],
    [/\bsince (?:one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}|many|a few) (?:years?|months?|weeks?|days?|hours?)\b(?! ago)/i, "Zeitraum mit for: for two years. since steht vor dem Startpunkt: since 2020."],
    [/\bmore (?:better|worse|easier)\b/i, "Entweder -er oder more, nie beides: easier."],
    [/\bpeople (?:is|was|has)\b/i, "people ist Mehrzahl: people are, people have.", (m, pre) => /\bof (?:\w+ )?$/i.test(pre)],
    [/\b(?:I|we|they|you)(?: have|'ve|’ve) (?:seen|gone|been|done|bought|met|had|visited|made|eaten)\b[^.!?,;]{0,40}\b(?:yesterday|last (?:week|year|month|night|summer|winter))\b/i, "Mit yesterday oder last week steht das Past Simple: I saw her yesterday.", m => /\b(?:since|who|that|which|what|when|before|because|as)\b/i.test(m)],
    [/(?:^|[.!?]\s+)if (?:I|he|she|we|they) would (?!like)/i, "Nach if steht hier kein would: If I had time, I would come."],
    [/\b(?:depends? from|interested for|different as)\b/i, "Anderes Verhältniswort: depend on, interested in, different from.", (m, pre) => /\bas $/i.test(pre)],
    [/\b(?:discuss(?:ed)? about|explain(?:ed)? me)\b/i, "discuss steht ohne about, und es heißt explain it to me."],
    [/(?:^|[.!?]\s+)(?:I|you|he|she|we|they) (?:can|must|should) to\b/i, "Nach can, must und should steht das Verb ohne to."],
    [/\ba (?:a(?!nd\b)|e(?!u|we)|i(?!n\b))[a-z]+/i, "Vor einem Vokal steht an: an apple.", m => /^a (?:is|as|at|if|are|also|always)$/i.test(m)],
    [/\bhow (?:he|she|it) (?:looks?|is|was) like\b/i, "Es heißt what it looks like, nicht how."],
    [/\b(?:he|she|it) don['’]t\b/i, "Bei he, she und it: doesn't."],
    [/\bdid(?:n['’]t| not) (?:went|saw|came|took|bought|ate|drank|wrote|told|gave|got|made|knew|thought|found|had|was|were)\b/i, "Nach didn't steht die Grundform: I didn't go."],
    [/(?:^|[.!?]\s+)[a-z][\w'’]*/, "Jeder Satz fängt groß an.", m => /^\W*i[A-Z]/.test(m)],
    [/[a-z0-9]\s*$/i, "Am Ende fehlt ein Satzzeichen."]
  ];
  F.textHints = function (t) {
    // Punkte in Abkürzungen und Auslassungen beenden keinen Satz
    const raw = String(t).trim();
    const s = raw.replace(/\b(a|p)\.\s?m\./gi, "$1m").replace(/\b(e\.g|i\.e|etc|mr|mrs|ms|dr|st|no)\./gi, m => m.replace(/\./g, "")).replace(/\.{2,}|…/g, " ");
    const out = [];
    const signed = /[,\n]\s*[A-Z][\w'’ .-]{0,30}$/.test(raw); // Unterschrift am Ende braucht kein Satzzeichen
    for (const [re, tip, fine] of SLIPS) {
      if (signed && tip.startsWith("Am Ende")) continue;
      for (const m of s.matchAll(new RegExp(re.source, re.flags + "g"))) {
        if (fine && fine(m[0], s.slice(0, m.index))) continue;
        out.push([m[0].replace(/^[.!?\s]+/, "").trim(), tip]);
        break;
      }
    }
    return out;
  };
  F.wordsIn = t => (String(t).match(/[A-Za-z0-9'’-]+/g) || []).length;
  F.sentEq = (a, b) => variants(a).some(x => variants(b).includes(x));
})(window.F);
