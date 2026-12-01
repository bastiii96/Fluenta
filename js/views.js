/* Fluenta – Ansichten */
"use strict";
(function (F) {
  const $ = F.$,
    esc = F.esc,
    IC = F.IC;
  let TAB = "lernen";

  F.setTab = function (t) {
    TAB = t;
    try {
      history.replaceState(null, "", "#" + t);
    } catch (e) {}
    F.render();
  };
  function renderTabs() {
    const tabs = [
      ["lernen", "Lernen", IC.path],
      ["ueben", "Üben", IC.dumbbell],
      ["liga", "Liga", IC.trophy],
      ["profil", "Profil", IC.user]
    ];
    const dot = { liga: !F.S.duel[F.today()] };
    $("#tabs").innerHTML =
      `<span class="side-logo">${F.logo(30)}</span><div>${tabs.map(([k, n, ic]) => `<button class="tab ${TAB === k ? "on" : ""}" data-tab="${k}"${TAB === k ? ' aria-current="page"' : ""}>${ic}<span>${n}</span>${dot[k] ? '<i class="tdot" title="Tagesduell offen"></i>' : ""}</button>`).join("")}</div>`;
    $("#tabs").onclick = e => {
      const b = e.target.closest("[data-tab]");
      if (b) F.setTab(b.dataset.tab);
    };
  }
  function renderTop() {
    const s = F.streakNow();
    const [tn, tc] = F.TIERS[F.S.league.tier];
    $("#top").innerHTML = `${F.logo(30)}<div class="pills">
      <span class="pill ${s ? "fire" : "cold"}" title="Tage in Folge">${IC.fire}${s}</span>
      <button class="pill gem" id="topGem" title="Kristalle">${IC.gem}${F.S.gems || 0}</button>
      <button class="avbtn" id="topAv" title="Profil wechseln">${F.avatar(F.S.name, F.S.color, "sm", F.S.av)}<em class="plv">${F.playerLevel()}</em></button></div>`;
    $("#topGem").onclick = shopSheet;
    $("#topAv").onclick = profileSwitchSheet;
  }
  F.render = function () {
    if (!F.S) return renderPicker();
    if (!F.S.onb) return F.renderOnb();
    $("#top").hidden = false;
    $("#tabs").hidden = false;
    renderTop();
    renderTabs();
    const v = $("#view");
    v.classList.remove("view-enter");
    void v.offsetWidth;
    v.classList.add("view-enter");
    (({ lernen: viewLearn, ueben: viewPractice, liga: viewLeague, profil: viewProfile })[TAB] || viewLearn)(v);
    window.scrollTo(0, 0);
  };

  /* ---------- Sheet (Dialog von unten / mittig am PC) ----------
     Fokus wandert in den Dialog und beim Schließen zurück. Hintergrund ist inert (nicht klick- und tabbar).
     Schließen: X, Klick daneben oder Esc. */
  let sheetReturn = null;
  F.sheet = function (html, onMount) {
    const s = $("#sheet");
    if (s.hidden) sheetReturn = document.activeElement;
    s.innerHTML = `<div role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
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
      <div class="list">${F.SHOP.map(it => `<div class="li shop"><span><b>${esc(it.n)}</b><span class="sub">${esc(it.d)}</span></span><button class="btn ${(S.gems || 0) >= it.price && it.ok(S) ? "primary" : "ghost"}" data-buy="${it.id}" ${it.ok(S) ? "" : "disabled"}>${IC.gem}${it.price}</button></div>`).join("")}</div>
      <p class="small mute">Kristalle bekommst du für Lektionen, fehlerfreie Runden, Tagesaufgaben, das Tagesduell, Level-ups, Wochensiege und Aufstiege. Echtes Geld gibt es hier nicht.</p>`,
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
    $("#top").hidden = true;
    $("#tabs").hidden = true;
    const v = $("#view");
    const list = F.profiles();
    v.innerHTML = `<div class="onb picker">${F.mascot("happy", 88)}<h1>Willkommen bei <span class="brandtxt">Fluenta</span></h1>
      <p class="mute">Sprachen lernen, verstehen warum, und gegen Familie und Freunde antreten.</p>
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
      `<div class="spread"><h2>Welches Profil?</h2>${closeBtn}</div><div class="plist">${pl.map(p => `<button class="prow" data-id="${esc(p.id)}">${F.avatar(p.name, p.color, "", F.parseAv(p.av) || p.id)}<b>${esc(p.name)}</b><span class="small mute">${esc(p.lvl || "")}</span></button>`).join("") || '<p class="mute">Noch niemand in dieser Liga.</p>'}</div>
      <div id="pinBox" hidden><label class="lbl" for="pinIn">PIN des Profils</label><input id="pinIn" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="4–6 Ziffern"><button class="btn primary wide" id="pinGo">Laden</button><p class="small" id="pinMsg"></p></div>`,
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
          if (!id || pin.length < 4) {
            msg.textContent = "Profil wählen und PIN eingeben.";
            return;
          }
          msg.textContent = "Lade …";
          try {
            const ph = await F.pinHash(pin, id);
            const known = F.profiles().some(p => p.id === id);
            let got;
            try {
              got = await F.League.login(id, ph); // E-043: PIN nur zum Anmelden, dieses Gerät bekommt einen eigenen Schlüssel
            } catch (e) {
              if (!known) F.dropDevice(id); // keinen Geräteschlüssel für ein fremdes Profil liegen lassen
              throw e;
            }
            const st = got.state;
            if (!st) throw new Error("Kein Spielstand gefunden");
            const bad = F.checkState(st);
            if (bad) throw new Error("Spielstand beschädigt (" + bad + ")");
            st.id = id;
            F.confirmLoad(st, "Aus der Liga", () => {
              F.adoptState(st); // bewusst übernehmen, Revision des Geräts als Basis (B-003)
              F.S.pinSet = true;
              F.S.sync.srvRev = got.srvRev;
              F.registerProfile();
              F.closeSheet();
              F.toast("Profil geladen");
              F.afterLogin();
            });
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
    const steps = `<div class="steps">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= st ? "on" : ""}"></i>`).join("")}</div>`;
    const liga = F.League.enabled();
    if (st === 0) {
      if (!F.avValid(S.av)) S.av = Object.assign({}, F.AV_PRESETS[Math.floor(Math.random() * F.AV_PRESETS.length)]);
      v.innerHTML = `<div class="onb">${steps}<div class="row">${F.mascot("happy", 64)}<div><span class="lbl">Schritt 1 von 5 · Profil</span><h1>Hallo! Wie heißt du?</h1></div></div>
        <div class="card"><label class="lbl" for="obName">Name (sichtbar in der Liga)</label><input id="obName" maxlength="20" placeholder="z. B. Alex" value="${esc(S.name)}" autocomplete="off">
        ${F.LANGS.length > 1 ? `<span class="lbl">Welche Sprache lernst du?</span><div class="seg" id="obLang">${F.LANGS.map(l => `<button class="chip ${S.lang === l.code ? "on" : ""}" data-l="${F.esc(l.code)}">${F.esc(l.name)}</button>`).join("")}</div>` : ""}
        <span class="lbl">Dein Gesicht</span><div class="obface"><button class="obav" id="obAv" aria-label="Gesicht anpassen">${F.face(S.av, S.color, "happy", 76)}<em>${IC.edit}</em></button><span class="small mute">Tippe zum Anpassen: Frisur, Haarfarbe, Hautton, Brille, Bart und Hintergrund. Das Gesicht sehen deine Mitspieler in der Liga.</span></div>
        ${liga ? `<label class="lbl" for="obPin">PIN (4–6 Ziffern)</label><input id="obPin" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="Damit öffnest du dein Profil auf anderen Geräten"><p class="small mute">Kein Bankschutz, nur gegen versehentliches Überschreiben. Keine wichtige PIN verwenden.</p>` : ""}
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
          if (!/^\d{4,6}$/.test(p)) {
            F.toast("PIN: 4 bis 6 Ziffern");
            return;
          }
          F.setPendingPin(S.id, await F.pinHash(p, S.id)); // geht beim ersten Push an die Liga, nie in den Spielstand (B-046)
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
      setTimeout(() => $("#obName") && $("#obName").focus(), 50);
      return;
    }
    if (st === 1) {
      v.innerHTML = `<div class="onb">${steps}<span class="lbl">Schritt 2 von 5 · Wofür?</span><h1>Wofür brauchst du ${F.L.name}?</h1>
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
      v.innerHTML = `<div class="onb">${steps}<span class="lbl">Schritt 3 von 5 · Ziel</span><h1>Wohin willst du?</h1>
        <div class="card"><b>Ziel-Niveau</b><div class="seg" id="obLv">${F.LV.map((l, i) => `<button class="chip ${g.level === i ? "on" : ""}" data-i="${i}">${l} <small>${F.LVN[l]}</small></button>`).join("")}</div>
        <p class="small mute">A2: einfache Alltagssituationen. B1: Reisen, Alltag, einfache Gespräche im Job sicher. B2: Meetings, Mails und Diskussionen ohne Hilfe. C1: nahezu mühelos, auch fachlich.</p></div>
        <div class="card"><b>Zeit pro Tag</b><div class="seg" id="obMin">${[5, 10, 15, 20, 30].map(m => `<button class="chip ${g.minutes === m ? "on" : ""}" data-m="${m}">${m} Min</button>`).join("")}</div><p class="small mute">Daraus ergibt sich dein Tagesziel (${F.goalXP()} XP). Jederzeit änderbar.</p></div>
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
      v.innerHTML = `<div class="onb">${steps}<span class="lbl">Schritt 4 von 5 · Einstufung</span><h1>Wo stehst du gerade?</h1>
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
      v.innerHTML = `<div class="onb">${steps}<div class="row">${F.mascot("wow", 64)}<div><span class="lbl">Schritt 5 von 5 · Ergebnis</span><h1>${passed < 0 ? "Start bei A1" : `Dein Niveau: ${solidTxt}`}</h1></div></div>
        <div class="card">${caliper(Math.max(0, p.start), S.goal.level)}<p>${passed < 0 ? "Du startest beim Einstieg. Wenn du schon etwas kannst, gehen die ersten Lektionen schnell." : `Die Aufgaben auf ${solidTxt} hast du sicher gelöst${passed < 4 ? `, auf ${F.LV[passed + 1]} noch nicht` : ""}. Du startest auf <b>${F.LV[p.start]}</b>, Stufe ${F.LV[p.start]}.1. Alles darunter ist freigeschaltet. Den Wortschatz darunter prüfst du nebenbei mit dem <b>Wortschatz-Check</b> (Üben), damit keine Lücken bleiben.`}</p>
        ${p.total ? `<p class="small mute">${p.correct} von ${p.total} richtig. Der Test ist eine Schätzung, kein Zertifikat. Zu leicht? Im Lernpfad kannst du jeden Boss und den Endboss direkt herausfordern.</p>` : ""}</div>
        ${F.planHtml()}<button class="btn primary wide" id="obGo">Los geht's ${IC.arrow}</button></div>`;
      $("#obGo").onclick = () => {
        S.onb = true;
        F.migrate();
        F.League.rollover();
        F.registerProfile();
        F.League.push(true);
        TAB = "lernen";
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
    return `<div class="card flat"><span class="lbl">Plan ${from || "Start"} → ${to}</span><p>Richtwert: ca. <b>${lo2}–${hi} Lernstunden</b>. Bei ${S.goal.minutes} Minuten pro Tag grob <b>${wk(lo2)}–${wk(hi)} Wochen</b>.</p>${dateTxt}
      <p class="small mute">Grundlage: Richtwerte von Cambridge English für angeleitetes Lernen. Die App trainiert Wortschatz, Grammatik, Lesen und Hören. Freies Sprechen und Schreiben solltest du zusätzlich üben (Serien im Original, Gespräche, Tandem).</p></div>`;
  };

  /* ================= Lernen ================= */
  const KIC = { g: IC.book, v: IC.cards, r: IC.chat };
  function stepHero(ns) {
    const S = F.S;
    const due = F.dueList().length;
    if (!ns)
      return `<section class="hero"><div class="hero-txt"><span class="lbl">Alles geschafft</span><h2>Du hast den Lernpfad durch!</h2><p>Wiederhole, übe frei oder fordere Freunde heraus.</p></div></section>`;
    if (ns.kind === "boss") {
      const st = ns.stage;
      return `<section class="hero boss"><div class="hero-txt"><span class="lbl">Stufe ${st.id} · Boss-Kampf</span><h2>${esc(F.bossName(st))} wartet</h2><p>Alle Einheiten von „${esc(st.title)}“ geschafft. Besiege den Boss mit 80 %, dann öffnet sich die nächste Stufe.</p>
        <button class="btn sun" id="goNext">${IC.swords} Kampf starten</button></div><div class="hero-m">${F.bossFace(st.id, st.lv, "grim", 96)}</div></section>`;
    }
    if (ns.kind === "endboss") {
      const lv = ns.lv;
      return `<section class="hero boss end"><div class="hero-txt"><span class="lbl">Niveau ${lv} · Endboss</span><h2>${esc(F.endName(lv))}</h2><p>Der letzte Kampf auf ${lv}. Gewinnst du, steigst du auf ${F.LV[F.LV.indexOf(lv) + 1] || "Meisterstatus"} auf.</p>
        <button class="btn sun" id="goNext">${IC.swords} Endboss herausfordern</button></div><div class="hero-m">${F.bossFace("end:" + lv, lv, "grim", 100, true)}</div></section>`;
    }
    const u = ns.unit;
    const st = ns.stage;
    const us = F.uState(u.key);
    const i = st.units.indexOf(u);
    const extra =
      u.kind === "v"
        ? (() => {
            const w = F.wordsOfUnit(u);
            const n = w.filter(x => S.srs[x.id]).length;
            return n && n < w.length ? `${n}/${w.length} Wörter` : `${w.length} Wörter`;
          })()
        : u.kind === "r"
          ? "Text + Dialoge"
          : "ca. 5 Min";
    return `<section class="hero"><div class="hero-txt"><span class="lbl">${ns.deepen ? "Vertiefen" : "Weiter geht's"} · Stufe ${st.id} · ${i + 1}/${st.units.length}</span><h2>${esc(u.title)}</h2><p>${esc(u.kind === "g" ? u.sub : u.kind === "v" ? "Neue Wörter erst erkennen, dann selbst schreiben." : "Einen kurzen Text verstehen und passend antworten.")}</p>
      <div class="meta"><span class="kchip">${KIC[u.kind]}${u.kn}</span><span>${F.stars(us.st)}</span><span>${extra}</span>${due ? `<span>+ ${due} fällig</span>` : ""}</div>
      <button class="btn sun" id="goNext">${us.st ? "Weiter üben" : "Starten"} ${IC.arrow}</button></div><div class="hero-m">${F.mascot("happy", 92)}</div></section>`;
  }
  function stageHtml(st, open, nextKey) {
    const S = F.S;
    const unl = F.stageUnlocked(st);
    const won = F.stageWon(st);
    const pr = F.stageProgress(st);
    const ready = F.bossReady(st);
    const extras = st.extra.filter(u => F.hasRub(u.rub));
    const fail = S.bossFail[st.id] || [];
    const nodes =
      st.units
        .map((u, i) => {
          const us = F.uState(u.key);
          const op = F.unitOpen(u);
          const cls = !op ? "locked" : us.st >= 3 ? "done" : us.st ? "part" : "open";
          return `<button class="node ${cls} ${u.key === nextKey ? "next" : ""}" data-u="${esc(u.key)}" style="--off:${[0, 1, 2, 1][i % 4]}"><span class="dot">${!op ? IC.lock : KIC[u.kind]}</span><span class="nt"><small>${u.kn}${fail.includes(u.key) ? ' · <em class="warnc">nochmal üben</em>' : ""}</small><b>${esc(u.title)}</b><span>${F.stars(us.st)}${u.kind === "v" ? ` · ${F.wordsOfUnit(u).filter(w => S.srs[w.id]).length}/${F.wordsOfUnit(u).length} Wörter` : us.best ? ` · ${us.best} %` : ""}</span></span></button>`;
        })
        .join("") +
      extras
        .map(u => {
          const us = F.uState(u.key);
          return `<button class="node extra ${us.st ? "part" : "open"}" data-u="${esc(u.key)}" style="--off:1"><span class="dot">${KIC[u.kind]}</span><span class="nt"><small>Extra · ${u.kn}</small><b>${esc(u.title)}</b><span>${F.stars(us.st)}</span></span></button>`;
        })
        .join("") +
      `<button class="node bossnode ${won ? "won" : ready ? "ready" : "wait"}" data-boss="${esc(st.id)}"><span class="dot big">${F.bossFace(st.id, st.lv, won ? "sad" : "grim", 58)}</span><span class="nt"><small>Boss-Kampf</small><b>${esc(F.bossName(st))}</b><span>${won ? (S.boss[st.id] === "frei" ? "freigeschaltet" : "besiegt ✓") : ready ? "bereit, 80 % zum Sieg" : `erst alle ${pr.n} Einheiten mit Stern`}</span></span></button>`;
    return `<section class="stage ${won ? "won" : ""} ${unl ? "" : "lockd"}" data-st="${esc(st.id)}">
      <button class="stage-h" data-tog="${esc(st.id)}"><span class="stnum">${won ? IC.ok : unl ? esc(st.id.split(".")[1]) : IC.lock}</span><span class="sth"><small>Stufe ${esc(st.id)}</small><b>${esc(st.title)}</b></span><span class="stp num">${pr.d}/${pr.n}</span></button>
      <div class="bar thin ${won ? "good" : ""}"><i style="width:${Math.round(pr.p * 100)}%"></i></div>
      ${open ? `<p class="can">${esc(st.can)}</p>${unl ? `<div class="path">${nodes}</div>` : `<p class="small mute center">Besiege den Boss der vorherigen Stufe, um diese Stufe zu öffnen.</p>`}` : ""}
    </section>`;
  }
  let OPENST = {};
  function viewLearn(v) {
    const S = F.S;
    const vl = F.clamp(S.viewLevel ?? S.maxLevel, 0, 4);
    const lv = F.LV[vl];
    const ns = F.nextStep();
    const x = F.xpToday(),
      g = F.goalXP(),
      p = Math.min(100, Math.round((x / g) * 100));
    const d = F.dayRec();
    const due = F.dueList().length;
    const qs = F.questsToday();
    const qd = qs.filter(q => d.done.includes(q.id) || q.v(d) >= q.goal()).length;
    const sts = F.stagesOf(lv);
    const cur = ns && ns.stage ? ns.stage.id : null;
    const locked = vl > S.maxLevel;
    v.innerHTML = `
      ${S.league.msg ? `<div class="card banner"><b>Wochenabschluss</b><p>${esc(S.league.msg)}</p><button class="link" id="msgOk">OK</button></div>` : ""}
      ${stepHero(ns)}
      ${S.level > 0 && F.checkPool().length >= 12 ? `<section class="card flat checkcard"><div class="spread"><div><b>Wortschatz-Lücken prüfen</b><p class="small mute">${F.checkPool().length} Wörter unter ${F.LV[S.level]} hast du in Fluenta noch nicht gehabt. 12 pro Runde, was sitzt, ist sofort erledigt.</p></div><button class="btn ghost" id="goCheck">Prüfen</button></div></section>` : ""}
      <section class="card daily"><div class="ring sm ${p >= 100 ? "done" : ""}" style="--p:${p}"><div>${p}%</div></div>
        <div class="dtxt"><b>Tagesziel</b><span class="small mute num">${x} / ${g} XP</span></div>
        <button class="dchip" id="goQuests">${IC.trophy}<span>${qd}/${qs.length}</span></button>
        <button class="dchip ${due ? "hot" : ""}" id="goRev" ${due ? "" : "disabled"}>${IC.rep}<span>${due}</span></button></section>
      <section class="pathsec"><div class="spread"><h2>Lernpfad</h2><button class="link" id="pathHelp">${IC.bulb} So funktioniert's</button></div>
        <div class="lvtabs" id="lvTabs">${F.LV.map((l, i) => {
          const pc = Math.round(F.levelProgress2(l) * 100);
          return `<button class="lvt ${i === vl ? "on" : ""} ${i > S.maxLevel ? "lock" : ""} ${F.levelDone(l) ? "fin" : ""}" data-i="${i}" style="--p:${i > S.maxLevel ? 0 : pc}"><b>${i > S.maxLevel ? IC.lock : ""}${l}</b><small>${i > S.maxLevel ? "gesperrt" : F.levelDone(l) ? "fertig" : pc + " %"}</small></button>`;
        }).join("")}</div>
        <div class="lvhead"><b>${lv} · ${F.LVN[lv]}</b><span class="small mute">${sts.length} Stufen · ${sts.reduce((a, s2) => a + s2.units.length, 0)} Einheiten</span></div>
        ${
          locked
            ? `<div class="card flat"><b>${lv} ist noch gesperrt</b><p class="small mute">Erst ${F.LV[S.maxLevel]} abschließen: alle Stufen-Bosse und den Endboss besiegen.</p><button class="link" id="lvSkip">${lv === F.LV[S.maxLevel + 1] ? `Du kannst ${F.LV[S.maxLevel]} schon? Endboss direkt herausfordern` : ""}</button></div>`
            : sts
                .map(st =>
                  stageHtml(
                    st,
                    OPENST[st.id] ?? (st.id === cur || (!cur && F.stageUnlocked(st) && !F.stageWon(st))),
                    ns && ns.kind === "unit" ? ns.unit.key : null
                  )
                )
                .join("")
        }
        ${!locked ? `<button class="endcard ${S.endboss[lv] ? "won" : F.endbossReady(lv) ? "ready" : ""}" id="goEnd"><span>${F.bossFace("end:" + lv, lv, S.endboss[lv] ? "sad" : "grim", 56, true)}</span><span><small>Endboss ${lv}</small><b>${esc(F.endName(lv))}</b><span class="small">${S.endboss[lv] ? (S.endboss[lv] === "frei" ? "freigeschaltet" : "besiegt ✓ · nochmal antreten?") : F.endbossReady(lv) ? "bereit! 24 Fragen, 80 % zum Aufstieg" : "nach allen Stufen-Bossen"}</span></span>${IC.swords}</button>` : ""}
      </section>`;
    const gn = $("#goNext");
    if (gn && ns)
      gn.onclick = () =>
        ns.kind === "boss"
          ? F.startBoss(ns.stage.id)
          : ns.kind === "endboss"
            ? F.startEndboss(ns.lv)
            : F.startUnit(ns.unit);
    $("#goRev").onclick = F.startReview;
    $("#goQuests").onclick = questSheet;
    const gc = $("#goCheck");
    if (gc) gc.onclick = F.startVocabCheck;
    $("#pathHelp").onclick = pathHelp;
    const mo = $("#msgOk");
    if (mo)
      mo.onclick = () => {
        S.league.msg = "";
        F.save();
        F.render();
      };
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
        if (F.endbossReady(lv) || S.endboss[lv]) return F.startEndboss(lv);
        if (vl === S.maxLevel)
          F.sheet(
            `<div class="spread"><span class="lbl">Endboss ${lv}</span>${closeBtn}</div><div class="center">${F.bossFace("end:" + lv, lv, "grim", 96, true)}</div><h2 class="center">${esc(F.endName(lv))}</h2><p>Der Endboss prüft alles aus ${lv}: 24 Fragen, 80 % zum Sieg. Normalerweise trittst du an, wenn alle Stufen-Bosse besiegt sind.</p><p class="small mute">Wenn du ${lv} schon sicher kannst, darfst du ihn direkt herausfordern. Gewinnst du, ist ${lv} komplett abgeschlossen.</p><button class="btn coral wide" id="eDirect">${IC.swords} Direkt herausfordern</button><button class="btn ghost wide" data-close>Lieber erst lernen</button>`,
            el => {
              el.querySelector("#eDirect").onclick = () => {
                F.closeSheet();
                F.startEndboss(lv, true);
              };
            }
          );
      };
    v.querySelectorAll("[data-tog]").forEach(
      b =>
        (b.onclick = () => {
          const id = b.dataset.tog;
          const st = F.stageById(id);
          const isOpen = !!v.querySelector(`[data-st="${id}"] .can`);
          OPENST[id] = !isOpen;
          F.render();
          setTimeout(() => {
            const el = $(`[data-st="${id}"]`);
            el && el.scrollIntoView({ block: "start", behavior: "smooth" });
          }, 30);
        })
    );
    v.querySelectorAll("[data-u]").forEach(b => (b.onclick = () => unitSheet(F.C.units[b.dataset.u])));
    v.querySelectorAll("[data-boss]").forEach(b => (b.onclick = () => bossSheet(F.stageById(b.dataset.boss))));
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
      body = `<p class="small mute">Erst ein kurzer Text mit ${r.qs.length} Fragen, dann Dialoge auf Niveau ${u.lv}: Welche Antwort passt am besten?</p>`;
    }
    F.sheet(
      `<div class="spread"><span class="lbl">Stufe ${esc(st.id)} · ${u.kn}${u.optional ? " · Extra" : ""}</span>${closeBtn}</div><h2>${esc(u.title)}</h2><div class="row">${F.stars(us.st)}<span class="small mute">${us.st >= 3 ? "gemeistert" : us.st ? "weiter üben für mehr Sterne" : "Ab 70 % beim ersten Versuch gibt es einen Stern"}</span></div>
      ${body}<button class="btn primary wide" id="shStart">${us.st ? "Nochmal üben" : "Starten"}</button>${u.kind === "g" ? '<button class="btn ghost wide" id="shPrac">Nur Aufgaben zu diesem Thema</button>' : ""}`,
      el => {
        el.querySelector("#shStart").onclick = () => {
          F.closeSheet();
          F.startUnit(u);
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
      `<div class="spread"><span class="lbl">Stufe ${esc(st.id)} · Boss-Kampf</span>${closeBtn}</div><div class="center">${F.bossFace(st.id, st.lv, won ? "sad" : "grim", 96)}</div><h2 class="center">${esc(F.bossName(st))}</h2>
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
            F.startBoss(st.id);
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
  function questSheet() {
    const d = F.dayRec();
    F.sheet(`<div class="spread"><h2>Tagesaufgaben</h2>${closeBtn}</div><div class="quests">${F.questsToday()
      .map(q => {
        const val = Math.min(q.goal(), q.v(d)),
          dn = d.done.includes(q.id) || val >= q.goal();
        return `<div class="quest"><span class="small">${esc(q.t())}</span><span class="small num ${dn ? "check" : ""}">${dn ? IC.ok : val + "/" + q.goal()}</span><div class="bar ${dn ? "good" : ""}"><i style="width:${Math.round((val / q.goal()) * 100)}%"></i></div></div>`;
      })
      .join("")}</div>
      <p class="small mute">Jede erledigte Aufgabe: +15 XP und 10 Kristalle. Serie: ${F.streakNow()} ${F.streakNow() === 1 ? "Tag" : "Tage"} · Serienschutz ${F.S.streak.freezes}.</p><button class="btn wide" data-close>OK</button>`);
  }
  function pathHelp() {
    F.sheet(`<div class="spread"><h2>So funktioniert der Lernpfad</h2>${closeBtn}</div>
      <div class="howlist">
        <div><b>1</b><p><strong>5 Niveaus, je 3 Stufen.</strong> A1 bis C1 nach dem Europäischen Referenzrahmen. Jede Stufe hat ein klares Ziel („Ich kann …“) und 5 bis 10 Einheiten.</p></div>
        <div><b>2</b><p><strong>Drei Arten von Einheiten.</strong> ${IC.book} Grammatik mit Erklärung, ${IC.cards} Wortschatz (erst erkennen, dann schreiben), ${IC.chat} Lesen & Dialoge. Ab 70 % gibt es einen Stern, der die nächste Einheit öffnet.</p></div>
        <div><b>3</b><p><strong>Boss am Ende jeder Stufe.</strong> Er fragt alles aus der Stufe ab, ohne zweiten Versuch. 80 % besiegen ihn und öffnen die nächste Stufe.</p></div>
        <div><b>4</b><p><strong>Endboss am Ende des Niveaus.</strong> 24 Fragen aus allen Stufen. Erst wer ihn besiegt, steigt ins nächste Niveau auf.</p></div>
        <div><b>5</b><p><strong>Schon fit?</strong> Jeden Boss darfst du direkt herausfordern. Gewinnst du, gilt die Stufe bzw. das Niveau als geschafft.</p></div>
      </div>
      <details class="why-sci"><summary>Warum so? Die Lernmethoden dahinter</summary><div class="small">
        <p><b>Abrufen statt Wiederlesen:</b> Du beantwortest fast nur Fragen und schreibst selbst. Selbsttests gehören zu den am besten belegten Lerntechniken (Dunlosky u. a. 2013).</p>
        <p><b>Verteiltes Wiederholen:</b> Gelerntes kommt nach 1, 3, 7, 16, 35 und 75 Tagen zurück. Stern 2 und 3 gibt es nur an späteren Tagen (Dunlosky u. a. 2013).</p>
        <p><b>Mischen:</b> Lektionen und Bosse mischen Themen und Aufgabentypen, damit du lernst, die richtige Regel selbst zu erkennen.</p>
        <p><b>Erst beherrschen, dann weiter (Mastery Learning):</b> Die nächste Stufe öffnet sich erst ab 80 % im Boss (Bloom 1968; Meta-Analyse Kulik u. a. 1990).</p>
        <p><b>Grammatik ausdrücklich erklären:</b> Regel mit Beispielen vor dem Üben wirkt bei Erwachsenen besser als reines Nachahmen (Norris & Ortega 2000).</p>
        <p><b>Sofortiges, erklärendes Feedback:</b> Jeder Fehler wird begründet und später wiederholt (Lyster & Saito 2010).</p>
        <p><b>Stufen nach GER:</b> Inhalte je Niveau orientieren sich am Europäischen Referenzrahmen und am Core Inventory von British Council und EAQUALS.</p>
        <p class="mute">Was eine App nicht ersetzt: freies Sprechen mit echten Menschen und viel Hören und Lesen im Alltag.</p></div></details>
      <p class="small mute">Fehler landen im Fehlerheft und verschwinden erst, wenn du sie zweimal richtig hast.</p><button class="btn primary wide" data-close>Alles klar</button>`);
  }

  /* ================= Üben ================= */
  function viewPractice(v) {
    const S = F.S;
    const due = F.dueList().length;
    const ne = Object.keys(S.err).filter(F.find).length;
    v.innerHTML = `<h1>Üben</h1><div class="grid2">
      <button class="tile hot" id="pRev"><span class="ic">${IC.rep}</span><b>Wiederholung</b><span>${due ? due + " Karten fällig" : "Schwache Karten auffrischen"}</span>${due ? `<span class="badge-n">${due}</span>` : ""}</button>
      <button class="tile coral" id="pErr"><span class="ic">${IC.err}</span><b>Fehlerheft</b><span>${ne ? `${ne} offen · je 2× richtig = erledigt` : "Leer. Sehr gut."}</span></button>
      ${S.level > 0 ? `<button class="tile" id="pCheck"><span class="ic">${IC.bulb}</span><b>Wortschatz-Check</b><span>${F.checkPool().length ? F.checkPool().length + " Wörter unter deinem Niveau ungeprüft · 12 pro Runde" : "Alles geprüft"}</span></button>` : ""}
      <button class="tile sun" id="pBlitz"><span class="ic">${IC.bolt}</span><b>Blitzrunde</b><span>60 Sekunden, so viele Treffer wie möglich · Rekord ${S.records.blitz}</span></button>
      <button class="tile mint" id="pListen" ${F.canSpeak() ? "" : "disabled"}><span class="ic">${IC.ear}</span><b>Hörtraining</b><span>${F.canSpeak() ? "Sätze hören und aufschreiben" : "Keine Sprachausgabe auf diesem Gerät"}</span></button>
      <button class="tile" id="pDlg"><span class="ic">${IC.chat}</span><b>Dialoge</b><span>Die passende Antwort in echten Situationen</span></button>
      <button class="tile" id="pRead"><span class="ic">${IC.book}</span><b>Lesen</b><span>Kurze Texte mit Verständnisfragen</span></button>
      <button class="tile pink" id="pSpeak" ${F.canListen() ? "" : "disabled"}><span class="ic">${IC.mic}</span><b>Aussprache</b><span>${F.canListen() ? "Nachsprechen, die App hört zu" : "Nur in Chrome, Edge oder Safari"}</span></button>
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
    $("#pRead").onclick = F.startReading;
    $("#pSpeak").onclick = F.startSpeaking;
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
      fehler: "Verbindungsfehler"
    }[L.status];
    v.innerHTML = `<section class="card league"><div class="league-head"><div class="shield" style="--c:${tc}">${IC.gem}</div><div><span class="lbl">Wochenliga · noch ${left} Tag${left > 1 ? "e" : ""}</span><h2>Liga ${esc(tn)}</h2>
        <p class="small mute">${me < L.ZONES.UP ? "Du bist in der Aufstiegszone. Halte den Platz bis Sonntag." : `Bis Platz ${L.ZONES.UP} fehlen dir ca. <b>${gap} XP</b>.`} Top ${L.ZONES.UP} steigen auf, die letzten ${L.ZONES.DOWN} steigen ab.</p></div></div>
      <div class="ranks">${rows
        .map(
          (
            r,
            i
          ) => `${i === L.ZONES.UP ? '<div class="zone up">Aufstiegszone ↑</div>' : ""}${i === rows.length - L.ZONES.DOWN && S.league.tier > 0 ? '<div class="zone down">Abstiegszone ↓</div>' : ""}
        <div class="rank ${r.me ? "me" : ""} ${r.bot ? "bot" : ""}"><span class="p">${i + 1}</span>${F.avatar(r.name, r.color, "sm", r.av)}<span class="rn">${esc(r.name)}${r.me ? " (du)" : ""}${r.bot ? ` <em class="bottag">${IC.bot}Bot</em>` : ""}${r.real && r.lvl ? ` <em class="lvtag">${esc(r.lvl)}</em>` : ""}</span><span class="x num">${r.xp} XP</span></div>`
        )
        .join("")}</div>
      <div class="spread small"><span class="mute">${realN ? `${realN} echte Mitspieler · ` : ""}${esc(st)}</span>${L.enabled() ? `<button class="link" id="lgRef">${IC.sync} Aktualisieren</button>` : `<button class="link" id="lgSet">Liga einrichten</button>`}</div>
      <button class="link" id="lgHow">${IC.bulb} So funktioniert die Liga</button></section>
      <section class="card"><div class="spread"><h3>${IC.swords} Tagesduell</h3><span class="lbl">${F.today().split("-").reverse().join(".")}</span></div>
        ${duel.length ? `<div class="ranks">${duel.map((r, i) => `<div class="rank ${r.me ? "me" : ""} ${r.bot ? "bot" : ""}"><span class="p">${i + 1}</span>${F.avatar(r.name, r.color, "sm", r.av)}<span class="rn">${esc(r.name)}${r.bot ? ` <em class="bottag">${IC.bot}Bot</em>` : ""}</span><span class="x num">${r.score} P · ${Math.round(r.ms / 1000)} s</span></div>`).join("")}</div>` : '<p class="small mute">Heute hat noch niemand gespielt.</p>'}
        ${duelDone ? "" : '<button class="btn coral wide" id="lgDuel">Jetzt Duell spielen</button>'}</section>
      <button class="card shopcard" id="lgShop"><span class="ic gemic">${IC.gem}</span><span><b>Shop · ${S.gems || 0} Kristalle</b><span class="small mute">Serienschutz und Doppel-XP kaufen</span></span>${IC.arrow}</button>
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
    const draw = el => {
      el.querySelector("#fePrev").innerHTML = F.face(a, col, mood, 120);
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
            `<button class="fe-opt ${a.h === i ? "on" : ""}" data-v="${i}" title="${n}">${mini({ h: i })}</button>`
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
        );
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
          Object.assign(a, F.avFromSeed(F.uid()));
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
      `<div class="spread"><h2>${con ? "Gerät anmelden" : F.S.pinSet ? "PIN ändern" : "PIN festlegen"}</h2>${closeBtn}</div>
      <p class="small mute">${con ? "Dieses Profil ist in der Liga schon angemeldet. Gib die PIN ein, die du dort festgelegt hast." : "Mit der PIN öffnest du dein Profil auf anderen Geräten. Ohne PIN wird nichts an die Liga übertragen."} Kein Bankschutz, keine wichtige PIN verwenden.</p>
      <label class="lbl" for="pn">PIN (4–6 Ziffern)</label><input id="pn" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="4–6 Ziffern">
      <button class="btn primary wide" id="pnGo">${con ? "Anmelden" : "Speichern"}</button><p class="small" id="pnMsg" aria-live="polite"></p>`,
      el => {
        el.querySelector("#pnGo").onclick = async () => {
          const p = el.querySelector("#pn").value.trim();
          const msg = el.querySelector("#pnMsg");
          if (!/^\d{4,6}$/.test(p)) {
            msg.textContent = "4 bis 6 Ziffern.";
            return;
          }
          msg.textContent = "Übertrage …";
          try {
            const ph = await F.pinHash(p, F.S.id);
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
    return `<label class="lbl" for="lgUrl">Liga-Adresse (Apps-Script-URL)</label><input id="lgUrl" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(c.url)}" autocomplete="off">
      <label class="lbl" for="lgCode">Liga-Code</label><input id="lgCode" placeholder="z. B. familie" value="${esc(c.code)}" autocomplete="off" maxlength="30">
      <button class="btn wide" id="lgSave">Speichern & testen</button><p class="small" id="lgMsg" aria-live="polite"></p>`;
  }
  function mountLigaForm(el, after) {
    el.querySelector("#lgSave").onclick = async () => {
      const url = el.querySelector("#lgUrl").value.trim(),
        code = el.querySelector("#lgCode").value.trim() || "familie";
      const msg = el.querySelector("#lgMsg");
      if (url && !F.League.URL_RE.test(url)) {
        msg.textContent = "Die Adresse muss die Form https://script.google.com/macros/s/…/exec haben.";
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
  function viewProfile(v) {
    const S = F.S;
    const wk = F.weekOf(new Date());
    const vals = wk.days.map(d => S.xp.days[d] || 0);
    const g = F.goalXP();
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
    v.innerHTML = `<button class="profhead" id="prHead" aria-label="Name und Gesicht ändern"><span class="pav">${F.face(S.av, S.color, "happy", 76)}<em>${IC.edit}</em></span><div><h1>${esc(S.name)} <span class="editic">${IC.edit}</span></h1><span class="small mute">${esc(F.L.name)} ${F.LV[S.level]} · Liga ${esc(F.TIERS[S.league.tier][0])} · seit ${esc(S.created.split("-").reverse().join("."))}</span></div></button>
      <section class="card lvcard"><div class="spread"><b class="plvbig">Level ${lp.L}</b><span class="small mute num">${lp.cur} / ${lp.need} XP bis Level ${lp.L + 1}</span></div><div class="bar lv"><i style="width:${lp.p}%"></i></div></section>
      <section class="card"><div class="spread"><h3>Diese Woche</h3><span class="lbl">Tagesziel ${g} XP</span></div><div class="bars">${vals.map((x, i) => `<div><i class="${x >= g ? "hit" : ""}" style="height:${Math.max(4, Math.round((x / mx) * 96))}px" title="${x} XP"></i><span>${["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][i]}</span></div>`).join("")}</div></section>
      <section class="card"><h3>Fortschritt</h3><div class="stat3"><div class="stat"><b>${vl}</b><span>Wörter sicher</span></div><div class="stat"><b>${vm}</b><span>gemeistert</span></div><div class="stat"><b>${acc}%</b><span>Trefferquote</span></div>
        <div class="stat"><b>${S.xp.total}</b><span>XP gesamt</span></div><div class="stat"><b>${mins}</b><span>Minuten</span></div><div class="stat"><b>${S.errFixed}</b><span>Fehler behoben</span></div></div>
        ${weak.length ? `<div><span class="lbl">Schwachstellen</span><div class="list">${weak.map(w => `<button class="li" data-t="${w.t.id}"><b>${esc(w.t.title)}</b><span class="num small bad">${Math.round(w.q * 100)} % falsch</span><span class="sub">Tippen für gezieltes Training</span></button>`).join("")}</div></div>` : ""}</section>
      <section class="card"><h3>Ziele & Rubriken</h3>${caliper(S.level, S.goal.level)}
        <span class="lbl">Ziel-Niveau</span><div class="seg" id="prLv">${F.LV.map((l, i) => `<button class="chip ${S.goal.level === i ? "on" : ""}" data-i="${i}">${l}</button>`).join("")}</div>
        <span class="lbl">Minuten pro Tag</span><div class="seg" id="prMin">${[5, 10, 15, 20, 30].map(m => `<button class="chip ${S.goal.minutes === m ? "on" : ""}" data-m="${m}">${m}</button>`).join("")}</div>
        <span class="lbl">Wofür</span><div class="seg" id="prRub">${Object.entries(F.RUB)
          .map(([k, r]) => `<button class="chip ${F.hasRub(k) ? "on" : ""}" data-k="${k}">${r.n}</button>`)
          .join("")}</div>
        ${F.planHtml()}</section>
      <section class="card"><h3>Einstellungen</h3><div class="list">
        <div class="li row"><span>Name und Gesicht</span><button class="link" id="prEdit">${IC.edit} Ändern</button></div>
        <label class="li row"><span>Töne bei richtig/falsch</span><input type="checkbox" id="prSnd" ${S.settings.sound ? "checked" : ""}></label>
        <label class="li row"><span>Lösung automatisch vorlesen</span><input type="checkbox" id="prSay" ${S.settings.say !== false ? "checked" : ""}></label>
        <label class="li row"><span>Sprechtempo</span><select id="prRate">${[
          [0.75, "langsam"],
          [0.95, "normal"],
          [1.1, "schnell"]
        ]
          .map(([r, n]) => `<option value="${r}" ${S.settings.rate == r ? "selected" : ""}>${n}</option>`)
          .join("")}</select></label>
        ${F.League.enabled() ? `<div class="li row"><span>Liga-PIN ${S.pinSet ? "gesetzt" : "nicht gesetzt"}</span><button class="link" id="prPin">${S.pinSet ? "Ändern" : "Festlegen"}</button></div>` : ""}</div></section>
      <section class="card" id="ligaSec"><h3>Liga</h3><p class="small mute">Status: ${esc({ aus: "nur Bots", ok: "verbunden", offline: "offline", fehler: "Fehler: " + F.League.lastError, pin: "PIN fehlt – ohne PIN wird nichts übertragen", anmelden: "Dieses Gerät ist noch nicht angemeldet" }[F.League.status] || "")}${S.sync.last ? ` · zuletzt synchronisiert ${new Date(S.sync.last).toLocaleString("de-DE", { dateStyle: "short", timeStyle: "short" })}` : ""}</p>${F.League.status === "pin" || F.League.status === "anmelden" ? `<button class="btn primary wide" id="lgPin">${F.League.status === "pin" ? "PIN festlegen" : "Mit PIN anmelden"}</button>` : ""}${ligaForm()}</section>
      <section class="card"><h3>Daten</h3><p class="small mute">Dein Fortschritt liegt auf diesem Gerät${F.League.enabled() ? " und als Sicherung in der Liga-Tabelle" : ""}. Zusätzlich kannst du eine Sicherungsdatei speichern.</p>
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
    $("#prHead").onclick = $("#prEdit").onclick = () =>
      F.faceEditor(() => {
        F.registerProfile();
        F.League.push(true);
        F.render();
      }, true);
    $("#prSnd").onchange = e => {
      S.settings.sound = e.target.checked;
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
    $("#prExp").onclick = () => {
      const blob = new Blob([JSON.stringify({ app: "fluenta", v: 1, state: S })], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `fluenta-${F.slug(S.name)}-${F.today()}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 500);
      $("#prMsg").textContent = "Sicherung gespeichert (Downloads).";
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
