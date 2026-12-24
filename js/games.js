/* Fluenta – Hafentaverne: kleine Minispiele neben dem Lernpfad (F-084).
   Nur mit Wörtern, die schon dran waren. Belohnung bewusst klein und gedeckelt, damit Lektionen immer mehr bringen.
   Minispiele bewerten nichts im Wiederholungssystem. */
"use strict";
(function (F) {
  const esc = F.esc,
    IC = F.IC;
  const REWARD = 3,
    PER_DAY = 3;
  const NEED = 6;
  const known = () => F.C.v.filter(v => F.S.srs[v.id] && !F.isPhrase(v));
  const word = v => F.vDisplay(v).replace(/^(to|the|a|an)\s+/i, "");
  const head = t => `<div class="spread"><h2>${t}</h2><button class="x-btn" data-close aria-label="Schließen">${IC.x}</button></div>`;

  function reward() {
    const d = F.dayRec();
    d.games = (d.games || 0) + 1;
    const got = d.games <= PER_DAY ? REWARD : 0;
    F.addGems(got);
    F.save(true);
    return got ? `+${got} Kristalle` : "Für heute gibt es hier keine Kristalle mehr.";
  }
  function done(title, text, again) {
    const r = reward();
    F.sheet(
      `${head(title)}<div class="scene-top">${F.sceneBg("A1.2")}<span class="actor me">${F.hero("happy", 150)}</span><span class="actor you">${F.castFigure("A1.2", "happy", 168)}</span></div><p class="center">${esc(text)}</p><p class="center small mute">${r}</p>
      <button class="btn primary wide" id="gmAgain">Nochmal</button><button class="btn ghost wide" id="gmBack">Zurück zur Taverne</button>`,
      el => {
        el.querySelector("#gmAgain").onclick = again;
        el.querySelector("#gmBack").onclick = F.tavern;
      }
    );
    F.confetti && F.confetti(40);
  }

  F.tavern = function () {
    const n = known().length;
    F.sheet(
      `${head("Hafentaverne")}<div class="scene-top">${F.sceneBg("A1.2")}<span class="actor me">${F.hero("calm", 150)}</span><span class="actor you">${F.castFigure("A1.2", "happy", 168)}</span></div><div class="talk"><span class="who">Molly</span><p class="scene-t">${n < NEED ? `Komm wieder, wenn du ${NEED} Wörter kennst. Gerade sind es ${n}.` : "Setz dich! Eine kurze Runde, dann geht es zurück aufs Meer."}</p></div>
      <div class="grid2"><button class="tile" id="gmMem" ${n < NEED ? "disabled" : ""}><span class="ic">${F.sym("K")}</span><b>Kartenpaare</b><span>Finde Wort und Bedeutung</span></button>
      <button class="tile" id="gmScr" ${n < NEED ? "disabled" : ""}><span class="ic">${F.sym("R")}</span><b>Buchstabensalat</b><span>Bring das Wort in Ordnung</span></button></div>
      <p class="small mute">Die ersten ${PER_DAY} Runden am Tag bringen je ${REWARD} Kristalle. Zum Lernen zählen die Lektionen auf der Karte.</p>`,
      el => {
        el.querySelector("#gmMem").onclick = F.gameMemory;
        el.querySelector("#gmScr").onclick = F.gameScramble;
      }
    );
  };

  F.gameMemory = function () {
    const seen = new Set();
    const ws = [];
    for (const v of F.shuffle(known())) {
      const k = word(v).toLowerCase(),
        d = v.de.toLowerCase();
      if (seen.has(k) || seen.has(d) || word(v).length > 14 || v.de.length > 26) continue;
      seen.add(k);
      seen.add(d);
      ws.push(v);
      if (ws.length === 6) break;
    }
    if (ws.length < 4) return F.toast("Dafür brauchst du noch ein paar Wörter mehr.");
    const cards = F.shuffle(ws.flatMap((v, i) => [{ i, t: word(v), l: "en" }, { i, t: v.de, l: "de" }]));
    let open = [],
      left = ws.length,
      moves = 0,
      busy = false;
    F.sheet(`${head("Kartenpaare")}<div class="mem">${cards.map((c, k) => `<button class="memc" data-k="${k}" aria-label="Karte ${k + 1}"></button>`).join("")}</div>`, el => {
      el.querySelector(".mem").onclick = e => {
        const b = e.target.closest(".memc");
        if (!b || busy || b.classList.contains("up")) return;
        const c = cards[+b.dataset.k];
        b.classList.add("up", c.l);
        b.textContent = c.t;
        b.setAttribute("aria-label", c.t);
        open.push([b, c]);
        if (open.length < 2) return;
        moves++;
        const [x, y] = open;
        open = [];
        if (x[1].i === y[1].i) {
          x[0].classList.add("ok");
          y[0].classList.add("ok");
          F.beep(true);
          if (!--left) setTimeout(() => el.isConnected && done("Alle Paare gefunden", `${ws.length} Paare in ${moves} Zügen.`, F.gameMemory), 700);
          return;
        }
        busy = true;
        setTimeout(() => {
          busy = false;
          for (const [z] of [x, y]) {
            z.className = "memc";
            z.textContent = "";
            z.setAttribute("aria-label", "Karte " + (+z.dataset.k + 1));
          }
        }, 1100);
      };
    });
  };

  F.gameScramble = function () {
    const ws = F.sample(
      known().filter(v => /^[a-z]{4,10}$/i.test(word(v))),
      5
    );
    if (ws.length < 3) return F.toast("Dafür brauchst du noch ein paar Wörter mehr.");
    let i = 0,
      hits = 0;
    const show = () => {
      if (i >= ws.length) return done("Alles sortiert", `${hits} von ${ws.length} Wörtern ohne Hilfe.`, F.gameScramble);
      const v = ws[i],
        w = word(v).toLowerCase();
      let mix = F.shuffle([...w]);
      for (let t = 0; t < 9 && mix.join("") === w; t++) mix = F.shuffle([...w]);
      let pick = [],
        helped = false;
      F.sheet(
        `${head("Buchstabensalat")}<p class="lbl">${i + 1} von ${ws.length}</p><p class="prompt">${esc(v.de)}</p><div class="scr-slot" id="scSlot" aria-live="polite"></div><div class="scr">${mix.map((c, k) => `<button class="w" data-k="${k}">${esc(c)}</button>`).join("")}</div>
        <button class="btn ghost wide" id="scHelp">Ich komme nicht drauf</button>`,
        el => {
          const slot = el.querySelector("#scSlot");
          const draw = () => {
            slot.textContent = pick.map(k => mix[k]).join("") || "…";
            el.querySelectorAll(".scr .w").forEach(b => b.classList.toggle("used", pick.includes(+b.dataset.k)));
          };
          const next = () => {
            i++;
            show();
          };
          draw();
          slot.onclick = () => {
            pick.pop();
            draw();
          };
          el.querySelector(".scr").onclick = e => {
            const b = e.target.closest(".w");
            if (!b || pick.length === w.length) return;
            const k = +b.dataset.k;
            pick = pick.includes(k) ? pick.filter(x => x !== k) : [...pick, k];
            draw();
            if (pick.length < w.length) return;
            const ok = slot.textContent === w;
            F.beep(ok);
            slot.classList.add(ok ? "ok" : "no");
            setTimeout(() => {
              if (!el.isConnected) return;
              if (ok) {
                if (!helped) hits++;
                return next();
              }
              slot.classList.remove("no");
              pick = [];
              draw();
            }, 700);
          };
          el.querySelector("#scHelp").onclick = e => {
            if (helped) return next();
            helped = true;
            e.currentTarget.textContent = `Lösung: ${w}. Weiter`;
          };
        }
      );
    };
    show();
  };
})(window.F);
