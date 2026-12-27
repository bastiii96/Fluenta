/* Fluenta – Sitzungen: Lektion, Wiederholung, Test, Blitzrunde, Tagesduell */
"use strict";
(function (F) {
  const $ = F.$,
    esc = F.esc,
    IC = F.IC;
  let SES = null;
  F.session = () => SES;

  /* ================= Aufgaben erzeugen ================= */
  const hasRub = r => F.S.goal.rubrics.includes(r);
  F.hasRub = hasRub;
  function vWeight(v) {
    let w = 1;
    for (const r of F.S.goal.rubrics) if (v.rubs.includes(r)) w += 2.5;
    return w;
  }
  function vocabTypes(v) {
    const st = (F.S.srs[v.id] || {}).s || 0;
    // Richtung Deutsch → Englisch. Selbst schreiben steht im Vordergrund, Auswahl nur zwischendurch.
    const w = { vmc: 0.3, vmcr: 2, vtype: 5, vgap: F.gapFor(v) ? 1.5 : 0, vlisten: F.canSpeak() ? 0.8 : 0 };
    if (hasRub("reisen") || hasRub("smalltalk")) w.vlisten *= 1.6;
    if (F.isPhrase(v)) {
      w.vtype = st >= 2 ? 1.5 : 0;
      w.vgap = 0;
      w.vmcr += 2;
    }
    return Object.entries(w);
  }
  /* Aufgaben, die man selbst einschätzt: zählen weder für Sterne noch für Wiederholungen */
  const selfRated = q => q.type === "speak" || q.type === "write";
  F.qFor = function (item, extra) {
    if (item.kind === "v" && !F.S.srs[item.id]) return Object.assign(F.qFirst(item), extra || {});
    // Bekannte Satzbau-/Fehler-Aufgabe: ganzen Satz selbst schreiben (freie Produktion statt Puzzeln/Antippen)
    if (item.kind === "s" && item.de && F.S.srs[item.id] && Math.random() < 0.6)
      return Object.assign({ it: item, type: "sw" }, extra || {});
    if (item.kind === "e" && F.S.srs[item.id] && Math.random() < 0.5)
      return Object.assign({ it: item, type: "ew" }, extra || {});
    // Bekannte Auswahl-Lücke: meist selbst tippen statt wählen (Abruf statt Wiedererkennen)
    if (item.kind === "m" && F.S.srs[item.id] && F.canType(item) && Math.random() < 0.7)
      return Object.assign({ it: item, type: "mg" }, extra || {});
    const type = item.kind === "v" ? F.wpick(vocabTypes(item)) : item.kind;
    return Object.assign({ it: item, type }, extra || {});
  };
  /* Neues Wort: direkt abrufen (Deutsch → Englisch schreiben). Sitzt es, ist es für diese Runde erledigt.
     Sitzt es nicht, folgen eine Auswahl-Aufgabe ein paar Fragen später und am Ende nochmal Schreiben. */
  /* Wer bei null anfängt (Niveau A1, nichts freigeschaltet), sieht ein neues Wort zuerst als Auswahl und schreibt es
     ein paar Fragen später (B-105). Ab A2 bleibt es beim direkten Schreiben. */
  F.isBeginner = () => F.S.maxLevel === 0;
  F.qFirst = v => ({ it: v, type: F.isPhrase(v) || F.isBeginner() ? "vmcr" : "vtype", adaptive: true, fresh: true });
  /* Wörter für Grammatik-Lektionen: nur schon gesehene oder aus begonnenen Einheiten, damit Anfänger
     nicht nach Wörtern gefragt werden, die ihre eigene Einheit erst später einführt (B-102) */
  function pickVocab(lv, n, exclude) {
    const li = F.LV.indexOf(lv);
    const lvs = [lv];
    if (li > 0) lvs.push(F.LV[li - 1]);
    const started = new Set();
    for (const k in F.C.units) {
      const u = F.C.units[k];
      const st = F.stageById(u.stage);
      const us = F.uState(u.key);
      if (u.kind === "v" && (us.open || us.st >= 1 || (st && (F.LV.indexOf(st.lv) < F.S.maxLevel || F.stageWon(st)))))
        F.wordsOfUnit(u).forEach(w => started.add(w.id));
    }
    const pool = F.C.v.filter(v => lvs.includes(v.lv) && !exclude.has(v.id) && (F.S.srs[v.id] || started.has(v.id)));
    return pool
      .map(v => {
        const r = F.S.srs[v.id];
        let sc = vWeight(v) * (0.6 + Math.random());
        if (!r) sc *= v.lv === lv ? 2.2 : 1;
        else if (r.d <= F.today()) sc *= 1.8;
        else sc *= 0.2;
        return [v, sc];
      })
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(x => x[0]);
  }
  function pickDialog(lv, exclude) {
    const li = F.LV.indexOf(lv);
    const pool = F.C.items.filter(
      i => i.kind === "dlg" && Math.abs(F.LV.indexOf(i.lv) - li) <= 1 && !exclude.has(i.id)
    );
    if (!pool.length) return null;
    return pool
      .map(d => {
        let w = 1;
        for (const r of F.S.goal.rubrics) if (d.rubs.includes(r)) w += 3;
        const s = F.S.srs[d.id];
        w *= !s ? 2 : s.d <= F.today() ? 1.5 : 0.3;
        return [d, w * Math.random()];
      })
      .sort((a, b) => b[1] - a[1])[0][0];
  }
  F.pickFrom = (pool, n) =>
    pool
      .map(v => {
        const s = F.S.srs[v.id];
        return [v, (!s ? 2 : s.d <= F.today() ? 2.5 : 0.6) * Math.random()];
      })
      .sort((a, b) => b[1] - a[1])
      .slice(0, n)
      .map(x => x[0]);

  /* Lektion: Erklärung → Thema-Aufgaben + neue Wörter (mit Vorstellkarte) + Dialog + fällige Wiederholung */
  F.buildLesson = function (topicId) {
    const t = F.C.tb[topicId];
    const pr = hasRub("pruefung");
    const nG = pr ? 7 : 6,
      nV = pr ? 3 : 4;
    const used = new Set();
    const gi = F.itemsOfTopic(topicId)
      .map(i => {
        const r = F.S.srs[i.id];
        return [
          i,
          (!r ? 3 : r.d <= F.today() ? 2 : 1 / (1 + r.s)) *
            (0.5 + Math.random()) *
            (pr && (i.kind === "e" || i.kind === "m") ? 1.4 : 1)
        ];
      })
      .sort((a, b) => b[1] - a[1])
      .slice(0, nG)
      .map(x => x[0]);
    // leichte Aufgaben zuerst: m vor g/s/e/t
    const ord = { m: 0, s: 1, g: 2, e: 3, t: 4 };
    gi.sort((a, b) => ord[a.kind] - ord[b.kind]);
    gi.forEach(i => used.add(i.id));
    const vi = pickVocab(t.lv, nV, used);
    vi.forEach(v => used.add(v.id));
    const dl = pickDialog(t.lv, used);
    if (dl) used.add(dl.id);
    const rv = F.dueList(used).slice(0, 2);
    const q = [];
    // Neue Wörter direkt abfragen; Wiederholungen nur, wenn ein Wort nicht sitzt (siehe F.qFirst)
    const vocabQ = vi.map(v => F.qFor(v));
    const firstHalf = gi.slice(0, 3).map(i => F.qFor(i));
    const rest = F.shuffle([
      ...gi.slice(3).map(i => F.qFor(i)),
      ...(dl ? [F.qFor(dl)] : []),
      ...rv.map(r => F.qFor(r, { rev: true }))
    ]);
    q.push(...interleave(firstHalf, vocabQ.slice(0, 2)), ...interleave(rest, vocabQ.slice(2)));
    q.push({ it: vi[0] || gi[0], type: "pairs", dyn: true });
    return q;
  };
  function interleave(a, b) {
    const out = [];
    let i = 0,
      j = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length) out.push(a[i++]);
      if (i < a.length) out.push(a[i++]);
      if (j < b.length) out.push(b[j++]);
    }
    return out;
  }

  /* ================= Sitzung ================= */
  function closeUI() {
    stopRec();
    if (F.canSpeak()) F.stopSpeak();
    document.querySelectorAll(".confetti").forEach(x => x.remove());
    const L = $("#lesson");
    L.hidden = true;
    L.innerHTML = "";
    F.syncInert();
    document.body.classList.remove("noscroll");
    if (SES && SES.timerId) clearInterval(SES.timerId);
    SES = null;
    if (F.League && F.League.wait) setTimeout(() => F.League.resume(), 500); // aufgeschobener Abgleich (B-083)
  }
  F.closeSession = closeUI;

  F.runSession = function (cfg) {
    if (SES && SES.timerId) clearInterval(SES.timerId);
    SES = Object.assign(
      {
        i: 0,
        done: 0,
        combo: 0,
        maxCombo: 0,
        xp: 0,
        firstOk: 0,
        firstTotal: 0,
        wrong: [],
        retried: new Set(),
        notes: [],
        t0: Date.now(),
        answered: false,
        log: []
      },
      cfg
    );
    const L = $("#lesson");
    L.hidden = false;
    F.syncInert();
    document.body.classList.add("noscroll");
    const bossBar = cfg.boss
      ? `<div class="bossbar" id="bossBar"><div class="hpwrap"><div class="hpname"><b>${esc(cfg.boss.name)}</b></div><div class="hp"><i id="bossHp" style="width:100%"></i><span id="bossHpN"></span></div></div></div>`
      : "";
    const place = cfg.boss ? cfg.boss.key : cfg.place || F.placeNow();
    const lv = place.replace("end:", "").slice(0, 2);
    L.className = cfg.boss ? "bossmode" : "";
    F.setAct(lv);
    L.innerHTML = `<div class="ls-top"><button class="x-btn" id="lsX" aria-label="Beenden">${IC.x}</button><div class="ls-bar"><i id="lsBar"></i></div><div class="combo" id="lsCombo"></div></div>
      ${F.lessonScene(place, cfg.boss ? bossBar : "")}
      <div class="ls-body" id="lsBody"></div><div class="ls-foot" id="lsFoot" aria-live="polite"><div></div></div>`;
    if (cfg.boss) F.bossHp();
    $("#lsX").onclick = () => {
      if (SES.mode === "placement" || SES.mode === "duel" || SES.mode === "test" || SES.mode === "boss") {
        if (SES._armed) {
          const m = SES.mode;
          closeUI();
          if (m === "placement") F.renderOnb();
          else F.render();
          return;
        }
        SES._armed = 1;
        F.toast(
          SES.mode === "duel"
            ? "Nochmal tippen: Abbrechen zählt als Versuch mit 0 Punkten"
            : "Nochmal tippen zum Abbrechen"
        );
        if (SES.mode === "duel") {
          F.S.duel[F.today()] = { score: 0, ms: 0 };
          F.save();
        }
        return;
      }
      if (SES.done > 2) finish();
      else {
        closeUI();
        F.render();
      }
    };
    if (cfg.timer) {
      SES.tEnd = Date.now() + cfg.timer * 1000;
      const me = SES;
      SES.timerId = setInterval(() => {
        if (SES !== me) {
          clearInterval(me.timerId);
          return;
        }
        const left = Math.max(0, Math.ceil((SES.tEnd - Date.now()) / 1000));
        const c = $("#lsCombo");
        if (c) c.textContent = left + " s";
        if (left <= 0) {
          clearInterval(SES.timerId);
          finish();
        }
      }, 250);
    }
    if (cfg.bossIntro) showBossIntro(cfg);
    else if (cfg.intro) showIntro(cfg.intro, cfg.help);
    else showQ();
  };
  /* Boss: Lebensbalken = noch nötige Treffer bis 80 % */
  F.bossHp = function () {
    if (!SES || !SES.boss) return;
    const b = SES.boss;
    const hits = SES.log.filter(x => x.ok).length;
    const misses = SES.log.length - hits;
    const left = Math.max(0, b.need - hits);
    const bar = $("#bossHp"),
      n = $("#bossHpN");
    if (bar) bar.style.width = Math.round((left / b.need) * 100) + "%";
    const maxMiss = SES.queue.length - b.need;
    if (n) n.textContent = left ? `noch ${left} Treffer · ${Math.max(0, maxMiss - misses)} Fehler erlaubt` : "besiegt!";
    const bb = $("#bossBar");
    if (bb) bb.classList.toggle("down", !left);
  };
  function showBossIntro(cfg) {
    const b = cfg.boss;
    const Fo = $("#lsFoot");
    Fo.className = "ls-foot";
    $("#lsBar").style.width = "0%";
    $("#lsBody").innerHTML =
      `<div class="bossintro" tabindex="0"><span class="lbl">${esc(b.label)}</span><h2>${esc(b.name)}</h2>${b.fight ? `<p class="fightkind"><b>Kampfart ${b.fight.n}:</b> ${b.fight.d}</p>` : ""}<p class="mute">${esc(b.line)}</p>
      <div class="bossrules"><div><b>${cfg.queue.length}</b><span>Fragen</span></div><div><b>${b.had ? b.had : "80 %"}</b><span>${b.had ? "Treffer hast du schon" : "zum Sieg"}</span></div><div><b>${cfg.queue.length - b.need}</b><span>Fehler erlaubt</span></div></div>
      <div class="card flat left"><span class="lbl">Das wird abgefragt</span><div class="small">${b.topics.map(esc).join(" · ")}</div></div>
      <p class="small mute">Nach jeder Frage siehst du die Erklärung. Verlierst du, bleiben deine Treffer 14 Tage gültig: In der Revanche kommen neue Fragen zu dem, was gefehlt hat.</p></div>`;
    Fo.innerHTML = `<div><button class="btn coral wide" id="fGo">${IC.swords} Kampf beginnen</button></div>`;
    $("#lesson").classList.add("big");
    $("#fGo").onclick = () => {
      $("#lesson").classList.remove("big");
      showQ();
    };
  }

  /* Erklärung: Regeltext in Blöcke zerlegen. Eine normale Zeile beginnt einen neuen Gedanken,
     + / - / ! Zeilen darunter sind Beispiele bzw. Merksätze zu diesem Gedanken. */
  F.ruleBlocks = function (t) {
    const blocks = [];
    let cur = null;
    for (const raw of String(t.rule || "").split("\n")) {
      const l = raw.trim();
      if (!l) continue;
      const kind = l.startsWith("+ ") ? "ok" : l.startsWith("- ") ? "no" : l.startsWith("! ") ? "tip" : "text";
      if (kind === "text" && cur && !cur.ex.length) {
        cur.text += "\n" + l;
        continue;
      } // Sätze ohne Beispiele dazwischen zusammenfassen
      if (kind === "text" || !cur) {
        cur = { text: kind === "text" ? l : "", ex: [] };
        blocks.push(cur);
      }
      if (kind !== "text") cur.ex.push([kind, l.slice(2)]);
    }
    return blocks;
  };
  function blockHtml(b, i) {
    const ex = b.ex
      .map(([k, x]) =>
        k === "tip"
          ? `<div class="rtip">${IC.bulb}<span>${esc(x)}</span></div>`
          : `<div class="rex ${k}"><span class="rmark">${k === "ok" ? IC.ok : IC.x}</span><span>${esc(x)}</span>${k === "ok" ? say(x.replace(/\(.*?\)/g, ""), "sm") : ""}</div>`
      )
      .join("");
    return `<div class="rblock">${
      b.text
        ? `<div class="rhead">${i != null ? `<b class="rnum">${i + 1}</b>` : ""}<div>${b.text
            .split("\n")
            .map(x => `<p>${esc(x)}</p>`)
            .join("")}</div></div>`
        : ""
    }${ex ? `<div class="rexs">${ex}</div>` : ""}</div>`;
  }
  F.ruleHtml = t =>
    `<div class="rule">${F.ruleBlocks(t)
      .map((b, i) => blockHtml(b, i))
      .join("")}</div>`;

  function showIntro(t, help) {
    const seen = !help && F.S.seenRule[t.id];
    const blocks = F.ruleBlocks(t);
    let page = seen ? -1 : 0;
    const Fo = $("#lsFoot");
    Fo.className = "ls-foot";
    const go = () => {
      F.S.seenRule[t.id] = F.today();
      showQ();
    };
    const draw = () => {
      $("#lsBar").style.width = "0%";
      const head = `<div class="intro-head">${F.mascot("think", 52)}<div><span class="lbl">${t.lv} · ${help ? "Noch einmal in Ruhe" : seen ? "Kurz erinnert" : "Heute lernst du"}</span><h2>${esc(t.title)}</h2></div></div>`;
      let body;
      if (page < 0) body = `${head}<div class="aha big"><b>Aha!</b> ${esc(t.tip)}</div>`;
      else
        body = `${head}${page === 0 ? `<div class="aha big"><b>Aha!</b> ${esc(t.tip)}</div>` : ""}
        <div class="rule paged">${blockHtml(blocks[page], page)}</div>
        <div class="dots">${blocks.map((_, i) => `<i class="${i === page ? "on" : i < page ? "done" : ""}"></i>`).join("")}</div>`;
      $("#lsBody").innerHTML = `<div class="intro">${body}</div>`;
      $("#lsBody").scrollTop = 0;
      $("#lsBody")
        .querySelectorAll("[data-say]")
        .forEach(b => (b.onclick = () => F.speak(b.dataset.say)));
      const last = page >= blocks.length - 1;
      if (page < 0)
        Fo.innerHTML = `<div><button class="btn primary wide" id="fGo">Los geht's ${IC.arrow}</button><button class="link wide" id="fExp">Erklärung nochmal ansehen</button></div>`;
      else
        Fo.innerHTML = `<div><div class="navbtns">${page > 0 ? `<button class="btn ghost" id="fBack">${IC.back}</button>` : ""}<button class="btn primary wide" id="fGo">${last ? "Verstanden, los geht's" : `Weiter (${page + 1}/${blocks.length})`} ${IC.arrow}</button></div>${last ? "" : '<button class="link wide" id="fSkip">Kenne ich schon, direkt üben</button>'}</div>`;
      $("#fGo").onclick = () => {
        if (page < 0 || last) go();
        else {
          page++;
          draw();
        }
      };
      const bk = $("#fBack");
      if (bk)
        bk.onclick = () => {
          page--;
          draw();
        };
      const sk = $("#fSkip");
      if (sk) sk.onclick = go;
      const ex = $("#fExp");
      if (ex)
        ex.onclick = () => {
          page = 0;
          draw();
        };
      setTimeout(() => {
        const b = $("#fGo");
        b && b.focus({ preventScroll: true });
      }, 50);
    };
    draw();
  }

  const cur = () => SES.queue[SES.i];
  function comboHtml() {
    const m = SES.combo >= 10 ? "x2" : SES.combo >= 5 ? "x1,5" : "";
    const b = F.boostActive() ? '<em class="mult boost">2×XP</em>' : "";
    return (SES.combo >= 3 ? `${IC.fire}${SES.combo}` : "") + (m ? `<em class="mult">${m}</em>` : "") + b;
  }
  /* Konfetti (reines CSS, keine Bibliothek) */
  F.confetti = function (n = 70) {
    const box = document.createElement("div");
    box.className = "confetti";
    const cols = ["#25b7ff", "#ff4f3c", "#ffd12e", "#ffffff", "#5fce2e", "#ff7ab0"];
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%";
      p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * 0.6 + "s";
      p.style.animationDuration = 1.8 + Math.random() * 1.4 + "s";
      p.style.setProperty("--r", Math.random() * 720 - 360 + "deg");
      p.style.setProperty("--x", Math.random() * 120 - 60 + "px");
      if (i % 3 === 0) p.style.borderRadius = "50%";
      box.appendChild(p);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 4000);
  };
  function showQ() {
    if (!SES) return;
    if (SES.i >= SES.queue.length) {
      const more = SES.next && SES.next();
      if (more && more.length) SES.queue.push(...more);
      else if (!SES.noRetry && SES.wrong.length) {
        // falsche Aufgaben am Ende noch einmal
        const w = SES.wrong.filter(q => !SES.retried.has(q.it.id));
        SES.wrong = [];
        if (w.length) {
          w.forEach(q => SES.retried.add(q.it.id));
          SES.queue.push(
            ...w.map(q =>
              Object.assign({}, q, { retry: true, ans: null, dunno: false, hinted: false, result: null, type: q.type })
            )
          );
        } else return finish();
      } else return finish();
    }
    const q = cur();
    SES.answered = false;
    q.ans = null;
    q.dunno = false;
    if (q.type === "pairs" && q.dyn && !q.pairs) {
      q.pairs = pairsFor();
      if (!q.pairs) {
        SES.queue.splice(SES.i, 1);
        return showQ();
      }
      q.it = q.pairs[0];
    }
    const prog = SES.progress ? SES.progress() : SES.i / SES.queue.length;
    $("#lsBar").style.width = Math.round(prog * 100) + "%";
    if (!SES.timer) {
      const c = $("#lsCombo");
      c.innerHTML = comboHtml();
      c.className = "combo" + (SES.combo >= 5 ? " hot" : "");
    }
    const body = $("#lsBody");
    body.scrollTop = 0;
    body.innerHTML = renderQ(q);
    F.sceneAsk(q);
    body.classList.remove("shake", "qin");
    if (!SES.timer) {
      void body.offsetWidth; // Übergang neu starten; Tippen geht sofort (E-058)
      body.classList.add("qin");
    }
    mountQ(q, body);
    setFoot("ask");
  }

  /* Paare-Runde nur, wenn mindestens 2 Wörter in dieser Runde nicht saßen. Aufgefüllt mit verwechselbaren, schon bekannten Wörtern. */
  function pairsFor() {
    const weak = [];
    for (const x of SES.log) {
      const it = x.q.it;
      if (it.kind === "v" && !x.ok && !F.isPhrase(it) && !weak.includes(it)) weak.push(it);
    }
    if (weak.length < 2) return null;
    const ps = weak.slice(0, 5);
    const ids = new Set(ps.map(x => x.id));
    for (const w of weak)
      for (const d of vDistract(w, 4)) {
        if (ps.length >= 5) break;
        if (
          !ids.has(d.id) &&
          F.S.srs[d.id] &&
          !F.isPhrase(d) &&
          !ps.some(p => deParts(p).some(t => deParts(d).includes(t)))
        ) {
          ps.push(d);
          ids.add(d.id);
        }
      }
    return ps.length >= 4 ? ps : null;
  }
  function kindLabel(q) {
    const it = q.it;
    const t = it.topic && F.C.tb[it.topic];
    const m = {
      m: "Lücke füllen",
      mg: "Lücke tippen",
      sw: "Selbst formulieren",
      ew: "Fehler korrigieren",
      g: "Lücke tippen",
      s: "Satz bauen",
      e: "Fehler finden",
      t: "Übersetzen",
      dlg: "Dialog",
      vmc: "Was heißt das?",
      vmcr: `Wie sagt man auf ${F.L.name}?`,
      vtype: `Auf ${F.L.name} schreiben`,
      vgap: "Passendes Wort",
      vlisten: "Hören",
      dict: "Diktat",
      rd: "Lesen",
      pairs: "Paare finden",
      speak: "Sprechen",
      write: "Schreiben"
    }[q.type];
    const tags = [`<span class="tag">${it.kind === "rd" && (F.C.rb[it.read] || {}).listen ? "Hören" : m}</span>`];
    if (t) tags.push(`<span class="tag soft">${esc(t.lv)} · ${esc(t.title)}</span>`);
    else if (it.kind === "v" && q.type !== "pairs")
      tags.push(
        `<span class="tag soft">${esc(it.lv)} · ${esc(F.RUB[it.rubs[0]] ? F.RUB[it.rubs[0]].n : "Wortschatz")}</span>`
      );
    if (q.rev) tags.push('<span class="tag soft">Wiederholung</span>');
    if (q.retry) tags.push('<span class="tag warn">Zweiter Versuch</span>');
    return `<div class="q-kind">${tags.join("")}</div>`;
  }
  const blank = s => esc(s).replace(/___/g, '<span class="blank">&nbsp;</span>');
  /* Lücke(n) füllen. Zwei Lücken + Option „Have / been“ → beide Teile der Reihe nach. „–“ = nichts. */
  F.fillGap = function (m, opt, mark) {
    const n = (m.match(/___/g) || []).length;
    const parts = n > 1 && opt.split(" / ").length === n ? opt.split(" / ") : [opt];
    let k = 0;
    const out = m.replace(/___/g, () => {
      const p = parts[Math.min(k++, parts.length - 1)];
      return p === "–" ? "" : mark ? "\u0001" + p + "\u0002" : p;
    });
    const clean = out
      .replace(/\s{2,}/g, " ")
      .replace(/\s+([.,!?])/g, "$1")
      .trim();
    return mark
      ? esc(clean)
          .replace(/\u0001/g, "<mark>")
          .replace(/\u0002/g, "</mark>")
      : clean;
  };
  // Auswahl-Lücke als Tippaufgabe nutzbar? (eine Lücke, kein „–“, kurze Lösung)
  F.canType = it =>
    it.kind === "m" &&
    !!it.de &&
    (it.m.match(/___/g) || []).length === 1 &&
    it.o[0] !== "–" &&
    !/[\/]/.test(it.o[0]) &&
    it.o[0].split(" ").length <= 4;
  const optsHtml = list =>
    `<div class="choices" id="opts">${list.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd><span>${esc(o)}</span></button>`).join("")}</div>`;
  /* Ablenker: möglichst verwechselbar. Gleiche Wortart, ähnliche Schreibweise, gleiche Einheit,
     bekannte Verwechslungen aus den Notizen (z. B. actually ↔ current). Nie zwei gleiche Bedeutungen. */
  const deParts = x =>
    String(x.de)
      .toLowerCase()
      .replace(/\(.*?\)/g, " ")
      .split(/\s*[\/,;]\s*/)
      .map(t => t.replace(/^(der|die|das|ein|eine|sich|zu)\s+/, "").trim())
      .filter(Boolean);
  const FUNC =
    /^(although|though|however|unless|because|while|whereas|whether|despite|therefore|otherwise|whenever|wherever|since|until|if|so|but|and|or|nevertheless|moreover|furthermore|instead|meanwhile|besides|yet|still|anyway|unless|as long as|in case|even though|even if)$/;
  F.wclass = x => {
    if (F.isPhrase(x)) return "p";
    if (F.isVerb(x)) return "v";
    const en = F.norm(F.vCores(x.en)[0] || "").replace(/^(the|a|an)\s+/, "");
    if (FUNC.test(en)) return "c"; // Bindewörter, Satzadverbien
    if (/^[A-ZÄÖÜ]/.test(String(x.de).replace(/^(der|die|das|ein|eine)\s+/, ""))) return "n";
    if (
      (/ly$/.test(en) && !/(ily|ely|ply|fly)$/.test(en)) ||
      /^(often|soon|already|never|always|almost|quite|rather|recently|still|just|ago)$/.test(en)
    )
      return "d"; // Adverb
    return "a";
  };
  function bigr(t) {
    t = " " + F.norm(t) + " ";
    const o = [];
    for (let i = 0; i < t.length - 1; i++) o.push(t.slice(i, i + 2));
    return o;
  }
  /* Wörter mit gleicher deutscher Bedeutung (exakt gleicher Teil, Groß-/Kleinschreibung zählt, Klammer-Zusätze trennen) */
  // Teile an / ; und Kommas außerhalb von Klammern trennen → [Grundwort, Klammerzusatz]
  const deRaw = x =>
    String(x.de)
      .replace(/\([^)]*\)/g, m => m.replace(/[,\/;]/g, "\u0001"))
      .split(/\s*[\/;,]\s*/)
      .map(t => {
        const m = t.match(/\(([^)]*)\)/);
        return [t.replace(/\([^)]*\)/g, "").trim(), m ? m[1].trim() : ""];
      })
      .filter(t => t[0]);
  let synIdx = null;
  F.synonymsOf = function (v) {
    if (!synIdx || synIdx.n !== F.C.v.length) {
      synIdx = { n: F.C.v.length, m: {} };
      for (const x of F.C.v) for (const [b] of deRaw(x)) (synIdx.m[b] = synIdx.m[b] || []).push(x);
    }
    const out = [];
    for (const [b, pa] of deRaw(v))
      for (const x of synIdx.m[b] || []) {
        if (x === v || out.includes(x)) continue;
        const pb = (deRaw(x).find(t => t[0] === b) || [])[1];
        if (!pa || !pb || pa === pb) out.push(x); // unterschiedliche Klammerzusätze = bewusst unterschieden (Rechnung Strom ↔ Firmen)
      }
    return out;
  };
  const mentions = (txt, w) =>
    new RegExp("(^|[^a-z])" + F.norm(w).replace(/[.*+?^${}()|[\]\\]/g, "") + "([^a-z]|$)").test(txt);
  F.vDistract = vDistract;
  /* Abgeleitete Wortdaten einmal berechnen (Blitzrunde: viele Fragen pro Minute, auch auf schwachen Handys) */
  const META = new WeakMap();
  function meta(x) {
    let m = META.get(x);
    if (m) return m;
    const en = F.vCores(x.en)[0].replace(/^(to|the|a|an)\s+/i, ""),
      ne = F.norm(en);
    m = {
      en,
      ne,
      words: ne.split(" "),
      cls: F.wclass(x),
      dp: deParts(x),
      ph: F.isPhrase(x),
      disp: F.vDisplay(x),
      note: F.norm(x.note || ""),
      bEn: bigr(en),
      bDe: bigr(x.de),
      li: F.LV.indexOf(x.lv)
    };
    META.set(x, m);
    return m;
  }
  function simB(A, B) {
    const pool = B.slice();
    let h = 0;
    for (const g of A) {
      const k = pool.indexOf(g);
      if (k >= 0) {
        h++;
        pool[k] = null;
      }
    }
    return (2 * h) / (A.length + B.length || 1);
  }
  function vDistract(v, n = 3, dir) {
    const mv = meta(v);
    const sc = [];
    for (const x of F.C.v) {
      if (x === v) continue;
      const mx = meta(x);
      if (mx.disp === mv.disp || x.de === v.de || mx.ph !== mv.ph) continue;
      if (F.vAlts(v).includes(mx.disp) || F.vAlts(x).includes(mv.disp)) continue; // wäre auch richtig (accept.js)
      if (mx.dp.some(t => mv.dp.includes(t))) continue; // Bedeutung überschneidet sich: wäre mehrdeutig
      if (mv.words.length !== mx.words.length && mv.words.some(t => t.length > 2 && mx.words.includes(t))) continue; // „bill“ vs. „bill of materials“
      let s = 0;
      if (mx.cls === mv.cls) s += 3;
      else if (mv.cls !== "p") s -= 2;
      s += 5 * (dir === "de" ? simB(mx.bDe, mv.bDe) : simB(mx.bEn, mv.bEn)); // sieht ähnlich aus
      if (dir !== "de" && mv.en.length > 4 && mx.en.slice(-3) === mv.en.slice(-3)) s += 1.2; // gleiche Endung (-ible, -tion …)
      if (Math.abs(mx.en.length - mv.en.length) <= 2) s += 0.5;
      if (x.set && x.set === v.set) s += 1.5; // gleiches Thema
      if (x.rubs.some(r => v.rubs.includes(r))) s += 0.5;
      const ld = Math.abs(mx.li - mv.li);
      s += ld === 0 ? 1 : ld === 1 ? 0.3 : -1.5;
      const conf =
        mv.en.length >= 3 &&
        mx.en.length >= 3 &&
        ((mv.note && mv.note.includes(mx.ne) && mentions(mv.note, mx.en)) ||
          (mx.note && mx.note.includes(mv.ne) && mentions(mx.note, mv.en))); // bekannte Verwechslung
      if (conf) s += 5;
      sc.push([x, s + Math.random() * 1.2, conf]);
    }
    sc.sort((a, b) => b[1] - a[1]);
    const conf = sc
      .filter(z => z[2])
      .slice(0, Math.min(2, n))
      .map(z => z[0]); // echte Verwechslung immer dabei
    const rest = sc
      .filter(z => !conf.includes(z[0]))
      .slice(0, Math.max(n + 3, 6))
      .map(z => z[0]);
    return F.shuffle([...conf, ...F.sample(rest, n - conf.length)]);
  }
  /* Tipps kosten Kristalle (Spielwährung): Hilfe ja, aber bewusst eingesetzt. Kein Tipp im Boss und im Duell. */
  const TIP_COST = 5;
  function hintBtn() {
    return SES.mode === "boss" || SES.mode === "test" || SES.mode === "duel" || SES.mode === "placement" || SES.timer
      ? ""
      : `<button class="link" id="hint">Tipp: Anfangsbuchstaben zeigen ${SES.help ? "" : `<span class="tipcost">${IC.gem}${TIP_COST}</span>`}</button>`;
  }
  function hintTarget(q) {
    const it = q.it;
    return q.type === "vtype"
      ? F.vDisplay(it)
      : q.type === "mg"
        ? it.o[0]
        : q.type === "sw"
          ? it.s
          : q.type === "ew"
            ? fixedSent(it)
            : q.type === "g"
              ? it.a[0]
              : q.type === "t"
                ? it.a[0]
                : "";
  }
  const fixedSent = it => {
    const ws = it.e.split(" ");
    return (it.f === "–" ? ws.filter((_, i) => i !== it.x) : ws.map((w, i) => (i === it.x ? it.f : w))).join(" ");
  };
  const say = (t, cls) =>
    F.canSpeak()
      ? `<button class="say ${cls || ""}" data-say="${esc(t)}" aria-label="Anhören">${IC.sound}</button>`
      : "";

  function renderQ(q) {
    const it = q.it;
    let h = kindLabel(q);
    switch (q.type) {
      case "m": {
        q.order = F.shuffle(it.o.map((_, i) => i));
        h += `<p class="prompt${(it.m + (it.de || "")).length > 110 ? " long" : ""}">${blank(it.m)}</p>${it.de && SES.mode !== "placement" && SES.mode !== "duel" ? `<p class="de">${esc(it.de)}</p>` : ""}${optsHtml(q.order.map(i => it.o[i]))}`;
        break;
      }
      case "dlg": {
        q.order = F.shuffle(it.o.map((_, i) => i));
        const ci = it.c.indexOf(": ");
        const sp = ci > 0 && ci < 30 ? it.c.slice(0, ci) : "";
        const line = sp ? it.c.slice(ci + 2) : it.c;
        h += `<div class="bubble${(line + it.o.join("")).length > 170 ? " long" : ""}"><small>${esc(sp || "Gegenüber")}</small>${esc(line)} ${say(line, "sm")}</div><p class="lbl">Was antwortest du am besten?</p>${optsHtml(q.order.map(i => it.o[i]))}`;
        break;
      }
      case "rd": {
        q.order = F.shuffle(it.o.map((_, i) => i));
        const r = F.C.rb[it.read] || { title: "", text: "" };
        const hear = r.listen && F.canSpeak() && !q.showText;
        h += `${
          hear
            ? `<div class="player" role="group" aria-label="Hörtext: ${esc(r.title)}"><div class="prow2"><button class="btn ghost" id="lpBack" aria-label="Einen Satz zurück">${IC.back}</button><button class="play" id="lpPlay" aria-label="Abspielen">${IC.sound}</button><button class="btn ghost" id="lpSlow" aria-pressed="false">langsam</button><button class="btn ghost" id="lpShow" aria-label="Kann gerade nicht hören: Text zeigen">Text</button></div><div class="bar thin"><i id="lpBar" style="width:0"></i></div></div>`
            : `<details class="passage" open><summary><b>${esc(r.title)}</b>${say(r.text.replace(/\n/g, " "), "sm")}</summary><div class="ptext">${esc(r.text)}</div></details>`
        }<p class="prompt q${(it.q + it.o.join("")).length > 110 ? " long" : ""}">${esc(it.q)}</p>${optsHtml(q.order.map(i => it.o[i]))}`;
        break;
      }
      case "sw":
        h += `<p class="lbl">Schreib den ganzen Satz auf ${F.L.name}</p><p class="prompt">${esc(it.de)}</p><textarea id="ans" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Auf ${F.L.name} …"></textarea>${hintBtn()}`;
        break;
      case "ew":
        h += `<p class="lbl">Der Satz enthält einen Fehler. Schreib ihn richtig.</p><p class="prompt">${esc(it.e)}</p>${it.de ? `<p class="de">${esc(it.de)}</p>` : ""}<textarea id="ans" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false">${esc(it.e)}</textarea>`;
        break;
      case "mg":
        h += `<p class="prompt">${blank(it.m)}</p>${it.de ? `<p class="de">${esc(it.de)}</p>` : ""}<input id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Lücke auf ${F.L.name}" enterkeyhint="done">${hintBtn()}`;
        break;
      case "g":
        h += `<p class="prompt">${blank(it.g)}</p><input id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Lücke auf ${F.L.name}" enterkeyhint="done">`;
        break;
      case "t":
        h += `<p class="lbl">Übersetze ins ${F.L.name}e</p><p class="prompt">${esc(it.t)}</p><textarea id="ans" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Auf ${F.L.name} …"></textarea>`;
        break;
      case "s": {
        const ws = it.s
          .split(" ")
          .map((w, i) =>
            i === 0 && w !== "I" && !/^[A-Z]{2}/.test(w) && !/^(Mr|Ms|Mrs|Dr)$/.test(w) && !(it.keep || []).includes(w)
              ? w.charAt(0).toLowerCase() + w.slice(1)
              : w
          );
        q.ws = ws;
        q.bank = F.shuffle(ws.map((w, i) => i));
        if (q.bank.every((b, i) => b === i) && ws.length > 1) q.bank.reverse();
        q.pickd = [];
        h += `<p class="lbl">Bring die Wörter in die richtige Reihenfolge</p><p class="prompt">${esc(it.de || "")}</p><div class="words slot" id="slot"></div><div class="words" id="bank">${q.bank.map(i => `<button class="w" data-i="${i}">${esc(ws[i])}</button>`).join("")}</div>`;
        break;
      }
      case "e": {
        q.ws = it.e.split(" ");
        h += `<p class="lbl">Tippe auf das falsche Wort</p><div class="esent" id="esent">${q.ws.map((w, i) => `<button class="w" data-i="${i}">${esc(w)}</button>`).join("")}</div>${it.de ? `<p class="de">${esc(it.de)}</p>` : ""}`;
        break;
      }
      case "vmc": {
        q.opt = F.shuffle([it, ...vDistract(it, 3, "de")]);
        h += `<div class="row"><p class="prompt big">${esc(F.vDisplay(it))}</p>${say(F.vDisplay(it))}</div>${optsHtml(q.opt.map(x => x.de))}`;
        break;
      }
      case "vmcr": {
        q.opt = F.shuffle([it, ...vDistract(it)]);
        h += `<p class="prompt big">${esc(it.de)}</p>${optsHtml(q.opt.map(x => F.vDisplay(x)))}`;
        break;
      }
      case "vtype":
        h += `<p class="prompt big">${esc(it.de)}</p><input id="ans" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${F.L.name}" enterkeyhint="done">${hintBtn()}`;
        break;
      case "vgap": {
        const g = F.gapFor(it);
        if (!g) {
          q.type = "vmc";
          return renderQ(q);
        }
        q.gap = g;
        const ds = vDistract(it).map(x => F.vCores(x.en)[0].replace(/^(to|the|a|an)\s+/i, ""));
        q.opt = F.shuffle([g.form, ...ds]);
        h += `<p class="prompt">${blank(g.sent)}</p><p class="de">Gesucht: ${esc(it.de)}</p>${optsHtml(q.opt)}`;
        break;
      }
      case "vlisten": {
        q.opt = F.shuffle([it, ...vDistract(it, 3, "de")]);
        h += `<p class="lbl">Was hörst du? Wähle die Bedeutung.</p><button class="play" data-say="${esc(F.vDisplay(it))}" aria-label="Abspielen">${IC.sound}</button>${optsHtml(q.opt.map(x => x.de))}<button class="link center" id="cant">Kann gerade nicht hören</button>`;
        break;
      }
      case "dict":
        h += `<p class="lbl">Hör zu und schreib den Satz auf</p><button class="play" data-say="${esc(it.ex)}" aria-label="Abspielen">${IC.sound}</button><button class="link center" id="slow">Langsamer abspielen</button><button class="link center" id="cant">Kann gerade nicht hören</button><textarea id="ans" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" placeholder="Was hast du gehört?"></textarea>`;
        break;
      case "speak":
        if (q.say) {
          // Selbst sagen: Deutsch lesen, laut auf Englisch sagen, dann erst vergleichen
          const en = itemSolution(it);
          h += `<p class="lbl">Sag es laut auf ${esc(F.L.name)}</p><div class="bubble">${esc(it.kind === "t" ? it.t : it.de)}</div><button class="play mic" id="micBtn" aria-label="Aufnehmen">${IC.mic}</button><p class="small mute center" id="micMsg">Erst selbst sagen, dann vergleichen. Die Aufnahme bleibt auf deinem Gerät und wird danach gelöscht.</p>
          <button class="btn ghost wide" id="spShow">Gesagt, Lösung zeigen</button>
          <div id="spSol" hidden><div class="bubble sol">${esc(en)}</div>${it.kind === "t" && it.a[1] ? `<p class="small mute">Auch richtig: ${esc(it.a[1])}</p>` : ""}</div>
          <div class="grid2" id="spCmp" hidden><button class="btn ghost" id="spMine">${IC.user} Meine Aufnahme</button><button class="btn ghost" data-say="${esc(en)}">${IC.sound} Original</button></div>
          <div class="grid2" id="spRate" hidden><button class="btn ghost" data-rate="again">Noch nicht</button><button class="btn good" data-rate="good">Hatte ich so</button></div>`;
          break;
        }
        h += `<p class="lbl">Sprich den Satz laut nach</p><div class="bubble">${markWord(it)} ${say(it.ex, "sm")}</div><p class="de"><mark>${esc(F.vDisplay(it))}</mark> = ${esc(it.de)}</p><button class="play mic" id="micBtn" aria-label="Aufnehmen">${IC.mic}</button><p class="small mute center" id="micMsg">Erst anhören, dann aufnehmen. Die Aufnahme bleibt auf deinem Gerät und wird danach gelöscht.</p>
          <div class="grid2" id="spCmp" hidden><button class="btn ghost" id="spMine">${IC.user} Meine Aufnahme</button><button class="btn ghost" data-say="${esc(it.ex)}">${IC.sound} Original</button></div>
          <div class="grid2" id="spRate" hidden><button class="btn ghost" data-rate="again">Noch holprig</button><button class="btn good" data-rate="good">Klingt gut</button></div>`;
        break;
      case "write": {
        // Freies Schreiben (F-092): Entwurf bleibt beim Wechsel in den Vergleich erhalten
        const w = F.C.writing[it.st];
        h += `<div class="writetask"><p><b>${esc(w.t)}</b></p><div class="starters">${w.s.map(x => `<button class="chip" data-start="${esc(x)}">${esc(x)}</button>`).join("")}</div></div><textarea id="ans" class="writebox" maxlength="1200" autocomplete="off" autocapitalize="sentences" placeholder="Schreib einfach los. Fehler sind erlaubt."></textarea>`;
        break;
      }
      case "pairs": {
        const ps = q.pairs;
        q.left = F.shuffle(ps.map((v, i) => i));
        q.right = F.shuffle(ps.map((v, i) => i));
        q.matched = new Set();
        q.miss = 0;
        q.missIds = new Set();
        h += `<p class="lbl">Tippe zusammengehörige Paare an</p><div class="pairs"><div id="pl">${q.left.map(i => `<button class="w pw" data-s="l" data-i="${i}">${esc(ps[i].de)}</button>`).join("")}</div><div id="pr">${q.right.map(i => `<button class="w pw" data-s="r" data-i="${i}">${esc(F.vDisplay(ps[i]))}</button>`).join("")}</div></div>`;
        break;
      }
    }
    return h;
  }

  /* Hörtext: Der Text bleibt verdeckt. Abspielen/Stopp, einen Satz zurück, langsamer. */
  function mountPlayer(q, body) {
    const play = body.querySelector("#lpPlay");
    if (!play) return;
    const text = F.C.rb[q.it.read].text;
    let at = 0,
      on = false,
      slow = false;
    const go = async from => {
      on = true;
      play.classList.add("rec");
      play.setAttribute("aria-label", "Stopp");
      const end = await F.speakLong(
        text,
        slow ? 0.7 : null,
        (i, n) => {
          at = i;
          const bar = document.getElementById("lpBar");
          if (bar) bar.style.width = Math.round(((i + 1) / n) * 100) + "%";
        },
        from
      );
      if (end) {
        at = 0;
        stop();
      }
    };
    const stop = () => {
      on = false;
      play.classList.remove("rec");
      play.setAttribute("aria-label", "Abspielen");
    };
    play.onclick = () => {
      if (!on) return go(at);
      F.stopSpeak();
      stop();
    };
    body.querySelector("#lpBack").onclick = () => go(Math.max(0, at - 1));
    body.querySelector("#lpSlow").onclick = e => {
      slow = !slow;
      e.currentTarget.setAttribute("aria-pressed", slow);
      if (on) go(at);
    };
    body.querySelector("#lpShow").onclick = () => {
      F.stopSpeak();
      q.showText = true;
      body.innerHTML = renderQ(q);
      mountQ(q, body);
      setFoot("ask");
    };
  }
  /* Sprechen: anhören, aufnehmen, vergleichen, selbst einschätzen. Ohne Mikrofon: laut nachsprechen und einschätzen. */
  let REC = null;
  function stopRec() {
    if (!REC) return;
    try {
      if (REC.mr && REC.mr.state !== "inactive") REC.mr.stop();
    } catch (e) {}
    if (REC.stream) REC.stream.getTracks().forEach(t => t.stop());
    if (REC.url) URL.revokeObjectURL(REC.url);
    REC = null;
  }
  /* Beispielsatz mit hervorgehobenem Lernwort */
  function markWord(v) {
    const g = F.gapFor(v);
    return g ? esc(g.sent).replace("___", `<mark>${esc(g.form)}</mark>`) : esc(v.ex);
  }
  function mountSpeak(q, body) {
    const mic = body.querySelector("#micBtn");
    if (!mic) return;
    stopRec();
    const msg = t => {
      const m = body.querySelector("#micMsg");
      if (m) m.textContent = t;
    };
    const show = body.querySelector("#spShow"),
      sol = body.querySelector("#spSol");
    const rate = () => {
      body.querySelector("#spRate").hidden = false;
      if (sol) {
        sol.hidden = false;
        show.hidden = true;
      }
    };
    if (show)
      show.onclick = () => {
        stopRec();
        mic.hidden = true;
        msg("Vergleiche. Kleine Abweichungen sind in Ordnung, wenn der Sinn stimmt.");
        rate();
      };
    body.querySelectorAll("[data-rate]").forEach(
      b =>
        (b.onclick = () => {
          q.ans = b.dataset.rate;
          stopRec();
          check();
        })
    );
    if (!F.canRecord()) {
      mic.hidden = true;
      msg(q.say ? "Sag den Satz laut, dann vergleiche." : "Sprich den Satz zweimal laut nach und schätze dich ein.");
      if (!q.say) rate();
      return;
    }
    mic.onclick = async () => {
      if (REC && REC.mr && REC.mr.state === "recording") {
        REC.mr.stop();
        return;
      }
      stopRec();
      F.stopSpeak();
      const me = (REC = {});
      try {
        me.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (e) {
        REC = null;
        msg(q.say ? "Kein Zugriff auf das Mikrofon. Sag den Satz laut, dann vergleiche." : "Kein Zugriff auf das Mikrofon. Sprich laut nach und schätze dich selbst ein.");
        if (!q.say) rate();
        return;
      }
      if (REC !== me || !document.body.contains(mic)) {
        me.stream.getTracks().forEach(t => t.stop()); // Aufgabe wurde inzwischen verlassen
        return;
      }
      const parts = [];
      me.mr = new MediaRecorder(me.stream);
      me.mr.ondataavailable = e => e.data.size && parts.push(e.data);
      me.mr.onstop = () => {
        me.stream.getTracks().forEach(t => t.stop());
        mic.classList.remove("rec");
        if (REC !== me) return;
        me.url = URL.createObjectURL(new Blob(parts, { type: me.mr.mimeType }));
        const mine = body.querySelector("#spMine");
        body.querySelector("#spCmp").hidden = false;
        mine.onclick = () => {
          F.stopSpeak();
          new Audio(me.url).play().catch(() => msg("Wiedergabe nicht möglich."));
        };
        msg("Hör beides nacheinander an. Klingt es ähnlich?");
        rate();
      };
      me.mr.start();
      mic.classList.add("rec");
      msg("Aufnahme läuft. Nochmal tippen zum Beenden.");
      setTimeout(() => me.mr.state === "recording" && me.mr.stop(), 15000);
    };
  }
  function mountQ(q, body) {
    body.querySelectorAll("[data-say]").forEach(
      b =>
        (b.onclick = e => {
          e.preventDefault(); // Lautsprecher im Lesetext soll den Text nicht zuklappen
          b.dataset.say.length > 160 ? F.speakLong(b.dataset.say) : F.speak(b.dataset.say);
        })
    );
    mountPlayer(q, body);
    const opts = body.querySelector("#opts");
    if (opts)
      opts.onclick = e => {
        const b = e.target.closest(".opt");
        if (!b || SES.answered) return;
        opts.querySelectorAll(".opt").forEach(x => x.classList.remove("sel"));
        b.classList.add("sel");
        q.ans = +b.dataset.i;
        setFoot("ask");
        if (SES.timer) check();
      };
    const ans = body.querySelector("#ans");
    if (ans) {
      if (q.type === "write") {
        // Entwurf oder letzter Text steht schon da, nichts geht verloren (X, Anruf, App geschlossen)
        ans.value = F.draft(q.it.st) || (F.S.texts[q.it.st] || {}).t || "";
        q.ans = ans.value;
      }
      ans.oninput = () => {
        q.ans = ans.value;
        if (q.type === "write") F.setDraft(q.it.st, ans.value);
        setFoot("ask");
      };
      // Handy: direkt (noch im Tipp auf „Weiter“) fokussieren, dann öffnet sich die Tastatur ohne Extra-Tipp
      if ("ontouchstart" in window) {
        try {
          ans.focus({ preventScroll: true });
        } catch (e) {}
      } else setTimeout(() => ans.focus(), 60);
    }
    if (q.type === "s") {
      const slot = body.querySelector("#slot"),
        bank = body.querySelector("#bank");
      const draw = () => {
        slot.innerHTML = q.pickd.map((i, k) => `<button class="w" data-k="${k}">${esc(q.ws[i])}</button>`).join("");
        bank.querySelectorAll(".w").forEach(b => b.classList.toggle("used", q.pickd.includes(+b.dataset.i)));
        q.ans = q.pickd.length === q.ws.length ? q.pickd.slice() : null;
        setFoot("ask");
      };
      bank.onclick = e => {
        const b = e.target.closest(".w");
        if (!b || SES.answered) return;
        const i = +b.dataset.i;
        if (!q.pickd.includes(i)) {
          q.pickd.push(i);
          draw();
        }
      };
      slot.onclick = e => {
        const b = e.target.closest(".w");
        if (!b || SES.answered) return;
        q.pickd.splice(+b.dataset.k, 1);
        draw();
      };
    }
    if (q.type === "e") {
      const es = body.querySelector("#esent");
      es.onclick = e => {
        const b = e.target.closest(".w");
        if (!b || SES.answered) return;
        es.querySelectorAll(".w").forEach(x => x.classList.remove("sel"));
        b.classList.add("sel");
        q.ans = +b.dataset.i;
        setFoot("ask");
      };
    }
    if (q.type === "pairs") {
      let sel = null;
      body.querySelector(".pairs").onclick = e => {
        const b = e.target.closest(".pw");
        if (!b || b.disabled || SES.answered) return;
        if (!sel || sel.dataset.s === b.dataset.s) {
          body.querySelectorAll(".pw").forEach(x => x.classList.remove("sel"));
          sel = b;
          b.classList.add("sel");
          if (b.dataset.s === "r") F.speak(b.textContent);
          return;
        }
        const a = sel;
        sel = null;
        a.classList.remove("sel");
        if (a.dataset.i === b.dataset.i) {
          [a, b].forEach(x => {
            x.classList.add("ok");
            x.disabled = true;
          });
          q.matched.add(+a.dataset.i);
          F.beep(true);
          if (q.matched.size === q.pairs.length) {
            q.ans = "done";
            check();
          }
        } else {
          q.miss++;
          q.missIds.add(+a.dataset.i);
          q.missIds.add(+b.dataset.i);
          F.beep(false);
          [a, b].forEach(x => {
            x.classList.add("no");
            setTimeout(() => x.classList.remove("no"), 500);
          });
        }
      };
    }
    body.querySelectorAll("[data-start]").forEach(
      b =>
        (b.onclick = () => {
          ans.value = (ans.value.trim() ? ans.value.trim() + " " : "") + b.dataset.start.replace(/\s*….*$/, " ");
          ans.focus();
          ans.oninput();
        })
    );
    const hint = body.querySelector("#hint");
    if (hint)
      hint.onclick = () => {
        const cost = SES.help ? 0 : TIP_COST; // in der Hilfsrunde sind Tipps frei, zählen aber nicht für den Stern
        if ((F.S.gems || 0) < cost) {
          F.toast(`Zu wenige Kristalle: Ein Tipp kostet ${TIP_COST}.`);
          return;
        }
        F.S.gems -= cost;
        F.save();
        q.hinted = true;
        const c = hintTarget(q);
        hint.innerHTML = esc(
          c
            .split(" ")
            .map(w => w[0] + "·".repeat(Math.max(0, w.length - 1)))
            .join(" ")
        );
        hint.disabled = true;
      };
    const cant = body.querySelector("#cant");
    if (cant)
      cant.onclick = () => {
        q.type = q.type === "dict" ? "vtype" : "vmc";
        body.innerHTML = renderQ(q);
        mountQ(q, body);
        setFoot("ask");
      };
    const slow = body.querySelector("#slow");
    if (slow) slow.onclick = () => F.speak(q.it.ex, 0.65);
    if (q.type === "vlisten" || q.type === "dict")
      setTimeout(() => F.speak(q.type === "dict" ? q.it.ex : F.vDisplay(q.it)), 250);
    mountSpeak(q, body);
  }

  /* Nach dem Schreiben: eigener Text, typische Fehler, Checkliste, Mustertext. Bewertet wird nichts. */
  function showWritten(q) {
    if (SES.answered) return;
    SES.answered = true;
    const w = F.C.writing[q.it.st],
      text = String(q.ans).trim().slice(0, 1200),
      hints = F.textHints(text);
    // XP je Auftrag einmal am Tag und nur für einen Text mit genug verschiedenen Wörtern
    const old = F.S.texts[q.it.st] || {},
      real = new Set((text.toLowerCase().match(/[a-z'’]+/g) || [])).size >= w.n / 2,
      pay = real && old.x !== F.today();
    F.S.texts[q.it.st] = { t: text, d: F.today(), x: pay ? F.today() : old.x || "" };
    if (pay) SES.xp += 20;
    F.setDraft(q.it.st, "");
    F.save();
    $("#lsBody").innerHTML = `<div class="written"><span class="lbl">Dein Text · ${F.wordsIn(text)} Wörter</span><div class="mytext">${esc(text)}</div>
      ${hints.length ? `<div class="note"><b>Schau dir das noch einmal an</b>${hints.slice(0, 4).map(([a, b]) => `<p><mark>${esc(a)}</mark> ${esc(b)}</p>`).join("")}</div>` : ""}
      <span class="lbl">Prüf selbst</span>${w.c.map(c => `<label class="selfcheck"><input type="checkbox"><span>${esc(c)}</span></label>`).join("")}
      <span class="lbl">So könnte es klingen</span><div class="mytext model">${esc(w.m)} ${F.canSpeak() ? `<button class="say sm" data-long aria-label="Anhören">${IC.sound}</button>` : ""}</div>
      <p class="small mute">Dein Text darf anders sein. Such dir eine Formulierung aus dem Beispiel, die du übernehmen willst. Die App erkennt nur einige typische Fehler, nicht alle.</p></div>`;
    $("#lsBody").scrollTop = 0;
    $("#lesson").classList.remove("typing");
    const l = $("#lsBody [data-long]");
    if (l) l.onclick = () => F.speakLong(w.m);
    const Fo = $("#lsFoot");
    Fo.className = "ls-foot";
    Fo.innerHTML = `<div><div class="foot-btns"><button class="btn good wide" id="fNext">Weiter</button><button class="link" id="fEdit">Überarbeiten</button></div></div>`;
    $("#fNext").onclick = advance;
    $("#fEdit").onclick = () => {
      showQ();
    };
  }
  /* Schreibauftrag der Insel, solange dort noch kein Text steht */
  const writeQ = st => ({ it: { id: "wr:" + st, kind: "wr", st, lv: st.slice(0, 2) }, type: "write" });
  const writeOnce = st => (st && F.C.writing && F.C.writing[st] && !F.S.texts[st] ? [writeQ(st)] : []);
  F.startWrite = st => F.runSession({ mode: "practice", title: "Frei schreiben", place: st, noRetry: true, queue: [writeQ(st)] });

  function setFoot(mode, res) {
    const Fo = $("#lsFoot");
    const q = cur();
    if (!Fo || !q) return;
    if (mode === "ask") {
      Fo.className = "ls-foot";
      if (q.type === "write") {
        const n = F.wordsIn(q.ans || ""),
          min = F.C.writing[q.it.st].n;
        Fo.innerHTML = `<div><div class="foot-btns"><button class="btn primary wide" id="fWrite" ${n >= min ? "" : "disabled"}>${n >= min ? "Vergleichen" : `${n} von ${min} Wörtern`}</button><button class="link" id="fDunno">Später</button></div></div>`;
        $("#fWrite").onclick = () => showWritten(q);
        $("#fDunno").onclick = () => {
          SES.i++;
          showQ();
        };
        return;
      }
      if (q.type === "pairs" || q.type === "speak") {
        Fo.innerHTML = `<div><button class="link wide" id="fDunno">${q.type === "speak" ? "Gerade nicht sprechen" : "Überspringen"}</button></div>`;
        $("#fDunno").onclick = () => {
          if (q.type === "speak") {
            SES.queue = SES.queue.filter((x, i) => i <= SES.i || x.type !== "speak"); // in dieser Runde nicht noch einmal fragen
            SES.i++;
            showQ();
          } else {
            q.ans = "skip";
            q.dunno = true;
            check();
          }
        };
        return;
      }
      const can = q.ans != null && String(q.ans).trim() !== "";
      Fo.innerHTML = `<div><div class="foot-btns"><button class="btn primary wide" id="fCheck" ${can ? "" : "disabled"}>${SES.noFeedback ? "Weiter" : "Prüfen"}</button>${SES.timer ? "" : SES.help && SES.intro ? '<div class="side one"><button class="link" id="fHelpRule">Regel</button><button class="link" id="fDunno">Weiß ich nicht</button></div>' : '<button class="link" id="fDunno">Weiß ich nicht</button>'}</div></div>`;
      const hr = $("#fHelpRule");
      if (hr) hr.onclick = () => F.showRule(SES.intro.id);
      $("#fCheck").onclick = check;
      const d = $("#fDunno");
      if (d)
        d.onclick = () => {
          q.ans = "";
          q.dunno = true;
          check();
        };
      return;
    }
    if (mode === "fb") {
      const ok = res.ok;
      const neu = !ok && isNew(q);
      if (neu) res.title = "Neues Wort";
      Fo.className = "ls-foot fb " + (ok ? "ok" : neu ? "neu" : "no");
      const t = q.it.topic && F.C.tb[q.it.topic];
      F.sceneReact(ok ? "ok" : neu ? "neu" : "no", res.xp);
      Fo.innerHTML = `<div><div class="fb-h">${F.sym(ok ? "star" : neu ? "book" : "F", 34)}<span>${res.title}</span>${res.xp ? `<em class="xpchip">+${res.xp} XP</em>` : ""}</div><div class="fb-scroll">${res.html}</div>
        <div class="foot-btns"><button class="btn ${ok ? "good" : neu ? "primary" : "bad"} wide" id="fNext">Weiter</button><div class="side">${res.speak && F.canSpeak() ? `<button class="say" id="fSay" aria-label="Anhören">${IC.sound}</button>` : ""}${t ? '<button class="link" id="fRule">Regel</button>' : ""}${res.override ? '<button class="link" id="fOver">Ich hatte recht</button>' : ""}${q.type === "speak" ? "" : '<button class="link mutelink" id="fRep">Fehler melden</button>'}</div></div></div>`;
      $("#fNext").onclick = advance;
      const fs = $("#fSay");
      if (fs) fs.onclick = () => F.speak(res.speak);
      const fr = $("#fRule");
      if (fr) fr.onclick = () => F.showRule(t.id);
      const fp = $("#fRep");
      if (fp) fp.onclick = () => F.reportSheet(q);
      const fo = $("#fOver");
      if (fo)
        fo.onclick = () => {
          q.result.ok = true;
          q.overridden = true;
          Fo.className = "ls-foot fb ok";
          Fo.querySelector(".fb-h span").textContent = "Als richtig gewertet";
          fo.remove();
          $("#fNext").className = "btn good wide";
          SES.wrong = SES.wrong.filter(x => x !== q);
          if (q.adaptive) {
            const k = SES.queue.findIndex((x, j) => j > SES.i && x.follow && x.it === q.it);
            if (k > 0) SES.queue.splice(k, 1);
          }
          const lg = SES.log.find(x => x.q === q);
          if (lg) lg.ok = true;
          if (!q.retry) SES.firstOk++;
          if (SES.boss) F.bossHp();
        };
      setTimeout(() => {
        const n = $("#fNext");
        n && n.focus({ preventScroll: true });
      }, 30);
      // Lösung automatisch vorlesen: Schriftbild + Aussprache zusammen verankern
      if (
        res.speak &&
        F.canSpeak() &&
        F.S.settings.say !== false &&
        !["vlisten", "dict", "speak", "rd"].includes(q.type)
      )
        setTimeout(() => {
          if (SES && SES.answered && cur() === q) F.speak(res.speak);
        }, 350);
    }
  }

  document.addEventListener("keydown", e => {
    if (!SES || $("#lesson").hidden || !$("#sheet").hidden) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (e.key === "Enter" && !e.shiftKey && !(cur() && cur().type === "write")) {
      const n = $("#fNext") || $("#fGo"),
        c = $("#fCheck");
      if (n) {
        e.preventDefault();
        n.click();
      } else if (c && !c.disabled) {
        e.preventDefault();
        c.click();
      }
      return;
    }
    if (tag === "input" || tag === "textarea") return;
    if (/^[1-4]$/.test(e.key)) {
      const b = document.querySelector(`#opts .opt[data-i="${+e.key - 1}"]`);
      if (b) b.click();
    }
  });

  /* ================= Prüfen & Erklären ================= */
  const W = (label, html, cls) =>
    `<div class="why ${cls || ""}"><span class="lbl">${label}</span><div>${html}</div></div>`;
  const tipOf = it => {
    const t = it.topic && F.C.tb[it.topic];
    return t ? W("Merke", esc(t.tip), "merke") : "";
  };
  const vInfo = v => (v.note ? W("Aha!", esc(v.note), "merke") : "") + (v.ex ? W("Beispiel", esc(v.ex)) : "");
  function trapMsg(it, ans) {
    for (const [re, msg] of it.tr || []) {
      try {
        if (new RegExp(re, "i").test(F.norm(ans))) return msg;
      } catch (e) {}
    }
    return null;
  }

  function check() {
    const ai = $("#ans");
    if (ai) ai.readOnly = true; // Tastatur bleibt offen, Enter = Weiter
    const q = cur();
    if (SES.answered) return;
    SES.answered = true;
    const it = q.it;
    const dunno = q.dunno;
    let r = { ok: false, title: "", html: "", speak: "" };
    const lock = () => {
      const o = F.$$("#opts .opt");
      o.forEach(x => (x.disabled = true));
      return o;
    };
    switch (q.type) {
      case "m":
      case "dlg":
      case "rd": {
        const chosen = dunno ? -1 : q.order[q.ans];
        r.ok = chosen === 0;
        const opts = lock();
        if (!SES.noFeedback)
          opts.forEach(o => {
            const oi = q.order[+o.dataset.i];
            if (oi === 0) o.classList.add("ok");
            else if (oi === chosen) o.classList.add("no");
          });
        const sol = q.type === "m" ? F.fillGap(it.m, it.o[0]) : it.o[0];
        r.speak = q.type === "rd" ? "" : sol;
        if (r.ok) {
          r.title = pick(["Richtig.", "Genau.", "Sitzt.", "Stimmt."]);
          r.html =
            W("Lösung", `<span class="sol">${esc(sol)}</span>`) +
            (it.de && q.type === "m" ? W("Bedeutung", esc(it.de)) : "") +
            (it.why0 ? W("Warum", esc(it.why0)) : "");
        } else {
          r.title = dunno ? "Kein Problem, so geht's:" : "Nicht ganz.";
          const why = chosen > 0 && it.w ? it.w[chosen] : "";
          r.html =
            (chosen > 0 ? W("Deine Wahl", `<span class="mine">${esc(it.o[chosen])}</span>`) : "") +
            (why ? W("Warum falsch", esc(why), "warum") : "") +
            W("Richtig", `<span class="sol">${esc(sol)}</span>`) +
            (it.why0 ? W("Warum richtig", esc(it.why0)) : "") +
            tipOf(it);
        }
        q.ansText = chosen >= 0 ? it.o[chosen] : "";
        if (q.type === "rd" && F.C.rb[it.read] && F.C.rb[it.read].listen) {
          if (r.ok && !q.showText) F.dayRec().listenOk++;
          // Mitlesen erst nach einem Fehler oder nach der letzten Frage, sonst wären die übrigen Fragen verraten
          const more = SES.queue.slice(SES.i + 1).some(x => x.type === "rd" && x.it.read === it.read);
          if (!SES.boss && (!r.ok || !more))
            r.html += `<details><summary class="small">Gehörten Text mitlesen</summary><div class="ptext small">${esc(F.C.rb[it.read].text)}</div></details>`;
        }
        break;
      }
      case "sw":
      case "ew": {
        const a = String(q.ans || "").trim();
        const target = q.type === "sw" ? it.s : fixedSent(it);
        const cands = q.type === "sw" ? [it.s, ...(it.alt || [])] : [target];
        const ok = !dunno && a && cands.some(c => F.sentEq(a, c));
        const tp = !ok && !dunno && a && F.typoOf(a, cands, true);
        r.ok = !!(ok || tp);
        r.typo = !!tp;
        r.speak = target;
        const unchanged = q.type === "ew" && a && F.sentEq(a, it.e);
        if (ok) {
          r.title = pick(["Richtig.", "Sauber formuliert.", "So sagt man das."]);
          r.html =
            W("Satz", `<span class="sol">${esc(target)}</span>`) +
            (q.type === "ew"
              ? W(
                  "Der Fehler war",
                  `„${esc(it.e.split(" ")[it.x])}“ → ${it.f === "–" ? "streichen" : `„${esc(it.f)}“`}. ${esc(it.why || "")}`
                )
              : "");
        } else if (tp) {
          r.title = "Richtig, mit Tippfehler";
          const d = F.wordDiff(a, tp);
          r.html =
            W("Du", `<span class="diff">${d.you}</span>`) +
            W("Richtig geschrieben", `<span class="diff">${d.right}</span>`);
        } else {
          r.title = dunno ? "So geht's:" : unchanged ? "Der Fehler steckt noch drin." : "Nicht ganz.";
          if (a && !dunno) {
            const d = F.wordDiff(a, F.closest(a, cands));
            r.html +=
              W("Deine Antwort", `<span class="diff">${d.you}</span>`) +
              W("Richtig", `<span class="diff sol">${d.right}</span>`);
          } else r.html += W("Richtig", `<span class="sol">${esc(target)}</span>`);
          if (q.type === "ew")
            r.html += W(
              "Warum",
              `„${esc(it.e.split(" ")[it.x])}“ → ${it.f === "–" ? "streichen" : `„${esc(it.f)}“`}. ${esc(it.why || "")}`,
              "warum"
            );
          else if (it.why) r.html += W("Warum", esc(it.why), "warum");
          r.html += tipOf(it);
          if (a && !dunno && !unchanged) r.override = true; // andere richtige Formulierung möglich
        }
        q.ansText = a;
        break;
      }
      case "mg": {
        const a = String(q.ans || "").trim();
        const sol = it.o[0];
        r.speak = F.fillGap(it.m, sol);
        const ok = !dunno && F.matchAny(a, [sol]);
        const tp = !ok && !dunno && a && F.typoOf(a, [sol], true);
        const wi = !ok && !tp && a ? it.o.findIndex((o, i) => i > 0 && F.norm(o) === F.norm(a)) : -1; // eine der falschen Optionen getippt
        r.ok = !!(ok || tp);
        r.typo = !!tp;
        if (ok) {
          r.title = pick(["Richtig.", "Sitzt.", "Stimmt genau."]);
          r.html =
            W("Lösung", `<span class="sol">${F.fillGap(it.m, sol, true)}</span>`) +
            (it.why0 ? W("Warum", esc(it.why0)) : "");
        } else if (tp) {
          r.title = "Richtig, mit Tippfehler";
          const d = F.wordDiff(a, sol);
          r.html =
            W("Du", `<span class="diff">${d.you}</span>`) +
            W("Richtig geschrieben", `<span class="diff">${d.right}</span>`);
        } else {
          r.title = dunno ? "So geht's:" : "Nicht ganz.";
          if (a && !dunno)
            r.html +=
              W("Deine Antwort", `<span class="mine">${esc(a)}</span>`) +
              (wi > 0 && it.w && it.w[wi] ? W("Warum falsch", esc(it.w[wi]), "warum") : "");
          r.html +=
            W("Richtig", `<span class="sol">${F.fillGap(it.m, sol, true)}</span>`) +
            (it.why0 ? W("Warum richtig", esc(it.why0)) : "") +
            tipOf(it);
          if (a && !dunno && wi < 0) r.override = true;
        }
        q.ansText = a;
        break;
      }
      case "g":
      case "t": {
        const a = String(q.ans || "").trim();
        const acc = it.a.filter(x => x !== "");
        const m = !dunno && (it.a.includes("") && a === "" ? "" : F.matchAny(a, acc));
        const target = it.a[0];
        const fullSol =
          q.type === "g"
            ? esc(it.g) // B-054: Lückentext aus (importierten) Paketen escapen
                .replace(/___/, it.a[0] ? `<mark>${esc(it.a[0])}</mark>` : "–")
                .replace(/\s*\([^)]*\)\s*$/, "")
            : null;
        r.speak = q.type === "g" ? it.g.replace(/___/, it.a[0]).replace(/\s*\([^)]*\)\s*$/, "") : target;
        if (m != null && m !== false) {
          r.ok = true;
          r.title = pick(["Richtig.", "Sauber.", "Stimmt genau."]);
          r.html =
            q.type === "g"
              ? W("Lösung", `<span class="sol">${fullSol}</span>`)
              : F.norm(m) !== F.norm(target)
                ? W("Auch möglich", esc(target))
                : W("Lösung", `<span class="sol">${esc(m)}</span>`);
        } else {
          const tp = !dunno && F.typoOf(a, acc, true);
          if (tp) {
            r.ok = true;
            r.typo = true;
            r.title = "Richtig, mit Tippfehler";
            const d = F.wordDiff(a, tp);
            r.html =
              W("Du", `<span class="diff">${d.you}</span>`) +
              W("Richtig geschrieben", `<span class="diff">${d.right}</span>`);
          } else {
            r.title = dunno ? "So geht's:" : "Nicht ganz.";
            const trap = !dunno && trapMsg(it, a);
            const near = F.closest(a, acc);
            if (!dunno && a) {
              const d = F.wordDiff(a, near);
              r.html +=
                W("Deine Antwort", `<span class="diff">${d.you}</span>`) +
                (trap ? W("Warum falsch", esc(trap), "warum") : "") +
                W("Richtig", `<span class="diff sol">${q.type === "g" ? fullSol : d.right}</span>`);
            } else r.html += W("Richtig", `<span class="sol">${q.type === "g" ? fullSol : esc(target)}</span>`);
            const shown = !dunno && a ? near : target; // steht schon unter „Richtig“
            const more = acc.filter(x => x !== shown).slice(0, 2);
            if (q.type === "t" && more.length) r.html += W("Auch richtig", more.map(esc).join("<br>"));
            r.html += tipOf(it);
            if (!dunno && a) r.override = true;
          }
        }
        q.ansText = a;
        break;
      }
      case "s": {
        // „Weiß ich nicht“ setzt q.ans = "" (B-051): nur eine gelegte Reihenfolge (Array) auswerten
        const built = !dunno && Array.isArray(q.ans) ? q.ans.map(i => q.ws[i]).join(" ") : "";
        const cands = [it.s, ...(it.alt || [])];
        r.ok = !!built && cands.some(c => F.sentEq(built, c));
        r.speak = it.s;
        if (r.ok) {
          r.title = pick(["Richtig.", "Sauber gebaut."]);
          r.html = W("Satz", `<span class="sol">${esc(it.s)}</span>`);
        } else if (!built) {
          r.title = "So geht's:";
          r.html =
            W("Richtig", `<span class="sol">${esc(it.s)}</span>`) +
            (it.why ? W("Warum", esc(it.why), "warum") : "") +
            tipOf(it);
        } else {
          r.title = "Nicht ganz.";
          const d = F.wordDiff(built, it.s);
          r.html =
            W("Deine Reihenfolge", `<span class="diff">${d.you}</span>`) +
            W("Richtig", `<span class="diff sol">${d.right}</span>`) +
            (it.why ? W("Warum", esc(it.why), "warum") : "") +
            tipOf(it);
        }
        F.$$("#slot .w,#bank .w").forEach(b => (b.disabled = true));
        q.ansText = built;
        break;
      }
      case "e": {
        const chosen = dunno ? -1 : q.ans;
        r.ok = chosen === it.x;
        const ws = q.ws;
        F.$$("#esent .w").forEach(b => {
          b.disabled = true;
          const i = +b.dataset.i;
          if (i === it.x) b.classList.add("ok");
          else if (i === chosen) b.classList.add("no");
        });
        const fixed =
          it.f === "–"
            ? ws.filter((_, i) => i !== it.x).join(" ")
            : ws.map((w, i) => (i === it.x ? `<mark>${esc(it.f)}</mark>` : esc(w))).join(" ");
        r.speak = it.f === "–" ? fixed : ws.map((w, i) => (i === it.x ? it.f : w)).join(" ");
        r.title = r.ok ? "Gefunden." : "Nicht ganz.";
        r.html =
          (!r.ok && chosen >= 0 ? W("Dein Tipp", `„${esc(ws[chosen])}“ ist in diesem Satz korrekt.`) : "") +
          W(r.ok ? "Fehler" : "Der Fehler", `„${esc(ws[it.x])}“ → ${it.f === "–" ? "streichen" : `„${esc(it.f)}“`}`) +
          W("Warum", esc(it.why), "warum") +
          W("Korrekt", `<span class="sol">${fixed}</span>`);
        q.ansText = chosen >= 0 ? ws[chosen] : "";
        break;
      }
      case "vmc":
      case "vmcr":
      case "vlisten": {
        const chosen = dunno ? null : q.opt[q.ans];
        r.ok = chosen === it;
        const opts = lock();
        if (!SES.noFeedback)
          opts.forEach(o => {
            const x = q.opt[+o.dataset.i];
            if (x === it) o.classList.add("ok");
            else if (x === chosen) o.classList.add("no");
          });
        r.speak = F.vDisplay(it);
        r.title = r.ok ? pick(["Richtig.", "Genau.", "Passt."]) : "Nicht ganz.";
        r.html =
          W(
            q.type === "vmcr" ? "Richtig" : "Bedeutung",
            `<span class="sol">${esc(F.vDisplay(it))}</span> = ${esc(it.de)}`
          ) +
          (!r.ok && chosen
            ? W(
                "Deine Wahl",
                `${esc(q.type === "vmcr" ? F.vDisplay(chosen) : chosen.de)} = ${esc(q.type === "vmcr" ? chosen.de : F.vDisplay(chosen))}`
              )
            : "") +
          vInfo(it);
        if (q.type === "vlisten" && r.ok) F.dayRec().listenOk++;
        q.ansText = chosen ? (q.type === "vmcr" ? F.vDisplay(chosen) : chosen.de) : "";
        break;
      }
      case "vgap": {
        const chosen = dunno ? null : q.opt[q.ans];
        r.ok = chosen === q.gap.form;
        const opts = lock();
        opts.forEach(o => {
          const x = q.opt[+o.dataset.i];
          if (x === q.gap.form) o.classList.add("ok");
          else if (x === chosen) o.classList.add("no");
        });
        r.speak = it.ex;
        r.title = r.ok ? "Richtig." : "Nicht ganz.";
        r.html =
          W(
            "Satz",
            `<span class="sol">${esc(it.ex).replace(new RegExp("\\b" + q.gap.form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i"), "<mark>$&</mark>")}</span>`
          ) +
          W("Wort", `${esc(F.vDisplay(it))} = ${esc(it.de)}`) +
          (it.note ? W("Aha!", esc(it.note), "merke") : "");
        q.ansText = chosen || "";
        break;
      }
      case "vtype": {
        const a = String(q.ans || "").trim();
        const acc = F.vAccept(it);
        const m = !dunno && F.matchAny(a, acc);
        r.speak = F.vDisplay(it);
        const syn =
          !m && !dunno && a
            ? F.synonymsOf(it).find(x => F.matchAny(a, F.vAccept(x)) || F.typoOf(a, F.vAccept(x), false))
            : null;
        if (m) {
          r.ok = true;
          const other = !F.matchAny(a, F.vCores(it.en).flatMap(c => [c, c.replace(/^(to|the|a|an)\s+/i, "")]));
          r.title = other ? "Auch richtig." : q.hinted ? "Richtig, mit Tipp" : "Richtig.";
          r.html = W(other ? "Hier gelernt" : "Lösung", `<span class="sol">${esc(F.vDisplay(it))}</span>`) + vInfo(it);
        } else if (syn) {
          r.ok = true;
          r.title = "Auch richtig.";
          r.html =
            W("Deine Antwort", `<span class="sol">${esc(F.vDisplay(syn))}</span> = ${esc(syn.de)}`) +
            W("Gesucht war hier", `<span class="sol">${esc(F.vDisplay(it))}</span>`) +
            vInfo(it);
        } else {
          const tp = !dunno && F.typoOf(a, acc, false);
          if (tp) {
            r.ok = true;
            r.typo = true;
            r.title = "Richtig, mit Tippfehler";
            const d = F.wordDiff(a, tp);
            r.html =
              W("Du", `<span class="diff">${d.you}</span>`) +
              W("Richtig geschrieben", `<span class="diff">${d.right}</span>`) +
              vInfo(it);
          } else {
            r.title = dunno ? "So heißt es:" : "Nicht ganz.";
            r.html =
              (a && !dunno ? W("Deine Antwort", `<span class="mine">${esc(a)}</span>`) : "") +
              W("Richtig", `<span class="sol">${esc(F.vDisplay(it))}</span>`) +
              vInfo(it);
            if (a && !dunno) r.override = true;
          }
        }
        q.ansText = a;
        break;
      }
      case "dict": {
        const a = String(q.ans || "").trim();
        const ok = !dunno && F.matchAny(a, [it.ex]);
        const tp = !ok && !dunno && F.typoOf(a, [it.ex], false);
        r.ok = !!(ok || tp);
        r.speak = it.ex;
        r.title = ok ? "Richtig gehört." : tp ? "Fast perfekt" : "Nicht ganz.";
        const d = F.wordDiff(a || "", it.ex);
        r.html =
          (a ? W("Du", `<span class="diff">${d.you}</span>`) : "") +
          W("Satz", `<span class="diff sol">${d.right}</span>`) +
          W("Bedeutung", `${esc(F.vDisplay(it))} = ${esc(it.de)}`);
        if (r.ok) F.dayRec().listenOk++;
        q.ansText = a;
        break;
      }
      case "speak": {
        r.ok = q.ans === "good";
        r.speak = q.say ? itemSolution(it) : it.ex;
        r.title = r.ok ? "Das zählt." : "Ehrlich eingeschätzt.";
        r.html =
          W("Satz", `<span class="sol">${esc(r.speak)}</span>`) +
          `<p class="small mute">${r.ok ? (q.say ? "Selbst formuliert und laut gesagt, das ist eine gute Vorbereitung auf Gespräche." : "Lautes Nachsprechen hilft dir, den Satz später schneller abzurufen.") : "Hör auf die Betonung und sprich ihn noch zweimal langsam mit."}</p>`;
        q.ansText = "";
        break;
      }
      case "pairs": {
        r.ok = !dunno && q.miss <= 1;
        r.title = dunno
          ? "Übersprungen"
          : q.miss === 0
            ? "Alle Paare fehlerfrei!"
            : q.miss === 1
              ? "Gut, ein Fehlgriff."
              : `${q.miss} Fehlgriffe.`;
        r.html = W("Paare", q.pairs.map(v => `<div><b>${esc(F.vDisplay(v))}</b> = ${esc(v.de)}</div>`).join(""));
        q.pairs.forEach((v, i) => {
          if (!SES.noGrade && (q.missIds.has(i) || dunno)) F.noteError(v.id, "");
        }); // keine zweite Bewertung am selben Tag
        break;
      }
    }
    if (SES.mode === "boss") r.override = false; // B-055/E-037: Boss = Prüfung, kein „Ich hatte recht“
    q.result = r;
    record(q, r);
    if (SES.noFeedback || SES.timer) {
      setTimeout(() => advance(), SES.timer ? 220 : 120);
      return;
    }
    const five = r.ok && (SES.combo === 5 || SES.combo === 10);
    F.sfx(five ? "combo" + SES.combo : r.ok ? (SES.mode === "boss" ? "hit" : "ok") : "no", SES.combo - 1);
    F.buzz(five ? "combo" : r.ok ? "ok" : "no");
    if (!r.ok) {
      const b = $("#lsBody");
      b.classList.add("shake");
    }
    setFoot("fb", r);
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];

  /* Neues Wort bei der allerersten Begegnung */
  const isNew = q => !!(q.fresh && !q.retry);
  function record(q, r) {
    const first = !q.retry;
    const it = q.it;
    // B-056: Leitner- und Fehlerheft-Stand vor der Bewertung merken, damit „Ich hatte recht“ ihn wiederherstellen kann
    if (r.override) {
      const cp = o => (o ? JSON.parse(JSON.stringify(o)) : null);
      q.before = { srs: cp(F.S.srs[it.id]), err: cp(F.S.err[it.id]) };
    }
    if (first && q.type !== "pairs" && !selfRated(q)) {
      SES.firstTotal++;
      if (r.ok) SES.firstOk++;
    }
    if (r.ok) {
      SES.combo++;
      SES.maxCombo = Math.max(SES.maxCombo, SES.combo);
      let xp = q.retry ? 4 : q.hinted || r.typo ? 6 : 10;
      if (q.type === "t" || q.type === "dict") xp += 4;
      if (q.type === "mg") xp += 2;
      if (q.type === "sw" || q.type === "ew") xp += 4;
      if (q.type === "pairs") xp = 12;
      xp = Math.round(xp * (SES.combo >= 10 ? 2 : SES.combo >= 5 ? 1.5 : 1));
      if (F.boostActive()) xp *= 2;
      if (SES.mode === "placement" || SES.mode === "duel") xp = 0;
      SES.xp += xp;
      r.xp = xp;
      const c = $("#lsCombo");
      if (c && !SES.timer) {
        c.innerHTML = comboHtml();
        c.className = "combo pop" + (SES.combo >= 5 ? " hot" : "");
      }
      const cb = SES.combo;
      if ((cb === 5 || cb === 10) && !SES.noFeedback)
        setTimeout(() => F.toast(cb === 10 ? "10 in Folge: XP × 2" : "5 in Folge: XP × 1,5", "serie"), 300);
    } else {
      if (!isNew(q)) SES.combo = 0; // ein unbekanntes neues Wort ist kein Fehler
      if (!SES.noRetry && q.type !== "pairs" && !selfRated(q) && !q.follow) SES.wrong.push(q);
    }
    if (it.kind === "v" && !F.S.srs[it.id] && !SES.noGrade) F.dayRec().newWords++;
    if (q.adaptive && !q.retry && q.type === "vmcr" && F.isBeginner() && !F.isPhrase(it) && !SES.noRetry && !SES.noGrade) {
      // Anfänger: nach der Auswahl das Wort ein paar Fragen später selbst schreiben
      SES.queue.splice(Math.min(SES.i + 4, SES.queue.length), 0, { it, type: "vtype", retry: true, follow: true });
    }
    if (q.adaptive && !q.retry) {
      if (r.ok && !q.hinted && !SES.noGrade)
        q.known = true; // sitzt sofort: kein weiteres Üben in dieser Runde
      else if (!r.ok && !SES.noRetry && q.type === "vtype") {
        // sitzt nicht: Auswahl ein paar Fragen später
        const at = Math.min(SES.i + 3, SES.queue.length);
        SES.queue.splice(at, 0, { it, type: "vmcr", retry: true, follow: true });
      }
    }
    if (first && !SES.noGrade && !isNew(q)) q.area = F.countArea(q, r.ok);
    SES.log.push({ q, ok: r.ok, ans: q.ansText });
    if (SES.onAnswer) SES.onAnswer(q, r.ok);
    if (
      !SES.noGrade &&
      q.type !== "pairs" &&
      q.type !== "speak" &&
      !(q.retry && r.ok && F.S.srs[it.id] && F.S.srs[it.id].l === F.today() && F.S.srs[it.id].ko > 0 && false)
    ) {
      if (!q.retry && !(q.recall && r.ok)) {
        F.grade(it.id, r.ok, q.adaptive && q.type === "vtype" && !q.hinted);
      } else if (r.ok && F.S.err[it.id]) F.S.err[it.id].fix = (F.S.err[it.id].fix || 0) + 1;
      if (!r.ok) F.noteError(it.id, q.ansText);
      if (q.rev && r.ok) F.dayRec().reviewOk++;
    }
  }
  function advance() {
    stopRec();
    if (F.canSpeak()) F.stopSpeak();
    const q = cur();
    if (q && q.overridden) {
      const id = q.it.id,
        b = q.before;
      if (b) {
        // B-056: Falsch-Bewertung zurücknehmen, Fehlerheft-Eintrag nur entfernen, wenn er in dieser Antwort entstand
        if (b.srs) F.S.srs[id] = b.srs;
        else delete F.S.srs[id];
        if (b.err) F.S.err[id] = b.err;
        else delete F.S.err[id];
      }
      if (!q.retry) F.grade(id, true);
      if (q.area) q.area[0]++;
    }
    SES.done++;
    SES.i++;
    showQ();
  }

  /* ================= Abschluss ================= */
  function finish() {
    if (!SES) return;
    const s = SES;
    if (s.timerId) clearInterval(s.timerId);
    const d = F.dayRec();
    const secs = Math.round((Date.now() - s.t0) / 1000);
    F.S.time[F.today()] = (F.S.time[F.today()] || 0) + secs;
    let bonus = 0;
    if (s.mode === "lesson" || s.mode === "review" || s.mode === "practice") {
      if (s.done >= 5) {
        bonus += 10;
        if (s.mode === "lesson") {
          d.lessons++;
          F.S.records.lessons++;
        }
      }
      if (s.firstTotal >= 6 && s.firstOk === s.firstTotal) {
        bonus += 15;
        d.perfect++;
        F.S.records.perfect++;
      }
      const h = new Date().getHours();
      if (h < 7) F.S.badges.earlyDone = F.today();
      if (h >= 22) F.S.badges.nightDone = F.today();
    }
    if (s.mode !== "placement") {
      d.comboMax = Math.max(d.comboMax, s.maxCombo);
      F.S.records.combo = Math.max(F.S.records.combo, s.maxCombo);
    }
    if (s.done >= 5) d.revRow = s.mode === "review" ? (d.revRow || 0) + 1 : 0;
    if (s.onFinish) s.onFinish(s);
    const lvBefore = F.playerLevel();
    const gain = s.xp + bonus;
    F.addXP(gain);
    let gems = 0;
    if (s.mode !== "placement") {
      gems = Math.floor(gain / 20);
      if (s.mode === "lesson" && s.done >= 5) gems += 5;
      if (bonus >= 25) gems += 5;
      if (s.mode === "duel") gems += Math.round((s.duelScore || 0) / 10);
    }
    const lvAfter = F.playerLevel();
    if (lvAfter > lvBefore) {
      gems += 20;
      s.levelUp = lvAfter;
    }
    F.addGems(gems);
    s.gems = gems;
    const day = s.mode === "placement" ? null : F.checkDay();
    const quests = F.checkQuests();
    const badges = F.checkBadges();
    F.save();
    if (F.League && F.League.enabled()) F.League.push(true);
    if (s.mode === "placement") return; // eigener Ergebnisbildschirm
    const neu = s.log.filter(x => isNew(x.q)).length;
    const unitRun = s.mode === "lesson";
    const acc = unitRun ? starAcc(s) : s.firstTotal ? Math.round((s.firstOk / s.firstTotal) * 100) : 0;
    const noAcc = unitRun && !starList(s).length;
    const wrongs = s.log.filter(
      (x, i, l) => !x.ok && x.q.type !== "speak" && l.findIndex(y => !y.ok && y.q.it === x.q.it) === i
    );
    const L = $("#lesson");
    $("#lsBar").style.width = "100%";
    $("#lsCombo").textContent = "";
    document.querySelectorAll(".toast.serie").forEach(x => x.remove());
    L.classList.remove("typing", "big");
    L.classList.add("finished");
    $("#lsBody").innerHTML =
      `<div class="result">${s.resultFace ? s.resultFace : F.hero(noAcc || acc >= 80 ? "happy" : acc >= 50 ? "calm" : "think", 170)}${s.resultHead || ""}
      <span class="lbl">${esc(s.title || "")}</span>
      ${s.mode === "duel" ? `<div class="bigxp">${s.duelScore} <small>Punkte</small></div>` : `<div class="bigxp">+${gain} <small>XP</small></div>`}
      ${s.levelUp ? `<div class="levelup"><span>Level up!</span><b>Level ${s.levelUp}</b></div>` : ""}
      ${s.gems ? `<div class="gemgain">${IC.gem} +${s.gems} Kristalle</div>` : ""}
      <div class="res3">${noAcc ? "" : `<div><b>${acc}%</b><span>${s.topic ? "Grammatik, 1. Versuch" : neu ? "ohne neue Wörter" : "beim 1. Versuch"}</span></div>`}${neu && unitRun ? `<div><b>${neu}</b><span>${neu === 1 ? "neues Wort" : "neue Wörter"}</span></div>` : ""}<div><b>${s.maxCombo}</b><span>beste Serie</span></div><div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</b><span>Zeit</span></div></div>
      ${unitRun ? isleBar(s) : ""}
      ${s.notes.map(n => `<div class="note">${esc(n)}</div>`).join("")}
      ${quests.map(q => `<div class="note good">Tagesaufgabe erledigt: ${esc(q.t())} (+15 XP)</div>`).join("")}
      ${badges.map(b => `<div class="note gold">Neues Abzeichen: ${esc(b)}</div>`).join("")}
      ${bonus >= 25 ? '<div class="note good">Fehlerfrei-Bonus +15 XP</div>' : ""}
      ${
        wrongs.length
          ? `<div class="reslist"><span class="lbl">Das übst du nochmal (${wrongs.length})</span>${wrongs
              .slice(0, 12)
              .map(
                w =>
                  `<div class="li"><b>${esc(itemTitle(w.q.it))}</b><span class="sub">Richtig: ${esc(itemSolution(w.q.it))}${w.ans ? " · Du: " + esc(w.ans) : ""}</span></div>`
              )
              .join("")}</div>`
          : ""
      }
    </div>`;
    const Fo = $("#lsFoot");
    Fo.className = "ls-foot";
    Fo.innerHTML = `<div>${s.retryWeak && wrongs.length ? `<button class="btn ghost wide" id="fWeak">${IC.rep} Fehler direkt üben (${Math.min(12, wrongs.length)})</button>` : ""}<button class="btn primary wide" id="fDone">Weiter</button></div>`;
    /* Lerntag als eigener Schritt: Auf dem Ergebnis läge er unter dem sichtbaren Bereich (F-094) */
    const dayStep = go => {
      if (!day) return go();
      $("#lsBody").innerHTML = `<div class="result daystep">${day.gear.length ? "" : F.hero("happy", innerHeight < 700 ? 110 : 150)}${F.dayWin(day)}</div>`;
      F.wireWear($("#lsBody"));
      Fo.innerHTML = `<div><button class="btn primary wide" id="fDay">Weiter</button></div>`;
      $("#fDay").onclick = go;
      $("#fDay").focus({ preventScroll: true });
      L.scrollTop = 0;
      F.sfx(day.gear.length ? "level" : "end");
      if (day.box || day.gear.length) F.confetti(day.gear.length ? 110 : 36);
    };
    $("#fDone").onclick = () =>
      dayStep(() => {
        closeUI();
        F.render();
        if (s.after) F.afterWin(s.after, () => F.render()); // Schlussszene und Fundstück (js/world.js)
      });
    const fw = $("#fWeak");
    if (fw)
      fw.onclick = () => {
        const its = wrongs
          .map(w => w.q.it)
          .filter((x, i, a) => a.indexOf(x) === i)
          .slice(0, 12);
        dayStep(() => {
          closeUI();
          F.runSession({ mode: "review", title: "Fehler aus dem Kampf", queue: its.map(i => F.qFor(i, { rev: true })) });
        });
      };
    if (L) L.scrollTop = 0;
    // Drei Stufen: normale Runde ruhig, fehlerfrei mehr, Boss und Level groß (E-058)
    const boss = s.mode === "boss",
      won = boss && s.after,
      flawless = acc === 100 && s.firstTotal >= 6;
    F.sfx(won ? "boss" : boss ? "lose" : s.levelUp ? "level" : flawless ? "perfect" : "end");
    if (won || s.levelUp) F.buzz(won ? "boss" : "level");
    F.revealResult($("#lsBody"), s.mode === "duel" ? 0 : gain, won || s.levelUp);
    if (won || s.levelUp || flawless) setTimeout(() => !L.hidden && $("#fDone") && F.confetti(won || s.levelUp ? 110 : 36), won ? 500 : 250);
  }
  /* Weg bis zum nächsten Boss, damit auch zwischen den Bossen sichtbar ist, dass es vorangeht */
  function isleBar(s) {
    const st = s.unit && F.stageById(s.unit.stage);
    if (!st || F.stageWon(st)) return "";
    const p = F.stageProgress(st),
      ws = new Set(st.units.filter(u => u.kind === "v").flatMap(u => F.wordsOfUnit(u)).map(w => w.id)),
      sure = [...ws].filter(id => (F.S.srs[id] || {}).s >= 3).length;
    return `<div class="islebar"><div class="spread"><b>${p.d} von ${p.n} Einheiten</b><span class="small mute">bis zum Boss ${esc(F.bossName(st))}</span></div><div class="bar good"><i style="width:${Math.round(p.p * 100)}%"></i></div>${ws.size ? `<span class="small mute">${sure} von ${ws.size} Wörtern der Insel sitzen</span>` : ""}</div>`;
  }
  F.itemTitle = itemTitle;
  F.itemSolution = itemSolution;
  function itemTitle(it) {
    if (it.kind === "v") return it.de;
    if (it.kind === "m") return it.m;
    if (it.kind === "g") return it.g;
    if (it.kind === "t") return it.t;
    if (it.kind === "s") return it.de || it.s;
    if (it.kind === "e") return it.e;
    if (it.kind === "dlg") return it.c;
    if (it.kind === "rd") return it.q;
    return "";
  }
  function itemSolution(it) {
    if (it.kind === "v") return F.vDisplay(it);
    if (it.kind === "m") return F.fillGap(it.m, it.o[0]);
    if (it.kind === "g") return it.g.replace(/___/, it.a[0] || "–").replace(/\s*\([^)]*\)\s*$/, "");
    if (it.kind === "t") return it.a[0];
    if (it.kind === "s") return it.s;
    if (it.kind === "e")
      return it.f === "–" ? "streichen: " + it.e.split(" ")[it.x] : it.e.split(" ")[it.x] + " → " + it.f;
    if (it.kind === "dlg" || it.kind === "rd") return it.o[0];
    return "";
  }

  /* ================= Starter ================= */
  /* Hilfsrunde für ein Grammatikthema (E-064): Erklärung ganz, dann Verfehltes zuerst, erst auswählen und ordnen,
     am Ende zwei Aufgaben zum Selberschreiben. Keine fremden Wörter oder Wiederholungen dazwischen. */
  function helpTopic(tid) {
    const bad = i => {
      const r = F.S.srs[i.id];
      return F.S.err[i.id] ? 2 : r && r.ko ? 1 : 0;
    };
    const list = F.shuffle(F.itemsOfTopic(tid)).sort((a, b) => bad(b) - bad(a));
    const easy = list.filter(i => "mse".includes(i.kind)).slice(0, 7),
      write = list.filter(i => "gt".includes(i.kind)).slice(0, Math.max(2, 9 - easy.length));
    easy.sort((a, b) => "mse".indexOf(a.kind) - "mse".indexOf(b.kind));
    return [...easy, ...write].map(i => ({ it: i, type: i.kind }));
  }
  F.startLesson = function (tid) {
    const t = F.C.tb[tid],
      help = F.unitHelp(tid);
    F.runSession({
      mode: "lesson",
      topic: tid,
      title: t.title,
      intro: t,
      help,
      queue: help ? helpTopic(tid) : F.buildLesson(tid),
      onFinish: s => unitDone(tid, s, s.done >= 6)
    });
  };
  /* Einheit abschließen: Stern ab 70 % beim ersten Versuch (und ggf. Zusatzbedingung) */
  /* Quote für den Stern (B-102): In Grammatik-Einheiten zählen nur die Aufgaben des Themas. Ein neues Wort,
     das man beim allerersten Mal nicht kennt, ist kein Fehler. */
  function starAcc(s) {
    const l = starList(s);
    return l.length ? Math.round((l.filter(x => x.ok && !(s.help && x.q.hinted)).length / l.length) * 100) : 0;
  }
  function starList(s) {
    return s.log.filter(
      x =>
        (!x.q.retry || (s.help && x.q.follow)) && // Hilfsrunde: auch das Schreiben danach zählt
        x.q.type !== "pairs" &&
        x.q.type !== "speak" &&
        !(x.q.adaptive && !x.ok) &&
        (!s.topic || x.q.it.topic === s.topic)
    );
  }
  function unitDone(key, s, cond, condMsg) {
    const u = F.S.units[key] || { st: 0 };
    const acc = starAcc(s);
    const onlyNew = !starList(s).length;
    const before = u.st || 0,
      prev = u.last || 0;
    s.unit = F.C.units[key];
    if (!onlyNew && cond) u.last = acc;
    u.best = Math.max(u.best || 0, acc);
    u.open = true;
    // Verteiltes Lernen: Stern 2 und 3 nur an einem späteren Tag als der vorige Stern
    const spaced = before < 1 || u.ls !== F.today();
    if (acc >= 70 && cond && spaced) {
      u.st = Math.min(3, before + 1);
      if (u.st > before) u.ls = F.today();
    }
    const missed = acc < 70 && cond && !onlyNew && before < 1 && !(s.queue && s.i < s.queue.length); // abgebrochen zählt nicht
    if (missed) F.unitMissed(u);
    else if (u.st >= 1) {
      delete u.miss;
      delete u.park;
    }
    F.S.units[key] = u;
    for (const b in F.S.bossFail) F.S.bossFail[b] = F.S.bossFail[b].filter(k => k !== key); // geübt: zählt für die Revanche
    const st = F.C.units[key] && F.stageById(F.C.units[key].stage);
    if (!cond && condMsg) s.notes.unshift(condMsg);
    else if (onlyNew) s.notes.unshift("Alles neu in dieser Runde. In der nächsten kannst du dir den Stern holen.");
    else if (acc >= 70 && cond && !spaced && before < 3)
      s.notes.unshift(
        `${acc} %, stark! Den nächsten Stern gibt es ab morgen: Mit Abstand wiederholt bleibt es deutlich besser hängen.`
      );
    else
      s.notes.unshift(
        missed && u.miss >= 3
          ? `${acc} %. Das Thema braucht Zeit, also geht es erst einmal woanders weiter. „${s.title}“ kommt ${u.miss === 3 ? "morgen" : "in " + F.dayDiff(F.today(), u.park) + " Tagen"} wieder, der Boss fragt es auch ab.`
          : missed && u.miss === 2
            ? `${acc} %. Nächstes Mal gibt es eine Hilfsrunde: Erklärung in Ruhe, dann genau das, was noch nicht sitzt.`
            : acc >= 70
          ? `Stern verdient (${acc} % ${s.topic ? "der Grammatik-Aufgaben " : ""}beim ersten Versuch)`
          : `${acc} % ${s.topic ? "der Grammatik-Aufgaben " : ""}beim ersten Versuch. Ab 70 % gibt es einen Stern.`
      );
    if (cond && !onlyNew && prev && acc >= prev + 5) s.notes.push(`Besser als beim letzten Mal: erst ${prev}\u00a0%, jetzt ${acc}\u00a0%.`);
    if (st && before < 1 && u.st >= 1 && F.bossReady(st) && !F.stageWon(st))
      s.notes.push(`Alle Einheiten von Stufe ${st.id} geschafft. Der Boss wartet!`);
  }
  F.unitDone = unitDone;

  /* ================= Lernpfad-Einheiten ================= */
  F.startUnit = function (u) {
    F.lessonPlace = u.stage; // Kulisse der Lektion (js/world.js)
    if (u.kind === "g") return F.startLesson(u.key);
    if (u.kind === "v") return F.startVocabUnit(u);
    if (u.kind === "r") return F.startReadUnit(u);
  };
  /* Abschluss jeder Wort- und Grammatikrunde: Gespräch statt Einzelwort (Q4, B-119) – zwei Dialoge, dazu ein Satz zum Nachsprechen */
  function talk(lv) {
    const max = F.LV.indexOf(lv);
    const pool = F.C.items.filter(i => i.kind === "dlg" && F.LV.indexOf(i.lv) <= max && F.LV.indexOf(i.lv) >= max - 1);
    return [...F.pickFrom(pool, 2).map(d => F.qFor(d)), ...speakPair()];
  }
  /* Wortschatz-Einheit: bis zu 7 neue Wörter pro Runde (erst erkennen, dann selbst schreiben) + Wiederholung */
  F.startVocabUnit = function (u) {
    const words = F.wordsOfUnit(u);
    const S = F.S;
    if (F.unitHelp(u.key)) {
      // Hilfsrunde (E-064): die acht wackligsten Wörter, erst auswählen, ein paar Fragen später schreiben
      const sc = w => (S.srs[w.id] ? S.srs[w.id].s * 10 + S.srs[w.id].ok - S.srs[w.id].ko : -99);
      const weak = words.slice().sort((a, b) => sc(a) - sc(b)).slice(0, 8);
      const q = weak.map(w => ({ it: w, type: "vmcr" }));
      weak.forEach((w, i) => !F.isPhrase(w) && q.splice(Math.min(i * 2 + 4, q.length), 0, { it: w, type: "vtype", retry: true, follow: true }));
      F.runSession({ mode: "lesson", title: u.title, help: true, queue: q, onFinish: s => unitDone(u.key, s, words.every(w => S.srs[w.id])) });
      return;
    }
    const fresh = words.filter(w => !S.srs[w.id]).slice(0, 7);
    const seen = words
      .filter(w => S.srs[w.id])
      .sort((a, b) => S.srs[a.id].s - S.srs[b.id].s || S.srs[a.id].d.localeCompare(S.srs[b.id].d));
    // Bei neuen Wörtern füllen fällige Karten die Runde, nicht gerade erst geübte: sonst bleibt Fälliges liegen (B-117)
    const want = Math.max(3, 9 - fresh.length);
    const old = (fresh.length ? seen.filter(w => F.isDue(w.id)) : seen).slice(0, want);
    const rv = F.dueList(new Set([...fresh, ...old].map(x => x.id))).slice(0, want - old.length + 6);
    if (old.length + rv.length < 3) old.push(...seen.filter(w => !old.includes(w)).slice(0, 3 - old.length - rv.length));
    // Neue Wörter direkt abrufen (Deutsch → Englisch). Was sofort sitzt, kommt in dieser Runde nicht nochmal.
    const first = fresh.map(v => F.qFirst(v));
    const mid = F.shuffle([...old.map(v => F.qFor(v)), ...rv.map(r => F.qFor(r, { rev: true }))]);
    const q = interleave(first, mid.slice(0, Math.ceil(mid.length / 2)));
    q.push({ it: fresh[0] || old[0], type: "pairs", dyn: true }, ...mid.slice(Math.ceil(mid.length / 2)));
    q.push(...talk(u.stage ? F.stageById(u.stage).lv : F.LV[S.maxLevel]));
    F.runSession({
      mode: "lesson",
      title: u.title,
      queue: q,
      onFinish: s => {
        const all = words.every(w => S.srs[w.id]);
        const n = words.filter(w => S.srs[w.id]).length;
        unitDone(
          u.key,
          s,
          all,
          `${n} von ${words.length} Wörtern kennengelernt. Den Stern gibt es, wenn alle Wörter einmal dran waren: einfach nochmal starten.`
        );
        if (all) s.notes.push(`Alle ${words.length} Wörter der Einheit kennengelernt.`);
      }
    });
  };
  /* Lesen & Dialoge: Text mit Fragen, dann passende Dialoge */
  F.startReadUnit = function (u) {
    const r = F.C.rb[u.read];
    if (!r) return;
    const li = F.LV.indexOf(r.lv),
      help = F.unitHelp(u.key); // Hilfsrunde (E-064): Hörtext gleich mit Text, keine fremden Wiederholungen
    const dl = F.C.items.filter(i => i.kind === "dlg" && i.lv === r.lv);
    const pref = dl.filter(d => d.rubs.includes(r.rub));
    const dls = F.pickFrom(pref, 2)
      .concat(
        F.pickFrom(
          dl.filter(d => !pref.includes(d)),
          4
        )
      )
      .slice(0, 4);
    const vs = F.canSpeak()
      ? F.sample(
          F.C.v.filter(v => F.LV.indexOf(v.lv) <= li && F.S.srs[v.id] && !F.isPhrase(v)),
          2
        ).map(v => ({ it: v, type: "vlisten" }))
      : [];
    F.runSession({
      mode: "lesson",
      title: u.title,
      help,
      queue: [
        ...r.qs.map(x => ({ it: x, type: "rd", showText: help })),
        ...F.shuffle([...(r.listen ? dls.slice(0, 2) : dls).map(d => F.qFor(d)), ...vs]),
        ...(help ? [] : F.dueList())
          .filter(i => i.kind === "v")
          .slice(0, 4)
          .map(i => F.qFor(i, { rev: true })),
        ...speakPair(),
        ...writeOnce(u.stage)
      ],
      onFinish: s => unitDone(u.key, s, true)
    });
  };
  F.startReading = function (listen) {
    const max = F.S.maxLevel;
    const pool = F.C.reads.filter(r => F.LV.indexOf(r.lv) <= max && !!r.listen === (listen === true));
    if (!pool.length) {
      F.toast(listen === true ? "Noch keine Hörtexte freigeschaltet." : "Noch keine Lesetexte freigeschaltet.");
      return;
    }
    const r = F.pickFrom(
      pool.map(x => ({ id: "rx:" + x.id, x })),
      1
    )[0].x;
    F.runSession({ mode: "practice", title: (r.listen ? "Hören: " : "Lesen: ") + r.title, queue: r.qs.map(x => ({ it: x, type: "rd" })) });
  };

  /* ================= Bosse ================= */
  const BOSSBG = { A1: "#25b9e0", A2: "#25b58a", B1: "#5f86a8", B2: "#ffa94d", C1: "#6f5bc4" };
  /* Name, Rolle und Satz der Bosse kommen aus der Story (content/<sprache>/story.js). Ohne Story: neutrale Namen. */
  const bossDef = key => {
    const s = F.C.story;
    if (!s) return null;
    const x = key.startsWith("end:") ? (s.acts || {})[key.slice(4)] : (s.stages || {})[key];
    return (x && x.boss) || null;
  };
  F.bossName = st => (bossDef(st.id) || ["Wächter " + st.id])[0];
  F.endName = lv => (bossDef("end:" + lv) || ["Endboss " + lv])[0];
  F.bossRole = key => (bossDef(key) || ["", ""])[1];
  F.bossLine = key => (bossDef(key) || ["", "", ""])[2];
  F.bossFace = (key, lv, mood, size) => F.castFace(key, BOSSBG[lv] || BOSSBG.A1, mood, size);

  /* Aufgaben für Bosse: je Einheit gezielt, Schwerpunkt auf Selbst-Formulieren (tippen, übersetzen, Fehler finden) */
  /* Kampfart je Boss (E-065, fight in curriculum.js): dieselben Einheiten und dieselben 80 %, aber andere Aufgaben.
     g = bevorzugte Grammatik-Aufgaben, v = Wort-Aufgaben im Wechsel */
  const FIGHTS = {
    talk: { n: "Gespräch", d: "Viele Dialoge: Du musst passend reagieren.", g: "mgt", v: ["vgap", "vmcr"] },
    hear: { n: "Gutes Ohr", d: "Wörter hörst du hier nur, statt sie zu lesen.", g: "mge", v: ["vlisten", "dict"] },
    write: { n: "Klare Worte", d: "Hier schreibst du besonders viel selbst.", g: "tgs", v: ["vtype", "vtype"] },
    fix: { n: "Scharfer Blick", d: "Finde die Fehler und das passende Wort.", g: "emg", v: ["vgap", "vmcr"] },
    mix: { n: "Alles auf einmal", d: "Jede Aufgabenart kann kommen.", g: "", v: ["vmcr", "vtype"] }
  };
  function fightVocab(w, i, f) {
    if (F.isPhrase(w) && f !== "hear") return "vmcr";
    const t = FIGHTS[f].v[i % 2];
    if (t === "vlisten" || t === "dict") {
      if (!F.canSpeak()) return i % 2 ? "vtype" : "vmcr";
      return t === "dict" && w.ex && w.ex.split(" ").length <= 8 ? "dict" : "vlisten";
    }
    return t === "vgap" && !F.gapFor(w) ? "vtype" : t;
  }
  function unitQs(u, n, used, f = "mix") {
    const out = [];
    if (u.kind === "g") {
      const items = F.itemsOfTopic(u.key).filter(i => !used.has(i.id));
      if (f !== "mix") {
        // Bis zu zwei Drittel in der Kampfart, der Rest gemischt, damit kein Thema nur auf eine Weise geprüft wird
        const own = F.shuffle(items.filter(i => FIGHTS[f].g.includes(i.kind))).sort((a, b) => FIGHTS[f].g.indexOf(a.kind) - FIGHTS[f].g.indexOf(b.kind));
        for (const i of own.slice(0, Math.ceil((n * 2) / 3))) {
          const type = f === "write" && i.kind === "s" && i.de ? "sw" : i.kind;
          out.push({ it: i, type });
          items.splice(items.indexOf(i), 1);
        }
      }
      const prod = F.shuffle(items.filter(i => "gte".includes(i.kind))),
        rest = F.shuffle(items.filter(i => !"gte".includes(i.kind)));
      for (const i of [...prod.slice(0, Math.ceil(n / 2)), ...rest, ...prod.slice(Math.ceil(n / 2))]) {
        if (out.length >= n) break;
        out.push(F.qFor(i));
      }
    } else if (u.kind === "v") {
      const ws = F.shuffle(F.wordsOfUnit(u).filter(w => !used.has(w.id)));
      for (const w of ws.slice(0, n))
        out.push({ it: w, type: f === "mix" ? (F.isPhrase(w) || out.length % 2 ? "vmcr" : "vtype") : fightVocab(w, out.length, f) });
    } else if (u.kind === "r") {
      const r = F.C.rb[u.read];
      if (r) F.sample(r.qs, 1).forEach(x => out.push({ it: x, type: "rd" }));
      const dl = F.C.items.filter(i => i.kind === "dlg" && i.lv === u.lv && !used.has(i.id));
      F.sample(dl, Math.max(0, n - out.length)).forEach(d => out.push(F.qFor(d)));
    }
    out.forEach(q => used.add(q.it.id));
    return out;
  }
  /* Andere Frage zum selben Stoff (E-065): gleiches Thema bei Grammatik, gleiches Wort anders gefragt, anderer Dialog,
     andere Frage zum selben Text. Gibt es nichts anderes, kommt dieselbe Frage. */
  function sibling(q, used) {
    const it = q.it;
    if (it.kind === "v") {
      if (F.isPhrase(it)) return q;
      return { it, type: { vmcr: "vtype", vtype: F.gapFor(it) ? "vgap" : "vmcr", vgap: "vtype", dict: "vlisten", vlisten: F.gapFor(it) ? "vgap" : "vmcr" }[q.type] || q.type };
    }
    const pool = (it.topic ? F.itemsOfTopic(it.topic) : it.kind === "rd" ? (F.C.rb[it.read] || { qs: [] }).qs : F.C.items.filter(i => i.kind === "dlg" && i.lv === it.lv)).filter(i => !used.has(i.id));
    const same = pool.filter(i => i.kind === it.kind);
    const n = F.sample(same.length ? same : pool, 1)[0];
    if (!n) return q;
    used.add(n.id);
    return { it: n, type: n.kind === it.kind ? q.type : n.kind };
  }
  /* Revanche: Treffer aus dem letzten Kampf zählen weiter, gefragt wird nur, was gefehlt hat (E-060). Gilt 14 Tage. */
  function rematch(key) {
    const r = F.S.bossRe[key];
    if (!r || F.addDays(r.d, 14) < F.today()) return null;
    const old = r.q.map(([id, type]) => ({ it: F.find(id), type })).filter(x => x.it);
    const used = new Set(old.map(x => x.it.id));
    const q = old.map(x => sibling(x, used));
    const need = Math.ceil(r.n * 0.8) - r.h;
    return need > 0 && q.length >= need ? { q: F.shuffle(q), need, h: r.h, n: r.n } : null;
  }
  F.bossRematch = rematch;
  function bossRun(cfg) {
    const re = rematch(cfg.key);
    const total = re ? re.n : cfg.queue.length,
      had = re ? re.h : 0;
    if (re) {
      cfg.queue = re.q;
      cfg.line = F.bossAgain(cfg.key) || "Du schon wieder? Gut. Ich frage, was letztes Mal gefehlt hat, aber anders.";
      cfg.label = "Revanche · " + cfg.label.replace(/^Boss-Kampf · /, "");
    }
    const need = Math.ceil(total * 0.8) - had;
    F.runSession({
      mode: "boss",
      title: cfg.title,
      queue: cfg.queue,
      noRetry: true,
      retryWeak: true,
      boss: {
        name: cfg.name,
        key: cfg.key,
        label: cfg.label,
        line: cfg.line,
        topics: cfg.topics,
        fight: cfg.fight,
        need,
        had,
        total
      },
      bossIntro: true,
      onAnswer: (q, ok) => {
        F.bossHp();
        const bb = $("#bossBar");
        if (bb) {
          bb.classList.remove("hit", "miss");
          void bb.offsetWidth;
          bb.classList.add(ok ? "hit" : "miss");
        }
      },
      onFinish: s => {
        const hits = s.log.filter(x => x.ok).length;
        const win = hits >= need && s.log.length >= cfg.queue.length;
        s.bossWin = win;
        s.bossHits = had + hits;
        s.bossNeed = Math.ceil(total * 0.8);
        const miss = [...s.log.filter(x => !x.ok).map(x => x.q), ...s.queue.slice(s.log.length)];
        if (win) delete F.S.bossRe[cfg.key];
        else F.S.bossRe[cfg.key] = { h: had + hits, n: total, q: miss.map(q => [q.it.id, q.type]), d: F.today() };
        s.resultFace = `<div class="duo">${F.hero(win ? "happy" : "think", 150)}${F.castFigure(cfg.key, win ? "sad" : "happy", 150)}</div>`;
        s.resultHead = `<h2 class="bossres ${win ? "win" : "lose"}">${win ? `${esc(cfg.name)} ist besiegt!` : `${esc(cfg.name)} hält noch durch`}</h2>`;
        // Schwache Einheiten merken
        const weak = {};
        s.log
          .filter(x => !x.ok)
          .forEach(x => {
            const k = cfg.unitOf(x.q.it);
            if (k) weak[k] = (weak[k] || 0) + 1;
          });
        // Die meisten Fehler zuerst: Das übt man vor der Revanche (B-115)
        F.S.bossFail[cfg.key] = win ? [] : Object.keys(weak).sort((a, b) => weak[b] - weak[a]).slice(0, 3);
        cfg.done(win, hits, weak, s);
        const wk = win ? [] : F.bossWeak(cfg.key);
        if (!win && wk.length) s.notes.push("Übe vor dem nächsten Versuch: " + wk.map(u => u.title).join(", "));
        s.log.filter(x => !x.ok).forEach(x => F.noteError(x.q.it.id, x.ans));
      }
    });
  }
  /* Zuordnung Aufgabe → Einheit (für die Auswertung) */
  function unitOfItem(it, units) {
    for (const u of units) {
      if (u.kind === "g" && it.topic === u.key) return u.key;
      if (u.kind === "v" && it.kind === "v" && it.set === u.set) return u.key;
      if (u.kind === "r" && (it.read === u.read || (it.kind === "dlg" && it.lv === u.lv))) return u.key;
    }
    return null;
  }
  F.startBoss = function (stId, direct) {
    const st = F.stageById(stId);
    if (!st) return;
    const units = st.units;
    const used = new Set();
    let q = [];
    const per = Math.max(units.length <= 6 ? 3 : 2, Math.ceil(12 / units.length)); // auch kurze Stufen: mindestens rund 12 Fragen
    for (const u of units) q.push(...unitQs(u, u.kind === "r" ? (st.fight === "talk" ? 1 + Math.ceil(6 / units.filter(x => x.kind === "r").length) : 2) : per, used, st.fight));
    // Zurückgestellte Einheiten (E-064) fragt der Boss immer ab; im Gespräch ist mindestens ein Drittel Dialog
    const pk = q.filter(x => F.unitParked(unitOfItem(x.it, units)));
    const rest = F.shuffle(q.filter(x => !pk.includes(x)));
    const dl = st.fight === "talk" ? rest.filter(x => x.type === "dlg").slice(0, 6) : [];
    q = F.shuffle([...pk, ...dl, ...rest.filter(x => !dl.includes(x))].slice(0, 18));
    if (st.fight === "write") {
      // Fair bleiben: A1 und A2 höchstens die Hälfte getippt, darüber höchstens 60 %. Zuerst werden Wörter zur Auswahl.
      const typed = () => q.filter(x => ["vtype", "g", "t", "sw", "ew", "mg", "dict"].includes(x.type)).length;
      const max = Math.floor(q.length * (st.lv[0] === "A" ? 0.5 : 0.6));
      for (const from of ["vtype", "sw", "ew", "mg"]) for (const x of q) if (typed() > max && x.type === from) x.type = { vtype: "vmcr", sw: "s", ew: "e", mg: "m" }[from];
    }
    bossRun({
      title: "Boss " + st.id,
      name: F.bossName(st),
      label: `Boss-Kampf · Stufe ${st.id} · ${st.title}`,
      line: direct
        ? "Du traust dich direkt? Besiegst du mich, ist die Stufe geschafft."
        : F.bossLine(st.id) || "Zeig mir, dass du alles aus dieser Stufe wirklich kannst.",
      topics: units.map(u => u.title),
      queue: q,
      key: st.id,
      fight: FIGHTS[st.fight],
      unitOf: it => unitOfItem(it, units),
      done: (win, hits, weak, s) => {
        if (win) {
          s.after = { stage: st.id };
          const first = !F.stageWon(st);
          F.S.boss[st.id] = F.today();
          units.forEach(u => {
            const x = F.S.units[u.key] || { st: 0 };
            x.open = true;
            F.S.units[u.key] = x;
          });
          if (first) {
            F.addGems(25);
            s.notes.unshift(`Stufe ${st.id} gemeistert! +25 Kristalle`);
            if (st.can) s.notes.unshift(`Neu in deinem Können: ${st.can}`);
          }
          const list = F.stagesOf(st.lv);
          const nx = list[list.indexOf(st) + 1];
          s.notes.push(
            nx
              ? `Stufe ${nx.id} „${nx.title}“ ist freigeschaltet.`
              : `Alle Stufen von ${st.lv} geschafft. Jetzt wartet der Endboss ${F.endName(st.lv)}!`
          );
        } else
          s.notes.unshift(
            `${s.bossHits} Treffer, ${s.bossNeed} nötig. Deine Treffer bleiben. In der Revanche kommen neue Fragen zu dem, was gefehlt hat.`
          );
      }
    });
  };
  F.startEndboss = function (lv, direct) {
    const sts = F.stagesOf(lv);
    const units = sts.flatMap(st => st.units);
    const used = new Set();
    let q = [];
    // Pro Stufe gleich viele Fragen, Grammatik-Schwerpunkt mit Schreibaufgaben
    for (const st of sts) {
      const gs = F.shuffle(st.units.filter(u => u.kind === "g")).slice(0, 4),
        vs = F.shuffle(st.units.filter(u => u.kind === "v")).slice(0, 2),
        rs = st.units.filter(u => u.kind === "r").slice(0, 1);
      for (const u of gs) q.push(...unitQs(u, 1, used));
      for (const u of vs) q.push(...unitQs(u, 1, used));
      for (const u of rs) q.push(...unitQs(u, 1, used));
    }
    q = F.shuffle(q).slice(0, 24);
    const li = F.LV.indexOf(lv);
    const next = F.LV[li + 1];
    bossRun({
      title: "Endboss " + lv,
      name: F.endName(lv),
      label: `Endboss · Niveau ${lv} · ${F.LVN[lv]}`,
      line: direct
        ? `Du willst ${lv} überspringen? Dann beweis, dass du alles aus ${lv} beherrschst.`
        : F.bossLine("end:" + lv) || `Alles aus ${lv} in einem Kampf. Wer mich besiegt, ist bereit für ${next || "die Meisterklasse"}.`,
      topics: sts.map(st => `${st.id} ${st.title}`),
      queue: q,
      key: "end:" + lv,
      unitOf: it => unitOfItem(it, units),
      done: (win, hits, weak, s) => {
        if (win) {
          s.after = { level: lv, goal: F.S.goal.level };
          const first = !F.S.endboss[lv] || F.S.endboss[lv] === "frei";
          F.S.endboss[lv] = F.today();
          sts.forEach(st => {
            if (!F.S.boss[st.id]) F.S.boss[st.id] = F.today();
          });
          F.S.badges.lvupDone = F.today();
          if (first) F.addGems(60);
          if (li === F.S.maxLevel && li < 4) {
            F.S.maxLevel++;
            F.S.level = F.S.maxLevel;
            F.S.viewLevel = F.S.level;
            if (F.S.goal.level < F.S.maxLevel) F.S.goal.level = F.S.maxLevel;
            s.notes.unshift(
              `Fluenta-Route ${lv} geschafft! Weiter mit ${next} (${F.LVN[next]}).${first ? " +60 Kristalle" : ""}`
            );
          } else s.notes.unshift(`${lv} gemeistert!${first ? " +60 Kristalle" : ""}`);
        } else
          s.notes.unshift(
            `${s.bossHits} Treffer, ${s.bossNeed} nötig. Deine Treffer bleiben. In der Revanche kommen neue Fragen zu dem, was gefehlt hat.`
          );
      }
    });
  };
  F.startReview = function () {
    let items = F.dueList().slice(0, 20);
    if (items.length < 6) {
      const weak = Object.keys(F.S.srs)
        .filter(id => !items.some(i => i.id === id) && F.find(id))
        .sort((a, b) => F.S.srs[b].ko - F.S.srs[b].ok - (F.S.srs[a].ko - F.S.srs[a].ok) || F.S.srs[a].s - F.S.srs[b].s)
        .slice(0, 10 - items.length)
        .map(F.find);
      items = items.concat(weak);
    }
    if (!items.length) {
      F.toast("Noch nichts zu wiederholen. Starte eine Lektion.");
      return;
    }
    // Zum Schluss ein Dialog: Wiederholung in einem Gespräch statt nur Einzelwörter
    const queue = F.shuffle(items).map(i => F.qFor(i, { rev: true }));
    const dlg = items.length < 8 || items.some(i => i.kind === "dlg") ? [] : F.pickFrom(F.C.items.filter(i => i.kind === "dlg" && F.LV.indexOf(i.lv) <= F.S.maxLevel), 1);
    F.runSession({ mode: "review", title: "Wiederholung", queue: queue.concat(dlg.map(d => F.qFor(d)), items.length < 8 ? [] : speakPair()) });
  };
  F.startErrors = function () {
    const ids = Object.keys(F.S.err).filter(F.find);
    if (!ids.length) {
      F.toast("Dein Fehlerheft ist leer.");
      return;
    }
    F.runSession({
      mode: "review",
      title: "Fehlerheft",
      queue: F.shuffle(ids)
        .slice(0, 12)
        .map(id => F.qFor(F.find(id), { rev: true }))
    });
  };
  F.startTheme = function (r) {
    const max = F.S.maxLevel + 1;
    let q;
    if (r === "pruefung")
      q = F.sample(
        F.C.items.filter(
          i =>
            (i.kind === "e" || i.kind === "m" || i.kind === "g" || i.kind === "t") && F.LV.indexOf(i.lv) <= F.S.maxLevel
        ),
        12
      ).map(i => F.qFor(i));
    else {
      const pool = F.C.v.filter(v => v.rubs.includes(r) && F.LV.indexOf(v.lv) <= max);
      const dl = F.C.items.filter(i => i.kind === "dlg" && i.rubs.includes(r) && F.LV.indexOf(i.lv) <= max);
      const vs = F.pickFrom(pool, 9);
      q = F.shuffle([...vs.map(v => F.qFor(v)), ...F.sample(dl, 3).map(d => F.qFor(d))]);
    }
    if (!q.length) {
      F.toast("Für diese Rubrik gibt es auf deinem Niveau noch keine Inhalte.");
      return;
    }
    F.runSession({ mode: "practice", title: F.RUB[r].n, queue: r === "pruefung" ? F.shuffle(q) : q });
  };
  F.startDialogs = function () {
    const pool = F.C.items.filter(i => i.kind === "dlg" && F.LV.indexOf(i.lv) <= F.S.maxLevel + 1);
    F.runSession({ mode: "practice", title: "Dialoge", queue: F.pickFrom(pool, 8).map(d => F.qFor(d)) });
  };
  F.startListening = function () {
    if (!F.canSpeak()) {
      F.toast("Sprachausgabe ist auf diesem Gerät nicht verfügbar.");
      return;
    }
    const li = F.S.level;
    const pool = F.C.v.filter(
      v => v.ex && v.ex.split(" ").length <= 12 && F.LV.indexOf(v.lv) <= li && F.LV.indexOf(v.lv) >= li - 1
    );
    F.runSession({
      mode: "practice",
      title: "Hörtraining",
      queue: F.sample(pool, 8).map(v => ({ it: v, type: "dict" }))
    });
  };
  /* Sätze zum Nachsprechen: am liebsten mit Wörtern, die schon dran waren */
  function speakPool(n) {
    const li = F.S.level;
    const pool = F.C.v.filter(v => v.ex && v.ex.split(" ").length <= 10 && F.LV.indexOf(v.lv) <= li);
    const known = pool.filter(v => F.S.srs[v.id]);
    return F.sample(known.length >= n ? known : pool, n);
  }
  /* Sätze zum Selbstsagen (F-091): Deutsch → Englisch, nur Aufgaben, die schon dran waren, kurz genug zum Merken */
  function sayPool(n) {
    const pool = F.C.items.filter(i => (i.kind === "t" || (i.kind === "s" && i.de)) && F.S.srs[i.id] && itemSolution(i).split(" ").length <= 10);
    return F.sample(pool, n).map(i => ({ it: i, type: "speak", say: true }));
  }
  /* Zwei Sprechaufgaben am Ende jeder Runde: einmal selbst formulieren, einmal nachsprechen */
  function speakPair() {
    const own = sayPool(1);
    return [...own, ...(F.canSpeak() ? speakPool(2 - own.length).map(v => ({ it: v, type: "speak" })) : [])];
  }
  F.startSpeaking = function () {
    F.runSession({
      mode: "practice",
      title: "Sprechen",
      noRetry: true,
      queue: (n => [...speakPool(8 - n.length).map(v => ({ it: v, type: "speak" })), ...n])(sayPool(5))
    });
  };
  /* Wortschatz-Check: ungesehene Wörter unterhalb des eigenen Niveaus (z. B. nach der Einstufung) schnell prüfen.
     Was sitzt, ist erledigt (Wiederholung in 3 Tagen). Was nicht sitzt, wird geübt und kommt in die Wiederholung. */
  F.checkPool = () =>
    F.C.v.filter(
      v =>
        F.LV.indexOf(v.lv) < F.S.level &&
        !F.S.srs[v.id] &&
        (!["business", "technik", "ingenieur"].includes(v.rubs[0]) || v.rubs.some(r => hasRub(r)))
    );
  F.startVocabCheck = function () {
    const pool = F.checkPool();
    if (!pool.length) {
      F.toast("Alle Wörter unter deinem Niveau sind schon geprüft.");
      return;
    }
    const pick = pool
      .map(v => [v, (1 + v.rubs.filter(r => hasRub(r)).length) * (5 - F.LV.indexOf(v.lv)) * Math.random()])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(x => x[0]);
    F.runSession({
      mode: "practice",
      title: "Wortschatz-Check",
      queue: pick.map(v => F.qFirst(v)),
      onFinish: s => {
        const first = s.log.filter(x => x.q.adaptive && !x.q.retry);
        const k = first.filter(x => x.ok).length;
        s.notes.push(
          `${k} von ${first.length} Wörtern konntest du schon. ${first.length - k ? "Der Rest ist jetzt in deiner Wiederholung." : ""} Noch ${F.checkPool().length} ungeprüfte Wörter unter deinem Niveau.`
        );
      }
    });
  };
  F.startBlitz = function () {
    const li = F.S.maxLevel;
    const pool = F.C.v.filter(v => F.LV.indexOf(v.lv) <= li && !F.isPhrase(v));
    const q = F.shuffle(pool)
      .slice(0, 80)
      .map(v => ({ it: v, type: Math.random() < 0.2 ? "vmc" : "vmcr" }));
    F.runSession({
      mode: "blitz",
      title: "Blitzrunde",
      queue: q,
      timer: 60,
      noRetry: true,
      noGrade: true,
      progress: () => (SES ? F.clamp(1 - (SES.tEnd - Date.now()) / 60000, 0, 1) : 1),
      onFinish: s => {
        const hits = s.log.filter(x => x.ok).length;
        F.dayRec().blitz++;
        if (hits > F.S.records.blitz) {
          s.notes.push(`Neuer Rekord: ${hits} Treffer!`);
          F.S.records.blitz = hits;
        } else s.notes.push(`${hits} Treffer. Rekord: ${F.S.records.blitz}`);
        s.log.filter(x => !x.ok).forEach(x => F.noteError(x.q.it.id, x.ans));
      }
    });
  };
  /* Übung für einen Bereich des Lernstands: bekannte Aufgaben des Niveaus, Fehler zuerst */
  function areaRun(title, kinds, make) {
    const lv = F.LV[F.S.maxLevel],
      S = F.S;
    const known = F.C.items.filter(i => kinds.includes(i.kind) && F.LV.indexOf(i.lv) <= S.maxLevel && S.srs[i.id] && (i.kind !== "s" || i.de));
    const sc = i => (S.err[i.id] ? 3 : 0) + (S.srs[i.id].d <= F.today() ? 2 : 0) + (i.lv === lv ? 2 : 0) + Math.random() * 2;
    const list = known
      .map(i => [i, sc(i)])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(x => x[0]);
    if (list.length < 3) return F.toast("Dafür brauchst du erst eine Grammatik-Lektion auf der Karte.");
    F.runSession({ mode: "practice", title, queue: list.map(make) });
  }
  F.startWords = function () {
    const S = F.S;
    const list = F.C.v
      .filter(v => S.srs[v.id])
      .map(v => [v, (S.err[v.id] ? 3 : 0) + (F.isDue(v.id) ? 2 : 0) - S.srs[v.id].s / 3 + Math.random()])
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(x => x[0]);
    if (list.length < 3) return F.toast("Dafür brauchst du erst eine Wörter-Einheit auf der Karte.");
    F.runSession({ mode: "practice", title: "Wortschatz", queue: list.map(v => F.qFor(v)) });
  };
  F.startGrammar = () => areaRun("Grammatik", ["m", "g", "e"], i => F.qFor(i));
  F.startWriting = () => areaRun("Sätze schreiben", ["t", "s", "e"], i => ({ it: i, type: i.kind === "t" ? "t" : i.kind + "w" }));
  F.startPracticeTopic = function (tid) {
    const items = F.itemsOfTopic(tid);
    F.runSession({ mode: "practice", title: F.C.tb[tid].title, queue: F.pickFrom(items, 10).map(i => F.qFor(i)) });
  };

  /* Alter Aufstiegstest: ersetzt durch den Endboss (Direkt-Herausforderung) */
  F.startLevelTest = () => F.startEndboss(F.LV[F.S.maxLevel], true);
  F.startLevelTestOld = function () {
    const lv = F.LV[F.S.maxLevel];
    const pool = F.C.items.filter(i => i.lv === lv && (i.kind === "m" || i.kind === "e" || i.kind === "g"));
    const q = [
      ...F.sample(pool, 12).map(i => F.qFor(i)),
      ...F.sample(
        F.C.v.filter(v => v.lv === lv && !F.isPhrase(v)),
        3
      ).map(v => ({ it: v, type: "vmc" }))
    ];
    F.runSession({
      mode: "test",
      title: `Boss-Kampf ${lv}`,
      queue: F.shuffle(q),
      noRetry: true,
      intro: {
        id: "boss-" + lv,
        lv,
        title: `Boss-Kampf: ${lv} → ${F.LV[F.S.maxLevel + 1] || "C1"}`,
        tip: "15 Fragen aus dem ganzen Niveau, ohne zweiten Versuch. Mit 80 % besiegst du den Boss und schaltest das nächste Niveau frei.",
        rule: "Ein Fehler kostet nichts außer Punkte. Die falschen Aufgaben landen im Fehlerheft.\n! Lies jede Frage genau. Bei Unsicherheit lieber Weiß ich nicht als raten."
      },
      onFinish: s => {
        const acc = Math.round((s.firstOk / Math.max(1, s.firstTotal)) * 100);
        if (acc >= 80 && F.S.maxLevel < 4 && s.firstTotal >= 12) {
          F.S.maxLevel++;
          F.S.level = F.S.maxLevel;
          F.S.viewLevel = F.S.level;
          F.S.badges.lvupDone = F.today();
          F.addGems(30);
          s.levelUp = s.levelUp || 0;
          s.notes.unshift(`Boss besiegt mit ${acc} %! ${F.LV[F.S.maxLevel]} ist freigeschaltet (+30 Kristalle)`);
        } else
          s.notes.unshift(
            `${acc} %. Der Boss hält noch durch: Zum Sieg brauchst du 80 %. Die Fehler landen im Fehlerheft.`
          );
      }
    });
  };

  /* Tagesduell: alle in der Liga bekommen dieselben 10 Fragen (gleiches Datum + Liga-Code) */
  F.duelQuestions = function () {
    const r = F.rng(F.hash("duel:" + F.today() + ":" + F.ligaCfg().code + ":" + F.L.code));
    const plan = [
      ["A1", 2],
      ["A2", 3],
      ["B1", 3],
      ["B2", 2]
    ];
    const q = [];
    for (const [lv, n] of plan) {
      const items = F.C.items
        .filter(i => i.lv === lv && (i.kind === "m" || i.kind === "dlg"))
        .sort((a, b) => (a.id < b.id ? -1 : 1));
      const vs = F.C.v.filter(v => v.lv === lv && !F.isPhrase(v)).sort((a, b) => (a.id < b.id ? -1 : 1));
      for (let k = 0; k < n; k++) {
        if (k % 2 === 0 && items.length) {
          const it = items[Math.floor(r() * items.length)];
          if (!q.some(x => x.it === it)) q.push({ it, type: it.kind, pts: { A1: 6, A2: 8, B1: 11, B2: 14 }[lv] });
          else k--;
        } else if (vs.length) {
          const v = vs[Math.floor(r() * vs.length)];
          if (!q.some(x => x.it === v))
            q.push({ it: v, type: r() < 0.2 ? "vmc" : "vmcr", pts: { A1: 6, A2: 8, B1: 11, B2: 14 }[lv] });
          else k--;
        }
      }
    }
    return q; // Summe der Punkte = 100
  };
  F.startDuel = function () {
    if (F.S.duel[F.today()]) {
      F.toast("Heute schon gespielt. Morgen gibt es ein neues Duell.");
      return;
    }
    const q = F.duelQuestions();
    // Auswahl-Reihenfolge muss für alle gleich sein, daher fester Zufall pro Frage
    F.runSession({
      mode: "duel",
      title: "Tagesduell",
      queue: q,
      noRetry: true,
      noGrade: true,
      onFinish: s => {
        const score = s.log.reduce((a, x) => a + (x.ok ? x.q.pts : 0), 0);
        const ms = Date.now() - s.t0;
        s.duelScore = score;
        F.S.duel[F.today()] = { score, ms };
        const ks = Object.keys(F.S.duel).sort();
        while (ks.length > 30) delete F.S.duel[ks.shift()];
        F.S.records.duelBest = Math.max(F.S.records.duelBest, score);
        s.xp = Math.round(score / 2);
        s.notes.push(`Zeit: ${Math.round(ms / 1000)} s. Bei Punktgleichheit zählt die Zeit.`);
        s.log.filter(x => !x.ok).forEach(x => F.noteError(x.q.it.id, x.ans));
      }
    });
  };

  /* Einstufungstest: adaptiv, Blöcke à 4 Fragen pro Niveau, ohne Lösungen */
  function placementBlock(lvIdx, used) {
    const lv = F.LV[lvIdx];
    const g = F.C.items.filter(i => i.lv === lv && i.kind === "m" && !used.has(i.id));
    const byT = {},
      gs = [];
    for (const i of F.shuffle(g))
      if (!byT[i.topic]) {
        byT[i.topic] = 1;
        gs.push(i);
      }
    const gram = gs.slice(0, 3);
    const voc = F.sample(
      F.C.v.filter(v => v.lv === lv && !F.isPhrase(v)),
      2
    );
    const q = [
      ...gram.map(i => ({ it: i, type: "m", pl: lvIdx })),
      ...voc.map(v => ({ it: v, type: "vmcr", pl: lvIdx }))
    ];
    q.forEach(x => used.add(x.it.id));
    return F.shuffle(q);
  }
  F.startPlacement = function (onDone) {
    const P = { cur: [0, 1, 2, 3][F.S.self] ?? 1, passed: -1, failed: 5, used: new Set(), res: [], log: [], acc: {} };
    let block = placementBlock(P.cur, P.used);
    F.runSession({
      mode: "placement",
      title: "Einstufungstest",
      queue: block.slice(),
      noFeedback: true,
      noRetry: true,
      noGrade: true,
      onAnswer: (q, ok) => {
        P.res.push(ok);
        P.log.push({ lv: q.pl, ok });
      },
      next: () => {
        if (P.res.length < block.length) return null;
        const c = P.res.filter(Boolean).length;
        P.res = [];
        const a = (P.acc[P.cur] = P.acc[P.cur] || { c: 0, n: 0 });
        a.c += c;
        a.n += block.length;
        // Knapp (4 von 5): ein Nachprüf-Block auf demselben Niveau, damit ein Glückstreffer nicht ein ganzes Niveau überspringt
        if (a.n === block.length && c === block.length - 1) {
          block = placementBlock(P.cur, P.used).slice(0, 4);
          return block;
        }
        if (a.c / a.n >= 0.78) {
          P.passed = Math.max(P.passed, P.cur);
          if (P.cur < 4 && P.cur + 1 < P.failed) {
            P.cur++;
            block = placementBlock(P.cur, P.used);
            return block;
          }
        } else {
          P.failed = Math.min(P.failed, P.cur);
          if (P.cur > 0 && P.cur - 1 > P.passed) {
            P.cur--;
            block = placementBlock(P.cur, P.used);
            return block;
          }
        }
        return null;
      },
      progress: () => Math.min(0.95, P.log.length / 20),
      onFinish: () => {
        closeUI();
        onDone(P.passed, P.log.filter(x => x.ok).length, P.log);
      }
    });
  };
})(window.F);
