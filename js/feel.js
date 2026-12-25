/* Fluenta – Spielgefühl: Klänge, Vibration, gestaffelte Belohnung (E-058).
   Alle Klänge entstehen im Code, keine Dateien. Regeln: nie über eine Sprachausgabe oder Aufnahme legen,
   nichts Wichtiges nur über Ton sagen, „Töne“ und „Vibration“ sind im Profil abschaltbar. */
"use strict";
(function (F) {
  let AC = null,
    out = null;
  function ctx() {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      const comp = AC.createDynamicsCompressor(); // fängt Spitzen ab, wenn mehrere Töne zusammenfallen
      out = AC.createGain();
      out.gain.value = 0.5;
      out.connect(comp).connect(AC.destination);
    }
    if (AC.state === "suspended") AC.resume();
    return AC;
  }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI-Nummer → Frequenz
  /* Angeschlagener Holz-/Glockenton: Grundton und schnell verklingender Oberton */
  function note(n, at, len, vol, wood) {
    const t = AC.currentTime + at;
    for (const [mul, v, l] of wood ? [[1, 1, 1], [3.9, 0.28, 0.25]] : [[1, 1, 1], [2, 0.3, 0.6], [5.4, 0.1, 0.18]]) {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = "sine";
      o.frequency.value = hz(n) * mul;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol * v, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len * l);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + len * l + 0.02);
    }
  }
  /* Rauschen: Wellenschlag, Treffer, Wusch */
  function noise(at, len, vol, f0, f1) {
    const t = AC.currentTime + at,
      n = Math.floor(AC.sampleRate * len),
      buf = AC.createBuffer(1, n, AC.sampleRate),
      d = buf.getChannelData(0);
    let x = 7919;
    for (let i = 0; i < n; i++) d[i] = ((x = (x * 16807) % 2147483647) / 1073741823 - 1) * (1 - i / n);
    const s = AC.createBufferSource(),
      flt = AC.createBiquadFilter(),
      g = AC.createGain();
    s.buffer = buf;
    flt.type = "bandpass";
    flt.Q.value = 0.8;
    flt.frequency.setValueAtTime(f0, t);
    flt.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.value = vol;
    s.connect(flt).connect(g).connect(out);
    s.start(t);
  }
  const SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93]; // Pentatonik: jede richtige Antwort in Folge klingt eine Stufe höher
  const SND = {
    ok: n => (note(SCALE[Math.min(n || 0, 9)], 0, 0.22, 0.3, true), note(SCALE[Math.min(n || 0, 9)] + 7, 0.075, 0.3, 0.26, true)),
    no: () => (note(55, 0, 0.22, 0.3, true), note(51, 0.1, 0.3, 0.24, true)), // tief und weich, kein Strafton
    tap: () => note(79, 0, 0.07, 0.1, true),
    combo5: () => [76, 79, 84].forEach((n, i) => note(n, i * 0.07, 0.35, 0.26)),
    combo10: () => [76, 79, 84, 88, 91].forEach((n, i) => note(n, i * 0.065, 0.45, 0.26)),
    end: () => [67, 72, 76].forEach((n, i) => note(n, i * 0.11, 0.5, 0.26)),
    perfect: () => [67, 72, 76, 79, 84].forEach((n, i) => note(n, i * 0.09, 0.6, 0.26)),
    level: () => ([60, 67, 72, 76, 79].forEach((n, i) => note(n, i * 0.08, 0.7, 0.26)), [84, 88, 91].forEach(n => note(n, 0.48, 1.1, 0.16))),
    boss: () => (
      noise(0, 0.5, 0.5, 220, 60),
      [48, 60].forEach(n => note(n, 0, 0.9, 0.3)),
      [60, 64, 67, 72, 76, 79].forEach((n, i) => note(n, 0.28 + i * 0.09, 0.8, 0.24)),
      [72, 79, 84].forEach(n => note(n, 0.9, 1.4, 0.18))
    ),
    lose: () => [64, 62, 59, 55].forEach((n, i) => note(n, i * 0.16, 0.6, 0.22)),
    hit: () => (noise(0, 0.16, 0.6, 900, 180), note(43, 0, 0.2, 0.35, true)),
    find: () => ([79, 83, 86, 91, 95].forEach((n, i) => note(n, i * 0.075, 0.9, 0.16)), noise(0, 0.6, 0.08, 3000, 7000)),
    sail: () => noise(0, 1.1, 0.22, 320, 900),
    coin: () => (note(91, 0, 0.12, 0.16), note(96, 0.06, 0.35, 0.16))
  };
  /* F.sfx("ok", 3): Klang abspielen. Schweigt bei ausgeschalteten Tönen, Sprachausgabe und Aufnahme. */
  F.sfx = function (name, n) {
    if (!F.S || !F.S.settings.sound || !SND[name]) return;
    try {
      if ((window.speechSynthesis && speechSynthesis.speaking) || document.querySelector(".play.mic.rec")) return;
      ctx();
      SND[name](n);
    } catch (e) {}
  };
  F.beep = ok => F.sfx(ok ? "ok" : "no");
  /* Vibration: nur Android. Auf dem iPhone gibt es im Browser keine, dort tragen Bild und Klang das Gefühl. */
  const BZ = { ok: 12, no: [18, 50, 18], combo: [12, 30, 24], boss: [40, 60, 40, 60, 120], level: [20, 40, 60] };
  F.canBuzz = () => typeof navigator.vibrate === "function";
  F.buzz = function (name) {
    if (!F.S || F.S.settings.vib === false || !F.canBuzz() || (navigator.userActivation && !navigator.userActivation.hasBeenActive) || !BZ[name]) return;
    try {
      navigator.vibrate(BZ[name]);
    } catch (e) {}
  };
  F.calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Ergebnisbildschirm: Figur, XP zählt hoch, Kristalle, Level, Rest. Zusammen unter 2,5 s, ein Tipp zeigt alles sofort. */
  F.revealResult = function (box, gain, big) {
    const xp = box.querySelector(".bigxp");
    if (F.calm()) return;
    const parts = [...box.querySelector(".result").children];
    parts.forEach((el, i) => {
      el.classList.add("rv");
      el.style.setProperty("--d", Math.min(i * 0.16, 1.5).toFixed(2) + "s");
    });
    const tn = xp && xp.firstChild;
    const full = tn && tn.nodeType === 3 ? tn.nodeValue : null;
    let on = true;
    const stop = () => {
      on = false;
      box.classList.add("shown");
      if (full) tn.nodeValue = full;
    };
    box.classList.remove("shown");
    box.addEventListener("pointerdown", stop, { once: true });
    if (full && gain > 0) {
      const t0 = performance.now(),
        dur = big ? 1100 : 750;
      const step = t => {
        if (!on || !tn.isConnected) return;
        const k = Math.min(1, Math.max(0, (t - t0 - 250) / dur));
        tn.nodeValue = full.replace(/\d+/, Math.round(gain * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
        else tn.nodeValue = full;
      };
      requestAnimationFrame(step);
    }
  };
})(window.F);
