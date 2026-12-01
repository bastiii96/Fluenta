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

/* Gezielte Pfade (Regressionstests je behobenem Audit-Befund). Jeder Pfad liefert "ok" oder eine Fehlermeldung. */
const firstQ = `(async()=>{for(let i=0;i<5&&!document.querySelector("#lsBody [data-q], #slot, #ans, #opts");i++){document.querySelector("#fGo,#fNext")?.click();await new Promise(r=>setTimeout(r,150));}})()`;
const PATHS = {
  // B-051: „Weiß ich nicht“ bei „Satz bauen“ darf die Runde nicht einfrieren
  "B-051 s+WeißNicht": async c => {
    const n = await c.ev(`(()=>{let q=[];for(const t of Object.keys(F.C.tb)){q=F.buildLesson(t).filter(x=>x.type==="s");if(q.length)break;}
      if(!q.length)return 0;F.closeSheet();F.closeSession();F.render();
      F.runSession({mode:"lesson",title:"Regress",queue:[q[0],Object.assign({},q[0])],onFinish:()=>{}});return q.length;})()`);
    if (!n) return "keine s-Aufgabe gefunden";
    await c.sleep(200);
    await c.ev(firstQ);
    if (!(await c.ev(`!!document.querySelector("#slot")`))) return "keine Satzbau-Ansicht";
    await c.ev(`document.querySelector("#bank .w").click()`);
    await c.sleep(80);
    await c.ev(`document.querySelector("#fDunno").click()`);
    await c.sleep(200);
    const r = await c.ev(`JSON.stringify({next:!!document.querySelector("#fNext"),no:document.querySelector("#lsFoot").classList.contains("no"),
      sol:!!document.querySelector("#lsFoot .sol")})`);
    const o = JSON.parse(r);
    if (!o.next || !o.no || !o.sol) return "kein Feedback/Weiter: " + r;
    await c.ev(`document.querySelector("#fNext").click()`);
    await c.sleep(200);
    if (!(await c.ev(`!!document.querySelector("#slot")&&!document.querySelector("#fNext")`))) return "Runde läuft nach Weiter nicht weiter";
    await c.ev(`F.closeSession();F.render()`);
    return "ok";
  },
  // B-054: Farbe und Grammatik-Lückentext dürfen kein HTML/Skript ins Dokument bringen
  "B-054 Escaping": async c => {
    const bad = `'"/><img src=x onerror="window.__pwn=1">'`;
    const face = await c.ev(`F.avatar("X",${bad},"sm",null)+F.face(null,${bad})`);
    if (/<img|onerror/i.test(face)) return "Farbe roh im SVG";
    const n = await c.ev(`(()=>{let q=[];for(const t of Object.keys(F.C.tb)){q=F.buildLesson(t).filter(x=>x.type==="g"&&x.it.a[0]);if(q.length)break;}
      if(!q.length)return 0;const it=Object.assign({},q[0].it,{g:"Test <img src=x onerror=window.__pwn=1> ___ ."});
      F.closeSheet();F.closeSession();F.render();window.__pwn=0;
      F.runSession({mode:"lesson",title:"Regress",queue:[{it,type:"g"}],onFinish:()=>{}});return 1;})()`);
    if (!n) return "keine g-Aufgabe gefunden";
    await c.sleep(200);
    await c.ev(firstQ);
    if (!(await c.ev(`!!document.querySelector("#ans")`))) return "kein Eingabefeld";
    await c.ev(`(()=>{const a=document.querySelector("#ans");a.value=F.session().queue[0].it.a[0];a.dispatchEvent(new Event("input",{bubbles:true}));document.querySelector("#fCheck").click();})()`);
    await c.sleep(250);
    const r = await c.ev(`JSON.stringify({pwn:window.__pwn,img:!!document.querySelector("#lsBody img,#lsFoot img"),txt:(document.querySelector("#lsFoot .sol")||{}).textContent||""})`);
    await c.ev(`F.closeSession();F.render()`);
    const o = JSON.parse(r);
    if (o.pwn || o.img) return "Lückentext roh im HTML: " + r;
    if (!o.txt.includes("<img")) return "Lösung fehlt oder nicht als Text: " + r;
    return "ok";
  },
  // B-055: kein „Ich hatte recht“ im Boss; B-056: Override stellt Leitner-Stand wieder her (+1) und behält altes Fehlerheft
  "B-055/056 Override": async c => {
    const typeWrong = `(()=>{const a=document.querySelector("#ans");a.value="xyzzy qq";a.dispatchEvent(new Event("input",{bubbles:true}));document.querySelector("#fCheck").click();})()`;
    const start = mode => `(()=>{const v=F.C.v.find(x=>!F.isPhrase(x));if(!v)return "";F.closeSheet();F.closeSession();F.render();
      F.S.srs[v.id]={s:5,d:F.addDays(F.today(),-1),ok:4,ko:0};F.S.err[v.id]={n:1,at:"2026-01-01",ans:"alt",fix:0};
      F.runSession({mode:"${mode}",title:"Regress",queue:[{it:v,type:"vtype"},{it:v,type:"vtype"}],noRetry:true,onFinish:()=>{}});return v.id;})()`;
    // Boss: Override darf nicht angeboten werden
    let id = await c.ev(start("boss"));
    if (!id) return "keine Vokabel gefunden";
    await c.sleep(200);
    await c.ev(firstQ);
    await c.ev(typeWrong);
    await c.sleep(200);
    if (!(await c.ev(`!!document.querySelector("#fNext")`))) return "Boss: kein Feedback";
    if (await c.ev(`!!document.querySelector("#fOver")`)) return "Boss bietet „Ich hatte recht“ an (B-055)";
    // Lektion: Override → Stufe 5 → 6, ko unverändert, alter Fehlerheft-Eintrag bleibt
    id = await c.ev(start("lesson"));
    await c.sleep(200);
    await c.ev(firstQ);
    await c.ev(typeWrong);
    await c.sleep(200);
    if (!(await c.ev(`!!document.querySelector("#fOver")`))) return "Lektion: kein „Ich hatte recht“";
    await c.ev(`document.querySelector("#fOver").click()`);
    await c.ev(`document.querySelector("#fNext").click()`);
    await c.sleep(150);
    const r = await c.ev(`JSON.stringify({srs:F.S.srs["${id}"],err:F.S.err["${id}"]})`);
    await c.ev(`F.closeSession();F.render()`);
    const o = JSON.parse(r);
    if (!o.srs || o.srs.s !== 6 || o.srs.ko !== 0 || o.srs.ok !== 5) return "Leitner falsch nach Override (B-056): " + r;
    if (!o.err || o.err.ans !== "alt" || o.err.n !== 1 || o.err.fix !== 1) return "Fehlerheft falsch nach Override (B-056): " + r;
    return "ok";
  }
};

const { proc, ws } = await launch();
const c = await connect(ws);
let fail = 0,
  pathFail = 0;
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
  for (const [name, run] of Object.entries(PATHS)) {
    let res;
    try {
      res = await run(c);
    } catch (e) {
      res = "Ausnahme: " + e.message;
    }
    console.log(`  Pfad ${name}: ${res}`);
    if (res !== "ok") pathFail++;
  }
}
const errs = c.logs.filter(l => !/speech|voices/i.test(l));
console.log(errs.length ? "FEHLER:\n" + errs.join("\n") : "Keine Konsolenfehler.");
if (pathFail) console.log(`FEHLER: ${pathFail} gezielte(r) Pfad(e) fehlgeschlagen.`);
fail = errs.length || pathFail ? 1 : 0;
c.close();
proc.kill();
process.exit(fail);
