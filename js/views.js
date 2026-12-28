/* Fluenta – Ansichten */
"use strict";
(function (F) {
  const $ = F.$,
    esc = F.esc,
    IC = F.IC;
  let TAB = "start";

  F.setTab = function (t) {
    TAB = t;
    try {
      history.replaceState(null, "", "#" + t);
    } catch (e) {}
    F.render();
  };
  const tabPic = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  function renderTabs() {
    const tabs = [
      ["start", "Start", tabPic('<path d="M3.500 11.500 12 4l8.500 7.500V20a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/><path fill="none" d="M9.500 21v-6.500h5V21"/>')],
      ["lernen", "Karte", tabPic('<path d="M3 6l6-2.500 6 2.500 6-2.500v14.500l-6 2.500-6-2.500-6 2.500z"/><path fill="none" d="M9 3.500v14.500M15 6v14.500"/>')],
      ["ueben", "Üben", tabPic('<rect x="4" y="6" width="4" height="12" rx="1.500"/><rect x="16" y="6" width="4" height="12" rx="1.500"/><path fill="none" d="M8 12h8M1.500 9.500v5M22.500 9.500v5"/>')],
      ["logbuch", "Logbuch", tabPic('<path d="M5 3.500h12.500a2 2 0 0 1 2 2v15H7a2.500 2.500 0 0 1-2.500-2.500V4z"/><path fill="none" d="M4.500 18A2.500 2.500 0 0 1 7 15.500h12.500M9 7.500h6.500M9 11h4.500"/>')],
      ["liga", "Liga", tabPic('<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path fill="none" d="M7 5.500H3.500c0 3.500 1.500 5 4 5M17 5.500h3.500c0 3.500-1.500 5-4 5M12 14v3.500M8 20.500h8"/>')]
    ];
    const dot = { liga: !F.S.duel[F.today()] && "Tagesduell offen", logbuch: F.newLogPages() && "Neue Seite gefunden" };
    $("#tabs").innerHTML =
      `<span class="side-logo">${F.logo(44)}</span><div>${tabs.map(([k, n, ic]) => `<button class="tab ${TAB === k ? "on" : ""}" data-tab="${k}"${TAB === k ? ' aria-current="page"' : ""}>${ic}<span>${n}</span>${dot[k] ? `<i class="tdot" title="${dot[k]}"></i>` : ""}</button>`).join("")}</div>`;
    $("#tabs").onclick = e => {
      const b = e.target.closest("[data-tab]");
      if (b) F.setTab(b.dataset.tab);
    };
  }
  function renderTop() {
    const s = F.streakNow();
    const lp = F.levelProgress();
    $("#top").innerHTML = `<button class="avbtn" id="topAv" title="Dein Profil" aria-label="Dein Profil, Level ${F.playerLevel()}"${TAB === "profil" ? ' aria-current="page"' : ""}>${F.mascot("calm", 46)}<em class="plv" style="--p:${lp.p}%"><i></i><span>Level ${F.playerLevel()}</span></em></button>${F.logo(36)}<div class="pills">
      <span class="pill ${s ? "fire" : "cold"}" title="Tage in Folge">${IC.fire}${s}</span>
      <button class="pill gem" id="topGem" title="Kristalle">${IC.gem}${F.S.gems || 0}</button></div>`;
    $("#topGem").onclick = shopSheet;
    $("#topAv").onclick = () => F.setTab("profil");
  }
  F.render = function () {
    if (!F.S) return renderPicker();
    if (!F.S.onb) return F.renderOnb();
    F.setAct(TAB === "lernen" ? F.LV[F.clamp(F.S.viewLevel ?? F.S.maxLevel, 0, 4)] : null);
    $("#top").hidden = false;
    $("#tabs").hidden = false;
    renderTop();
    renderTabs();
    const v = $("#view");
    v.classList.remove("view-enter");
    void v.offsetWidth;
    v.classList.add("view-enter");
    (({ start: viewStart, lernen: viewLearn, ueben: viewPractice, logbuch: F.viewLogbook, liga: viewLeague, profil: viewProfile })[TAB] || viewStart)(v);
    window.scrollTo(0, 0);
    if (TAB === "lernen") centerMap();
  };

  /* ---------- Sheet (Dialog von unten / mittig am PC) ----------
     Fokus wandert in den Dialog und beim Schließen zurück. Hintergrund ist inert (nicht klick- und tabbar).
     Schließen: X, Klick daneben oder Esc. */
  let sheetReturn = null;
  F.sheet = function (html, onMount) {
    const s = $("#sheet");
    if (s.hidden) sheetReturn = document.activeElement;
    s.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
    const h = s.querySelector("h2"); // Name des Fensters für Vorlesehilfen (Q6)
    if (h) s.firstChild.setAttribute("aria-label", h.textContent);
    s.hidden = false;
    F.syncInert();
    s.onclick = e => {
      if (e.target === s || e.target.closest("[data-close]")) F.closeSheet();
    };
    onMount && onMount(s.firstChild);
    const first = s.querySelector("input, textarea, select, .btn.primary") || s.firstChild;
    first.focus({ preventScroll: true });
  };
  /* Vor dem Überschreiben eines vorhandenen Profils Vergleich zeigen und bestätigen lassen (B-045).
     Gibt es das Profil auf diesem Gerät nicht, wird ohne Rückfrage geladen. */
  F.confirmLoad = function (st, from, onOk) {
    const local = F.peekState(st.id);
    if (!local) return onOk();
    const a = F.stateSummary(local),
      b = F.stateSummary(st);
    const row = (k, x, y) => `<tr><th>${k}</th><td>${esc(String(x))}</td><td>${esc(String(y))}</td></tr>`;
    F.sheet(
      `<h2>Profil überschreiben?</h2><p>„${esc(a.name)}“ gibt es auf diesem Gerät schon. Beim Laden wird der Stand auf diesem Gerät ersetzt.</p>
      <table class="cmp"><tr><th></th><th>Auf diesem Gerät</th><th>${esc(from)}</th></tr>${row("Name", a.name, b.name)}${row("Gespeichert", a.date, b.date)}${row("XP", a.xp, b.xp)}${row("Niveau", a.level, b.level)}</table>
      ${a.at > b.at || a.xp > b.xp ? '<p class="warn"><b>Achtung:</b> Der Stand auf diesem Gerät ist neuer oder hat mehr XP. Er geht beim Überschreiben verloren. Sichere ihn vorher, wenn du unsicher bist.</p>' : ""}
      <button class="btn bad wide" id="cfOk">Überschreiben</button><button class="btn ghost wide" data-close>Abbrechen</button>`,
      el => (el.querySelector("#cfOk").onclick = () => {
        F.closeSheet();
        onOk();
      })
    );
  };
  /* Sicherung laden (F-076). Rückgabe: Meldung für das Profil oder "" */
  F.importBackup = async function (text) {
    let o;
    try {
      o = JSON.parse(text);
    } catch (e) {
      return "Das ist keine gültige Fluenta-Sicherung.";
    }
    if (!o || o.app !== "fluenta" || !o.state) return "Das ist keine gültige Fluenta-Sicherung.";
    const bad = F.checkState(o.state);
    if (bad) return "Die Sicherung ist beschädigt (" + bad + ").";
    const st = Object.assign({}, o.state);
    if (!st.id) st.id = F.uid(); // ohne ID: als neues Profil anlegen, nie das aktive überschreiben (B-045)
    F.confirmLoad(st, "Aus der Sicherung", async () => {
      F.adoptState(st); // Revision des Geräts als Basis (B-003)
      F.registerProfile();
      await F.afterLogin(); // Inhalte der Sprache laden, migrieren, speichern, zeichnen
      F.toast("Sicherung geladen");
    });
    return "";
  };
  F.closeSheet = () => {
    const s = $("#sheet");
    const wasOpen = !s.hidden;
    s.hidden = true;
    s.innerHTML = "";
    F.syncInert();
    if (wasOpen && sheetReturn && sheetReturn.isConnected) sheetReturn.focus({ preventScroll: true });
    sheetReturn = null;
  };
  const closeBtn = `<button class="x-btn" data-close aria-label="Schließen">${IC.x}</button>`;
  F.showRule = function (tid) {
    const t = F.C.tb[tid];
    if (!t) return;
    F.sheet(
      `<div class="spread"><span class="lbl">${t.lv} · Grammatik</span>${closeBtn}</div><h2>${esc(t.title)}</h2><div class="aha"><b>Aha!</b> ${esc(t.tip)}</div>${F.ruleHtml(t)}<button class="btn wide" data-close>Verstanden</button>`
    );
  };

  function caliper(cur, tgt) {
    return `<div class="lvscale">${F.LV.map((l, i) => `<div class="lvs ${i < cur ? "past" : ""} ${i === cur ? "cur" : ""} ${i === tgt ? "tgt" : ""}"><b>${l}</b><span>${i === cur ? "Du" : i === tgt ? "Ziel" : ""}</span></div>`).join("")}</div>`;
  }

  /* ================= Shop ================= */
  function shopSheet() {
    const S = F.S;
    F.sheet(
      `<div class="spread"><h2>Shop</h2>${closeBtn}</div><div class="gembig">${IC.gem}<b>${S.gems || 0}</b><span>Kristalle</span></div>
      ${F.boostActive() ? `<div class="note good">Doppel-XP aktiv bis ${new Date(S.boost).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" })} Uhr</div>` : ""}
      <div class="list">${F.SHOP.map(it => `<div class="li shop">${it.frame ? gearFace({ k: "r", i: it.frame }, 52) : `<span class="shopic">${IC.fire}</span>`}<span><b>${esc(it.n)}</b><span class="sub">${esc(it.d)}</span></span><button class="btn ${(S.gems || 0) >= it.price && it.ok(S) ? "primary" : "ghost"}" data-buy="${it.id}" ${it.ok(S) ? "" : "disabled"}>${it.ok(S) ? IC.gem + it.price : it.frame ? "Gekauft" : "Voll"}</button></div>`).join("")}</div>
      <p class="small mute">Kristalle bekommst du für Lektionen, Lerntage, die Proviantkiste, Tagesaufgaben, das Tagesduell, Level-ups, Wochensiege und Aufstiege. Echtes Geld gibt es hier nicht.</p>`,
      el => {
        el.querySelectorAll("[data-buy]").forEach(
          b =>
            (b.onclick = () => {
              const err = F.buy(b.dataset.buy);
              if (err) F.toast(err);
              else {
                F.toast("Gekauft!");
                F.closeSheet();
                F.render();
                if (b.dataset.buy !== "freeze") F.confetti(40);
              }
            })
        );
      }
    );
  }
  F.shopSheet = shopSheet;

  /* ================= Profilauswahl ================= */
  function renderPicker() {
    window.scrollTo(0, 0);
    $("#top").hidden = true;
    $("#tabs").hidden = true;
    const v = $("#view");
    const list = F.profiles();
    v.innerHTML = `<div class="onb picker"><div class="scene-top tall">${F.sceneBg("A1.1")}<span class="scship">${F.shipSvg(0, 96, "#ff5a3c")}</span><span class="actor you">${F.castFigure("tomas", "happy", 178)}</span></div><h1 class="biglogo">${F.logo(74)}</h1>
      <p>Dreißig Inseln, ein verschwundenes Logbuch, und alle sprechen Englisch. Du lernst es unterwegs.</p>
      ${list.length ? `<div class="card"><span class="lbl">Wer lernt?</span><div class="plist">${list.map(p => `<button class="prow" data-id="${esc(p.id)}">${F.avatar(p.name, p.color, "", p.av || p.id)}<b>${esc(p.name || "Ohne Namen")}</b>${IC.arrow}</button>`).join("")}</div></div>` : ""}
      <button class="btn primary wide" id="pkNew">${IC.plus} Neues Profil anlegen</button>
      <button class="btn ghost wide" id="pkLoad">${IC.sync} Profil von anderem Gerät laden</button>
      <p class="small mute center">Mehrere Personen können auf einem Gerät lernen. Jeder hat einen eigenen Fortschritt.</p></div>`;
    v.querySelectorAll("[data-id]").forEach(
      b =>
        (b.onclick = () => {
          F.loadProfile(b.dataset.id);
          F.afterLogin();
        })
    );
    $("#pkNew").onclick = () => {
      F.newProfile();
      F.S.lang = F.LANGS[0].code;
      OB = { step: 0 };
      F.renderOnb();
    };
    $("#pkLoad").onclick = loadRemoteSheet;
  }
  function profileSwitchSheet() {
    const list = F.profiles();
    F.sheet(
      `<div class="spread"><h2>Profil wechseln</h2>${closeBtn}</div><div class="plist">${list.map(p => `<button class="prow ${p.id === F.S.id ? "on" : ""}" data-id="${esc(p.id)}">${F.avatar(p.name, p.color, "", p.av || p.id)}<b>${esc(p.name)}</b>${p.id === F.S.id ? '<span class="tag">aktiv</span>' : IC.arrow}</button>`).join("")}</div>
      <button class="btn ghost wide" id="swNew">${IC.plus} Neues Profil</button><button class="btn ghost wide" id="swLoad">${IC.sync} Profil von anderem Gerät laden</button>`,
      el => {
        el.querySelectorAll("[data-id]").forEach(
          b =>
            (b.onclick = () => {
              F.closeSheet();
              F.League.push(true);
              F.loadProfile(b.dataset.id);
              F.afterLogin();
            })
        );
        el.querySelector("#swNew").onclick = () => {
          F.closeSheet();
          F.League.push(true);
          F.newProfile();
          OB = { step: 0 };
          F.renderOnb();
        };
        el.querySelector("#swLoad").onclick = () => {
          F.closeSheet();
          loadRemoteSheet();
        };
      }
    );
  }
  async function loadRemoteSheet() {
    const cfg = F.ligaCfg();
    if (!cfg.url) {
      F.sheet(
        `<div class="spread"><h2>Profil laden</h2>${closeBtn}</div><p>Dafür muss die Liga eingerichtet sein. Öffne den <b>Einladungslink</b>, den du bekommen hast, oder trage die Liga-Adresse ein.</p>${ligaForm()}`,
        el =>
          mountLigaForm(el, () => {
            F.closeSheet();
            loadRemoteSheet();
          })
      );
      return;
    }
    F.sheet(
      `<div class="spread"><h2>Profil laden</h2>${closeBtn}</div><p class="small mute">Liga „${esc(cfg.code)}“ wird abgefragt …</p>`
    );
    const ok = await F.League.refresh();
    const pl = F.League.board().players || [];
    if (!ok && !pl.length) {
      F.sheet(
        `<div class="spread"><h2>Profil laden</h2>${closeBtn}</div><p>Keine Verbindung zur Liga. ${esc(F.League.lastError)}</p><button class="btn wide" data-close>OK</button>`
      );
      return;
    }
    F.sheet(
      `<div class="spread"><h2>Welches Profil?</h2>${closeBtn}</div><div class="plist">${pl.map(p => `<button class="prow" data-id="${esc(p.pub)}">${F.avatar(p.name, p.color, "", F.parseAv(p.av) || p.pub)}<b>${esc(p.name)}</b><span class="small mute">${esc(p.lvl || "")}</span></button>`).join("") || '<p class="mute">Noch niemand in dieser Liga.</p>'}</div>
      <div id="pinBox" hidden><label class="lbl" for="pinIn">PIN des Profils</label><input id="pinIn" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="6 Ziffern"><button class="btn primary wide" id="pinGo">Laden</button><p class="small" id="pinMsg"></p></div>`,
      el => {
        let id = null;
        el.querySelectorAll("[data-id]").forEach(
          b =>
            (b.onclick = () => {
              id = b.dataset.id;
              el.querySelectorAll(".prow").forEach(x => x.classList.toggle("on", x === b));
              el.querySelector("#pinBox").hidden = false;
              el.querySelector("#pinIn").focus();
            })
        );
        el.querySelector("#pinGo").onclick = async () => {
          const pin = el.querySelector("#pinIn").value.trim();
          const msg = el.querySelector("#pinMsg");
          if (!id || !F.PIN_RE.test(pin)) {
            msg.textContent = "Profil wählen und die 6-stellige PIN eingeben.";
            return;
          }
          msg.textContent = "Lade …";
          try {
            // E-043: PIN nur zum Anmelden. Der neue Geräteschlüssel wird erst gespeichert, wenn das Profil übernommen wird.
            const got = await F.League.login({ pub: id }, await F.pinHash(pin));
            const st = got.state;
            if (!st) throw new Error("Kein Spielstand gefunden");
            const bad = F.checkState(st);
            if (bad) throw new Error("Spielstand beschädigt (" + bad + ")");
            st.id = got.id;
            const here = F.peekState(st.id);
            const use = here && !F.checkState(here) ? F.joinStates(st, here) : st; // schon auf dem Gerät: zusammenführen (B-083)
            F.adoptState(use);
            F.League.remember(got);
            F.registerProfile();
            F.closeSheet();
            F.toast("Profil geladen");
            F.afterLogin();
          } catch (e) {
            msg.textContent =
              e.code === "LOCKED" ? "Zu viele Fehlversuche. Bitte 15 Minuten warten." : e.code === "AUTH" ? "PIN falsch." : "Fehler: " + e.message;
          }
        };
      }
    );
  }

  /* ================= Einrichtung (Onboarding) ================= */
  let OB = { step: 0 };
  F.renderOnb = function () {
    $("#top").hidden = true;
    $("#tabs").hidden = true;
    const v = $("#view");
    const S = F.S;
    const g = S.goal;
    const st = OB.step;
    if (OB.shown !== st) setTimeout(() => window.scrollTo(0, 0)); // neuer Schritt beginnt oben bei Tomás
    OB.shown = st;
    const steps = `<div class="steps">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= st ? "on" : ""}"></i>`).join("")}</div>`;
    const liga = F.League.enabled();
    // Die Geschichte beginnt schon hier: Tomás, der alte Lotse, stellt die Fragen
    const ask = (step, title, text, mood = "happy") =>
      `${steps}<div class="onb-top"><div class="scene-top">${F.sceneBg("A1.1")}<span class="scship">${F.shipSvg(0, 88, "#ff5a3c")}</span><span class="actor you">${F.castFigure("tomas", mood, 172)}</span></div><div class="talk"><span class="who">Tomás, alter Lotse</span><p class="scene-t">${text}</p></div></div><div><span class="lbl">Schritt ${step} von 5</span><h1>${title}</h1></div>`;
    if (st === 0) {
      if (!F.avValid(S.av)) S.av = Object.assign({}, F.AV_PRESETS[Math.floor(Math.random() * F.AV_PRESETS.length)]);
      v.innerHTML = `<div class="onb">${ask(1, "Wie heißt du?", "Du übernimmst also das kleine Boot am Steg. Gut. Welcher Name kommt in die Papiere?")}
        <div class="card"><label class="lbl" for="obName">Name (sichtbar in der Liga)</label><input id="obName" maxlength="20" placeholder="z. B. Alex" value="${esc(S.name)}" autocomplete="off">
        ${F.LANGS.length > 1 ? `<span class="lbl">Welche Sprache lernst du?</span><div class="seg" id="obLang">${F.LANGS.map(l => `<button class="chip ${S.lang === l.code ? "on" : ""}" data-l="${F.esc(l.code)}">${F.esc(l.name)}</button>`).join("")}</div>` : ""}
        <span class="lbl">Dein Gesicht</span><div class="obface"><button class="obav" id="obAv" aria-label="Gesicht anpassen">${F.mascot("happy", 76)}<em>${IC.edit}</em></button><span class="small mute">Tippe zum Anpassen: Frisur, Haarfarbe, Hautton, Brille, Bart und Hintergrund. Das Gesicht sehen deine Mitspieler in der Liga.</span></div>
        ${liga ? `<label class="lbl" for="obPin">PIN (6 Ziffern)</label><input id="obPin" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Damit öffnest du dein Profil auf anderen Geräten"><p class="small mute">Kein Bankschutz, nur gegen versehentliches Überschreiben. Keine wichtige PIN verwenden.</p>` : ""}
        </div>
        <button class="btn primary wide" id="obNext">Weiter</button>${F.profiles().length ? '<button class="link center" id="obBack">Zurück zur Profilauswahl</button>' : ""}</div>`;
      $("#obAv").onclick = () => {
        S.name = $("#obName").value;
        F.faceEditor(() => F.renderOnb());
      };
      $("#obNext").onclick = async () => {
        const n = $("#obName").value.trim().slice(0, 20);
        if (!n) {
          F.toast("Bitte einen Namen eingeben");
          return;
        }
        if (liga) {
          const p = $("#obPin").value.trim();
          if (!F.PIN_RE.test(p)) {
            F.toast("PIN: genau 6 Ziffern");
            return;
          }
          try {
            F.setPendingPin(S.id, await F.pinHash(p)); // geht beim ersten Push an die Liga, nie in den Spielstand (B-046)
          } catch (e) {
            F.toast(e.message);
            return;
          }
        }
        S.name = n;
        await F.loadContent(S.lang || "en");
        OB.step = 1;
        F.renderOnb();
      };
      const ol = $("#obLang");
      if (ol)
        ol.onclick = e => {
          const b = e.target.closest("[data-l]");
          if (b) {
            S.lang = b.dataset.l;
            S.name = $("#obName").value;
            F.renderOnb();
          }
        };
      const bk = $("#obBack");
      if (bk)
        bk.onclick = () => {
          F.S = null;
          F.render();
        };
      // Am Handy nicht: Die Tastatur würde Tomás verdecken
      if (matchMedia("(pointer: fine)").matches) setTimeout(() => $("#obName") && $("#obName").focus({ preventScroll: true }), 50);
      return;
    }
    if (st === 1) {
      v.innerHTML = `<div class="onb">${ask(2, `Wofür brauchst du ${F.L.name}?`, `Da draußen spricht man ${F.L.name}. Ich verstehe kein Wort davon. Was hast du damit vor?`, "calm")}
        <p class="mute">Mehrfachauswahl. Das bestimmt, welche Wörter, Dialoge und Aufgabentypen öfter kommen. Die Grammatik ist für alle gleich, weil sie überall gebraucht wird.</p>
        <div class="opts" id="obRub">${Object.entries(F.RUB)
          .map(
            ([k, r]) =>
              `<button class="pick ${g.rubrics.includes(k) ? "on" : ""}" data-k="${k}"><span class="pic">${IC[r.ic]}</span><span><b>${r.n}</b><span>${r.d}</span></span><span class="box">${IC.ok}</span></button>`
          )
          .join("")}</div>
        <button class="btn primary wide" id="obNext" ${g.rubrics.length ? "" : "disabled"}>Weiter</button><button class="link center" id="obBack">Zurück</button></div>`;
      $("#obRub").onclick = e => {
        const b = e.target.closest("[data-k]");
        if (!b) return;
        const k = b.dataset.k;
        g.rubrics = g.rubrics.includes(k) ? g.rubrics.filter(x => x !== k) : [...g.rubrics, k];
        F.renderOnb();
      };
      $("#obNext").onclick = () => {
        OB.step = 2;
        F.renderOnb();
      };
      $("#obBack").onclick = () => {
        OB.step = 0;
        F.renderOnb();
      };
      return;
    }
    if (st === 2) {
      v.innerHTML = `<div class="onb">${ask(3, "Wohin willst du?", "Jede Fahrt braucht ein Ziel. Wie weit soll es gehen, und wie viel Zeit hast du am Tag?")}
        <div class="card"><b>Ziel-Niveau</b><div class="seg" id="obLv">${F.LV.map((l, i) => `<button class="chip ${g.level === i ? "on" : ""}" data-i="${i}">${l} <small>${F.LVN[l]}</small></button>`).join("")}</div>
        <p class="small mute">A2: einfache Alltagssituationen. B1: Reisen, Alltag, einfache Gespräche im Job sicher. B2: Meetings, Mails und Diskussionen ohne Hilfe. C1: nahezu mühelos, auch fachlich.</p></div>
        <div class="card"><b>Zeit pro Tag</b><div class="seg" id="obMin">${[5, 10, 15, 20].map(m => `<button class="chip ${g.minutes === m ? "on" : ""}" data-m="${m}">${m} Min</button>`).join("")}</div><p class="small mute">Daraus ergibt sich dein Tagesziel (${F.goalXP()} XP). Jederzeit änderbar.</p></div>
        <button class="btn primary wide" id="obNext">Weiter</button><button class="link center" id="obBack">Zurück</button></div>`;
      $("#obLv").onclick = e => {
        const b = e.target.closest("[data-i]");
        if (b) {
          g.level = +b.dataset.i;
          F.renderOnb();
        }
      };
      $("#obMin").onclick = e => {
        const b = e.target.closest("[data-m]");
        if (b) {
          g.minutes = +b.dataset.m;
          F.renderOnb();
        }
      };
      $("#obNext").onclick = () => {
        OB.step = 3;
        F.renderOnb();
      };
      $("#obBack").onclick = () => {
        OB.step = 1;
        F.renderOnb();
      };
      return;
    }
    if (st === 3) {
      const self = [
        ["Kaum", "Ich fange (fast) bei null an."],
        ["Etwas", "Schulenglisch, einfache Sätze gehen."],
        ["Ordentlich", "Ich komme im Alltag zurecht, mache aber Fehler."],
        ["Gut", "Gespräche und Mails klappen meist ohne Hilfe."]
      ];
      v.innerHTML = `<div class="onb">${ask(4, "Wo stehst du gerade?", "Ich schicke niemanden in Wasser, das zu tief ist. Und keinen Könner ins Hafenbecken. Zeig mir kurz, was du kannst.", "think")}
        <p class="mute">Danach kommt ein kurzer Test (4–6 Minuten). Er passt sich an: Richtige Antworten führen zu schwereren Fragen. Lösungen gibt es erst danach. Nicht raten, lieber „Weiß ich nicht“.</p>
        <div class="opts" id="obSelf">${self.map(([a, b], i) => `<button class="pick round ${S.self === i ? "on" : ""}" data-i="${i}"><span><b>${a}</b><span>${b}</span></span><span class="box">${IC.ok}</span></button>`).join("")}</div>
        <button class="btn primary wide" id="obTest">Einstufungstest starten</button><button class="link center" id="obSkip">Überspringen und bei A1 beginnen</button><button class="link center" id="obBack">Zurück</button></div>`;
      $("#obSelf").onclick = e => {
        const b = e.target.closest("[data-i]");
        if (b) {
          S.self = +b.dataset.i;
          F.renderOnb();
        }
      };
      $("#obTest").onclick = () => F.startPlacement(finishPlacement);
      $("#obSkip").onclick = () => finishPlacement(-1, 0, []);
      $("#obBack").onclick = () => {
        OB.step = 2;
        F.renderOnb();
      };
      return;
    }
    if (st === 4) {
      const p = S.place;
      const passed = p.solid;
      const solidTxt = passed < 0 ? "unter A1" : F.LV[passed];
      v.innerHTML = `<div class="onb">${ask(5, passed < 0 ? "Start bei A1" : `Dein Niveau: ${solidTxt}`, passed < 0 ? "Wir fangen im Heimathafen an. Da hat Marlen auch angefangen." : "Damit kommst du ein ganzes Stück weiter als ich. Karte liegt bereit.")}
        <div class="card">${caliper(Math.max(0, p.start), S.goal.level)}<p>${passed < 0 ? "Du startest beim Einstieg. Wenn du schon etwas kannst, gehen die ersten Lektionen schnell." : `Die Aufgaben auf ${solidTxt} hast du sicher gelöst${passed < 4 ? `, auf ${F.LV[passed + 1]} noch nicht` : ""}. Du startest auf <b>${F.LV[p.start]}</b>, Stufe ${F.LV[p.start]}.1. Alles darunter ist freigeschaltet. Den Wortschatz darunter prüfst du nebenbei mit dem <b>Wortschatz-Check</b> (Üben), damit keine Lücken bleiben.`}</p>
        ${p.total ? `<p class="small mute">${p.correct} von ${p.total} richtig. Der Test ist eine Schätzung, kein Zertifikat. Zu leicht? Im Lernpfad kannst du jeden Boss und den Endboss direkt herausfordern.</p>` : ""}</div>
        ${F.planHtml()}<button class="btn primary wide" id="obGo">Los geht's ${IC.arrow}</button></div>`;
      $("#obGo").onclick = () => {
        S.onb = true;
        F.migrate();
        F.League.rollover();
        F.registerProfile();
        F.League.push(true);
        TAB = "start";
        F.render();
      };
      return;
    }
  };
  function finishPlacement(passed, correct, log) {
    const S = F.S;
    const start = Math.min(4, passed + 1);
    S.place = { solid: passed, start, date: F.today(), correct, total: log.length };
    S.level = start;
    S.maxLevel = Math.max(S.maxLevel, start);
    S.viewLevel = start;
    for (let i = 0; i < start; i++)
      for (const t of F.topicsOf(F.LV[i])) {
        const u = S.units[t.id] || { st: 0 };
        u.open = true;
        S.units[t.id] = u;
      }
    if (S.goal.level < start) S.goal.level = Math.min(4, start);
    OB.step = 4;
    F.closeSession();
    F.renderOnb();
  }
  F.planHtml = function () {
    const S = F.S;
    const from = S.place && S.place.solid >= 0 ? F.LV[S.place.solid] : null;
    const to = F.LV[S.goal.level];
    const lo = F.GLH[to][0] - (from ? F.GLH[from][1] : 0),
      hi = F.GLH[to][1] - (from ? F.GLH[from][0] : 0);
    if (hi <= 0)
      return `<div class="card flat"><b>Ziel ${to} erreicht</b><p class="small mute">Laut Test bist du schon auf deinem Zielniveau. Setz dir im Profil ein höheres Ziel.</p></div>`;
    const lo2 = Math.max(20, lo),
      wk = h => Math.round((h * 60) / (S.goal.minutes * 7));
    const dateTxt = "";
    const st1 = F.stagesOf(F.LV[S.maxLevel])[0];
    return `<div class="card flat"><span class="lbl">Dein erstes Ziel</span><p>${st1 ? `Insel <b>${esc(((F.C.story || { stages: {} }).stages[st1.id] || {}).island || st1.title)}</b>: ${st1.units.length} kurze Einheiten, dann der erste Zwischenboss. Mit ${S.goal.minutes} Minuten am Tag schaffst du meist eine Einheit pro Tag.` : ""}</p>
      <details><summary>Wie lange dauert es bis ${to}?</summary><p class="small">Richtwert von ${from || "null"} bis ${to}: ca. <b>${lo2}–${hi} Lernstunden</b>. Bei ${S.goal.minutes} Minuten pro Tag grob <b>${wk(lo2)}–${wk(hi)} Wochen</b>. Mehr Zeit pro Tag verkürzt das entsprechend.</p>${dateTxt}
      <p class="small mute">Grundlage: Richtwerte von Cambridge English für angeleitetes Lernen. Die App trainiert Wortschatz, Grammatik, Lesen und Hören. Freies Sprechen und Schreiben solltest du zusätzlich üben (Serien im Original, Gespräche, Tandem).</p></details></div>`;
  };

  /* ================= Lernen ================= */
  let OPENST = {};
  let CENTER = true; // nach dem Zeichnen zur aktuellen Stelle der Karte scrollen
  /* Untere Leiste: was als Nächstes dran ist. Fällige Wiederholungen gehen vor neuem Stoff (E-049). */
  /* Was jetzt dran ist: eine Quelle für die Übersicht und die Startleiste der Karte */
  function nextInfo(ns, size = 58) {
    const S = F.S;
    const due = F.dueList().length;
    const revFirst = F.reviewFirst();
    let lbl, title, sub, btn, face;
    if (revFirst) {
      lbl = "Zuerst wiederholen";
      title = `${due} Wiederholungen fällig`;
      sub = "Danach kommt Neues.";
      btn = `Los ${IC.arrow}`;
      face = "";
    } else if (!ns) {
      lbl = "Alles geschafft";
      title = "Du hast die ganze Karte befahren";
      sub = "Wiederhole oder übe frei.";
      btn = `${IC.rep} Üben`;
      face = "";
    } else if (ns.kind === "boss") {
      lbl = `Zwischenboss ${ns.stage.id}`;
      title = F.bossName(ns.stage);
      sub = F.bossRole(ns.stage.id);
      btn = `${IC.swords} Kampf`;
      face = F.bossFace(ns.stage.id, ns.stage.lv, "grim", size);
    } else if (ns.kind === "endboss") {
      lbl = `Endboss ${ns.lv}`;
      title = F.endName(ns.lv);
      sub = F.bossRole("end:" + ns.lv);
      btn = `${IC.swords} Kampf`;
      face = F.bossFace("end:" + ns.lv, ns.lv, "grim", size);
    } else {
      const u = ns.unit,
        us = F.uState(u.key);
      const w = u.kind === "v" ? F.wordsOfUnit(u) : null;
      const n = w ? w.filter(x => S.srs[x.id]).length : 0;
      lbl = ns.again ? `Wieder dran · Stufe ${ns.stage.id}` : F.unitHelp(u.key) ? `Mit Hilfe · Stufe ${ns.stage.id}` : ns.rematch ? `Vor der Revanche: noch ${ns.left}` : `${ns.deepen ? "Vertiefen · " : ""}Stufe ${ns.stage.id} · ${u.kn}`;
      title = u.title;
      sub = w ? (n && n < w.length ? `${n} von ${w.length} Wörtern` : `${w.length} Wörter`) : u.kind === "g" ? "ca. 5 Minuten" : u.sub;
      btn = `${ns.rematch ? "Üben" : us.st || n ? "Weiter" : "Starten"} ${IC.arrow}`;
      face = "";
    }
    if (F.dayDone() && !revFirst) sub = "Genug für heute, Tagesziel geschafft. Weiterlernen geht trotzdem.";
    return { lbl, title, sub, btn, face, due, revFirst };
  }
  function wireNext(ns) {
    const go = n =>
      n.kind === "boss"
        ? F.beforeStep(n.stage, () => F.startBoss(n.stage.id))
        : n.kind === "endboss"
          ? F.startEndboss(n.lv)
          : F.beforeStep(n.stage, () => F.startUnit(n.unit));
    const goNew = () => go(ns);
    $("#goNext").onclick = F.reviewFirst() || !ns ? F.startReview : goNew;
    const gw = $("#goNew");
    if (gw) gw.onclick = goNew;
    const gr = $("#goRe");
    if (gr) gr.onclick = () => go(ns.rematch);
  }
  const altBtn = (ns, revFirst, long) =>
    revFirst && ns
      ? `<button class="dchip skip" id="goNew">${long ? "Lieber etwas Neues" : "Neues"}</button>`
      : ns && ns.rematch
        ? `<button class="dchip skip" id="goRe">${long ? "Direkt zur Revanche" : "Revanche"}</button>`
        : "";
  function dockHtml(ns) {
    const { lbl, title, sub, btn, face, due, revFirst } = nextInfo(ns);
    const min = F.minToday(),
      goal = F.S.goal.minutes;
    const p = Math.min(100, Math.round((min / goal) * 100));
    const qs = F.questsToday();
    const qd = qs.filter(q => questState(q).dn).length;
    return `<section class="dock" id="dock"><div class="dockrow">${face ? `<span class="dockface">${face}</span>` : ""}<div class="docktxt"><span class="lbl">${esc(lbl)}</span><b>${esc(title)}</b><small>${esc(sub)}</small></div>
      <button class="btn sun" id="goNext">${btn}</button></div>
      <div class="dockbar"><button class="dchip day ${p >= 100 ? "done" : ""}" id="goDay" style="--p:${p}" aria-label="${min}/${goal} Min, Tagesziel"><i></i><span class="num">${min}/${goal} Min</span></button><button class="dchip" id="goQuests" aria-label="${qd}/${qs.length} Tagesaufgaben">${IC.trophy}<span>${qd}/${qs.length}</span></button><button class="dchip ${due ? "hot" : ""}" id="goRev" aria-label="${due} Karten wiederholen" ${due ? "" : "disabled"}>${IC.rep}<span>${due}</span></button>${altBtn(ns, revFirst)}</div></section>`;
  }
  /* ================= Start: Übersicht (F-093) =================
     Erste Seite der App: was jetzt dran ist, wie es läuft, was als Nächstes kommt. Zeigt nur, was schon Daten hat. */
  function viewStart(v) {
    const S = F.S;
    const ns = F.nextStep();
    const n = nextInfo(ns, 64);
    const min = F.minToday(),
      goal = S.goal.minutes;
    const boss = ns && ns.kind === "boss" ? ns.stage.id : ns && ns.kind === "endboss" ? "end:" + ns.lv : null;
    const st = ns && ns.stage;
    const place = boss || (st ? st.id : "end:" + F.LV[S.maxLevel]);
    const fresh = !Object.keys(S.srs).length;
    const hint = fresh ? "Fang einfach an. Die erste Runde dauert etwa fünf Minuten." : F.S.streak.last && F.dayDiff(F.S.streak.last, F.today()) > 1 ? "Schön, dass du wieder da bist. Eine kurze Runde genügt für heute." : F.dayDone() ? "Tagesziel geschafft. Alles Weitere ist Zugabe." : planToday() || `Noch ${Math.max(1, goal - min)} ${goal - min === 1 ? "Minute" : "Minuten"} bis zum Tagesziel.`;
    v.innerHTML = `<div class="start"><header class="hello"><h1>Hallo ${esc(S.name)}</h1><p>${hint}</p></header>
      <section class="card today"><div class="todaypic">${F.sceneBg(place)}<span class="actor me">${F.hero("happy", 158)}</span>${boss && !n.revFirst ? `<span class="actor you">${F.castFigure(boss, "grim", 158)}</span>` : ""}</div>
        <div class="docktxt"><span class="lbl">${esc(n.lbl)}</span><b>${esc(n.title)}</b><small>${esc(n.sub)}</small></div>
        <button class="btn primary wide" id="goNext">${n.btn}</button>${altBtn(ns, n.revFirst, true)}</section>
      ${S.league.msg ? reviewCard() : ""}${fresh ? "" : weekCard(min, goal)}${planCard()}${pathCard(st)}
      ${n.due && !n.revFirst ? `<button class="card link-card" id="goRev"><span class="ic">${F.flag("R")}</span><span><b>${n.due} ${n.due === 1 ? "Wiederholung" : "Wiederholungen"} fällig</b><small>Kurz auffrischen, bevor es verblasst</small></span>${IC.arrow}</button>` : ""}
      ${S.level > 0 && F.checkPool().length >= 12 ? `<section class="card flat checkcard"><div class="spread"><div><b>Wortschatz-Lücken prüfen</b><p class="small mute">${F.checkPool().length} Wörter unter ${F.LV[S.level]} hattest du in Fluenta noch nicht. 12 pro Runde, was sitzt, ist sofort erledigt.</p></div><button class="btn ghost" id="goCheck">Prüfen</button></div></section>` : ""}
      ${fresh ? "" : `<section class="card" id="stQuests"><h3>Tagesaufgaben</h3>${questRows()}</section>${skillCard()}`}${storyCard()}${fresh ? "" : leagueCard()}<button class="card link-card" id="stProf"><span class="ic">${F.mascot("calm", 40)}</span><span><b>Profil und Einstellungen</b><small>Ziel, Töne, Spielstand sichern, Liga-PIN</small></span>${IC.arrow}</button></div>`;
    wireNext(ns);
    const on = (id, f) => {
      const b = $(id);
      if (b) b.onclick = f;
    };
    on("#goRev", F.startReview);
    on("#stWeek", daySheet);
    on("#stPath", () => {
      S.viewLevel = S.maxLevel;
      F.setTab("lernen");
    });
    on("#stLog", F.openLogbook);
    on("#stLiga", () => F.setTab("liga"));
    on("#stProf", () => F.setTab("profil"));
    on("#stAreas", () => {
      F.setTab("profil");
      const el = $("#areas");
      if (el) el.scrollIntoView();
    });
    v.querySelectorAll("[data-area]").forEach(b => (b.onclick = () => F.startArea(b.dataset.area)));
    const gc = $("#goCheck");
    if (gc) gc.onclick = F.startVocabCheck;
    on("#stReview", reviewSheet);
    on("#stPlan", () => planSheet());
  }
  const tage = n => `${n} ${n === 1 ? "Tag" : "Tage"}`;
  const crate = (h = 40) => `<svg class="crate" width="${h}" height="${h}" viewBox="-24 -45 48 48" aria-hidden="true">${F.thing("kiste", 42)}</svg>`;
  /* Zustand eines Tages: voll = Tagesziel erreicht, gelernt = Lerntag, geschützt = Serienschutz */
  function dayState(d) {
    const S = F.S;
    if (F.learnDay(d)) return (S.time[d] || 0) / 60 >= S.goal.minutes ? ["full", "gelernt, Tagesziel geschafft"] : ["some", "gelernt"];
    return S.streak.ice && S.streak.ice[d] ? ["ice", "Pause, Serie geschützt"] : ["", "kein Lerntag"];
  }
  const dayDot = (d, lbl, num) => {
    const [c, say] = dayState(d);
    return `<span class="${c} ${d === F.today() ? "now" : ""}"><i>${c === "ice" ? IC.lock : c ? IC.ok : num || ""}</i>${lbl}<em class="vh">${say}</em></span>`;
  };
  const weekDots = (wk = F.weekOf(new Date())) => `<span class="wdays">${wk.days.map((d, i) => dayDot(d, ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i])).join("")}</span>`;
  /* Proviantkiste: 5 Lerntage in der Woche, vorher schon sichtbar */
  function boxLine() {
    const wk = F.weekOf(new Date()),
      n = F.weekDays(),
      left = F.WEEK_BOX - n,
      t = F.today(),
      free = wk.days.filter(d => d >= t && !F.learnDay(d)).length;
    return F.S.rew.w[wk.id]
      ? "Proviantkiste für diese Woche ist an Bord."
      : left <= 0
        ? "Proviantkiste kommt nach der nächsten Runde."
        : left > free
          ? `Ab Montag: ${F.WEEK_BOX} Lerntage in einer Woche bringen eine Proviantkiste mit Kristallen.`
          : `Noch ${left} ${left === 1 ? "Lerntag" : "Lerntage"} ${F.boxes() ? "bis zur Proviantkiste" : "diese Woche bis zur Proviantkiste mit Kristallen"}.`;
  }
  const backText = b => `Noch ${b.left} ${b.left === 1 ? "Lerntag" : "Lerntage"} am Stück, dann zählen deine ${tage(b.n)} von vorher wieder mit.`;
  function weekCard(min, goal) {
    const s = F.streakNow(),
      b = F.streakBack();
    const p = Math.min(100, Math.round((min / goal) * 100));
    return `<button class="card weekcard" id="stWeek"><span class="spread"><b>${s ? `${tage(s)} in Folge` : "Diese Woche"}</b><span class="num">${min} von ${goal} Min</span></span>
      <span class="bar ${p >= 100 ? "good" : ""}"><i style="width:${p}%"></i></span>
      ${weekDots()}<span class="boxline">${crate(38)}<span>${boxLine()}${b ? `<br><span class="mute">${backText(b)}</span>` : ""}</span>${IC.arrow}</span></button>`;
  }
  /* ---------- Lernplan und Wochenrückblick (F-095, Logik in js/plan.js) ---------- */
  /* Angebot erst nach dem ersten Lerntag, danach nie wieder: Plan gewählt oder abgelehnt */
  const planCard = () =>
    F.plan() || F.S.plan.off || !F.learnDays().length
      ? ""
      : `<button class="card link-card" id="stPlan"><span class="ic">${IC.cal}</span><span><b>Feste Lernzeit aussuchen</b><small>Mit Termin für deinen Handykalender</small></span>${IC.arrow}</button>`;
  /* Satz für die Begrüßung an einem geplanten, noch offenen Lerntag */
  const planToday = () => {
    const p = F.plan(),
      d = new Date();
    if (!p || F.learnDay(F.today()) || !p.days.includes((d.getDay() + 6) % 7)) return "";
    return d.toTimeString().slice(0, 5) < p.time ? `Heute um ${p.time} ist deine Lernzeit. Früher geht natürlich auch.` : "Heute steht Englisch in deinem Plan. Eine Runde genügt.";
  };
  function planSheet(done) {
    const p = F.plan(),
      sel = new Set(p ? p.days : [0, 1, 2, 3, 4]);
    F.sheet(
      `<div class="spread"><h2>Dein Lernplan</h2>${closeBtn}</div>
      <p class="small">Such dir eine Zeit, die an etwas Festem hängt, zum Beispiel nach dem Abendessen.</p>
      <div class="plandays" id="plDays" role="group" aria-label="Lerntage">${F.PLAN_DAYS.map((d, i) => `<button class="chip ${sel.has(i) ? "on" : ""}" data-i="${i}" aria-pressed="${sel.has(i)}">${d}</button>`).join("")}</div>
      <label class="spread plantime"><b>Uhrzeit</b><input type="time" id="plTime" value="${p ? p.time : "18:30"}"></label>
      <p class="small" id="plSay" aria-live="polite"></p>
      <button class="btn primary wide" id="plCal">In den Handykalender</button>
      <p class="small mute" id="plMsg">Es entsteht ein Termin, der sich jede Woche wiederholt. Dein Kalender meldet sich dann zur gewählten Zeit.</p>
      <button class="btn ghost wide" id="plSave">Nur hier merken</button>${p ? `<button class="link" id="plOff">Plan löschen</button>` : `<button class="link" id="plOff">Ohne festen Plan lernen</button>`}`,
      el => {
        const q = s => el.querySelector(s),
          time = q("#plTime");
        const say = () => {
          const ds = [...sel].sort(),
            ok = ds.length && time.value;
          q("#plSay").innerHTML = !ds.length ? "Wähle mindestens einen Tag." : !time.value ? "Wähle eine Uhrzeit." : `<b>${esc(F.planText({ days: ds, time: time.value }))}</b>. ${ds.length < 3 ? "Drei oder mehr Tage sind besser: Wörter brauchen Wiederholung mit Abstand." : ds.length < F.WEEK_BOX ? `Für die Proviantkiste brauchst du ${F.WEEK_BOX} Lerntage in der Woche.` : ds.length === 7 ? "Verpasst du mal einen, ist das kein Problem." : "Das reicht für die Proviantkiste."}`;
          q("#plCal").disabled = q("#plSave").disabled = !ok;
        };
        const keep = () => F.setPlan([...sel], time.value);
        const out = () => {
          F.closeSheet();
          F.render();
          if (done) done();
        };
        q("#plDays").onclick = e => {
          const b = e.target.closest("[data-i]");
          if (!b) return;
          const i = +b.dataset.i;
          sel.has(i) ? sel.delete(i) : sel.add(i);
          b.classList.toggle("on", sel.has(i));
          b.setAttribute("aria-pressed", sel.has(i));
          say();
        };
        time.oninput = say;
        q("#plSave").onclick = () => {
          keep();
          out();
        };
        q("#plOff").onclick = () => {
          F.S.plan = { off: 1 };
          F.save();
          out();
          if (p) F.toast("Plan gelöscht. Den Termin im Handykalender löschst du dort selbst.");
        };
        q("#plCal").onclick = async () => {
          keep();
          const again = p && p.n < F.plan().n;
          const how = await F.saveFile(new Blob([F.planIcs(F.plan())], { type: "text/calendar" }), "fluenta-lernplan.ics");
          if (!el.isConnected || !q("#plMsg")) return;
          const hand = `Leg im Kalender einen Termin „Englisch“ an, ${esc(F.planText(F.plan()))}, Wiederholung wöchentlich, Hinweis zur Startzeit.`;
          q("#plMsg").innerHTML = `${how === "geteilt" ? "<b>Fertig, wenn der Termin im Kalender steht.</b> Falls nicht: " : how === "geladen" ? "<b>Kalenderdatei erstellt.</b> Öffne sie und bestätige mit „Hinzufügen“ oder „Speichern“. Falls dein Kalender sie nicht annimmt: " : "<b>Plan gemerkt.</b> Den Termin trägst du auf diesem Handy selbst ein. "}${hand}${again ? " Den alten Termin löschst du dort." : ""}`;
          q("#plSave").textContent = "Fertig";
        };
        say();
      }
    );
  }
  const dm = d => `${+d.slice(8)}.${+d.slice(5, 7)}.`;
  const words = n => `${n} ${n === 1 ? "Wort" : "Wörter"}`;
  /* Unter „Heute dran“, damit der Startknopf im Bild bleibt; alles Weitere auf Tipp */
  const reviewName = id => (!id || id === F.weekOf(new Date(F.addDays(F.today(), -7) + "T12:00:00")).id ? "Deine letzte Woche" : `Deine Woche ab ${dm(F.weekById(id).mon)}`);
  function reviewCard() {
    const r = F.S.league.rev ? F.weekReview(F.S.league.rev) : { days: 0 };
    return `<button class="card link-card reviewcard" id="stReview"><span class="ic">${IC.cal}</span><span><b>${reviewName(F.S.league.rev)}</b><small>${r.days ? `${r.days} ${r.days === 1 ? "Lerntag" : "Lerntage"}${r.words ? `, ${words(r.words)} mehr sicher` : r.mins ? `, ${r.mins} ${r.mins === 1 ? "Minute" : "Minuten"}` : ""}` : "Neue Woche, neuer Anlauf"}</small></span>${IC.arrow}</button>`;
  }
  function reviewSheet() {
    const S = F.S,
      msg = S.league.msg,
      r = F.weekReview(S.league.rev || S.league.hist[0].week),
      p = F.plan();
    const more = r.days - r.before;
    const lead = !r.days
      ? "In dieser Woche war Pause. Deine Wörter sind noch da, eine kurze Wiederholung holt sie zurück."
      : r.plan
        ? r.days >= r.plan
          ? `Plan gehalten: ${r.days} von ${r.plan} geplanten Lerntagen.`
          : `${r.days} von ${r.plan} geplanten Lerntagen. Wenn die Zeit nicht passt, such dir eine andere.`
        : r.before && more > 0
          ? `${more} ${more === 1 ? "Lerntag" : "Lerntage"} mehr als in der Woche davor.`
          : r.days >= F.WEEK_BOX
            ? "Starke Woche. Genau dieser Rhythmus bringt dich voran."
            : "Jeder Lerntag zählt. Kurz und oft bringt mehr als lang und selten.";
    const rows = [];
    if (r.days) rows.push([IC.cal, `<b>${r.days} ${r.days === 1 ? "Lerntag" : "Lerntage"}</b>${r.mins ? `, ${r.mins} ${r.mins === 1 ? "Minute" : "Minuten"}` : ""}.`]);
    if (r.words) rows.push([IC.ok, `<b>${words(r.words)} mehr</b> sicher, insgesamt ${F.learnedCount()}.`]);
    else if (r.days && F.learnedCount()) rows.push([IC.ok, `<b>${words(F.learnedCount())}</b> insgesamt sicher.`]);
    if (r.fixed) rows.push([IC.rep, `<b>${r.fixed} Fehler</b> aus deinem Heft ${r.fixed === 1 ? "sitzt" : "sitzen"} jetzt.`]);
    if (r.days || !/^Letzte Woche/.test(msg)) rows.push([IC.trophy, esc(msg)]); // Pausenwoche: nur Auf- oder Abstieg melden
    const showPlan = !p ? !S.plan.off : r.plan > r.days;
    F.sheet(
      `<div class="spread"><div><h2>Deine Woche</h2><span class="small mute">${dm(r.wk.days[0])} bis ${dm(r.wk.days[6])}</span></div>${closeBtn}</div>
      ${weekDots(r.wk)}<p>${lead}</p>
      <div class="revrows">${rows.map(([i, t]) => `<p>${i}<span>${t}</span></p>`).join("")}</div>
      <button class="btn primary wide" id="rvOk">Auf in die neue Woche</button>${showPlan ? `<button class="btn ghost wide" id="rvPlan">${p ? "Lernplan anpassen" : "Feste Lernzeit aussuchen"}</button>` : ""}`,
      el => {
        const read = () => {
          S.league.msg = "";
          F.save();
          F.closeSheet();
          F.render();
        };
        el.querySelector("#rvOk").onclick = read;
        const b = el.querySelector("#rvPlan");
        if (b)
          b.onclick = () => {
            read();
            planSheet();
          };
      }
    );
  }
  /* Datei weitergeben: Sicherung und Kalendertermin. Erst „Teilen“, sonst Download. In der iPhone-App vom Home-Bildschirm
     nie als Download: Der kann eine Seite ohne Zurück öffnen (WebKit 290847). Ergebnis: geteilt, geladen oder "" (nichts) */
  F.saveFile = async function (blob, name) {
    try {
      const file = new File([blob], name, { type: blob.type });
      if (window.matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return "geteilt";
      }
    } catch (e) {
      if (e && e.name === "AbortError") return "geteilt"; // selbst geschlossen
    }
    if (navigator.standalone === true) return "";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 4000);
    return "geladen";
  };
  /* Eigenes Gesicht mit einem bestimmten Hut oder Rahmen */
  const gearFace = (g, size) => F.face(F.S.av, F.S.color, "happy", size, Object.assign(F.heroX(F.S), { [g.k]: g.i }));
  /* Eigener Schritt nach dem Ergebnis, nur nach der ersten Runde des Tages (js/session.js, dayStep) */
  F.dayWin = function (d) {
    const back = F.streakBack();
    return `<div class="daywin"><div class="dw-top"><span class="dw-flame">${IC.fire}<b>${d.n}</b></span><div><b>${d.n > 1 ? `${tage(d.n)} in Folge` : F.learnDays().length > 1 ? "Schön, dass du wieder da bist" : "Dein erster Tag"}</b><span class="small">Lerntag gesichert, +${d.gems} Kristalle</span></div></div>
      ${weekDots()}
      <p class="boxline">${crate(38)}<span>${d.box ? `<b>Proviantkiste verdient, +${d.box} Kristalle</b><br>${F.WEEK_BOX} Lerntage in einer Woche.` : boxLine()}</span></p>
      ${d.back ? `<p class="small"><b>Deine ${tage(d.back)} von vorher zählen wieder mit.</b></p>` : back ? `<p class="small">${backText(back)}</p>` : ""}
      ${d.say.map(t => `<p class="small">${t}</p>`).join("")}${d.gear.slice(-1).map(g => `<div class="dw-gear">${gearFace(g, 76)}<div><span class="lbl">${esc(g.why)}</span><b>${esc(g.n)}</b>${g.gems ? `<span class="small">+${g.gems} Kristalle</span>` : ""}</div><button class="btn ghost" data-wear="${g.k}:${g.i}">Anlegen</button></div>`).join("")}${d.gear.length > 1 ? `<p class="small">Dazu ${d.gear.length - 1} ${d.gear.length === 2 ? "weitere Belohnung" : "weitere Belohnungen"}, zu sehen unter „Dein Kurs“.</p>` : ""}</div>`;
  };
  F.wireWear = box =>
    box.querySelectorAll("[data-wear]").forEach(
      b =>
        (b.onclick = () => {
          const [k, i] = b.dataset.wear.split(":");
          F.S.av = Object.assign({}, F.S.av, { [k]: +i });
          F.save();
          b.textContent = "Angelegt";
          b.disabled = true;
        })
    );
  /* Weg zum nächsten Boss und das Ziel der Insel */
  function pathCard(st) {
    if (!st) return "";
    const pr = F.stageProgress(st),
      list = F.stagesOf(st.lv),
      won = list.filter(F.stageWon).length;
    return `<button class="card pathcard" id="stPath"><span class="bossface">${F.bossFace(st.id, st.lv, "calm", 64)}</span><span class="pathtxt"><span class="lbl">${esc(((F.C.story.stages || {})[st.id] || {}).island || st.title)} · Insel ${list.indexOf(st) + 1} von ${list.length}</span><b>${F.bossReady(st) ? `${esc(F.bossName(st))} wartet auf dich` : `Noch ${pr.n - pr.d} ${pr.n - pr.d === 1 ? "Einheit" : "Einheiten"} bis ${esc(F.bossName(st))}`}</b><span class="bar"><i style="width:${Math.round((pr.d / pr.n) * 100)}%"></i></span></span>
      ${st.can ? `<span class="goalline"><b>Dein Ziel:</b> ${esc(st.can)}${won ? ` <em>${won} ${won === 1 ? "Ziel" : "Ziele"} auf ${st.lv} schon geschafft.</em>` : ""}</span>` : ""}</button>`;
  }
  /* Lernstand kurz: sechs Balken und der schwächste Bereich als Knopf. Ohne Daten bleibt die Karte weg. */
  function skillCard() {
    const lv = F.LV[F.S.maxLevel],
      all = F.areaState(lv),
      known = all.filter(a => a.p !== null);
    if (!known.length) return "";
    const weak = known.slice().sort((a, b) => a.p - b.p)[0];
    return `<section class="card" id="stSkills"><div class="spread"><h3>Lernstand ${lv}</h3><button class="link" id="stAreas">Alles ansehen</button></div><div class="skills">${all
      .map(a => `<div><span>${a.n}</span><b class="num">${a.k === "p" ? a.c + "×" : a.p === null ? "neu" : a.p + " %"}</b><span class="bar ${a.p >= 80 ? "good" : ""}"><i style="width:${a.p || 0}%"></i></span></div>`)
      .join("")}</div>${weak.p < 80 ? `<button class="btn ghost wide" data-area="${weak.k}">${esc(weak.n)} üben, das wackelt noch</button>` : ""}</section>`;
  }
  /* Story: letzte gefundene Seite, sonst wo die erste liegt */
  function storyCard() {
    const pages = F.logPages();
    if (!pages.length) return "";
    const open = pages.filter(p => p.open),
      last = open[open.length - 1],
      neu = F.newLogPages();
    return `<button class="card storycard" id="stLog"><span class="spread"><b>Marlens Logbuch</b>${neu ? `<em class="newdot">${neu} neu</em>` : `<span class="num small mute">${open.length} von ${pages.length} Seiten</span>`}</span>${last ? `<q lang="en">${esc(last.en)}</q>` : `<span class="small mute">Eine Forscherin verschwand vor zwölf Jahren. Die erste Seite ihres Logbuchs liegt auf halbem Weg über die Insel.</span>`}</button>`;
  }
  function leagueCard() {
    const rows = F.League.standings(F.weekOf(new Date()), false),
      me = rows.findIndex(r => r.me);
    if (me < 0) return "";
    const xp = rows[me].xp;
    return `<button class="card link-card" id="stLiga"><span class="ic">${IC.trophy}</span><span><b>Liga ${esc(F.TIERS[F.S.league.tier][0])}${xp ? `, Platz ${me + 1}` : ""}</b><small>${F.S.duel[F.today()] ? (xp ? xp + " XP diese Woche" : "Diese Woche noch keine XP") : "Das Tagesduell ist noch offen"}</small></span>${IC.arrow}</button>`;
  }
  function viewLearn(v) {
    const S = F.S;
    const vl = F.clamp(S.viewLevel ?? S.maxLevel, 0, 4);
    const lv = F.LV[vl];
    const ns = F.nextStep();
    const sts = F.stagesOf(lv);
    const locked = vl > S.maxLevel;
    const cur = ns && ns.stage ? ns.stage.id : null;
    const open = {};
    for (const st of sts) open[st.id] = OPENST[st.id] ?? (st.id === cur || (!cur && F.stageUnlocked(st) && !F.stageWon(st)));
    v.innerHTML = `
      <div class="maptools"><div class="lvtabs" id="lvTabs">${F.LV.map((l, i) => {
        const pc = Math.round(F.levelProgress2(l) * 100);
        return `<button class="lvt ${i === vl ? "on" : ""} ${i > S.maxLevel ? "lock" : ""} ${F.levelDone(l) ? "fin" : ""}" data-i="${i}" style="--p:${i > S.maxLevel ? 0 : pc}"><b>${i > S.maxLevel ? IC.lock : ""}${l}</b><small>${i > S.maxLevel ? "zu" : F.levelDone(l) ? "fertig" : pc + " %"}</small></button>`;
      }).join("")}</div>
      <div class="mapbtns"><button class="btn ghost" id="goMap">${IC.map} Seekarte</button><button class="btn ghost" id="pathHelp" aria-label="So funktioniert's">${IC.bulb}</button></div></div>
      ${locked ? `<div class="card flat"><b>${lv} ist noch nicht vermessen</b><p class="small mute">Besiege erst alle Bosse von ${F.LV[S.maxLevel]}, dann segelst du weiter.</p>${vl === S.maxLevel + 1 ? `<button class="btn ghost wide" id="lvSkip">Ich kann ${F.LV[S.maxLevel]} schon: Endboss direkt herausfordern</button>` : ""}</div>` : ""}
      ${F.worldMap(lv, open, ns && ns.kind === "unit" ? ns.unit.key : null)}
      ${dockHtml(ns)}`;
    wireNext(ns);
    $("#goRev").onclick = F.startReview;
    $("#goQuests").onclick = questSheet;
    $("#goDay").onclick = daySheet;
    $("#goMap").onclick = () =>
      F.sheet(
        `<div class="spread"><h2>Seekarte</h2>${closeBtn}</div><p class="small mute">${esc(F.SHIPS[S.maxLevel])} · Rang: ${esc(F.RANKS[S.maxLevel])}</p>${F.worldOverview()}`,
        el =>
          el.querySelectorAll("[data-lv]").forEach(
            b =>
              (b.onclick = () => {
                S.viewLevel = +b.dataset.lv;
                F.save();
                F.closeSheet();
                F.render();
              })
          )
      );
    $("#pathHelp").onclick = pathHelp;
    $("#lvTabs").onclick = e => {
      const b = e.target.closest("[data-i]");
      if (b) {
        S.viewLevel = +b.dataset.i;
        F.save();
        F.render();
      }
    };
    const sk = $("#lvSkip");
    if (sk) sk.onclick = () => F.startEndboss(F.LV[S.maxLevel], true);
    const ge = $("#goEnd");
    if (ge)
      ge.onclick = () => {
        if (F.endbossReady(lv)) return F.startEndboss(lv);
        const won = !!S.endboss[lv];
        F.sheet(
          `<div class="spread"><span class="lbl">Endboss ${lv}</span>${closeBtn}</div><div class="center">${F.castFigure("end:" + lv, won ? "calm" : "grim", 170)}</div><h2 class="center">${esc(F.endName(lv))}</h2><p class="center small mute">${esc(F.bossRole("end:" + lv))}</p><p>Der Endboss prüft alles aus ${lv}: bis zu 24 Fragen, 80 % zum Sieg.${won ? "" : " Normalerweise trittst du an, wenn alle Zwischenbosse besiegt sind."}</p>${won ? "" : `<p class="small mute">Wenn du ${lv} schon sicher kannst, darfst du direkt antreten. Gewinnst du, ist ${lv} komplett abgeschlossen.</p>`}<button class="btn coral wide" id="eDirect">${IC.swords} ${won ? "Nochmal antreten" : "Direkt herausfordern"}</button><button class="btn ghost wide" data-close>${won ? "Schließen" : "Lieber erst lernen"}</button>`,
          el => {
            el.querySelector("#eDirect").onclick = () => {
              F.closeSheet();
              F.startEndboss(lv, !won);
            };
          }
        );
      };
    v.querySelectorAll("[data-tog]").forEach(
      b =>
        (b.onclick = () => {
          const st = F.stageById(b.dataset.tog);
          if (!F.stageUnlocked(st)) return bossSheet(st);
          OPENST[st.id] = !open[st.id];
          CENTER = false;
          F.render();
          const el = $(`.isle[data-st="${st.id}"]`);
          el && el.scrollIntoView({ block: OPENST[st.id] ? "end" : "center" });
        })
    );
    v.querySelectorAll("[data-u]").forEach(b => (b.onclick = () => unitSheet(F.C.units[b.dataset.u])));
    v.querySelectorAll("[data-boss]").forEach(b => (b.onclick = () => bossSheet(F.stageById(b.dataset.boss))));
  }
  /* Zur aktuellen Stelle scrollen: nächster Knoten, sonst Boss, sonst Schiff */
  function centerMap() {
    if (!CENTER) return (CENTER = true);
    const el = $(".mnode.next") || $(".mboss.ready") || $(".shipat");
    if (!el) return;
    el.scrollIntoView({ block: "center" });
    // Liegt das Schild mit dem Inselnamen knapp hinter der Startleiste, etwas weiter scrollen (B-109)
    const sign = el.closest(".isle") && el.closest(".isle").querySelector(".signpost"),
      dock = $("#dock");
    if (!sign || !dock) return;
    // Oberkante rechnen statt messen: während der Einblendung liegt die feste Leiste noch an falscher Stelle
    const dockTop = window.innerHeight - parseFloat(getComputedStyle(dock).bottom) - dock.offsetHeight;
    const over = sign.getBoundingClientRect().bottom + 10 - dockTop;
    // so weit wie möglich, aber der aktuelle Knoten mit der Figur bleibt unter der Kopfleiste sichtbar
    if (over > 0) window.scrollBy(0, Math.min(over, Math.max(0, el.getBoundingClientRect().top - 130)));
  }
  /* Fehler in einer Aufgabe melden (B-029): Die Meldung bleibt auf dem Gerät, bis man sie im Profil teilt. */
  F.reportSheet = function (q) {
    F.sheet(
      `<div class="spread"><h2>Fehler melden</h2>${closeBtn}</div><p class="small mute">Aufgabe: ${esc(F.itemTitle(q.it))}<br>Lösung: ${esc(F.itemSolution(q.it))}</p>
      <label class="lbl" for="rpTxt">Was stimmt nicht? (freiwillig)</label><textarea id="rpTxt" maxlength="300" placeholder="z. B. Meine Antwort war auch richtig"></textarea>
      <button class="btn primary wide" id="rpGo">Merken</button>`,
      el =>
        (el.querySelector("#rpGo").onclick = () => {
          F.S.reports.push({ id: q.it.id, at: F.today(), ans: String(q.ansText || "").slice(0, 140), note: el.querySelector("#rpTxt").value.trim().slice(0, 300) });
          F.S.reports = F.S.reports.slice(-100);
          F.save(true);
          F.closeSheet();
          F.toast("Gemerkt. Im Profil kannst du alle Meldungen teilen.");
        })
    );
  };
  async function shareReports() {
    const text =
      `Fluenta ${window.FLUENTA_VERSION}, gemeldete Aufgaben:\n` +
      F.S.reports
        .map(r => {
          const it = F.find(r.id);
          return `- ${r.id}${it ? ` | ${F.itemTitle(it)} | Lösung: ${F.itemSolution(it)}` : ""}${r.ans ? ` | Antwort: ${r.ans}` : ""}${r.note ? ` | ${r.note}` : ""}`;
        })
        .join("\n");
    try {
      if (navigator.share) await navigator.share({ title: "Fluenta-Meldungen", text });
      else {
        await navigator.clipboard.writeText(text);
        F.toast("Meldungen kopiert");
      }
    } catch (e) {
      if (e.name !== "AbortError") F.sheet(`<h2>Meldungen</h2><textarea readonly rows="8">${esc(text)}</textarea><button class="btn wide" data-close>Fertig</button>`);
    }
  }
  /* Anleitung für den Home-Bildschirm (B-082) */
  const installed = () => window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  function installSheet() {
    F.sheet(
      `<div class="spread"><h2>Als App auf das Handy</h2>${closeBtn}</div>
      <div class="howlist"><div><b>i</b><p><strong>iPhone:</strong> Diese Seite in Safari öffnen, unten auf „Teilen“ (Quadrat mit Pfeil nach oben) tippen, dann „Zum Home-Bildschirm“ und „Hinzufügen“.</p></div>
      <div><b>A</b><p><strong>Android:</strong> Diese Seite in Chrome öffnen, oben rechts auf die drei Punkte tippen, dann „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p></div></div>
      <p class="note">Mach das am besten, <b>bevor</b> du losspielst: Auf dem iPhone hat die App auf dem Home-Bildschirm einen eigenen Speicher. Was du vorher in Safari gelernt hast, holst du mit „Sicherung speichern“ und „Sicherung laden“ hinüber.</p>
      <p class="small mute">Danach startet Fluenta wie eine normale App und läuft auch ohne Internet.</p><button class="btn primary wide" data-close>Alles klar</button>`
    );
  }
  /* Dein Kurs (F-094): Kalender, Proviantkiste, Meilensteine, sichere Wörter */
  const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
  function monthHtml(off) {
    const t = new Date(),
      m = new Date(t.getFullYear(), t.getMonth() + off, 1, 12),
      n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(),
      days = Array.from({ length: n }, (_, i) => F.iso(new Date(m.getFullYear(), m.getMonth(), i + 1, 12))),
      learned = days.filter(F.learnDay),
      mins = Math.round(learned.reduce((a, d) => a + (F.S.time[d] || 0), 0) / 60),
      first = F.learnDays().sort()[0] || F.today();
    return `<div class="calhead"><button class="iconbtn" id="calPrev" aria-label="Vorheriger Monat" ${days[0] <= first ? "disabled" : ""}>${IC.back}</button><b>${MON[m.getMonth()]} ${m.getFullYear()}</b><button class="iconbtn" id="calNext" aria-label="Nächster Monat" ${off >= 0 ? "disabled" : ""}>${IC.arrow}</button></div>
      <div class="cal"><u>Mo</u><u>Di</u><u>Mi</u><u>Do</u><u>Fr</u><u>Sa</u><u>So</u>${"<span></span>".repeat((m.getDay() + 6) % 7)}${days
        .map((d, i) => {
          const [c, say] = dayState(d);
          return `<span class="${c} ${d === F.today() ? "now" : ""} ${d > F.today() ? "off" : ""}"><i>${i + 1}</i>${c ? `<em class="vh">${say}</em>` : ""}</span>`;
        })
        .join("")}</div>
      <p class="small"><b>${learned.length} ${learned.length === 1 ? "Lerntag" : "Lerntage"}</b> in diesem Monat, ${mins} ${mins === 1 ? "Minute" : "Minuten"}.</p>
      <p class="callegend small"><span class="some"><i></i>gelernt</span><span class="full"><i></i>Tagesziel geschafft</span><span class="ice"><i></i>geschützt</span></p>`;
  }
  function wordTrend() {
    const now = F.learnedCount(),
      list = Object.entries(F.S.track)
        .sort()
        .slice(-8);
    if (!now && !list.length) return "";
    const mx = Math.max(1, ...list.map(x => x[1])),
      prev = list.length > 1 ? list[list.length - 2][1] : null,
      plus = prev === null ? 0 : now - prev;
    return `<h3>Wörter, die sitzen</h3><p><b>${now}</b> ${now === 1 ? "Wort" : "Wörter"} sicher${plus > 0 ? `, ${plus} mehr als letzte Woche` : ""}. <span class="small mute">Sicher heißt: an mehreren Tagen mit wachsendem Abstand richtig.</span></p>
      ${list.length > 1 ? `<div class="trend">${list.map(([d, n]) => `<div><b class="num">${n}</b><i style="height:${Math.max(4, Math.round((n / mx) * 64))}px"></i><span>${+d.slice(8)}.${+d.slice(5, 7)}.</span></div>`).join("")}</div>` : ""}`;
  }
  const planRow = id => `<div class="li row"><span><b>Lernplan</b><br><span class="small">${F.plan() ? esc(F.planText(F.plan())) : "Noch keine feste Zeit"}</span></span><button class="link" id="${id}">${F.plan() ? "Ändern" : "Aussuchen"}</button></div>`;
  const mileRow = (key, list, have, unit) =>
    `<div class="miles">${list
      .map(n => {
        const g = F.gearFor(key, n),
          got = have >= n;
        return `<div class="mile ${got ? "got" : ""}">${gearFace(g, 58)}<b>${esc(g.n)}</b><span>${got ? "geschafft" : `${n} ${unit}`}</span></div>`;
      })
      .join("")}</div>`;
  function daySheet() {
    const S = F.S,
      b = F.streakBack();
    let off = 0;
    F.sheet(
      `<div class="spread"><h2>Dein Kurs</h2>${closeBtn}</div>
      <div class="stat3"><div class="stat"><b>${F.streakNow()}</b><span>Tage in Folge</span></div><div class="stat"><b>${F.learnDays().length}</b><span>Lerntage gesamt</span></div><div class="stat"><b>${S.streak.freezes}</b><span>Serien&shy;schutz</span></div></div>
      ${b ? `<p class="note">${backText(b)}</p>` : ""}
      <p class="small mute">Eine fertige Runde genügt für einen Lerntag. Heute: ${F.minToday()} von ${S.goal.minutes} Minuten. Mehr am Stück bringt weniger als jeden Tag ein bisschen.</p>
      <div id="calBox">${monthHtml(0)}</div>
      ${planRow("calPlan")}
      <h3>Proviantkisten</h3><p class="boxline">${crate(44)}<span>${boxLine()} ${F.WEEK_BOX} Lerntage in einer Woche bringen eine Kiste mit 40 Kristallen, zwei freie Tage sind eingeplant. Bisher: <b>${F.boxes()}</b>.</span></p>${mileRow("box", F.FRAMES.filter(x => x.box).map(x => x.box), F.boxes(), "Kisten")}
      <h3>Tage in Folge</h3><p class="small mute">Längste Serie: ${tage(S.streak.best)}. Was du einmal verdient hast, bleibt dir. Alle 7 Tage bekommst du einen Serienschutz, höchstens zwei.</p>${mileRow("day", F.MILES.map(x => x[0]), S.streak.best, "Tage")}
      ${wordTrend()}
      <button class="btn ghost wide" id="calGear">Hüte und Rahmen anlegen</button><button class="btn wide" data-close>Fertig</button>`,
      el => {
        const wire = () => {
          const go = n => () => {
            off += n;
            el.querySelector("#calBox").innerHTML = monthHtml(off);
            wire();
          };
          el.querySelector("#calPrev").onclick = go(-1);
          el.querySelector("#calNext").onclick = go(1);
        };
        wire();
        el.querySelector("#calPlan").onclick = () => planSheet(daySheet);
        el.querySelector("#calGear").onclick = () => {
          F.closeSheet();
          F.faceEditor(() => F.render());
        };
      }
    );
  }
  function unitSheet(u) {
    if (!u) return;
    const S = F.S;
    const st = F.stageById(u.stage);
    const us = F.uState(u.key);
    const op = F.unitOpen(u);
    if (!op) {
      F.toast("Gesperrt: erst die Einheit davor mit einem Stern abschließen");
      return;
    }
    let body = "";
    if (u.kind === "g") {
      const t = F.C.tb[u.key];
      body = `<div class="aha"><b>Aha!</b> ${esc(t.tip)}</div>${F.ruleHtml(t)}`;
    }
    if (u.kind === "v") {
      const w = F.wordsOfUnit(u);
      body = `<p class="small mute">${w.filter(x => S.srs[x.id]).length} von ${w.length} Wörtern schon kennengelernt. Pro Runde kommen bis zu 7 neue dazu.</p><div class="wlist">${w.map(x => `<div class="${S.srs[x.id] ? "seen" : ""}"><b>${esc(F.vDisplay(x))}</b><span>${esc(x.de)}</span></div>`).join("")}</div>`;
    }
    if (u.kind === "r") {
      const r = F.C.rb[u.read];
      body = `<p class="small mute">${r.listen ? `Erst ein Hörtext mit ${r.qs.length} Fragen, du kannst ihn so oft abspielen, wie du willst. Danach` : `Erst ein kurzer Text mit ${r.qs.length} Fragen, dann`} Dialoge auf Niveau ${u.lv}: Welche Antwort passt am besten?</p>`;
    }
    F.sheet(
      `<div class="spread"><span class="lbl">Stufe ${esc(st.id)} · ${u.kn}${u.optional ? " · Extra" : ""}</span>${closeBtn}</div><h2>${esc(u.title)}</h2><div class="row">${F.stars(us.st)}<span class="small mute">${us.st >= 3 ? "gemeistert" : us.st ? "weiter üben für mehr Sterne" : F.unitParked(u.key) ? "zurückgestellt, kommt bald wieder" : F.unitHelp(u.key) ? "jetzt als Hilfsrunde" : "Ab 70 % beim ersten Versuch gibt es einen Stern"}</span></div>
      ${body}<button class="btn primary wide" id="shStart">${us.st ? "Nochmal üben" : "Starten"}</button>${u.kind === "g" ? '<button class="btn ghost wide" id="shPrac">Nur Aufgaben zu diesem Thema</button>' : ""}`,
      el => {
        el.querySelector("#shStart").onclick = () => {
          F.closeSheet();
          F.beforeStep(st, () => F.startUnit(u));
        };
        const pr = el.querySelector("#shPrac");
        if (pr)
          pr.onclick = () => {
            F.closeSheet();
            F.startPracticeTopic(u.key);
          };
      }
    );
  }
  function bossSheet(st) {
    const S = F.S;
    const ready = F.bossReady(st);
    const won = F.stageWon(st);
    const unl = F.stageUnlocked(st);
    const missing = st.units.filter(u => F.uState(u.key).st < 1);
    F.sheet(
      `<div class="spread"><span class="lbl">Stufe ${esc(st.id)} · Boss-Kampf</span>${closeBtn}</div><div class="center">${F.castFigure(st.id, won ? "calm" : "grim", 170)}</div><h2 class="center">${esc(F.bossName(st))}</h2><p class="center small mute">${esc(F.bossRole(st.id))}</p>
      <p class="center small mute">${esc(st.can)}</p>
      <p>Der Boss prüft alle Einheiten der Stufe: Grammatik, Wörter, Lesen und Dialoge, vor allem mit Aufgaben, bei denen du selbst schreibst. Mit 80 % ist er besiegt und die nächste Stufe öffnet sich.</p>
      ${
        !unl
          ? `<p class="note">Diese Stufe ist noch gesperrt.</p>`
          : ready || won
            ? `<button class="btn coral wide" id="bGo">${IC.swords} ${won ? "Nochmal antreten" : "Kampf starten"}</button>`
            : `<p class="small"><b>Noch offen (${missing.length}):</b> ${missing.map(u => esc(u.title)).join(", ")}</p><button class="btn ghost wide" id="bDirect">Ich kann das schon: direkt herausfordern</button>`
      }
      <button class="btn ghost wide" data-close>Schließen</button>`,
      el => {
        const g = el.querySelector("#bGo");
        if (g)
          g.onclick = () => {
            F.closeSheet();
            F.beforeStep(st, () => F.startBoss(st.id));
          };
        const d = el.querySelector("#bDirect");
        if (d)
          d.onclick = () => {
            F.closeSheet();
            F.startBoss(st.id, true);
          };
      }
    );
  }
  const questState = q => {
    const d = F.dayRec(),
      val = Math.min(q.goal(), q.v(d));
    return { val, dn: d.done.includes(q.id) || val >= q.goal() };
  };
  const questRows = () =>
    `<div class="quests">${F.questsToday()
      .map(q => {
        const { val, dn } = questState(q);
        return `<div class="quest"><span class="small">${esc(q.t())}</span><span class="small num ${dn ? "check" : ""}">${dn ? IC.ok : val + "/" + q.goal()}</span><div class="bar ${dn ? "good" : ""}"><i style="width:${Math.round((val / q.goal()) * 100)}%"></i></div></div>`;
      })
      .join("")}</div>`;
  function questSheet() {
    F.sheet(`<div class="spread"><h2>Tagesaufgaben</h2>${closeBtn}</div>${questRows()}
      <p class="small mute">Jede erledigte Aufgabe: +15 XP und 10 Kristalle. Serie: ${F.streakNow()} ${F.streakNow() === 1 ? "Tag" : "Tage"} · Serienschutz ${F.S.streak.freezes}.</p><button class="btn wide" data-close>OK</button>`);
  }
  function pathHelp() {
    F.sheet(`<div class="spread"><h2>So funktioniert die Karte</h2>${closeBtn}</div>
      <div class="howlist">
        <div><b>1</b><p><strong>5 Niveaus, je 6 Inseln.</strong> A1 bis C1 nach dem Europäischen Referenzrahmen. Jede Insel ist eine Stufe mit einem klaren Ziel („Ich kann …“).</p></div>
        <div><b>2</b><p><strong>Drei Arten von Einheiten.</strong> ${IC.book} Grammatik mit Erklärung, ${IC.cards} Wortschatz, ${IC.chat} Lesen, Hören und Dialoge. Ab 70 % gibt es einen Stern, der die nächste Einheit öffnet.</p></div>
        <div><b>3</b><p><strong>Zwischenboss auf jeder Insel.</strong> Er fragt alles aus der Stufe ab, ohne zweiten Versuch. 80 % besiegen ihn und öffnen die nächste Stufe.</p></div>
        <div><b>4</b><p><strong>Endboss am Ende des Niveaus.</strong> Bis zu 24 Fragen aus allen Stufen. Erst wer ihn besiegt, steigt ins nächste Niveau auf.</p></div>
        <div><b>5</b><p><strong>Schon fit?</strong> Jeden Boss darfst du direkt herausfordern. Gewinnst du, gilt die Stufe bzw. das Niveau als geschafft.</p></div>
      </div>
      <details class="why-sci"><summary>Warum so? Die Lernmethoden dahinter</summary><div class="small">
        <p><b>Abrufen statt Wiederlesen:</b> Du beantwortest fast nur Fragen und schreibst selbst. Selbsttests gehören zu den am besten belegten Lerntechniken (Dunlosky u. a. 2013).</p>
        <p><b>Verteiltes Wiederholen:</b> Gelerntes kommt nach 1, 3, 7, 16, 35 und 75 Tagen zurück. Ein Wort gilt erst als sicher, wenn es an mehreren Tagen saß. Stern 2 und 3 gibt es nur an späteren Tagen (Dunlosky u. a. 2013).</p>
        <p><b>Mischen:</b> Lektionen und Bosse mischen Themen und Aufgabentypen, damit du lernst, die richtige Regel selbst zu erkennen.</p>
        <p><b>Erst beherrschen, dann weiter (Mastery Learning):</b> Die nächste Stufe öffnet sich erst ab 80 % im Boss (Bloom 1968; Meta-Analyse Kulik u. a. 1990).</p>
        <p><b>Grammatik ausdrücklich erklären:</b> Regel mit Beispielen vor dem Üben wirkt bei Erwachsenen besser als reines Nachahmen (Norris & Ortega 2000).</p>
        <p><b>Sofortiges, erklärendes Feedback:</b> Jeder Fehler wird begründet und später wiederholt (Lyster & Saito 2010).</p>
        <p><b>Stufen nach GER:</b> Inhalte je Niveau orientieren sich am Europäischen Referenzrahmen und am Core Inventory von British Council und EAQUALS.</p>
        <p class="mute">Was eine App nicht ersetzt: freies Sprechen mit echten Menschen und viel Hören und Lesen im Alltag.</p></div></details>
      <p class="small mute">Die Geschichte ist nur Rahmen: Jede Szene lässt sich überspringen, Fundstücke gibt es allein fürs Lernen. Fehler landen im Fehlerheft und verschwinden erst, wenn du sie zweimal richtig hast.</p><button class="btn primary wide" data-close>Alles klar</button>`);
  }

  /* ================= Üben ================= */
  function viewPractice(v) {
    const S = F.S;
    const due = F.dueList().length;
    const ne = Object.keys(S.err).filter(F.find).length;
    v.innerHTML = `<h1>Üben</h1><div class="grid2">
      <button class="tile hot" id="pRev"><span class="ic">${F.flag("R")}</span><b>Wiederholung</b><span>${due ? due + (due === 1 ? " Wiederholung" : " Wiederholungen") + " fällig" : "Schwache Karten auffrischen"}</span>${due ? `<span class="badge-n">${due}</span>` : ""}</button>
      <button class="tile coral" id="pErr"><span class="ic">${F.flag("F")}</span><b>Fehlerheft</b><span>${ne ? `${ne} offen · je 2× richtig = erledigt` : "Leer. Sehr gut."}</span></button>
      ${S.level > 0 ? `<button class="tile" id="pCheck"><span class="ic">${F.flag("W")}</span><b>Wortschatz-Check</b><span>${F.checkPool().length ? F.checkPool().length + " Wörter unter deinem Niveau ungeprüft · 12 pro Runde" : "Alles geprüft"}</span></button>` : ""}
      <button class="tile sun" id="pBlitz"><span class="ic">${F.flag("Z")}</span><b>Blitzrunde</b><span>60 Sekunden, so viele Treffer wie möglich · Rekord ${S.records.blitz}</span></button>
      <button class="tile mint" id="pListen" ${F.canSpeak() ? "" : "disabled"}><span class="ic">${F.flag("H")}</span><b>Hörtraining</b><span>${F.canSpeak() ? "Sätze hören und aufschreiben" : "Keine Sprachausgabe auf diesem Gerät"}</span></button>
      <button class="tile" id="pDlg"><span class="ic">${F.flag("D")}</span><b>Dialoge</b><span>Die passende Antwort in echten Situationen</span></button>
      <button class="tile" id="pRead"><span class="ic">${F.flag("L")}</span><b>Lesen</b><span>Kurze Texte mit Verständnisfragen</span></button>
      <button class="tile mint" id="pHear" ${F.canSpeak() ? "" : "disabled"} ${F.C.reads.some(r => r.listen) ? "" : "hidden"}><span class="ic">${F.flag("K")}</span><b>Hörtexte</b><span>Gespräche und Durchsagen verstehen</span></button>
      <button class="tile pink" id="pSpeak"><span class="ic">${F.flag("S")}</span><b>Sprechen</b><span>${F.canRecord() ? "Nachsprechen, aufnehmen, vergleichen" : "Laut nachsprechen"}</span></button>
      ${F.C.writing ? `<button class="tile" id="pWrite"><span class="ic">${F.flag("W")}</span><b>Frei schreiben</b><span>${Object.keys(S.texts).length} von ${Object.keys(F.C.writing).length} Texten geschrieben</span></button>` : ""}
      <button class="tile sun" id="pGames"><span class="ic">${F.flag("T")}</span><b>Hafentaverne</b><span>Minispiele mit deinen Wörtern</span></button>
      </div>
      <section class="card"><h3>Themen-Training</h3><div class="rubgrid" id="pTheme">${Object.entries(F.RUB)
        .map(
          ([k, r]) =>
            `<button class="rub ${F.hasRub(k) ? "on" : ""}" data-k="${k}"><span class="pic">${IC[r.ic]}</span><span>${r.n}</span></button>`
        )
        .join(
          ""
        )}</div><p class="small mute">Hervorgehoben: deine Rubriken. Jede lässt sich auch einzeln trainieren.</p></section>
      <section class="card"><div class="spread"><h3>Grammatik nachschlagen</h3><span class="lbl">${F.C.topics.length} Themen</span></div><div class="list" id="pGram">${F.LV.map(
        l =>
          `<details ${l === F.LV[S.level] ? "open" : ""}><summary>${l} · ${F.LVN[l]}</summary><div class="list">${F.topicsOf(
            l
          )
            .map(
              t =>
                `<button class="li" data-t="${t.id}"><b>${esc(t.title)}</b><span>${F.stars((S.units[t.id] || {}).st || 0)}</span><span class="sub">${esc(t.tip)}</span></button>`
            )
            .join("")}</div></details>`
      ).join("")}</div></section>
      <section class="card"><div class="spread"><h3>Wortschatz</h3><span class="lbl">${F.C.v.length} Wörter</span></div><input id="vSearch" placeholder="Suchen (${F.L.name} oder Deutsch)" autocomplete="off"><div class="list" id="vList"></div></section>`;
    $("#pRev").onclick = F.startReview;
    $("#pErr").onclick = () => (ne ? errSheet() : F.toast("Dein Fehlerheft ist leer."));
    $("#pBlitz").onclick = F.startBlitz;
    const pc = $("#pCheck");
    if (pc) pc.onclick = F.startVocabCheck;
    $("#pListen").onclick = F.startListening;
    $("#pDlg").onclick = F.startDialogs;
    $("#pRead").onclick = () => F.startReading();
    $("#pHear").onclick = () => F.startReading(true);
    $("#pSpeak").onclick = F.startSpeaking;
    const pw = $("#pWrite");
    if (pw) pw.onclick = writeSheet;
    $("#pGames").onclick = F.tavern;
    $("#pTheme").onclick = e => {
      const b = e.target.closest("[data-k]");
      if (b) F.startTheme(b.dataset.k);
    };
    $("#pGram").onclick = e => {
      const b = e.target.closest("[data-t]");
      if (b) F.showRule(b.dataset.t);
    };
    const vs = $("#vSearch"),
      vlst = $("#vList");
    const show = () => {
      const q = F.norm(vs.value);
      if (q.length < 2) {
        vlst.innerHTML = '<p class="small mute">Mindestens 2 Buchstaben eingeben.</p>';
        return;
      }
      const hits = F.C.v.filter(x => F.norm(x.en).includes(q) || F.norm(x.de).includes(q)).slice(0, 30);
      vlst.innerHTML =
        hits
          .map(x => {
            const r = S.srs[x.id];
            return `<div class="li"><b>${esc(F.vDisplay(x))}</b><span class="small mute">${x.lv}${r ? " · Stufe " + r.s : ""}</span><span class="sub">${esc(x.de)}${x.ex ? " · " + esc(x.ex) : ""}</span></div>`;
          })
          .join("") || '<p class="small mute">Nichts gefunden.</p>';
    };
    vs.oninput = show;
    show();
  }
  function errSheet() {
    const S = F.S;
    const ids = Object.keys(S.err)
      .filter(F.find)
      .sort((a, b) => (S.err[b].at || "").localeCompare(S.err[a].at || ""));
    F.sheet(
      `<div class="spread"><h2>Fehlerheft</h2>${closeBtn}</div><p class="small mute">Ein Fehler verschwindet, sobald du ihn zweimal richtig beantwortet hast. ${S.errFixed} schon ausgebügelt.</p>
      <button class="btn primary wide" id="eGo">Fehler üben</button><div class="list">${ids
        .slice(0, 50)
        .map(id => {
          const it = F.find(id);
          const e = S.err[id];
          return `<div class="li"><b>${esc(F.itemTitle(it))}</b><span class="small num mute">${e.n}×</span><span class="sub">Richtig: ${esc(F.itemSolution(it))}${e.ans ? ` · Du: ${esc(e.ans)}` : ""}</span></div>`;
        })
        .join("")}</div>`,
      el => {
        el.querySelector("#eGo").onclick = () => {
          F.closeSheet();
          F.startErrors();
        };
      }
    );
  }

  /* ================= Liga ================= */
  function viewLeague(v) {
    const S = F.S;
    const L = F.League;
    const wk = F.weekOf(new Date());
    const rows = L.standings(wk, false);
    const me = rows.findIndex(r => r.me);
    const left = 7 - wk.days.indexOf(F.today());
    const [tn, tc] = F.TIERS[S.league.tier];
    const gap = me >= L.ZONES.UP ? rows[L.ZONES.UP - 1].xp - rows[me].xp + 5 : 0;
    const realN = rows.filter(r => r.real).length;
    const duel = L.duelBoard();
    const duelDone = S.duel[F.today()];
    const st = {
      aus: "Nur Bots (keine Liga-Adresse eingerichtet)",
      ok: "Verbunden",
      offline: "Offline – zeigt letzten Stand",
      fehler: "Verbindungsfehler",
      pin: "PIN fehlt – im Profil festlegen",
      anmelden: "Gerät nicht angemeldet – im Profil mit PIN anmelden"
    }[L.status] || "";
    v.innerHTML = `<section class="card league"><div class="league-head">${F.pennant(tc, 78)}<div><span class="lbl">Regatta der Woche · noch ${left} Tag${left > 1 ? "e" : ""}</span><h2>Liga ${esc(tn)}</h2>
        <p class="small mute">${!rows[me].xp ? "Diese Woche hast du noch keine XP. Mit der ersten Lektion legst du ab." : me < L.ZONES.UP ? "Du bist in der Aufstiegszone. Halte den Platz bis Sonntag." : `Bis Platz ${L.ZONES.UP} fehlen dir ca. <b>${gap} XP</b>.`} Top ${L.ZONES.UP} steigen auf, die letzten ${L.ZONES.DOWN} steigen ab.</p></div></div>
      <div class="ranks">${rows
        .map(
          (
            r,
            i
          ) => `${i === L.ZONES.UP ? '<div class="zone up">Aufstiegszone ↑</div>' : ""}${i === rows.length - L.ZONES.DOWN && S.league.tier > 0 ? '<div class="zone down">Abstiegszone ↓</div>' : ""}
        <div class="rank ${r.me ? "me" : ""} ${r.bot ? "bot" : ""}"><span class="p">${i + 1}</span>${F.avatar(r.name, r.color, "sm", r.av)}<span class="rn">${esc(r.name)}${r.me ? " (du)" : ""}${r.bot ? ` <em class="bottag">${IC.bot}Bot</em>` : ""}${r.real && r.lvl ? ` <em class="lvtag">${esc(r.lvl)}</em>` : ""}</span><span class="x num">${r.xp} XP</span><i class="lane" style="--x:${(r.xp / Math.max(1, ...rows.map(z => z.xp))).toFixed(3)}">${F.shipSvg(r.me ? 2 : 1, 34, r.color)}</i></div>`
        )
        .join("")}</div>
      <div class="spread small"><span class="mute">${realN ? `${realN} echte Mitspieler · ` : ""}${esc(st)}</span>${L.enabled() ? `<button class="link" id="lgRef">${IC.sync} Aktualisieren</button>` : `<button class="link" id="lgSet">Liga einrichten</button>`}</div>
      <button class="link" id="lgHow">${IC.bulb} So funktioniert die Liga</button></section>
      <section class="card"><div class="spread"><h3>${IC.swords} Tagesduell</h3><span class="lbl">${F.today().split("-").reverse().join(".")}</span></div>
        ${duel.length ? `<div class="ranks">${duel.map((r, i) => `<div class="rank ${r.me ? "me" : ""} ${r.bot ? "bot" : ""}"><span class="p">${i + 1}</span>${F.avatar(r.name, r.color, "sm", r.av)}<span class="rn">${esc(r.name)}${r.bot ? ` <em class="bottag">${IC.bot}Bot</em>` : ""}</span><span class="x num">${r.score} P · ${Math.round(r.ms / 1000)} s</span></div>`).join("")}</div>` : '<p class="small mute">Heute hat noch niemand gespielt.</p>'}
        ${duelDone ? "" : '<button class="btn coral wide" id="lgDuel">Jetzt Duell spielen</button>'}</section>
      <button class="card shopcard" id="lgShop"><span class="ic gemic">${IC.gem}</span><span><b>Shop · ${S.gems || 0} Kristalle</b><span class="small mute">Serienschutz und Rahmen für dein Gesicht</span></span>${IC.arrow}</button>
      ${L.enabled() ? `<section class="card"><h3>Freunde einladen</h3><p class="small mute">Wer den Link öffnet, landet in deiner Liga „${esc(F.ligaCfg().code)}“ und kann ein eigenes Profil anlegen.</p><button class="btn ghost wide" id="lgInv">${IC.share} Einladungslink teilen</button></section>` : ""}
      <section class="card"><h3>Rekorde</h3><div class="stat3"><div class="stat"><b>${S.streak.best}</b><span>längste Serie</span></div><div class="stat"><b>${S.records.weekWins}</b><span>Wochensiege</span></div><div class="stat"><b>${S.records.blitz}</b><span>Blitzrunde</span></div>
        <div class="stat"><b>${S.records.weekBest}</b><span>beste Woche</span></div><div class="stat"><b>${S.records.duelBest}</b><span>bestes Duell</span></div><div class="stat"><b>${S.records.combo}</b><span>beste Serie</span></div></div></section>
      <section class="card"><div class="spread"><h3>Abzeichen</h3><span class="lbl">${F.BADGES.filter(b => S.badges[b[0]]).length}/${F.BADGES.length}</span></div><div class="badges">${F.BADGES.map(([id, sym, n, d]) => `<div class="bdg ${S.badges[id] ? "got" : ""}"><i>${esc(sym)}</i><b>${esc(n)}</b><span>${esc(d)}</span></div>`).join("")}</div></section>
      ${S.league.hist.length ? `<section class="card"><h3>Letzte Wochen</h3><div class="list">${S.league.hist.map(h => `<div class="li"><span>${esc(h.week)} · ${esc(F.TIERS[h.tier][0])}</span><span class="num">Platz ${h.rank}</span><span class="sub">${h.xp} XP</span></div>`).join("")}</div></section>` : ""}`;
    const rf = $("#lgRef");
    if (rf)
      rf.onclick = async () => {
        rf.disabled = true;
        await L.push(true);
        await L.refresh();
        F.render();
      };
    const ls = $("#lgSet");
    if (ls)
      ls.onclick = () => {
        F.setTab("profil");
        setTimeout(() => {
          const el = $("#ligaSec");
          el && el.scrollIntoView({ behavior: "smooth" });
        }, 100);
      };
    $("#lgHow").onclick = ligaHelp;
    const dg = $("#lgDuel");
    if (dg) dg.onclick = F.startDuel;
    $("#lgShop").onclick = shopSheet;
    const inv = $("#lgInv");
    if (inv)
      inv.onclick = async () => {
        const link = L.inviteLink();
        const text = `Lern mit mir ${F.L.name} in Fluenta und tritt in unserer Liga an: ${link}`;
        try {
          if (navigator.share) {
            await navigator.share({ title: "Fluenta", text, url: link });
            return;
          }
        } catch (e) {
          return;
        }
        try {
          await navigator.clipboard.writeText(link);
          F.toast("Link kopiert");
        } catch (e) {
          F.sheet(
            `<h2>Einladungslink</h2><textarea readonly>${esc(link)}</textarea><button class="btn wide" data-close>Fertig</button>`
          );
        }
      };
    if (L.enabled() && Date.now() - (L.board().at || 0) > 60000)
      L.refresh().then(ok => {
        if (ok && TAB === "liga" && $("#lesson").hidden) F.render();
      });
  }

  function ligaHelp() {
    const T = F.TIERS.map(([n, c]) => `<span class="tierchip" style="--c:${c}">${esc(n)}</span>`).join("");
    F.sheet(`<div class="spread"><h2>So funktioniert die Liga</h2>${closeBtn}</div>
      <div class="howlist">
        <div><b>1</b><p><strong>Jede Woche ein neues Rennen.</strong> Montag früh starten alle bei 0 XP. Am Sonntagabend wird abgerechnet.</p></div>
        <div><b>2</b><p><strong>XP sammelst du mit jeder Aufgabe.</strong> Richtig beim ersten Versuch bringt am meisten, Serien in Folge bringen bis zu doppelte XP. Abgeschlossene Lektionen, fehlerfreie Runden und Tagesaufgaben geben Bonus.</p></div>
        <div><b>3</b><p><strong>10 Plätze pro Liga.</strong> Zuerst kommen echte Mitspieler aus deiner Gruppe hinein, freie Plätze füllen Bots.</p></div>
        <div><b>4</b><p><strong>Bots lernen, wenn du lernst.</strong> Sie starten wie du bei 0 und sammeln mit ähnlichem Aufwand XP, je nach Tagesform etwas mehr oder weniger als du. In höheren Ligen sind sie im Schnitt stärker. Wenn du pausierst, pausieren sie auch.</p></div>
        <div><b>5</b><p><strong>Auf- und Abstieg.</strong> Platz 1 bis 3 steigen in die nächste Liga auf, die letzten 3 steigen ab (ab Silber). Aufstieg bringt 30 Kristalle, ein Wochensieg 20.</p></div>
      </div>
      <div class="tiers">${T}</div>
      <p class="small mute">Das Tagesduell ist getrennt: einmal am Tag dieselben 10 Fragen für alle in deiner Liga. Schwerere Fragen geben mehr Punkte, bei Gleichstand zählt die Zeit.</p>
      <button class="btn primary wide" data-close>Alles klar</button>`);
  }

  /* ================= Gesicht & Name bearbeiten ================= */
  F.faceEditor = function (done, withName) {
    const S = F.S;
    const a = Object.assign({}, F.AV_DEFAULT, F.avValid(S.av) ? S.av : {});
    let col = S.color;
    let mood = "happy";
    const row = (lbl, key, list, render) =>
      `<span class="lbl">${lbl}</span><div class="fe-row" data-k="${key}">${list.map((x, i) => render(x, i)).join("")}</div>`;
    const mini = patch => F.face(Object.assign({}, a, patch), col, "calm", 46);
    const gear = (x, i, k) => {
      const off = !F.gearOpen(x, k + i);
      const need = x.need ? `${x.need} ${x.need === 1 ? "Boss" : "Bosse"}` : x.day ? `${x.day} Tage` : x.box ? `${x.box} Kisten` : "Shop";
      return `<button class="fe-opt gear ${(a[k] || 0) === i ? "on" : ""}" ${off ? "disabled" : `data-v="${i}"`} title="${esc(x.n)}${off ? ", ab " + need : ""}">${F.face(a, col, "calm", 46, F.heroX({ av: Object.assign({}, a, { [k]: i }) }))}<small>${off ? `${IC.lock}${need}` : esc(x.n)}</small></button>`;
    };
    const draw = el => {
      el.querySelector("#fePrev").innerHTML = `<span class="fe-stage" style="--c:${col}">${F.figure(a, F.heroX({ av: a }, mood), 176)}</span>`;
      el.querySelector("#feRows").innerHTML =
        row(
          "Vorschläge",
          "preset",
          F.AV_PRESETS,
          (p, i) => `<button class="fe-opt" data-v="${i}">${F.face(p, col, "calm", 46)}</button>`
        ) +
        row(
          "Frisur",
          "h",
          F.AV.styles,
          (n, i) =>
            !F.HERO_STYLES.includes(i) ? "" : `<button class="fe-opt gear ${F.heroStyle(a.h) === i ? "on" : ""}" data-v="${i}" title="${n}">${F.face(Object.assign({}, a, { h: i }), col, "calm", 60)}<small>${esc(n)}</small></button>`
        ) +
        row(
          "Haarfarbe",
          "hc",
          F.AV.hair,
          (c, i) =>
            `<button class="fe-sw ${a.hc === i ? "on" : ""}" data-v="${i}" style="--c:${c}" title="${F.AV.hairN[i]}"></button>`
        ) +
        row(
          "Hautton",
          "s",
          F.AV.skin,
          (c, i) => `<button class="fe-sw ${a.s === i ? "on" : ""}" data-v="${i}" style="--c:${c}"></button>`
        ) +
        row(
          "Augenfarbe",
          "e",
          F.AV.eyes,
          (c, i) => `<button class="fe-sw ${(a.e || 0) === i ? "on" : ""}" data-v="${i}" style="--c:${c}"></button>`
        ) +
        row(
          "Brille",
          "g",
          F.AV.glasses,
          (n, i) =>
            `<button class="fe-opt ${a.g === i ? "on" : ""}" data-v="${i}" title="${n}">${mini({ g: i })}</button>`
        ) +
        row(
          "Bart",
          "b",
          F.AV.beards,
          (n, i) =>
            `<button class="fe-opt ${a.b === i ? "on" : ""}" data-v="${i}" title="${n}">${mini({ b: i })}</button>`
        ) +
        row(
          "Hintergrund",
          "bg",
          F.COLORS,
          c => `<button class="fe-sw ${col === c ? "on" : ""}" data-v="${c}" style="--c:${c}"></button>`
        ) +
        `<p class="small mute">Kleidung gibt es für besiegte Bosse. Hüte und Rahmen auch für Tage in Folge und für Proviantkisten (${F.WEEK_BOX} Lerntage in einer Woche), einige Rahmen im Shop.</p>` +
        row("Kleidung", "o", F.OUTFITS, (x, i) => gear(x, i, "o")) +
        row("Kopfbedeckung", "ht", F.HATS, (x, i) => gear(x, i, "ht")) +
        row("Rahmen", "r", F.FRAMES, (x, i) => gear(x, i, "r"));
    };
    F.sheet(
      `<div class="spread"><h2>${withName ? "Name und Gesicht" : "Dein Gesicht"}</h2>${closeBtn}</div>
      <div class="fe-top"><div id="fePrev"></div><div class="fe-side">${withName ? `<label class="lbl" for="feName">Name (sichtbar in der Liga)</label><input id="feName" maxlength="20" value="${esc(S.name)}" autocomplete="off">` : ""}
      <button class="btn ghost" id="feRnd">${IC.rep} Zufall</button></div></div><div id="feRows" class="fe-rows"></div>
      <button class="btn primary wide" id="feOk">Speichern</button>`,
      el => {
        draw(el);
        el.querySelector("#feRows").onclick = e => {
          const b = e.target.closest("[data-v]");
          if (!b) return;
          const k = b.closest("[data-k]").dataset.k;
          const v = b.dataset.v;
          if (k === "preset") Object.assign(a, F.AV_PRESETS[+v]);
          else if (k === "bg") col = v;
          else a[k] = +v;
          mood = ["happy", "wow", "calm"][Math.floor(Math.random() * 3)];
          const sc = el.querySelector("#feRows").scrollTop;
          draw(el);
          el.querySelector("#feRows").scrollTop = sc;
        };
        el.querySelector("#feRnd").onclick = () => {
          Object.assign(a, F.avFromSeed(F.uid())); // Kleidung bleibt
          col = F.COLORS[Math.floor(Math.random() * F.COLORS.length)];
          draw(el);
        };
        el.querySelector("#feOk").onclick = () => {
          if (withName) {
            const n = el.querySelector("#feName").value.trim().slice(0, 20);
            if (!n) {
              F.toast("Bitte einen Namen eingeben");
              return;
            }
            S.name = n;
          }
          S.av = Object.assign({}, a);
          S.color = col;
          F.save();
          F.closeSheet();
          F.toast("Gespeichert");
          done && done();
        };
      }
    );
  };

  /* PIN-Blatt (E-043): "set" = festlegen/ändern, "connect" = dieses Gerät mit PIN anmelden.
     Lokal ändert sich erst etwas, wenn der Server zugestimmt hat (B-057). */
  F.pinSheet = function (mode, done) {
    const con = mode === "connect";
    F.sheet(
      `<div class="spread"><h2>${con ? "Gerät anmelden" : F.devRec(F.S.id).ok ? "PIN ändern" : "PIN festlegen"}</h2>${closeBtn}</div>
      <p class="small mute">${con ? "Dieses Profil ist in der Liga schon angemeldet. Gib die PIN ein, die du dort festgelegt hast." : "Mit der PIN öffnest du dein Profil auf anderen Geräten. Ohne PIN wird nichts an die Liga übertragen."} Kein Bankschutz, keine wichtige PIN verwenden.</p>
      <label class="lbl" for="pn">PIN (6 Ziffern)</label><input id="pn" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="6 Ziffern">
      <button class="btn primary wide" id="pnGo">${con ? "Anmelden" : "Speichern"}</button><p class="small" id="pnMsg" aria-live="polite"></p>`,
      el => {
        el.querySelector("#pnGo").onclick = async () => {
          const p = el.querySelector("#pn").value.trim();
          const msg = el.querySelector("#pnMsg");
          if (!F.PIN_RE.test(p)) {
            msg.textContent = "Genau 6 Ziffern.";
            return;
          }
          msg.textContent = "Übertrage …";
          try {
            const ph = await F.pinHash(p);
            if (con) await F.League.connect(ph);
            else await F.League.setPin(ph);
            F.closeSheet();
            F.toast(con ? "Gerät angemeldet" : "PIN gespeichert");
            done && done();
          } catch (e) {
            msg.textContent =
              e.code === "LOCKED"
                ? "Zu viele Fehlversuche. Bitte 15 Minuten warten."
                : e.code === "AUTH"
                  ? "PIN falsch."
                  : e.soft
                    ? e.message
                    : "Nicht gespeichert: " + e.message;
          }
        };
      }
    );
  };
  /* Einladungslink (B-053): Liga erst nach Rückfrage übernehmen */
  F.handleInvite = function () {
    const inv = F.League.readInvite();
    if (/#join=/.test(location.hash)) {
      try {
        history.replaceState(null, "", location.pathname + location.search);
      } catch (e) {}
    }
    if (!inv) return false;
    const cur = F.ligaCfg();
    if (cur.url === inv.u && cur.code === inv.g) {
      F.toast(`Du bist schon in der Liga „${inv.g}“`);
      return true;
    }
    const host = inv.u.replace(/^https:\/\/([^/]+).*$/, "$1") + " …" + inv.u.slice(-14);
    F.sheet(
      `<div class="spread"><h2>Liga beitreten?</h2>${closeBtn}</div>
      <p>Einladung in die Liga <b>„${esc(inv.g)}“</b>.</p>
      <p class="small mute">Adresse: ${esc(host)}</p>
      <p class="warn">Dein Spielstand (Fortschritt, Fehlerheft, Lernzeiten) wird an diese Liga gesendet. Tritt nur bei, wenn du den Link von jemandem bekommen hast, den du kennst.</p>
      ${cur.url ? `<p class="warn"><b>Achtung:</b> Das ersetzt deine bisherige Liga „${esc(cur.code)}“.</p>` : ""}
      <button class="btn primary wide" id="invOk">Beitreten</button><button class="btn ghost wide" data-close>Abbrechen</button>`,
      el =>
        (el.querySelector("#invOk").onclick = async () => {
          F.setLigaCfg(inv.u, inv.g);
          F.closeSheet();
          F.toast(`Liga „${inv.g}“ übernommen`);
          if (F.S && F.S.onb) {
            await F.League.refresh();
            if (!(await F.League.push(true)) && (F.League.status === "pin" || F.League.status === "anmelden"))
              F.pinSheet(F.League.status === "anmelden" ? "connect" : "set", () => F.render());
            else if ($("#lesson").hidden) F.render();
          } else if (F.S === null) F.render();
          else if (!F.S.onb) F.renderOnb(); // Einrichtung läuft: PIN-Feld erscheint jetzt
        })
    );
    return true;
  };

  /* ================= Profil ================= */
  function ligaForm() {
    const c = F.ligaCfg();
    return `<label class="lbl" for="lgUrl">Einladungslink oder Liga-Adresse</label><input id="lgUrl" placeholder="Link hier einfügen" value="${esc(c.url)}" autocomplete="off">
      <label class="lbl" for="lgCode">Liga-Code</label><input id="lgCode" placeholder="z. B. familie" value="${esc(c.code)}" autocomplete="off" maxlength="30">
      <button class="btn wide" id="lgSave">Speichern & testen</button><p class="small" id="lgMsg" aria-live="polite"></p>`;
  }
  function mountLigaForm(el, after) {
    el.querySelector("#lgSave").onclick = async () => {
      let url = el.querySelector("#lgUrl").value.trim(),
        code = el.querySelector("#lgCode").value.trim() || "familie";
      // Auf dem iPhone öffnen Links Safari statt der App vom Home-Bildschirm: Einladungslink lässt sich deshalb einfügen (B-094)
      const inv = F.League.readInvite(url);
      if (inv) {
        url = el.querySelector("#lgUrl").value = inv.u;
        code = el.querySelector("#lgCode").value = inv.g;
      }
      const msg = el.querySelector("#lgMsg");
      if (url && !F.League.URL_RE.test(url)) {
        msg.textContent = "Das ist kein gültiger Einladungslink. Eine Liga-Adresse beginnt mit https://script.google.com/macros/s/ und endet mit /exec.";
        return;
      }
      if (url) {
        msg.textContent = "Teste Verbindung …";
        try {
          await F.League.test(url);
        } catch (e) {
          msg.textContent = "Keine Verbindung: " + e.message;
          return;
        }
      }
      F.setLigaCfg(url, code);
      msg.textContent = url ? "Verbunden." : "Gespeichert (nur Bots).";
      if (F.S && F.S.onb && url) {
        await F.League.refresh();
        // Ohne PIN wird nichts übertragen (B-049): erst PIN festlegen
        if (!(await F.League.push(true)) && (F.League.status === "pin" || F.League.status === "anmelden")) {
          F.pinSheet(F.League.status === "anmelden" ? "connect" : "set", after);
          return;
        }
      }
      after && after();
    };
  }
  /* Eigene Texte: offene Aufträge der erreichten Inseln und alles, was schon geschrieben ist (F-092) */
  function writeSheet() {
    const S = F.S;
    const list = F.C.stages.filter(st => F.C.writing[st.id] && F.stageUnlocked(st));
    const row = st => {
      const x = S.texts[st.id];
      return `<button class="li" data-w="${st.id}"><b>${esc(st.title)}</b><span class="small mute">${F.draft(st.id) ? "Entwurf" : x ? "Überarbeiten" : st.id}</span><span class="sub">${esc(x ? x.t : F.C.writing[st.id].t)}</span></button>`;
    };
    const open = list.filter(st => !S.texts[st.id]).slice(-6).reverse(),
      done = list.filter(st => S.texts[st.id]).sort((a, b) => (S.texts[a.id].d < S.texts[b.id].d ? 1 : -1));
    F.sheet(
      `<div class="spread"><h2>Frei schreiben</h2>${closeBtn}</div><p class="small mute">Ein paar Sätze reichen. Danach vergleichst du mit einem Mustertext.</p>${open.length ? `<span class="lbl">Aufträge</span><div class="list">${open.map(row).join("")}</div>` : ""}${done.length ? `<span class="lbl">Deine Texte</span><div class="list">${done.map(row).join("")}</div>` : ""}`,
      el =>
        el.querySelectorAll("[data-w]").forEach(
          b =>
            (b.onclick = () => {
              F.closeSheet();
              F.startWrite(b.dataset.w);
            })
        )
    );
  }
  /* Lernstand: sechs Bereiche auf dem aktuellen Niveau, jeder führt in passende Übungen (F-090) */
  function areaCard() {
    const lv = F.LV[F.S.maxLevel];
    return `<section class="card" id="areas"><h3>Dein ${esc(F.L.name)} auf ${lv}</h3><div class="arealist">${F.areaState(lv)
      .map(a => {
        const talk = a.k === "p";
        const txt = talk ? `${a.c} ${a.c === 1 ? "Satz" : "Sätze"} gesprochen` : a.p === null ? `noch ${10 - a.c} ${a.c === 9 ? "Aufgabe" : "Aufgaben"}` : `${a.p} % · ${a.word}`;
        return `<button class="arow" data-area="${a.k}"><b>${a.n}</b><span class="small mute">${txt}</span>${talk ? "" : `<span class="bar ${a.p >= 80 ? "good" : ""}"><i style="width:${a.p || 0}%"></i></span>`}</button>`;
      })
      .join("")}</div><p class="small mute">Richtig beim ersten Versuch, angezeigt ab 10 Aufgaben, neuere Antworten zählen mehr. Ab 80 % sitzt ein Bereich. Tippen startet passende Übungen. Schreiben heißt hier ganze Sätze, Aussprache und freie Gespräche kann die App nicht bewerten.</p></section>`;
  }
  F.startArea = k =>
    ({
      w: F.startWords,
      g: () => F.startGrammar(),
      h: () => F.startReading(true),
      l: () => F.startReading(),
      s: () => F.startWriting(),
      p: F.startSpeaking
    })[k]();
  /* „Das kannst du“: Ziele der Inseln, abgehakt nach dem Boss */
  function canCard() {
    const lv = F.LV[F.S.maxLevel],
      list = F.stagesOf(lv).filter(st => st.can),
      cur = list.find(st => !F.stageWon(st)),
      n = list.filter(F.stageWon).length;
    if (!list.length) return "";
    return `<section class="card" id="cando"><div class="spread"><h3>Das kannst du auf ${lv}</h3><span class="lbl">${n} von ${list.length}</span></div><ul class="cando">${list
      .map(st => `<li class="${F.stageWon(st) ? "got" : st === cur ? "now" : ""}"><span>${F.stageWon(st) ? IC.check || "✓" : st.id.split(".")[1]}</span><p>${esc(st.can)}${st === cur ? " <em>gerade dran</em>" : ""}</p></li>`)
      .join("")}</ul><p class="small mute">Abgehakt wird, wenn du den Boss der Insel mit 80 % besiegst.</p></section>`;
  }
  function viewProfile(v) {
    const S = F.S;
    const wk = F.weekOf(new Date());
    const vals = wk.days.map(d => Math.round((S.time[d] || 0) / 60)); // Minuten, wie auf der Karte (N2)
    const g = S.goal.minutes;
    const mx = Math.max(g, ...vals);
    const vl = F.learnedCount(),
      vm = F.C.v.filter(x => (S.srs[x.id] || {}).s >= 4).length;
    let ok = 0,
      ko = 0;
    for (const id in S.srs) {
      ok += S.srs[id].ok;
      ko += S.srs[id].ko;
    }
    const acc = ok + ko ? Math.round((ok / (ok + ko)) * 100) : 0;
    const weak = F.C.topics
      .map(t => {
        let o = 0,
          k = 0;
        for (const i of F.itemsOfTopic(t.id)) {
          const r = S.srs[i.id];
          if (r) {
            o += r.ok;
            k += r.ko;
          }
        }
        return { t, q: o + k >= 4 ? k / (o + k) : 0 };
      })
      .filter(x => x.q > 0.25)
      .sort((a, b) => b.q - a.q)
      .slice(0, 4);
    const mins = Math.round(Object.values(S.time).reduce((a, b) => a + b, 0) / 60);
    const lp = F.levelProgress();
    const isles = F.C.stages.filter(F.stageWon).length;
    v.innerHTML = `<section class="card passbook"><div class="spread"><span class="lbl">Seefahrtsbuch</span>${F.logo(30)}</div><button class="profhead" id="prHead" title="Name und Gesicht ändern"><span class="pav">${F.mascot("happy", 76)}<em>${IC.edit}</em></span><div><h1>${esc(S.name)} <span class="editic">${IC.edit}</span></h1><span class="small mute">${esc(F.L.name)} ${F.LV[S.level]} · Liga ${esc(F.TIERS[S.league.tier][0])} · seit ${esc(S.created.split("-").reverse().join("."))}</span></div></button>
      <div class="crew">${F.sceneBg("end:" + F.LV[S.maxLevel], 0)}<span class="scship">${F.shipSvg(S.maxLevel, 118)}</span><span class="actor me">${F.hero("happy", 150)}</span></div><dl class="passrows"><div><dt>Rang</dt><dd>${esc(F.RANKS[S.maxLevel])}</dd></div><div><dt>Schiff</dt><dd>${esc(F.SHIPS[S.maxLevel])}</dd></div><div><dt>Inseln</dt><dd>${isles} von ${F.C.stages.length} befahren</dd></div></dl>
      <div class="stamps">${F.LV.map((l, i) => `<span class="stamp ${F.levelDone(l) ? "got" : ""}" style="--r:${[-8, 5, -3, 9, -6][i]}deg"><b>${l}</b><small>${F.levelDone(l) ? "geschafft" : "offen"}</small></span>`).join("")}</div></section>
      <section class="card lvcard"><div class="spread"><b class="plvbig">Level ${lp.L}</b><span class="small mute num">${lp.cur} / ${lp.need} XP bis Level ${lp.L + 1}</span></div><div class="bar lv"><i style="width:${lp.p}%"></i></div></section>
      <section class="card"><div class="spread"><h3>Diese Woche</h3><span class="lbl">Tagesziel ${g} Minuten</span></div><button class="btn ghost wide" id="prCal">Kalender und Belohnungen</button><div class="bars">${vals.map((x, i) => `<div><i class="${x >= g ? "hit" : ""}" style="height:${Math.max(4, Math.round((x / mx) * 96))}px" title="${x} Minuten"></i><span>${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i]}</span></div>`).join("")}</div></section>
      <section class="card"><h3>Fortschritt</h3><div class="stat3"><div class="stat"><b>${vl}</b><span>Wörter sicher</span></div><div class="stat"><b>${vm}</b><span>gemeistert</span></div><div class="stat"><b>${acc}%</b><span>Trefferquote</span></div>
        <div class="stat"><b>${S.xp.total}</b><span>XP gesamt</span></div><div class="stat"><b>${mins}</b><span>Minuten</span></div><div class="stat"><b>${S.errFixed}</b><span>Fehler behoben</span></div></div>
        ${weak.length ? `<div><span class="lbl">Schwachstellen</span><div class="list">${weak.map(w => `<button class="li" data-t="${w.t.id}"><b>${esc(w.t.title)}</b><span class="num small bad">${Math.round(w.q * 100)} % falsch</span><span class="sub">Tippen für gezieltes Training</span></button>`).join("")}</div></div>` : ""}</section>
      ${areaCard()}${canCard()}
      <section class="card"><h3>Ziele & Rubriken</h3>${caliper(S.level, S.goal.level)}
        <span class="lbl">Ziel-Niveau</span><div class="seg" id="prLv">${F.LV.map((l, i) => `<button class="chip ${S.goal.level === i ? "on" : ""}" data-i="${i}">${l}</button>`).join("")}</div>
        <span class="lbl">Minuten pro Tag</span><div class="seg" id="prMin">${[5, 10, 15, 20].map(m => `<button class="chip ${S.goal.minutes === m ? "on" : ""}" data-m="${m}">${m}</button>`).join("")}</div>
        <span class="lbl">Wofür</span><div class="seg" id="prRub">${Object.entries(F.RUB)
          .map(([k, r]) => `<button class="chip ${F.hasRub(k) ? "on" : ""}" data-k="${k}">${r.n}</button>`)
          .join("")}</div>
        ${planRow("prPlan")}
        ${F.planHtml()}</section>
      <section class="card"><h3>Einstellungen</h3><div class="list">
        <div class="li row"><span>Name und Gesicht</span><button class="link" id="prEdit">${IC.edit} Ändern</button></div>
        <div class="li row"><span>Andere Person auf diesem Gerät</span><button class="link" id="prSwitch">Profil wechseln</button></div>
        <label class="li row"><span>Töne</span><input type="checkbox" id="prSnd" ${S.settings.sound ? "checked" : ""}></label>
        ${F.canBuzz() ? `<label class="li row"><span>Vibration</span><input type="checkbox" id="prVib" ${S.settings.vib === false ? "" : "checked"}></label>` : ""}
        <label class="li row"><span>Lösung automatisch vorlesen</span><input type="checkbox" id="prSay" ${S.settings.say !== false ? "checked" : ""}></label>
        <label class="li row"><span>Sprechtempo</span><select id="prRate">${[
          [0.75, "langsam"],
          [0.95, "normal"],
          [1.1, "schnell"]
        ]
          .map(([r, n]) => `<option value="${r}" ${S.settings.rate == r ? "selected" : ""}>${n}</option>`)
          .join("")}</select></label>
        ${F.League.enabled() ? `<div class="li row"><span>Liga-PIN ${F.devRec(S.id).ok ? "gesetzt" : "nicht gesetzt"}</span><button class="link" id="prPin">${F.devRec(S.id).ok ? "Ändern" : "Festlegen"}</button></div>` : ""}</div></section>
      <section class="card" id="ligaSec"><h3>Online-Spielstand und Liga</h3><p class="small mute">Mit einer Liga lernst du auf mehreren Geräten am selben Spielstand weiter.</p><p class="small mute">Status: ${esc({ aus: "nur Bots", ok: "verbunden", offline: "offline", fehler: "Fehler: " + F.League.lastError, pin: "PIN fehlt – ohne PIN wird nichts übertragen", anmelden: "Dieses Gerät ist noch nicht angemeldet" }[F.League.status] || "")}${S.sync.last ? ` · zuletzt synchronisiert ${new Date(S.sync.last).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}` : ""}</p>${F.League.status === "pin" || F.League.status === "anmelden" ? `<button class="btn primary wide" id="lgPin">${F.League.status === "pin" ? "PIN festlegen" : "Mit PIN anmelden"}</button>` : ""}${ligaForm()}</section>
      ${installed() ? "" : `<button class="card shopcard" id="prInst"><span class="ic gemic">${IC.home}</span><span><b>Als App auf das Handy</b><span class="small mute">In zwei Schritten auf den Home-Bildschirm</span></span>${IC.arrow}</button>`}
      ${S.reports.length ? `<section class="card"><h3>Gemeldete Fehler (${S.reports.length})</h3><p class="small mute">Teile sie, damit sie in der nächsten Version korrigiert werden.</p><div class="row"><button class="btn ghost" id="prShare">${IC.share} Teilen</button><button class="btn ghost" id="prClear">Leeren</button></div></section>` : ""}
      <section class="card"><h3>Daten</h3><p class="small mute">Dein Fortschritt liegt auf diesem Gerät${F.League.enabled() ? " und in der Liga-Tabelle. Andere Geräte mit deinem Profil gleichen sich beim Öffnen ab" : ""}. Zusätzlich kannst du eine Sicherungsdatei speichern.</p>
        <details><summary class="small">Welche Daten werden wo gespeichert?</summary><p class="small mute">Auf dem Gerät: Name, Gesicht, Lernstand, Antworten und deine geschriebenen Texte. ${F.League.enabled() ? "In der Google-Tabelle der Gruppe: Name, Gesicht, XP, der Lernstand und deine Texte, damit du auf einem neuen Handy weitermachen kannst. Die Tabelle gehört der Person, die sie eingerichtet hat." : "Es wird nichts übertragen, solange keine Liga eingerichtet ist."} Sprachaufnahmen werden nie gespeichert oder gesendet. Es gibt keine Werbung und keine Auswertung durch Dritte. Beim Abruf der App sieht GitHub als Anbieter der Seite deine IP-Adresse, bei der Liga Google.</p></details>
        <div class="row"><button class="btn ghost" id="prExp">Sicherung speichern</button><button class="btn ghost" id="prImp">Sicherung laden</button></div>
        <div class="row"><button class="btn ghost" id="prRe">Einstufung wiederholen</button><button class="btn ghost" id="prOut">${IC.logout} Abmelden</button></div>
        <div class="li"><span><b>Inhaltspakete</b><br><span class="small mute">Eigene Pakete (.js oder .json) gelten nur auf diesem Gerät. Für alle: Datei in den Ordner content/${esc(F.L.folder)} legen.</span></span></div>
        <div class="list">${F.customPacks(F.L.code)
          .map(
            p =>
              `<div class="li"><b>${esc(p.title || p.id)}</b><button class="link bad" data-rmpack="${esc(p.id)}">Entfernen</button><span class="sub">${(p.topics || []).length} Themen · ${(p.vocab || []).reduce((a, g) => a + (g.words || []).length, 0)} Wörter · ${(p.dialogs || []).length} Dialoge</span></div>`
          )
          .join("")}</div>
        <button class="btn ghost" id="prPack">${IC.plus} Paket importieren</button>
        <button class="btn ghost bad" id="prDel">Profil auf diesem Gerät löschen</button><p class="small" id="prMsg" aria-live="polite"></p>
        ${F.C.problems.length ? `<details><summary class="small">Inhaltshinweise (${F.C.problems.length})</summary><div class="small mute">${F.C.problems.map(esc).join("<br>")}</div></details>` : ""}
        <p class="small mute">Inhalte: ${F.C.topics.length} Grammatikthemen, ${F.C.items.length} Aufgaben, ${F.C.v.length} Wörter.</p></section>`;
    v.querySelectorAll("[data-t]").forEach(b => (b.onclick = () => F.startPracticeTopic(b.dataset.t)));
    v.querySelectorAll("[data-area]").forEach(b => (b.onclick = () => F.startArea(b.dataset.area)));
    $("#prLv").onclick = e => {
      const b = e.target.closest("[data-i]");
      if (b) {
        S.goal.level = +b.dataset.i;
        F.save();
        F.render();
      }
    };
    $("#prMin").onclick = e => {
      const b = e.target.closest("[data-m]");
      if (b) {
        S.goal.minutes = +b.dataset.m;
        F.save();
        F.render();
      }
    };
    $("#prRub").onclick = e => {
      const b = e.target.closest("[data-k]");
      if (!b) return;
      const k = b.dataset.k;
      const n = F.hasRub(k) ? S.goal.rubrics.filter(x => x !== k) : [...S.goal.rubrics, k];
      if (!n.length) {
        F.toast("Mindestens eine Rubrik");
        return;
      }
      S.goal.rubrics = n;
      F.save();
      F.render();
    };
    $("#prCal").onclick = daySheet;
    $("#prPlan").onclick = () => planSheet();
    $("#prHead").onclick = $("#prEdit").onclick = () =>
      F.faceEditor(() => {
        F.registerProfile();
        F.League.push(true);
        F.render();
      }, true);
    if ($("#prInst")) $("#prInst").onclick = installSheet;
    if ($("#prShare")) {
      $("#prShare").onclick = shareReports;
      $("#prClear").onclick = () => {
        S.reports = [];
        F.save(true);
        F.render();
      };
    }
    $("#prSnd").onchange = e => {
      S.settings.sound = e.target.checked;
      F.save();
    };
    if ($("#prVib"))
      $("#prVib").onchange = e => {
        S.settings.vib = e.target.checked;
        F.buzz("ok");
        F.save();
      };
    $("#prSay").onchange = e => {
      S.settings.say = e.target.checked;
      F.save();
    };
    $("#prRate").onchange = e => {
      S.settings.rate = +e.target.value;
      F.save();
      F.speak("This is the new speed.");
    };
    if ($("#prPin")) $("#prPin").onclick = () => F.pinSheet("set", () => F.render());
    if ($("#lgPin")) $("#lgPin").onclick = () => F.pinSheet(F.League.status === "anmelden" ? "connect" : "set", () => F.render());
    mountLigaForm(v, () => F.render());
    $("#prExp").onclick = async () => {
      const blob = new Blob([JSON.stringify({ app: "fluenta", v: 1, state: S })], { type: "application/json" });
      const how = await F.saveFile(blob, `fluenta-${F.slug(S.name)}-${F.today()}.json`);
      const pm = $("#prMsg");
      if (pm) pm.textContent = how === "geladen" ? "Sicherung gespeichert (Downloads)." : how ? "Sicherung übergeben. Leg sie in „Dateien“ ab, falls noch nicht geschehen." : "Dieses Handy kann aus der App keine Datei sichern.";
    };
    $("#prImp").onclick = () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = ".json,application/json";
      inp.onchange = async () => {
        const msg = await F.importBackup(await inp.files[0].text());
        if (msg) $("#prMsg").textContent = msg;
      };
      inp.click();
    };
    $("#prPack").onclick = () => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = ".js,.json,text/javascript,application/json";
      inp.onchange = async () => {
        try {
          const got = await F.importPackText(await inp.files[0].text(), F.L.code);
          await F.loadContent(F.L.code);
          F.toast(`Paket „${got[0].title || got[0].id}“ importiert`);
          F.render();
        } catch (e) {
          $("#prMsg").textContent = "Import fehlgeschlagen: " + e.message;
        }
      };
      inp.click();
    };
    v.querySelectorAll("[data-rmpack]").forEach(
      b =>
        (b.onclick = async () => {
          F.removeCustomPack(b.dataset.rmpack, F.L.code);
          await F.loadContent(F.L.code);
          F.render();
        })
    );
    $("#prRe").onclick = () => {
      OB = { step: 3 };
      S.onb = false;
      F.renderOnb();
    };
    $("#prSwitch").onclick = profileSwitchSheet;
    $("#prOut").onclick = () => {
      F.League.push(true);
      F.logout();
      F.render();
    };
    $("#prDel").onclick = e => {
      const b = e.currentTarget;
      if (b.dataset.arm !== "1") {
        b.dataset.arm = "1";
        b.textContent = "Wirklich löschen? Nochmal tippen";
        return;
      }
      F.deleteProfile(S.id);
      F.S = null;
      F.render();
    };
  }
})(window.F);
