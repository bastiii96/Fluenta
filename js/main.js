/* Fluenta – Start */
"use strict";
(function (F) {
  // Versionsnummer steht in js/version.js

  F.afterLogin = async function () {
    if (!F.S) return F.render();
    await F.loadContent(F.S.lang || "en");
    if (!F.C.topics.length) {
      F.$("#view").innerHTML =
        `<div class="onb"><h1>Inhalte fehlen</h1><p>Die Dateien im Ordner <b>content/${F.esc(F.L.folder)}</b> konnten nicht geladen werden.</p><p class="small mute">${F.C.problems.map(F.esc).join("<br>")}</p></div>`;
      return;
    }
    F.dayRec();
    F.migrate();
    if (F.S.onb) F.League.rollover();
    F.save(true);
    F.render();
    if (F.League.enabled() && F.S.onb)
      F.League.refresh().then(ok => {
        if (ok) {
          F.League.rollover();
          if (F.$("#lesson").hidden && F.$("#sheet").hidden) F.render();
        }
      });
  };

  async function boot() {
    await F.loadLanguages();
    // Einladungslink: erst nach dem Zeichnen mit Rückfrage übernehmen (B-053)
    const hasInvite = /#join=/.test(location.hash);
    const cid = F.currentId();
    if (cid && F.loadProfile(cid)) await F.afterLogin();
    else {
      F.S = null;
      F.render();
    }
    const h = location.hash.replace("#", "");
    // Frisch geöffnet beginnt die App immer auf der Übersicht, nur beim Neuladen (auch nach einem Update) bleibt der Bereich
    const nav = performance.getEntriesByType && performance.getEntriesByType("navigation")[0];
    if (nav && nav.type === "reload" && ["start", "lernen", "ueben", "logbuch", "liga", "profil"].includes(h) && F.S && F.S.onb) F.setTab(h);
    else if (h && !hasInvite && F.S && F.S.onb) F.setTab("start"); // Adresse passend, sonst landet ein späteres Neuladen im alten Bereich
    if (hasInvite) setTimeout(() => F.handleInvite(), 300);

    registerOffline();
    // Browser bitten, den Spielstand nicht bei Platzmangel zu löschen (B-065)
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    window.addEventListener("storage", e => {
      if (F.S && (e.key === null || e.key === "fluenta.p." + F.S.id)) F.syncFromDisk();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "hidden" && F.S && F.S.onb) {
        F.save(true);
        F.League.push(true);
      }
      // B-003: anderes Fenster hat inzwischen gespeichert → neueren Stand übernehmen statt später überschreiben
      if (document.visibilityState === "visible" && F.S) F.syncFromDisk();
      if (document.visibilityState === "visible" && F.S && F.S.onb) {
        if (F.S.day.date !== F.today()) {
          F.dayRec();
          F.League.rollover();
          // Neuer Tag: wieder auf der Übersicht beginnen, außer mitten in einer Runde oder in einem offenen Fenster
          if (F.$("#lesson").hidden) F.$("#sheet").hidden ? F.setTab("start") : F.render();
        }
        F.League.sync(); // anderes Gerät weitergelernt? (B-083)
      }
    });
  }
  /* Offline-Fähigkeit (nur über http/https, nicht beim Öffnen als Datei).
     Eine neue Version übernimmt die App selbst, solange man noch nichts angetippt hat oder sie im Hintergrund liegt.
     Sonst erscheint ein Hinweis, damit keine laufende Lektion verloren geht (B-107). */
  function registerOffline() {
    if (!("serviceWorker" in navigator) || !location.protocol.startsWith("http")) return;
    navigator.serviceWorker
      .register("sw.js", { updateViaCache: "none" })
      .then(reg => {
        let touched = false,
          waiting = null;
        addEventListener("pointerdown", () => (touched = true), { once: true, capture: true });
        const idle = () => F.$("#lesson").hidden && F.$("#sheet").hidden && (!F.S || F.S.onb);
        const take = () => waiting && waiting.postMessage("skipWaiting");
        const offer = w => {
          if (!w || !navigator.serviceWorker.controller) return; // Erstinstallation: nichts anzeigen
          waiting = w;
          if (!touched && idle()) take();
          else F.updateBanner(take);
        };
        document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && idle() && take());
        if (reg.waiting) offer(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w && w.addEventListener("statechange", () => w.state === "installed" && offer(w));
        });
        // bei langer Nutzung ab und zu nach Updates schauen
        setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
      })
      .catch(() => {});
    let reloaded = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloaded) return;
      reloaded = true;
      if (F.S) F.save(true);
      location.reload();
    });
  }
  F.updateBanner = function (apply) {
    if (document.getElementById("upd")) return;
    const d = document.createElement("div");
    d.id = "upd";
    d.className = "upd";
    d.setAttribute("role", "status");
    d.innerHTML = `<span>Neue Version von Fluenta ist bereit.</span><button class="btn primary">Aktualisieren</button>`;
    d.querySelector("button").onclick = () => {
      if (!F.$("#lesson").hidden) return F.toast("Erst die Runde beenden, dann aktualisieren");
      d.remove();
      apply();
    };
    document.body.appendChild(d);
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window.F);
