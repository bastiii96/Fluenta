/* Fluenta – Rauchtest ohne Abhängigkeiten.
   Startet Headless-Chrome, legt ein Testprofil an, klickt sich als simulierter Lerner durch alle Modi
   und meldet Konsolenfehler. Screenshots landen im Ausgabeordner.
   Aufruf:  (im App-Ordner)  python3 -m http.server 8765   und dann
            node tools/smoke.mjs [url] [ausgabeordner] */
import { launch, connect } from "./cdp.mjs";
import { mkdirSync } from "node:fs";
const base = process.argv[2] || "http://localhost:8765/index.html";
const out = process.argv[3] || "/tmp/fluenta-shots";
mkdirSync(out, { recursive: true });

const SEED = `(()=>{localStorage.clear();const id="t1";const S={id,name:"Test",onb:true,level:2,maxLevel:2,lang:"en",
  goal:{level:3,minutes:10,rubrics:["alltag","reisen","ingenieur"]}};
  localStorage.setItem("fluenta.p."+id,JSON.stringify(S));localStorage.setItem("fluenta.profiles",JSON.stringify([{id,name:"Test"}]));
  localStorage.setItem("fluenta.current",JSON.stringify(id));})()`;

/* Ein Schritt des simulierten Lerners: antwortet zufällig, tippt Unsinn oder „Weiß ich nicht“ */
const STEP = `(()=>{const b=s=>document.querySelector(s);const ok=x=>x&&!x.disabled;
  if(b("#lesson").hidden)return "closed";
  for(const id of ["#fNext","#fGo","#fDone"]) if(ok(b(id))){b(id).click();return id;}
  const opts=[...document.querySelectorAll("#opts .opt:not([disabled])")];
  if(opts.length){opts[Math.random()*opts.length|0].click(); if(ok(b("#fCheck")))b("#fCheck").click(); return "opt";}
  const ans=b("#ans"); if(ans&&!ans.readOnly){ if(Math.random()<.3&&ok(b("#fDunno"))){b("#fDunno").click();return "dunno";}
    ans.value="test answer"; ans.dispatchEvent(new Event("input",{bubbles:true})); if(ok(b("#fCheck")))b("#fCheck").click(); return "type";}
  const w=[...document.querySelectorAll("#lsBody .w:not([disabled]):not(.used):not(.done)")];
  if(w.length){w[Math.random()*w.length|0].click(); if(ok(b("#fCheck")))b("#fCheck").click(); return "word";}
  if(ok(b("#fCheck"))){b("#fCheck").click();return "check";}
  if(ok(b("#fDunno"))){b("#fDunno").click();return "dunno2";}
  return "stuck";})()`;

const MODES = {
  lektion: `F.startUnit(F.nextStep().unit)`,
  wortschatz: `F.startUnit(F.stagesOf("B1")[0].units.find(u=>u.kind==="v"))`,
  lesen: `F.startUnit(F.stagesOf("B1")[0].units.find(u=>u.kind==="r"))`,
  boss: `F.startBoss(F.stagesOf("B1")[0].id,true)`,
  endboss: `F.startEndboss("B1",true)`,
  check: `F.startVocabCheck()`,
  dialoge: `F.startDialogs()`,
  hoeren: `F.startListening()`,
  duell: `F.startDuel()`
};

const { proc, ws } = await launch();
const c = await connect(ws);
let fail = 0;
for (const [tag, w, h, m] of [["mobil", 390, 844, true], ["pc", 1440, 900, false]]) {
  await c.size(w, h, m);
  await c.send("Page.navigate", { url: base });
  await c.sleep(800);
  await c.ev(SEED);
  await c.send("Page.reload");
  await c.sleep(1500);
  const info = await c.ev(`JSON.stringify({load:Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd),
    probleme:F.C.problems.length, version:window.FLUENTA_VERSION})`);
  console.log(tag, info);
  for (const tab of ["lernen", "ueben", "liga", "profil"]) {
    await c.ev(`F.setTab("${tab}")`);
    await c.sleep(250);
    await c.shot(`${out}/${tag}-${tab}.png`);
  }
  if (tag === "pc") continue; // Modi einmal reichen
  for (const [mode, start] of Object.entries(MODES)) {
    await c.ev(`F.closeSheet();F.closeSession();F.render();${start}`);
    await c.sleep(300);
    let steps = 0, stuck = 0, last = "";
    while (steps < 400) {
      last = await c.ev(STEP);
      steps++;
      if (steps === 3) await c.shot(`${out}/${tag}-${mode}.png`);
      if (last === "closed") break;
      if (last === "stuck") { if (++stuck > 6) break; } else stuck = 0;
      await c.sleep(60);
    }
    const res = await c.ev(`document.querySelector("#lesson").hidden?"beendet":"offen: "+(document.querySelector("#lsBody")?.textContent||"").slice(0,80)`);
    console.log(`  ${mode.padEnd(10)} ${steps} Schritte, ${res}`);
  }
}
const errs = c.logs.filter(l => !/speech|voices/i.test(l));
console.log(errs.length ? "FEHLER:\n" + errs.join("\n") : "Keine Konsolenfehler.");
fail = errs.length ? 1 : 0;
c.close();
proc.kill();
process.exit(fail);
