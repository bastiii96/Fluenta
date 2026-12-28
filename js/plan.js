/* Fluenta – Lernplan (Lerntage, Uhrzeit, Termin für den Handykalender) und Wochenrückblick (F-095).
   Keine Push-Nachricht: Die bräuchte einen Server. Die Erinnerung übernimmt der Kalender des Handys. */
(function () {
  "use strict";
  const F = window.F;
  const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
  const ICS = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
  F.PLAN_DAYS = DAYS;

  /* Gültiger Plan oder null. days: 0 = Montag */
  F.plan = function () {
    const p = F.S.plan || {};
    const days = Array.isArray(p.days) ? [...new Set(p.days)].filter(d => Number.isInteger(d) && d >= 0 && d < 7).sort() : [];
    return days.length && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.time) ? { days, time: p.time, since: p.since || "", n: p.n || 0 } : null;
  };
  /* since = Tag, seit dem diese Lerntage gelten: Der Rückblick misst nur volle Wochen am Plan */
  F.setPlan = function (days, time) {
    const old = F.plan(),
      d = [...new Set(days)].sort();
    const same = old && old.days.join() === d.join();
    if (same && old.time === time) return;
    F.S.plan = { days: d, time, since: same ? old.since : F.today(), n: old ? old.n + 1 : 0 };
    F.save();
  };
  F.planDays = function (days) {
    if (days.length === 7) return "jeden Tag";
    const runs = [];
    for (const d of days) {
      const r = runs[runs.length - 1];
      if (r && r[1] === d - 1) r[1] = d;
      else runs.push([d, d]);
    }
    return runs.map(([a, b]) => (a === b ? DAYS[a] : b - a === 1 ? `${DAYS[a]}, ${DAYS[b]}` : `${DAYS[a]} bis ${DAYS[b]}`)).join(", ");
  };
  F.planText = p => `${F.planDays(p.days)} um ${p.time}`;

  /* Wochentermin als Kalenderdatei (RFC 5545). Zeit ohne Zone: gilt immer nach der Uhr des Handys, auch bei Sommerzeit.
     Kein Link zur App im Termin: Auf dem iPhone würde er Safari öffnen, dort liegt ein anderer Spielstand (B-094). */
  F.planIcs = function (p, now = new Date()) {
    const z = n => String(n).padStart(2, "0");
    const [h, m] = p.time.split(":").map(Number);
    const at = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m);
    while (at <= now || !p.days.includes((at.getDay() + 6) % 7)) at.setDate(at.getDate() + 1);
    const day = d => `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}`;
    return (
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Fluenta//Lernplan//DE",
        "CALSCALE:GREGORIAN",
        "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        `UID:lernplan-${F.S.id}@fluenta`,
        `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, "")}`,
        `SEQUENCE:${p.n}`,
        `DTSTART:${day(at)}T${z(h)}${z(m)}00`,
        `DURATION:PT${F.S.goal.minutes}M`,
        `RRULE:FREQ=WEEKLY;BYDAY=${p.days.map(d => ICS[d]).join(",")}`,
        "SUMMARY:Englisch mit Fluenta",
        "DESCRIPTION:Eine kurze Runde genügt für heute.",
        "TRANSP:TRANSPARENT",
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        "DESCRIPTION:Englisch mit Fluenta",
        "TRIGGER:PT0M",
        "END:VALARM",
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n") + "\r\n"
    );
  };

  /* Rückblick auf eine Woche ("2026-W22"), nur aus vorhandenen Zahlen. words = null, wenn kein Vergleichswert da ist */
  F.weekReview = function (id) {
    const S = F.S,
      wk = F.weekById(id),
      p = F.plan();
    const n = F.weekDays(new Date(wk.mon + "T12:00:00"));
    const prev = Object.keys(S.track).filter(m => m < wk.mon).sort().pop();
    const all = S.track[wk.mon];
    const words = all === undefined ? null : prev ? all - S.track[prev] : S.created >= wk.mon ? all : null;
    return {
      wk,
      days: n,
      before: F.weekDays(new Date(F.addDays(wk.mon, -7) + "T12:00:00")),
      mins: Math.round(wk.days.reduce((a, d) => a + (S.time[d] || 0), 0) / 60),
      words: words > 0 ? words : null,
      fixed: S.fixes[wk.mon] || 0,
      plan: p && p.since && p.since <= wk.mon ? p.days.length : 0
    };
  };
})();
