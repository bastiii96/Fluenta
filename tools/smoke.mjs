/* Fluenta – Rauchtest ohne Abhängigkeiten.
   Startet Headless-Chrome, legt ein Testprofil an, klickt sich als simulierter Lerner durch alle Modi,
   prüft gezielte Pfade (Regressionstests) und meldet Konsolenfehler. Screenshots landen im Ausgabeordner.
   Aufruf (im App-Ordner):  node tools/smoke.mjs [url] [ausgabeordner] [--update-fingerprint] [--no-seed]
   - ohne url startet der Test selbst einen Webserver (tools/serve.mjs) und den Code.gs-Nachbau (Port 8766)
   - file://<pfad>/index.html geht auch (ohne Service Worker: Pfad „Offline-Start“ wird übersprungen, Exit-Code 2)
   - fester Zufall und feste Startzeit (B-004); Fingerabdruck des Spielstands je Modus gegen
     tools/smoke-fingerprint.json (Schutz für den Umbau in Schritt 8). Neu setzen nur bei gewollter Verhaltensänderung:
     --update-fingerprint. --no-seed nur für den Nachweis, dass der Fingerabdruck ohne Seed nicht stabil ist.
   Exit-Code: 0 grün, 1 Fehler, 2 grün aber mit übersprungenen Teilen. */
// Abzeichen und Tageswechsel hängen an der Ortszeit: überall gleich rechnen, auch in UTC-Containern
process.env.TZ = "Europe/Berlin";
import { launch, connect, openTab, determinism } from "./cdp.mjs";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";
import vm from "node:vm";
import { startGasServer } from "./gas-server.mjs";
import { startStatic } from "./serve.mjs";
import { readShell } from "./check-shell.mjs";

const args = process.argv.slice(2);
const flag = f => args.includes(f);
const pos = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--only");
const UPDATE_FP = flag("--update-fingerprint");
const NO_SEED = flag("--no-seed");
const oi = args.indexOf("--only"); // nur Pfade mit diesem Namensteil, ohne Modi/Fingerabdruck (zur Fehlersuche, Exit-Code 2)
const ONLY = oi >= 0 ? args[oi + 1] : null;
const out = pos[1] || join(tmpdir(), "fluenta-shots");
mkdirSync(out, { recursive: true });
const FP_FILE = new URL("./smoke-fingerprint.json", import.meta.url);
const SEED_NR = 20261202;
const START_TIME = "2026-06-01T08:00:00+02:00"; // Montag: Wochen- und Tageswechsel liegen nicht im Lauf

const SEED = `(()=>{localStorage.clear();const id="t1";const S={id,name:"Test",onb:true,level:2,maxLevel:2,lang:"en",
  goal:{level:3,minutes:10,rubrics:["alltag","reisen","ingenieur"]}};
  localStorage.setItem("fluenta.p."+id,JSON.stringify(S));localStorage.setItem("fluenta.profiles",JSON.stringify([{id,name:"Test"}]));
  localStorage.setItem("fluenta.current",JSON.stringify(id));})()`;

/* Ein Schritt des simulierten Lerners: antwortet zufällig (mit festem Seed reproduzierbar), tippt Unsinn oder „Weiß ich nicht“.
   „Satz bauen“ (B-001): legt die Wörter gezielt – meist richtig, sonst bewusst falsch (umgekehrt). Ergebnis in window.__sStat:
   jede richtig gelegte Reihenfolge muss als richtig gewertet werden (sonst Fehler „Satz bauen“). */
const STEP = `(()=>{const b=s=>document.querySelector(s);const ok=x=>x&&!x.disabled;
  if(b("#lesson").hidden)return "closed";
  for(const id of ["#fNext","#fGo","#fDone","#fDay"]) if(ok(b(id))){b(id).click();return id;}
  const ses=F.session&&F.session(),q=ses&&ses.queue&&ses.queue[ses.i];
  if(q&&q.type==="s"&&q.ws&&b("#bank")&&!ses.answered){
    const st=window.__sStat=window.__sStat||{good:0,goodOk:0,bad:0,badOk:0};
    const good=q.ws.length<2||Math.random()<.75;let order=q.ws.map((_,i)=>i);if(!good)order.reverse();
    q.pickd.length=0;for(const i of order){const w=b('#bank .w[data-i="'+i+'"]');w&&w.click();}
    if(!ok(b("#fCheck")))return "s-nocheck";
    b("#fCheck").click();const right=!b("#lsFoot").classList.contains("no");
    if(good){st.good++;if(right)st.goodOk++;}else{st.bad++;if(right)st.badOk++;}
    return "sentence";}
  const opts=[...document.querySelectorAll("#opts .opt:not([disabled])")];
  if(opts.length){opts[Math.random()*opts.length|0].click(); if(ok(b("#fCheck")))b("#fCheck").click(); return "opt";}
  const ans=b("#ans"); if(ans&&!ans.readOnly){ if(Math.random()<.3&&ok(b("#fDunno"))){b("#fDunno").click();return "dunno";}
    ans.value="test answer"; ans.dispatchEvent(new Event("input",{bubbles:true})); if(ok(b("#fCheck")))b("#fCheck").click(); return "type";}
  const w=[...document.querySelectorAll("#lsBody .w:not([disabled]):not(.used):not(.done)")];
  if(w.length){w[Math.random()*w.length|0].click(); if(ok(b("#fCheck")))b("#fCheck").click(); return "word";}
  if(ok(b("#fCheck"))){b("#fCheck").click();return "check";}
  if(ok(b("#fDunno"))){b("#fDunno").click();return "dunno2";}
  return "stuck";})()`;

/* Lerner laufen lassen, bis die Runde zu ist. Liefert Schritte und Ergebnis ("beendet" oder "offen: …") */
async function runLearner(c, max = 400, onStep = null) {
  let steps = 0, stuck = 0, last = "";
  while (steps < max) {
    last = await c.ev(STEP);
    steps++;
    if (onStep) await onStep(steps);
    if (last === "closed") break;
    if (last === "stuck") { if (++stuck > 6) break; } else stuck = 0;
    await c.sleep(60);
  }
  const res = await c.ev(`document.querySelector("#lesson").hidden?"beendet":"offen: "+(document.querySelector("#lsBody")?.textContent||"").slice(0,80)`);
  return { steps, res };
}

/* Fingerabdruck des Spielstands: kurze Übersicht (lesbar) + Prüfsumme je Feld. Ohne Werte, die von Laufzeit
   oder Speichern abhängen (rev, updatedAt, sync, time, Duell-Dauer ms). Gemessen: mit Seed drei Läufe identisch (docs/09). */
const VOLATILE = ["rev", "updatedAt", "sync", "time"];
const FP_EXPR = `JSON.stringify(F.S)`;
function fingerprint(json) {
  const S = JSON.parse(json);
  for (const d of Object.values(S.duel || {})) if (d && "ms" in d) d.ms = "Laufzeit"; // Duell-Zeit = echte Dauer
  const stages = {};
  for (const r of Object.values(S.srs || {})) stages[r.s] = (stages[r.s] || 0) + 1;
  const sum = {
    xp: S.xp.total, gems: S.gems, level: S.level, maxLevel: S.maxLevel, srs: Object.keys(S.srs).length, stufen: stages,
    fehlerheft: Object.keys(S.err).length, units: Object.keys(S.units).length, lektionen: S.records.lessons, serie: S.streak.count,
    boss: Object.keys(S.boss).length, endboss: Object.keys(S.endboss).length
  };
  const keys = {};
  for (const k of Object.keys(S).sort()) if (!VOLATILE.includes(k)) keys[k] = createHash("sha1").update(JSON.stringify(S[k]) ?? "u").digest("hex").slice(0, 10);
  return { sum, keys };
}
function fpDiff(a, b) {
  const d = [];
  for (const k of new Set([...Object.keys(a.sum), ...Object.keys(b.sum)])) if (JSON.stringify(a.sum[k]) !== JSON.stringify(b.sum[k])) d.push(`${k}: erwartet ${JSON.stringify(a.sum[k])}, ist ${JSON.stringify(b.sum[k])}`);
  for (const k of new Set([...Object.keys(a.keys), ...Object.keys(b.keys)])) if (a.keys[k] !== b.keys[k]) d.push(`Feld ${k} anders`);
  return d;
}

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
  // F-083: jede Stufe hat eine Insel, die Karte zeichnet alle Niveaus, Knoten und Boss öffnen ihr Fenster
  "Karte": async c =>
    c.ev(`(()=>{F.closeSheet();F.closeSession();const S=F.S,keep=JSON.stringify([S.viewLevel,S.maxLevel]);
      try{for(let i=0;i<5;i++){S.maxLevel=i;S.viewLevel=i;F.setTab("lernen");
        const want=F.stagesOf(F.LV[i]).length;if(document.querySelectorAll(".isle[data-st]").length!==want)return "Niveau "+F.LV[i]+": Inseln fehlen";
        if(!document.querySelector(".isle.open .mnode.next"))return "Niveau "+F.LV[i]+": kein nächster Schritt markiert";
        if(document.querySelector(".map").innerHTML.match(/NaN|undefined/))return "Niveau "+F.LV[i]+": NaN/undefined in der Karte";}
        document.querySelector(".mnode.next").click();if(!document.querySelector("#shStart"))return "Einheit öffnet nicht";F.closeSheet();
        document.querySelector(".isle.open .mboss").click();if(!document.querySelector("#bDirect,#bGo"))return "Boss öffnet nicht";F.closeSheet();
        document.querySelector("#goMap").click();if(document.querySelectorAll(".ovl").length!==5)return "Seekarte unvollständig";F.closeSheet();return "ok";
      }finally{const k=JSON.parse(keep);S.viewLevel=k[0];S.maxLevel=k[1];F.setTab("lernen");}})()`),
  // F-083: Szenen erscheinen einmal, lassen sich überspringen und halten den Lernschritt nicht auf
  "Story": async c =>
    c.ev(`(()=>{F.closeSheet();F.closeSession();const S=F.S,keep=JSON.stringify([S.story,S.boss]);
      try{S.story={seen:{}};const st=F.stagesOf("B1")[0];let went=0;const go=()=>went++;
        F.beforeStep(st,go);let n=0;while(!went&&n++<9){const b=document.querySelector("#scSkip,#scNext");if(!b)return "Szene ohne Knopf";b.click();}
        if(went!==1)return "Lernschritt startet nicht nach der Szene";
        F.beforeStep(st,go);if(went!==2)return "Szene kommt doppelt";
        const before=F.logPages().filter(p=>p.open).length;S.boss[st.id]=F.today();
        if(F.logPages().filter(p=>p.open).length<=before)return "keine neue Logbuchseite nach dem Boss";
        F.openLogbook();if(!document.querySelector(".logpage"))return "Logbuch leer";return "ok";
      }finally{F.closeSheet();const k=JSON.parse(keep);S.story=k[0];S.boss=k[1];}})()`),
  // E-063: jeder Boss ist eine eigene Figur, die sich auch laden lässt
  "Bossfiguren": async c =>
    c.ev(`(async()=>{const keys=F.C.stages.map(s=>s.id).concat(F.LV.map(l=>"end:"+l)),seen={};
      for(const k of keys){if(!F.CAST[k])return "keine Figur für "+k;
        const src=(F.castFigure(k,"grim",136).match(/grafik.fig.[^"')]+/)||[])[0];if(!src)return "keine Bilddatei für "+k;
        if(seen[src])return k+" sieht aus wie "+seen[src];seen[src]=k;
        const im=new Image();im.src=src;try{await im.decode();}catch(e){return "Bild lädt nicht: "+src;}}
      return keys.length>=35?"ok":"nur "+keys.length+" Bosse";})()`),
  // E-061: jede Insel hat Zwischenszene und Boss-Sätze, Antworten führen weiter, alle Bilder zeichnen sauber,
  // die letzte Seite wird gespeichert und nur als Text gezeigt
  "Story-Szenen": async c =>
    c.ev(`(()=>{F.closeSheet();F.closeSession();const S=F.S,A=F.C.story,keep=JSON.stringify([S.story,S.boss,S.endboss]);
      try{S.story={seen:{}};
        for(const n of F.PICTURES)if(/NaN|undefined/.test(F.picture(n)))return "Bild "+n+": NaN/undefined";
        const fin=(A.pictures["out:C1"]||[]).slice(0,2).map(n=>F.picture(n)); // Finale: wer spricht, ist im Bild
        if(fin.some(h=>!/end-c1/.test(h)||!/fig.marlen\\./.test(h)))return "Finale zeigt nicht Victoria und Marlen";
        for(const k in A.pictures)for(const n of A.pictures[k])if(n&&!F.PICTURES.includes(n))return "Bild fehlt: "+n;
        for(const k of Object.keys(F.CAST))for(const m of ["calm","grim","happy","sad","wow","think"])if(/NaN|undefined/.test(F.castFigure(k,m,100)))return "Figur "+k+" "+m+": NaN/undefined";
        for(const st of F.C.stages){const s=A.stages[st.id];if(!s.mid||s.mid.length!==3||!s.say||s.say.length!==3)return st.id+": mid oder say fehlt";
          let done=0;F.playScene("mid:"+st.id,s.mid,()=>done++);
          let miss=0;
          for(let i=0;i<9&&!done;i++){const q=n=>document.querySelector('.reply[data-r="'+n+'"]'),b=(!miss&&q(2))||q(1)||document.querySelector("#scNext");if(!b)return st.id+": Szene ohne Knopf";
            // Missverständnis: Reaktion, dann noch einmal wählen, ohne dass etwas gemerkt wird
            if(b===q(2)){miss++;b.click();if((S.story.pick||{})[st.id]!=null)return st.id+": Missverständnis gemerkt";document.querySelector("#scNext").click();
              if(q(2)||!q(0)||!q(1)||!q(0).querySelector("small"))return st.id+": nach dem Missverständnis keine zweite Wahl mit Übersetzung";continue;}
            b.click();}
          if(miss!==1)return st.id+": Missverständnis fehlt";
          if(!done)return st.id+": Szene endet nicht";if(S.story.pick[st.id]!==1)return st.id+": Antwort nicht gemerkt";}
        F.playScene("epi",A.epilogue,()=>0);document.querySelector("#scNext").click();
        if(!/coffee/.test(document.querySelector(".scene-t").textContent))return "Antwort aus Molly's Quay fehlt im Epilog";F.closeSheet();
        S.endboss={C1:F.today()};F.lastPage(F.openLogbook);document.querySelector("#lpText").value="<b>My page</b>";document.querySelector("#lpSave").click();
        const mp=document.querySelector(".mypage p");if(!mp||mp.textContent!=="<b>My page</b>")return "letzte Seite nicht als Text im Logbuch";
        return "ok";
      }finally{F.closeSheet();const k=JSON.parse(keep);S.story=k[0];S.boss=k[1];S.endboss=k[2];}})()`),
  // E-049: Stufe steigt nur bei Fälligkeit, nicht mehrfach am selben Tag; Fehler setzt zurück
  "Wiederholung": async c =>
    c.ev(`(()=>{const S=F.S,id="v:regress-e049",err=JSON.stringify(S.err);try{
      F.grade(id,true);if(S.srs[id].s!==1)return "neu: Stufe "+S.srs[id].s;
      F.grade(id,true);F.grade(id,true);if(S.srs[id].s!==1)return "gleicher Tag hebt die Stufe";
      S.srs[id].d=F.today();S.srs[id].l=F.addDays(F.today(),-1);F.grade(id,true);if(S.srs[id].s!==2)return "fällig: Stufe bleibt";
      F.grade(id,false);if(S.srs[id].s!==1||F.isLearned(id))return "Fehler setzt nicht zurück";
      F.grade(id,true);if(S.srs[id].s!==1)return "nach Fehler am selben Tag wieder hochgestuft";
      delete S.srs[id];F.grade(id,true,true);if(S.srs[id].s!==3||!F.isLearned(id))return "sicher gewusst: Stufe "+S.srs[id].s;return "ok";
    }finally{delete S.srs[id];S.err=JSON.parse(err);}})()`),
  // B-102: Anfänger löst die Grammatik richtig, kennt aber keine Wörter: Stern trotzdem; keine Wörter aus geschlossenen Einheiten
  "Anfänger": async c =>
    c.ev(`(()=>{F.closeSheet();F.closeSession();const S=F.S,K=["units","srs","err","boss","endboss","open","level","maxLevel"],keep=JSON.stringify(K.map(k=>S[k]));
      const run=(key,okFor)=>{const q=F.buildLesson(key),log=q.filter(x=>x.type!=="pairs").map(x=>({q:x,ok:okFor(x)}));
        const s={mode:"lesson",topic:key,log,notes:[],done:log.length,firstTotal:log.length,firstOk:log.filter(x=>x.ok).length};S.units[key]={st:0};F.unitDone(key,s,true);return [S.units[key].st,q];};
      try{S.units={};S.srs={};S.err={};S.boss={};S.endboss={};S.open={};S.level=S.maxLevel=0;
        const us=F.stagesOf("A1")[0].units,gs=us.filter(u=>u.kind==="g");if(!gs.length)return "keine Grammatik in A1.1";
        const first=us.find(u=>u.kind==="v");F.wordsOfUnit(first).forEach(w=>F.grade(w.id,false));S.units[first.key]={st:1,open:true};
        const okW=new Set(F.wordsOfUnit(first).map(w=>w.id));
        for(const g of gs)for(let i=0;i<20;i++){const [st,q]=run(g.key,x=>x.it.topic===g.key);
          const bad=q.find(x=>x.it.kind==="v"&&!okW.has(x.it.id));if(bad)return g.title+": Wort aus geschlossener Einheit ("+bad.it.en+")";
          if(st!==1)return g.title+": kein Stern trotz richtiger Grammatik";}
        if(run(gs[0].key,x=>x.it.topic!==gs[0].key)[0]!==0)return "Stern trotz falscher Grammatik";
        const w=F.wordsOfUnit(first),log=[...w.slice(0,7).map(it=>({q:{it,type:"vtype",adaptive:true},ok:false})),...w.slice(7,11).map(it=>({q:{it,type:"vtype"},ok:true}))];
        S.units[first.key]={st:0};F.unitDone(first.key,{log,notes:[],firstTotal:11,firstOk:4},true);if(S.units[first.key].st!==1)return "Wortschatz: Erstbegegnung zählt als Fehler";
        return "ok";
      }finally{JSON.parse(keep).forEach((v,i)=>S[K[i]]=v);}})()`),
  // B-103: ein anderes echtes Wort ist kein Tippfehler; B-104: gängige Alternativen und US-Schreibweise sind richtig
  "Antworten": async c =>
    c.ev(`(()=>{const V=en=>{const v=F.C.v.find(v=>v.en===en);if(!v)throw new Error("fehlt: "+en);return F.vAccept(v)};
      for(const [en,a] of [["grandmother","grandfather"],["here","there"],["eight","night"],["to love","live"],["sheep","sleep"],["week","weak"],["parents","parent"],["minute","minutes"],["people","person"],["book","books"]])
        if(F.matchAny(a,V(en))||F.typoOf(a,V(en),false))return a+" gilt als "+en;
      for(const [en,a] of [["grandmother","grandmothr"],["kitchen","kichen"],["to believe","beleive"]])
        if(!F.matchAny(a,V(en))&&!F.typoOf(a,V(en),false)&&F.lev(a,en)<2)return "Tippfehler abgelehnt: "+a;
      for(const [en,a] of [["hello","hi"],["thanks","thank you"],["goodbye","bye"],["television","TV"],["bike","bicycle"],["surname","last name"],["jumper","sweater"],["hall","hallway"],["lift","elevator"],["colour","color"],["to have a shower","take a shower"],["everybody","everyone"],["pasta","noodles"]])
        if(!F.matchAny(a,V(en)))return a+" wird für "+en+" abgelehnt";
      return "ok";})()`),
  // B-105: Anfänger sehen neue Wörter zuerst als Auswahl, Rückmeldung neutral, danach Schreiben; ab A2 direkt schreiben
  "Erstbegegnung": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const S=F.S,K=["maxLevel","level","srs","err","day"],keep=JSON.stringify(K.map(k=>S[k])),w=x=>new Promise(r=>setTimeout(r,x));
      try{S.srs={};S.maxLevel=S.level=2;const v=F.C.v.find(x=>x.en==="kitchen");if(F.qFirst(v).type!=="vtype")return "ab A2 nicht direkt schreiben";
        S.maxLevel=S.level=0;const vs=F.C.v.filter(x=>x.lv==="A1"&&!F.isPhrase(x)).slice(0,3);
        F.runSession({mode:"practice",title:"Regress",queue:vs.map(F.qFirst)});await w(150);document.querySelector("#fGo")?.click();
        if(!document.querySelector("#opts"))return "keine Auswahl";document.querySelector("#fDunno").click();await w(150);
        if(!document.querySelector("#lsFoot.neu"))return "Rückmeldung nicht neutral";
        const f=F.session().queue.find(q=>q.follow&&q.it===vs[0]);if(!f||f.type!=="vtype")return "Schreiben folgt nicht";return "ok";
      }finally{F.closeSession();JSON.parse(keep).forEach((v,i)=>S[K[i]]=v);}})()`),
  // F-086: Hörtext bleibt verdeckt, lässt sich auf Wunsch zeigen
  "Hörtext": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const r=F.C.reads[0],was=r.listen,can=F.canSpeak;r.listen=true;F.canSpeak=()=>true;
      try{F.runSession({mode:"practice",title:"Regress",queue:[{it:r.qs[0],type:"rd"}]});await new Promise(x=>setTimeout(x,150));document.querySelector("#fGo")?.click();
        if(!document.querySelector("#lpPlay"))return "kein Player";if(document.querySelector("#lsBody").textContent.includes(r.text.slice(0,30)))return "Text sichtbar";
        document.querySelector("#lpShow").click();if(!document.querySelector(".ptext"))return "Text lässt sich nicht zeigen";
        const p=F.speechParts("Tom: Hi! How are you?\\nAnn: Fine.");if(p.length!==3||p[0].t!=="Hi!"||p[2].pitch===p[0].pitch)return "Sprecher falsch zerlegt";return "ok";
      }finally{r.listen=was;F.canSpeak=can;F.closeSession();}})()`),
  // F-088: Sprechen ohne Mikrofon ist möglich und bewertet nichts im Wiederholungssystem
  "Sprechen": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const v=F.C.v.find(x=>x.ex&&!F.S.srs[x.id]),can=F.canRecord;F.canRecord=()=>false;
      try{F.runSession({mode:"practice",title:"Regress",noRetry:true,queue:[{it:v,type:"speak"}]});await new Promise(x=>setTimeout(x,150));document.querySelector("#fGo")?.click();
        const b=document.querySelector('[data-rate="good"]');if(!b||b.parentElement.hidden)return "keine Selbsteinschätzung";b.click();await new Promise(x=>setTimeout(x,150));
        if(!document.querySelector("#fNext"))return "kein Weiter";if(F.S.srs[v.id])return "hat das Wort bewertet";return "ok";
      }finally{F.canRecord=can;F.closeSession();}})()`),
  // F-084: Minispiele nur mit bekannten Wörtern, Kristalle gedeckelt
  "Minispiele": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const S=F.S,keep=JSON.stringify([S.srs,S.gems,S.day]);
      try{F.C.v.filter(v=>v.lv==="A1").slice(0,40).forEach(v=>F.grade(v.id,true));F.dayRec().games=3;const g=S.gems;
        F.gameMemory();const cs=()=>[...document.querySelectorAll(".memc")];if(cs().length!==12)return "Kartenpaare: "+cs().length+" Karten";
        const t=[];for(let i=0;i<12;i+=2){cs()[i].click();cs()[i+1].click();t.push([i,cs()[i].textContent],[i+1,cs()[i+1].textContent]);await new Promise(r=>setTimeout(r,1150));}
        const m={};for(const[i,x]of t){const v=F.C.v.find(v=>v.de===x||F.vDisplay(v).replace(/^(to|the|a|an)\\s+/i,"")===x);(m[v.id]=m[v.id]||[]).push(i);}
        for(const k in m){for(const i of m[k])if(!cs()[i].classList.contains("ok"))cs()[i].click();}
        await new Promise(r=>setTimeout(r,900));if(!document.querySelector("#gmAgain"))return "Kartenpaare endet nicht";if(S.gems!==g)return "Tagesgrenze für Kristalle greift nicht";
        F.gameScramble();if(!document.querySelector("#scSlot"))return "Buchstabensalat startet nicht";return "ok";
      }finally{F.closeSheet();const k=JSON.parse(keep);S.srs=k[0];S.gems=k[1];S.day=k[2];}})()`),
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
  // B-001: Der simulierte Lerner legt „Satz bauen“ gezielt (lange Sätze schafft Zufallsklicken nicht, A-01).
  // Richtig gelegte Sätze müssen als richtig gelten, bewusst falsch gelegte als falsch; die Runde endet.
  "B-001 Satz bauen": async (c, ctx) => {
    const n = await c.ev(`(()=>{const all=[];for(const t of Object.keys(F.C.tb))for(const x of F.buildLesson(t))if(x.type==="s")all.push(x);
      if(!all.length)return 0;all.sort((a,b)=>b.it.s.split(" ").length-a.it.s.split(" ").length);
      const q=all.slice(0,8).map(x=>({it:x.it,type:"s"}));
      F.closeSheet();F.closeSession();F.render();window.__sStat=null;window.__reseed&&__reseed(4711);
      F.runSession({mode:"lesson",title:"Regress",queue:q,noRetry:true,onFinish:()=>{}});return q[0].it.s.split(" ").length;})()`);
    if (!n) return "keine s-Aufgabe gefunden";
    await c.sleep(200);
    const r = await ctx.runLearner(c, 200);
    const st = JSON.parse((await c.ev(`JSON.stringify(window.__sStat)`)) || "null");
    await c.ev(`F.closeSession();F.render()`);
    if (r.res !== "beendet") return "Runde nicht beendet: " + r.res;
    if (!st || !st.good) return "kein Satz gezielt gelegt";
    if (st.goodOk !== st.good) return `${st.good - st.goodOk} von ${st.good} richtig gelegten Sätzen als falsch gewertet`;
    if (st.bad && st.badOk === st.bad) return "bewusst falsch gelegte Sätze als richtig gewertet";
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
  },
  // B-003: Revision je Spielstand – ein älterer Stand im Speicher überschreibt keinen neueren (simuliert zweites Fenster)
  "B-003 Revision": async c => {
    const r = await c.ev(`(()=>{const out=[];F.closeSheet();F.closeSession();F.render();
      const id=F.S.id,K="fluenta.p."+id,disk=()=>JSON.parse(localStorage.getItem(K));
      F.save(true);const keep=JSON.stringify(disk());
      // a) anderes Fenster speichert neueren Stand, dieses Fenster speichert danach seinen alten
      let d=disk();d.rev++;d.xp.total=999999;localStorage.setItem(K,JSON.stringify(d));
      F.S.xp.total=5;const okA=F.save(true);
      if(okA!==false||disk().xp.total!==999999||F.S.xp.total!==999999)out.push("a: alter Stand hat neueren überschrieben "+disk().xp.total+"/"+F.S.xp.total);
      // b) wieder sichtbar: neueren Stand übernehmen
      d=disk();d.rev++;d.xp.total=777;localStorage.setItem(K,JSON.stringify(d));
      document.dispatchEvent(new Event("visibilitychange"));
      if(F.S.xp.total!==777)out.push("b: sichtbar übernimmt neueren Stand nicht ("+F.S.xp.total+")");
      // c) normales Speichern zählt die Revision hoch
      const rv=F.S.rev;F.S.xp.total++;if(!F.save(true)||disk().rev!==rv+1)out.push("c: Revision nicht hochgezählt");
      // d) Import (adoptState) überschreibt bewusst, mit Revision des Geräts als Basis
      d=disk();d.rev=40;localStorage.setItem(K,JSON.stringify(d));
      const imp=JSON.parse(keep);imp.rev=3;imp.xp.total=42;F.adoptState(imp);F.registerProfile();
      if(disk().xp.total!==42||disk().rev!==41)out.push("d: Import nicht gespeichert "+disk().xp.total+"/"+disk().rev);
      // e) Profil in anderem Fenster gelöscht: nicht wiederbeleben
      const snap=localStorage.getItem(K);localStorage.removeItem(K);F.save(true);
      if(localStorage.getItem(K)!==null||F.S!==null)out.push("e: gelöschtes Profil wiederbelebt");
      localStorage.setItem(K,snap);F.loadProfile(id);
      return out.join("; ")||"ok";})()`);
    await c.sleep(100);
    await c.ev(`F.render()`);
    if (r !== "ok") return r;
    // f) Lektion offen, Profil verschwindet (anderes Fenster/Browserdaten) → Runde schließt, keine Fehler (Review Befund 1)
    const n0 = c.logs.length;
    await c.ev(`(()=>{window.__snap=localStorage.getItem("fluenta.p."+F.S.id);window.__id=F.S.id;F.startUnit(F.nextStep().unit);})()`);
    await c.sleep(300);
    await c.ev(`localStorage.removeItem("fluenta.p."+window.__id);document.dispatchEvent(new Event("visibilitychange"))`);
    await c.sleep(150);
    for (let i = 0; i < 4; i++) {
      await c.ev(`(()=>{const x=document.querySelector("#fNext,#fGo,#opts .opt,#fDunno");x&&x.click();})()`);
      await c.sleep(100);
    }
    const f = await c.ev(`JSON.stringify({S:!!F.S,lesson:document.getElementById("lesson").hidden})`);
    await c.ev(`localStorage.setItem("fluenta.p."+window.__id,window.__snap);F.loadProfile(window.__id);F.render()`);
    await c.sleep(150);
    const errs = c.logs.slice(n0);
    if (errs.length) return "f: Fehler bei offener Lektion nach Entfernen: " + errs[0].slice(0, 120);
    if (f !== '{"S":false,"lesson":true}') return "f: Runde nicht geschlossen " + f;
    return "ok";
  },
  // B-045: Sicherung laden – Strukturprüfung, Rückfrage vor dem Überschreiben, ohne ID neues Profil
  "B-045 Sicherung laden": async c => {
    const r = await c.ev(`(async()=>{const out=[];F.closeSheet();F.closeSession();F.render();
      const id=F.S.id,K="fluenta.p."+id;F.S.xp.total=500;F.save(true);
      const base=JSON.parse(localStorage.getItem(K));
      const wrap=st=>JSON.stringify({app:"fluenta",v:1,state:st});
      // a) beschädigt: nichts ändern
      let m=await F.importBackup(wrap(Object.assign({},base,{srs:"kaputt"})));
      if(!/beschädigt/.test(m)||JSON.parse(localStorage.getItem(K)).xp.total!==500)out.push("a: beschädigte Sicherung nicht abgewiesen");
      // b) gleiche ID: erst Rückfrage, Stand unverändert bis „Überschreiben“
      const older=JSON.parse(JSON.stringify(base));older.xp.total=10;older.updatedAt=1;
      m=await F.importBackup(wrap(older));
      const ask=!!document.querySelector("#cfOk"),warn=!!document.querySelector("#sheet .warn");
      if(!ask)out.push("b: keine Rückfrage");if(!warn)out.push("b: keine Warnung bei neuerem Gerätestand");
      if(JSON.parse(localStorage.getItem(K)).xp.total!==500)out.push("b: vor Bestätigung überschrieben");
      document.querySelector("#cfOk")&&document.querySelector("#cfOk").click();await new Promise(r=>setTimeout(r,400));
      if(JSON.parse(localStorage.getItem(K)).xp.total!==10)out.push("b: nach Bestätigung nicht geladen");
      // c) ohne ID: neues Profil, altes bleibt
      const noid=JSON.parse(JSON.stringify(base));delete noid.id;noid.name="Ohne ID";noid.xp.total=3;
      m=await F.importBackup(wrap(noid));await new Promise(r=>setTimeout(r,400));
      if(F.S.id===id)out.push("c: aktives Profil überschrieben");
      if(!localStorage.getItem(K)||F.profiles().length!==2)out.push("c: kein zweites Profil");
      const nid=F.S.id;F.deleteProfile(nid);F.loadProfile(id);F.S.xp.total=500;F.save(true);
      return out.join("; ")||"ok";})()`);
    await c.ev(`F.closeSheet();F.render()`);
    return r;
  },
  // B-090: ganzer Speicher weg (Browserdaten gelöscht) → Stand im Arbeitsspeicher behalten und neu anlegen
  "B-090 Speicher geleert": async c => {
    const r = await c.ev(`(()=>{const id=F.S.id,xp=F.S.xp.total;const keep={...localStorage};
      localStorage.clear();document.dispatchEvent(new Event("visibilitychange"));
      const d=localStorage.getItem("fluenta.p."+id);const ok=F.S&&F.S.id===id&&d&&JSON.parse(d).xp.total===xp&&F.profiles().some(p=>p.id===id);
      for(const k in keep)if(!localStorage.getItem(k))localStorage.setItem(k,keep[k]);
      return ok?"ok":"Stand verworfen statt wiederhergestellt";})()`);
    await c.ev(`F.loadProfile(F.currentId()||"t1");F.render()`);
    return r;
  },
  // B-086: Jedes Bedienelement trifft man auch 21 px neben der Mitte (Trefferfläche ≥ 44 × 44 px)
  "B-086 Touch-Ziele": async c => {
    const probe = `(()=>{const bad=new Set();const vw=innerWidth;
      document.querySelectorAll("#toast,.toast").forEach(t=>t.remove()); // Hinweise liegen nur kurz über der Seite
      const tb=document.getElementById("tabs"),tabsTop=tb&&!tb.inert&&tb.getBoundingClientRect().height?tb.getBoundingClientRect().top:innerHeight;
      const ft=document.querySelector("#lesson:not([hidden]) #lsFoot"),footTop=ft?ft.getBoundingClientRect().top:innerHeight;
      const vh=Math.min(innerHeight,tabsTop+30,footTop+30); // feste Leisten unten: Elemente darunter nicht bewertbar
      const root=document.querySelector("#lesson:not([hidden])")||document.querySelector("#sheet:not([hidden])")||document;
      for(const el of root.querySelectorAll("button,a[href],input:not([type=checkbox]):not([type=radio]),select,textarea,.chip")){
        if(el.closest("label"))continue;const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;
        if(r.top<0||r.bottom>vh-30||r.left<0||r.right>vw)continue; // nur ganz sichtbare
        const cx=r.left+r.width/2,cy=r.top+r.height/2;const mid=document.elementFromPoint(cx,cy);
        if(!mid||!(mid===el||el.contains(mid)))continue; // verdeckt (z. B. feste Leiste): nicht bewertbar
        for(const [x,y] of [[cx-21,cy],[cx+21,cy],[cx,cy-21],[cx,cy+21]]){const h=document.elementFromPoint(x,y);
          if(!h||!(h===el||el.contains(h))){bad.add((el.id?"#"+el.id:(el.className||el.tagName)+"")+"→"+(h?(h.id||h.className||h.tagName):"null")+"@"+Math.round(Math.max(0,el.getBoundingClientRect().height)));break;}}}
      return [...bad];})()`;
    const all = new Set();
    for (const tab of ["start", "lernen", "ueben", "logbuch", "liga", "profil"]) {
      await c.ev(`F.closeSheet();F.closeSession();F.setTab("${tab}");window.scrollTo(0,0)`);
      await c.sleep(700);
      (await c.ev(probe)).forEach(x => all.add(tab + ":" + x));
    }
    await c.ev(`F.startUnit(F.nextStep().unit)`);
    await c.sleep(700);
    for (let i = 0; i < 6; i++) {
      await c.sleep(600);
      (await c.ev(probe)).forEach(x => all.add("lektion:" + x));
      await c.ev(`(()=>{const b=s=>document.querySelector(s);for(const id of ["#fNext","#fGo"])if(b(id)){b(id).click();return}
        const o=document.querySelector("#opts .opt:not([disabled])");if(o){o.click();b("#fCheck")?.click();return}
        const a=b("#ans");if(a){a.value="x";a.dispatchEvent(new Event("input",{bubbles:true}));b("#fCheck")?.click();return}
        b("#fDunno")?.click();})()`);
      await c.sleep(150);
    }
    await c.ev(`F.closeSession();F.render()`);
    return all.size ? "zu klein: " + [...all].join(", ") : "ok";
  },
  // B-106: Nichts darf die Seite breiter machen als das Gerät. Nur mit Handy-Emulation sichtbar: Dann wächst innerWidth, feste Leisten rutschen aus dem Bild
  "B-106 Seitenbreite": async c => {
    const bad = [];
    const at = async (w, label) => {
      const r = await c.ev(`(()=>{const vw=innerWidth,off=[...document.querySelectorAll("#tabs button,.dock button,#lsFoot button,#sheet button")]
        .filter(b=>{const r=b.getBoundingClientRect();return r.width&&!b.closest("[hidden]")&&(r.right>${w}+1||r.left<-1)&&!b.closest(".hscroll")}).map(b=>b.id||b.className||b.textContent.trim().slice(0,15));return {vw,off};})()`);
      if (r.vw !== w) bad.push(`${label}@${w}: Seite ${r.vw} breit`);
      if (r.off.length) bad.push(`${label}@${w}: außerhalb ${r.off.slice(0, 3).join(", ")}`);
    };
    try {
      for (const [w, h] of [[360, 640], [390, 844], [820, 1180]]) {
        await c.size(w, h, true);
        await c.ev(`F.closeSheet();F.closeSession();0`);
        for (const tab of ["start", "lernen", "ueben", "logbuch", "liga", "profil"]) {
          await c.ev(`F.setTab("${tab}");0`);
          await c.sleep(250);
          await at(w, tab);
        }
        await c.ev(`F.setTab("lernen");F.startUnit(F.nextStep().unit);0`);
        await c.sleep(400);
        await at(w, "lektion");
        await c.ev(`F.closeSession();0`);
      }
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.closeSheet();F.closeSession();F.setTab("lernen");0`);
    }
    return bad.length ? bad.join("; ") : "ok";
  },
  // B-113: Bei wenig Höhe (Handy-Browser mit Adressleiste) liegt keine Antwort unter der Fußleiste, beim Schreiben bleibt
  // das Feld über der Tastatur, und der Name der aktuellen Insel liegt nicht hinter der Startleiste
  "B-113 Wenig Höhe": async c => {
    const bad = [];
    try {
      for (const [w, h] of [[390, 664], [360, 640], [375, 553]]) {
        await c.size(w, h, true);
        // lange Grammatik-Lücken, Dialoge und Hörtexte (R1), in der Lektion und im Bosskampf
        for (const boss of [false, true]) {
          const n = await c.ev(`(async()=>{let max=-999,w="";const len=i=>(i.m||i.c||i.q)+(i.de||"")+(i.q||i.c?i.o.join():""),top=(f,n)=>F.C.items.filter(f).sort((a,b)=>len(b).length-len(a).length).slice(0,n);const its=[...top(i=>i.kind==="m",60).filter((x,i)=>i%6===0),...top(i=>i.kind==="dlg",10),...top(i=>i.read&&F.C.rb[i.read].listen,6)];
            for(const it of its){F.runSession({mode:"${boss ? "boss" : "practice"}",title:"G",queue:[it.kind==="m"?F.qFor(it,{type:"m"}):F.qFor(it)],${boss ? 'boss:{name:"Hank",key:"A1.1"},':""}});await new Promise(r=>setTimeout(r,300));const o=[...document.querySelectorAll("#opts .opt")].pop(),f=document.querySelector("#lsFoot");if(o){const d=Math.round(o.getBoundingClientRect().bottom-f.getBoundingClientRect().top);if(d>max){max=d;w=it.id}}const pl=document.querySelector(".player");if(pl&&[...pl.querySelectorAll("button")].some(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>pl.getBoundingClientRect().right)){max=999;w="Player zu breit"}F.closeSession()}return [max,w]})()`);
          if (n[0] === -999) bad.push(`Aufgabe@${w}x${h}: keine Antworten`);
          else if (n[0] > 0) bad.push(`Aufgabe${boss ? " im Boss" : ""}@${w}x${h}: ${n[1]} ${n[0]} px verdeckt`);
        }
        // Hilfsrunde mit Regel-Link und aufgedeckte Sprechaufgabe (E-064, F-091)
        const x = await c.ev(`(async()=>{let max=-999,w="";const f=()=>document.querySelector("#lsFoot").getBoundingClientRect().top,m=(e,n)=>{const d=Math.round(e.getBoundingClientRect().bottom-f());if(d>max){max=d;w=n}},z=()=>new Promise(r=>setTimeout(r,300));
          const len=i=>(i.m||"")+(i.de||"")+(i.o||[]).join(),L=(k,n)=>F.C.items.filter(i=>i.kind===k).sort((a,b)=>len(b).length-len(a).length).slice(0,n);
          for(const it of L("m",24).filter((_,i)=>i%4===0)){F.S.seenRule[it.topic]=F.today();F.runSession({mode:"lesson",title:"H",help:true,intro:F.C.tb[it.topic],queue:[{it,type:"m"}]});for(let g=0;g<9&&!document.querySelector("#opts");g++)document.querySelector("#fGo").click();await z();m([...document.querySelectorAll("#opts .opt")].pop(),"Hilfe "+it.id);F.closeSession()}
          for(const it of F.C.items.filter(i=>i.id==="b2-nondef:7"||(i.kind==="t"&&i.a.length>1)).filter(i=>F.itemSolution(i).split(" ").length<=10).sort((a,b)=>F.itemSolution(b).length-F.itemSolution(a).length).slice(0,5)){F.runSession({mode:"practice",title:"S",queue:[{it,type:"speak",say:true}]});document.querySelector("#spShow").click();await z();m(document.querySelector("#spRate"),"Sagen "+it.id);F.closeSession()}
          return [max,w]})()`);
        if (x[0] > 0) bad.push(`@${w}x${h}: ${x[1]} ${x[0]} px verdeckt`);
        // B-127: dieselben Fragen im Bosskampf, dazu Lücken im Wort-Satz
        const y = await c.ev(`(async()=>{let max=-999,w="";const len=v=>(v.ex||"").length,vs=F.C.v.filter(v=>F.gapFor(v)).sort((a,b)=>len(b)-len(a)).slice(0,40).filter((v,i)=>i%10===0);
          for(const type of ["vmc","vmcr","vgap","vlisten"])for(const it of vs){F.runSession({mode:"boss",title:"G",boss:{name:"Hank",key:"A1.1"},queue:[F.qFor(it,{type,adaptive:false,fresh:false,...(type==="vgap"?{gap:F.gapFor(it)}:{})})]});await new Promise(r=>setTimeout(r,60));const o=[...document.querySelectorAll("#opts .opt")].pop(),d=o?Math.round(o.getBoundingClientRect().bottom-document.querySelector("#lsFoot").getBoundingClientRect().top):999;if(d>max){max=d;w=type+" "+it.en}F.closeSession()}return [max,w]})()`);
        if (y[0] > 0) bad.push(`Boss@${w}x${h}: ${y[1]} ${y[0]} px verdeckt`);
        for (const type of ["vmc", "vmcr", "vlisten"]) {
          await c.ev(`F.runSession({mode:"practice",title:"Wortschatz",queue:F.C.v.slice(0,40).filter((v,i)=>i%5===0).map(v=>({it:v,type:"${type}"}))});0`);
          await c.sleep(350);
          const n = await c.ev(`(()=>{const o=[...document.querySelectorAll("#opts .opt")].pop(),f=document.querySelector("#lsFoot");return o?Math.round(o.getBoundingClientRect().bottom-f.getBoundingClientRect().top):-999})()`);
          if (n === -999) bad.push(`${type}@${w}x${h}: keine Antworten`);
          else if (n > 0) bad.push(`${type}@${w}x${h}: letzte Antwort ${n} px verdeckt`);
          await c.ev(`F.closeSession();0`);
        }
      }
      await c.size(390, 374, true); // 390x664 mit rund 290 px Tastatur
      await c.ev(`F.runSession({mode:"practice",title:"Wortschatz",queue:F.C.v.slice(0,3).map(v=>({it:v,type:"vtype"}))});F.kbd&&F.kbd(true);0`);
      await c.sleep(400);
      const n = await c.ev(`(()=>{const o=document.querySelector("#ans"),f=document.querySelector("#lsFoot");return Math.round(o.getBoundingClientRect().bottom-f.getBoundingClientRect().top)})()`);
      if (n > 0) bad.push(`Eingabefeld ${n} px hinter der Fußleiste`);
      await c.ev(`F.closeSession();0`);
      await c.size(390, 664, true);
      await c.ev(`F.closeSheet();F.setTab("lernen");0`);
      await c.sleep(400);
      const s = await c.ev(`(()=>{const m=document.querySelector(".mnode.next"),i=m&&m.closest(".isle"),p=i&&i.querySelector(".signpost"),d=document.querySelector("#dock");return p&&d?Math.round(p.getBoundingClientRect().bottom-d.getBoundingClientRect().top):0})()`);
      if (s > 0) bad.push(`Inselname ${s} px hinter der Startleiste`);
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.closeSheet();F.closeSession();F.setTab("lernen");0`);
    }
    return bad.length ? bad.join("; ") : "ok";
  },
  // B-114: „Auch richtig“ wiederholt nicht die Lösung, die schon darüber steht
  "B-114 Auch richtig": async c => {
    await c.ev(`F.runSession({mode:"practice",title:"Übersetzen",queue:F.C.items.filter(i=>i.kind==="t"&&i.a.length>2).slice(0,1).map(i=>({it:i,type:"t"}))});0`);
    await c.sleep(300);
    const r = await c.ev(`(()=>{const it=F.C.items.filter(i=>i.kind==="t"&&i.a.length>2)[0];if(!it)return "keine Aufgabe";document.querySelector("#fDunno").click();const t=document.querySelector("#lsFoot").innerText.split(/auch richtig/i);if(t.length<2)return "Abschnitt fehlt";return t[1].split("\\n").map(x=>x.trim()).includes(it.a[0])?"Lösung doppelt: "+it.a[0]:"ok"})()`);
    await c.ev(`F.closeSession();0`);
    return r;
  },
  // F-093: Die App beginnt auf der Übersicht; ohne Lerndaten keine leeren Werte; Hauptknopf wie auf der Karte
  "Übersicht": async c => {
    const r = await c.ev(`(()=>{const out=[],S=F.S,snap=JSON.stringify({s:S.srs,a:S.area}),v=()=>document.querySelector("#view");F.closeSheet();F.closeSession();try{
        const tabs=[...document.querySelectorAll("#tabs [data-tab]")].map(b=>b.dataset.tab);if(tabs[0]!=="start"||tabs[1]!=="lernen")out.push("Reihenfolge im Menü: "+tabs);
        S.srs={};S.area={};F.setTab("start");if(document.querySelector("#stWeek,#stQuests,#stSkills,#stLiga")||/\\b0 %/.test(v().textContent))out.push("leere Werte bei neuem Spieler");
        if(!document.querySelector("#goNext"))out.push("kein Startknopf");
        const o=JSON.parse(snap);S.srs=o.s;if(!Object.keys(S.srs).length)S.srs={x:{s:1,ok:1,ko:0,due:F.today()}};S.area={[F.LV[S.maxLevel]]:{w:[18,20],g:[8,20]}};
        F.setTab("start");for(const id of ["stWeek","stQuests","stSkills","stLiga","stLog"])if(!document.getElementById(id))out.push(id+" fehlt");
        if(document.querySelector("#stSkills [data-area]").dataset.area!=="g")out.push("nicht der schwächste Bereich");
        const a=document.querySelector(".docktxt b").textContent;F.setTab("lernen");if(document.querySelector(".docktxt b").textContent!==a)out.push("Start und Karte zeigen Verschiedenes");
        document.querySelector("#topAv").click();if(!document.querySelector("#prHead"))out.push("Gesicht öffnet das Profil nicht");
      }finally{const o=JSON.parse(snap);S.srs=o.s;S.area=o.a;F.setTab("lernen");F.save(true)}return out})()`);
    const url = await c.ev(`location.href.split("#")[0]`);
    await c.goto("about:blank", 100);
    await c.goto(url + "#lernen", 900);
    if (!(await c.ev(`!!document.querySelector(".start")`))) r.push("frisch geöffnet nicht auf der Übersicht");
    if ((await c.ev(`location.hash`)) !== "#start") r.push("Adresse passt nicht zur Übersicht");
    if ((await c.ev(`(()=>{const d=F.S.day.date;F.setTab("ueben");F.S.day.date="2000-01-01";document.dispatchEvent(new Event("visibilitychange"));const ok=!!document.querySelector(".start");F.S.day.date=F.today();return ok})()`)) !== true) r.push("neuer Tag beginnt nicht auf der Übersicht");
    await c.ev(`F.setTab("lernen");0`);
    return r.length ? r.join("; ") : "ok";
  },
  // F-094: ein Lerntag wird genau einmal belohnt, Kiste bei 5 von 7, Meilensteine einmal, Serie nach Pause zurückholbar, nichts zu breit
  // F-095: Lernplan (Auswahl, Kalenderdatei), Wochenrückblick mit echten Zahlen, zwei Geräte
  "Lernplan": async c => {
    const r = [];
    for (const [w, h] of [[360, 640], [375, 553]]) {
      await c.size(w, h, true);
      r.push(...(await c.ev(`(async()=>{const out=[],S=F.S,snap=JSON.stringify(S),no=(x,m)=>{if(!x)out.push("${w}: "+m)},$=q=>document.querySelector(q),t=F.today(),sh=$("#sheet");
        const wide=n=>{for(const e of sh.querySelectorAll("*")){const q=e.getBoundingClientRect();if(q.width&&q.right>innerWidth+1&&!e.closest("svg")){no(0,n+" zu breit: "+(e.className||e.tagName));break}}for(const b of sh.querySelectorAll("button"))if(b.offsetHeight<44)no(0,n+": Knopf unter 44 px: "+b.textContent)};
        const nv=(k,v)=>Object.defineProperty(navigator,k,{value:v,configurable:true}),cu=URL.createObjectURL,ck=HTMLAnchorElement.prototype.click;let blob=null,name="";
        try{F.closeSheet();S.plan={};S.xp.days={[t]:50};if(!Object.keys(S.srs).length)S.srs={x:{s:1,ok:1,ko:0,d:t}};S.league.msg="";F.setTab("start");F.render();
          no($("#stPlan"),"kein Angebot nach dem ersten Lerntag");$("#stPlan").click();wide("Lernplan");
          const day=i=>sh.querySelector('#plDays [data-i="'+i+'"]');for(const i of [0,1,2,3,4])day(i).click();no($("#plCal").disabled&&$("#plSave").disabled,"Plan ohne Tag möglich");
          day(2).click();day(6).click();$("#plTime").value="07:05";$("#plTime").dispatchEvent(new Event("input"));
          URL.createObjectURL=b=>{blob=b;return "blob:x"};HTMLAnchorElement.prototype.click=function(){name=this.download};nv("canShare",()=>false);$("#plCal").click();await 0;await 0;
          no(name==="fluenta-lernplan.ics"&&blob&&/^text\\/calendar/.test(blob.type),"keine Kalenderdatei");const ics=await blob.text(),L=ics.split("\\r\\n");
          no(!/[^\\r]\\n/.test(ics)&&L.every(x=>new TextEncoder().encode(x).length<=75),"Zeilen nicht nach RFC 5545");
          no(L.includes("RRULE:FREQ=WEEKLY;BYDAY=WE,SU")&&L.includes("BEGIN:VALARM"),"Wiederholung falsch: "+ics);
          no(/Kalenderdatei erstellt/.test($("#plMsg").textContent),"Hinweis nach Download fehlt");
          // iPhone-App vom Home-Bildschirm: teilen oder Anleitung, nie Download (WebKit 290847)
          const F1=new Blob(["x"],{type:"text/calendar"});name="";nv("standalone",true);no(await F.saveFile(F1,"a.ics")===""&&!name,"Download in der iPhone-App");
          const mm=window.matchMedia;window.matchMedia=()=>({matches:true});try{let sent=0;nv("canShare",()=>true);nv("share",async o=>{sent=o.files.length});no(await F.saveFile(F1,"a.ics")==="geteilt"&&sent===1&&!name,"Teilen nicht genutzt");nv("share",async()=>{throw new TypeError("x")});nv("standalone",false);no(await F.saveFile(F1,"a.ics")==="geladen"&&name==="a.ics","kein Download nach Fehler beim Teilen")}finally{window.matchMedia=mm}
          // Montag 08:00: erster Termin ist der nächste geplante Tag, nie in der Vergangenheit
          const p=F.plan(),st=(d,pl)=>/DTSTART:(\\w+)/.exec(F.planIcs(pl||p,new Date(d)))[1];
          no(st("2026-06-01T08:00")==="20260603T070500","erster Termin "+st("2026-06-01T08:00"));no(st("2026-06-03T07:05")==="20260607T070500","Termin beginnt in der Vergangenheit");no(st("2026-10-24T12:00")==="20261025T070500","Zeitumstellung: "+st("2026-10-24T12:00"));
          no(F.planText({days:[0,1,2,4],time:"18:30"})==="Mo bis Mi, Fr um 18:30"&&F.planDays([5,6])==="Sa, So","Plantext");
          $("#plSave").click();no(!$("#stPlan")&&sh.hidden,"Angebot bleibt trotz Plan");F.setPlan([2,6],"07:05");no(F.plan().n===p.n,"gleicher Plan zählt als Änderung");
          F.setPlan([2],"07:05");no(F.plan().n===p.n+1,"Änderung ohne neue SEQUENCE");
          for(const bad of [{days:"x",time:"18:30"},{days:[9],time:"18:30"},{days:[1],time:"<b>"}]){S.plan=bad;no(F.plan()===null,"kaputter Plan gilt: "+JSON.stringify(bad))}
          S.plan={off:1};F.render();no(!$("#stPlan"),"Angebot trotz Ablehnung");
          // Rückblick: Zahlen der Vorwoche, nicht der laufenden
          const mon=F.weekOf(new Date()).mon,lm=F.addDays(mon,-7),l2=F.addDays(mon,-14),d=(m,i)=>F.addDays(m,i);
          S.xp.days={[d(lm,0)]:5,[d(lm,2)]:5,[d(lm,6)]:5,[d(l2,1)]:5,[t]:5};S.time={[d(lm,0)]:600,[d(lm,2)]:300,[t]:900};S.track={[l2]:40,[lm]:52,[mon]:60};S.fixes={[lm]:3,[mon]:9};S.plan={days:[0,2,4,6],time:"18:30",since:l2,n:0};
          const id=F.weekOf(new Date(lm+"T12:00")).id,v=F.weekReview(id);no(v.days===3&&v.before===1&&v.mins===15&&v.words===12&&v.fixed===3&&v.plan===4,"Rückblick: "+JSON.stringify(v));
          S.plan.since=d(lm,1);no(F.weekReview(id).plan===0,"angebrochene Woche am Plan gemessen");S.plan.since=l2;
          delete S.track[l2];S.created=l2;no(F.weekReview(id).words===null,"Zuwachs ohne Vergleichswert");S.created=lm;no(F.weekReview(id).words===52,"erste Woche ohne Zuwachs");S.track[l2]=40;S.created=l2;
          // Wochenwechsel der Liga bringt den Rückblick auf die Startseite, "Heute dran" bleibt sichtbar
          S.league.week=id;S.league.msg="";F.League.rollover();no(S.league.msg&&S.league.rev===id,"Wochenwechsel ohne Rückblick");F.render();no($("#stReview"),"Rückblick fehlt");scrollTo(0,0);
          const g=$("#goNext").getBoundingClientRect(),nav=$("nav").getBoundingClientRect();if(${h}>600)no(g.bottom<=nav.top+1,"Startknopf "+Math.round(g.bottom-nav.top)+" px verdeckt");
          $("#stReview").click();wide("Rückblick");no($("#rvOk").getBoundingClientRect().bottom<=innerHeight,"Knopf im Rückblick "+Math.round($("#rvOk").getBoundingClientRect().bottom-innerHeight)+" px unter dem Rand");no(/3 von 4 geplanten/.test(sh.textContent)&&/12 Wörter mehr/.test(sh.textContent)&&/3 Fehler/.test(sh.textContent)&&sh.textContent.includes(S.league.msg),"Rückblick unvollständig: "+sh.textContent);
          $("#rvPlan").click();no(!S.league.msg&&$("#plDays"),"Plan anpassen führt nicht zum Plan");F.closeSheet();no(!$("#stReview"),"gelesener Rückblick bleibt");
          S.league.week=id;S.league.msg="x";S.league.rev=F.weekOf(new Date(F.addDays(mon,-70)+"T12:00")).id;S.league.msg="Letzte Woche: Platz 1 von 10 mit 0 XP.";F.render();no(/Woche ab/.test($("#stReview").textContent),"alte Woche heißt letzte Woche");$("#stReview").click();no(/Pause/.test(sh.textContent)&&!/0 XP/.test(sh.textContent),"Woche ohne Lerntag");$("#rvOk").click();
          // Fehler zählt in der laufenden Woche; zwei Geräte
          S.err={q:{n:1,fix:1}};S.fixes={};F.grade("q",true);no(S.fixes[mon]===1,"behobener Fehler nicht gezählt");
          const a=JSON.parse(JSON.stringify(S)),b=JSON.parse(JSON.stringify(S));a.updatedAt=2;b.updatedAt=1;a.plan={};b.plan={days:[1],time:"08:00"};b.fixes={[mon]:4};const j=F.joinStates(a,b);no(j.plan.time==="08:00"&&j.fixes[mon]===4,"Zusammenführen");
        }finally{for(const k of ["canShare","share","standalone"])delete navigator[k];URL.createObjectURL=cu;HTMLAnchorElement.prototype.click=ck;F.closeSheet();const o=JSON.parse(snap),rv=S.rev;for(const k in S)delete S[k];Object.assign(S,o,{rev:rv});F.save(true);F.setTab("lernen")}return out})()`)));
    }
    await c.size(390, 844, true);
    return r.length ? [...new Set(r)].join("; ") : "ok";
  },
  "Belohnungen": async c => {
    const r = [];
    r.push(...(await c.ev(`(()=>{const out=[],S=F.S,snap=JSON.stringify(S),t=F.today(),ago=n=>F.addDays(t,-n),wk=F.weekOf(new Date()),no=(x,m)=>{if(!x)out.push(m)};
      const reset=(st,days)=>{S.streak=Object.assign({count:0,last:"",best:0,freezes:0},st);S.rew={day:"",w:{},got:{}};S.xp.days={};days.forEach(d=>S.xp.days[d]=50);F.streakGot=0;F.checkDay();S.rew={day:"",w:{},got:{}}};
      try{F.closeSheet();F.closeSession();
        reset({},[]);no(F.checkDay()===null,"Belohnung ohne Lerntag");
        const g0=S.gems;F.addXP(50);const d1=F.checkDay();no(d1&&d1.n===1&&S.gems-g0===5,"erster Tag: "+JSON.stringify(d1));F.addXP(50);no(F.checkDay()===null,"zweite Runde am selben Tag belohnt");
        reset({count:2,last:ago(1),best:2},[]);F.addXP(50);const d3=F.checkDay();no(d3.gear.length===1&&d3.gear[0].n==="Rahmen Tau","3 Tage ohne Rahmen");
        S.rew.day="";const again=F.checkDay();no(again&&!again.gear.length,"Meilenstein doppelt");
        for(const [n] of F.MILES)no(F.gearFor("day",n),"Meilenstein ohne Gegenstand: "+n);
        reset({},wk.days.filter(d=>d!==t).slice(0,3));F.addXP(50);no(!F.checkDay().box,"Kiste schon bei 4 Tagen");
        reset({},wk.days.filter(d=>d!==t).slice(0,4));F.addXP(50);no(F.checkDay().box===40&&F.boxes()===1,"keine Kiste bei 5 Tagen");S.rew.day="";no(!F.checkDay().box,"zweite Kiste in einer Woche");
        // Serienschutz: Tag bleibt sichtbar geschützt
        reset({count:5,last:ago(2),best:5,freezes:1},[]);F.addXP(50);no(S.streak.count===6&&S.streak.ice[ago(1)]&&F.checkDay().say.length===1,"Serienschutz: "+JSON.stringify(S.streak));
        // Pause ohne Schutz: Serie weg, nach drei Tagen am Stück zählt sie wieder mit
        reset({count:12,last:ago(4),best:12},[]);no(F.streakBack().n===12&&F.streakBack().left===3,"kein Rückweg nach Pause");F.addXP(50);
        no(S.streak.count===1&&F.streakBack().left===2,"Tag 1 nach Pause: "+JSON.stringify(S.streak));
        S.streak.last=ago(1);S.streak.lost.d=ago(1);F.addXP(5);no(S.streak.count===2,"Tag 2 nach Pause");
        S.streak.last=ago(1);S.streak.lost.d=ago(2);F.addXP(5);no(S.streak.count===15&&S.streak.best===15&&!S.streak.lost&&!F.streakBack(),"Tag 3 holt nichts zurück: "+JSON.stringify(S.streak));
        reset({count:12,last:ago(30),best:12},[]);no(!F.streakBack(),"Rückweg nach 30 Tagen");F.addXP(50);no(S.streak.count===1&&!S.streak.lost,"alte Serie nach 30 Tagen gemerkt");
        reset({count:12,last:ago(10),best:12},[]);no(!F.streakBack(),"Rückweg nach 9 Tagen Pause");reset({count:12,last:ago(4),best:12,backAt:ago(20)},[]);no(!F.streakBack(),"zweiter Rückweg in 30 Tagen");
        reset({count:2,last:ago(1),best:5,lost:{n:5,d:ago(2)}},[]);F.addXP(5);no(S.streak.count===8&&S.streak.freezes===1,"Rückweg über die 7 ohne Serienschutz: "+JSON.stringify(S.streak));
        // zwei Geräte: Kisten und Meilensteine zusammen, Tag nicht doppelt
        const a=JSON.parse(JSON.stringify(S)),b=JSON.parse(JSON.stringify(S));a.updatedAt=2;b.updatedAt=1;a.rew={day:ago(1),w:{x:1},got:{3:t}};b.rew={day:t,w:{y:1},got:{7:t}};b.own={r7:1};const j=F.joinStates(a,b);
        no(j.rew.day===t&&Object.keys(j.rew.w).length===2&&j.rew.got[3]&&j.rew.got[7]&&j.own.r7,"Zusammenführen: "+JSON.stringify(j.rew));
        // Shop: Rahmen kaufen legt ihn an, kein Doppel-XP mehr
        S.own={};S.gems=150;no(F.buy("r7")===""&&S.gems===0&&S.av.r===7&&F.buy("r7")!=="","Rahmenkauf");no(!F.SHOP.some(x=>/boost/.test(x.id)),"Doppel-XP im Shop");
      }finally{const o=JSON.parse(snap),rv=S.rev;for(const k in S)delete S[k];Object.assign(S,o,{rev:rv});F.save(true)}return out})()`)));
    for (const [w, h] of [[360, 640], [375, 553]]) {
      await c.size(w, h, true);
      r.push(...(await c.ev(`(()=>{const out=[],S=F.S,snap=JSON.stringify(S),t=F.today();try{S.time={};S.xp.days={};for(let i=1;i<40;i++)if(i%6)S.xp.days[F.addDays(t,-i)]=50;S.streak={count:5,last:F.addDays(t,-1),best:99,freezes:0,lost:{n:120,d:F.addDays(t,-1)}};S.track={"2026-01-05":9,"2026-01-12":1200};
        if(!Object.keys(S.srs).length)S.srs={x:{s:1,ok:1,ko:0,due:t}};F.setTab("start");document.querySelector("#stWeek").click();const sh=document.querySelector("#sheet");
        const wide=(b,n)=>{for(const e of b.querySelectorAll("*")){const q=e.getBoundingClientRect();if(q.width&&q.right>innerWidth+1&&!e.closest("svg")){out.push("${w} "+n+" zu breit: "+(e.className||e.tagName));break}}};wide(sh,"Kurs");
        const m=sh.querySelector(".calhead b").textContent;sh.querySelector("#calPrev").click();if(!sh.querySelector(".cal .some"))out.push("Kalender leer");if(sh.querySelector(".calhead b").textContent===m)out.push("Monat wechselt nicht");for(const b of sh.querySelectorAll("button"))if(b.offsetHeight<44)out.push("Knopf unter 44 px: "+b.textContent.slice(0,20));
        // echter Ablauf: Lerntag steht nach dem Ergebnis als eigener Schritt ganz im Bild, mit Kiste und Meilenstein
        F.closeSheet();F.checkDay();S.rew={day:"",w:{},got:{}};S.streak={count:6,last:F.addDays(t,-1),best:6,freezes:0};delete S.xp.days[t];F.weekOf(new Date()).days.filter(d=>d!==t).slice(0,4).forEach(d=>S.xp.days[d]=50);
        F.runSession({mode:"practice",title:"T",queue:F.C.v.slice(0,6).map(i=>F.qFor(i,{rev:true}))});let g=0;while(!document.querySelector("#fDone")&&g++<99){const b=["#fNext","#fGo","#fDunno"].map(x=>document.querySelector(x)).find(x=>x&&!x.disabled);if(!b)break;b.click()}
        const fd=document.querySelector("#fDone");if(!fd)out.push("Runde endet nicht");else{fd.click();const dw=document.querySelector(".daywin"),ft=document.querySelector("#lsFoot");if(!dw||!document.querySelector("#fDay"))out.push("Lerntag fehlt nach der Runde");else{wide(dw,"Lerntag-Schritt");if(!dw.querySelector("[data-wear]"))out.push("Kopftuch fehlt");const lo=dw.getBoundingClientRect().bottom,top=ft.getBoundingClientRect().top;if(lo>top+1)out.push("${w}: Lerntag "+Math.round(lo-top)+" px verdeckt");document.querySelector("#fDay").click();if(!document.querySelector("#lesson").hidden)out.push("Lerntag schließt nicht")}}
        F.shopSheet();wide(sh,"Shop");const box=document.createElement("div");box.className="result";document.querySelector("#view").append(box);box.innerHTML=F.dayWin({n:100,gems:10,back:0,say:["x"],box:40,gear:F.MILES.map(x=>Object.assign(F.gearFor("day",x[0]),{why:x[0]+" Tage in Folge",gems:250}))});wide(box,"Lerntag");
      }finally{F.closeSheet();const o=JSON.parse(snap),rv=S.rev;for(const k in S)delete S[k];Object.assign(S,o,{rev:rv});F.save(true);F.setTab("lernen")}return out})()`)));
    }
    await c.size(390, 844, true);
    return r.length ? [...new Set(r)].join("; ") : "ok";
  },
  // B-115: Startleiste in jedem Zustand lesbar, nach verlorenem Boss zuerst üben, dann Revanche
  // B-116: höchstens zwei Wiederholungsrunden am Stück
  "B-115 Startleiste": async c => {
    const r = [];
    try {
      // Reiter nur einmal wechseln, dann neu zeichnen: Chrome ignoriert Adresswechsel ab rund 200 in 10 s, das ließ B-053 zufällig scheitern
      for (const [w, h] of [[360, 640], [390, 797], [412, 839]]) {
        await c.size(w, h, true);
        r.push(...(await c.ev(`(()=>{const out=[],ns0=F.nextStep,rf0=F.reviewFirst;try{F.closeSheet();F.reviewFirst=()=>false;
          const st=[...F.C.stages.map(s=>({kind:"boss",stage:s})),...F.LV.map(lv=>({kind:"endboss",lv})),...Object.values(F.C.units).map(u=>({kind:"unit",unit:u,stage:F.stageById(u.stage),rematch:{kind:"boss",stage:F.stageById(u.stage)},left:3})),null];
          for(const tab of ["start","lernen"]){F.setTab(tab);for(const n of st){F.nextStep=()=>n;F.render();const t=document.querySelector(".docktxt");
            for(const e of t.children){if(!e.offsetWidth)continue;if(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+2)out.push("${w}: abgeschnitten: "+e.textContent.slice(0,40))}
            if(t.clientWidth<120)out.push("${w}: Text nur "+t.clientWidth+" px breit, Knopf "+document.querySelector("#goNext").offsetWidth)}}
          }finally{F.nextStep=ns0;F.reviewFirst=rf0;F.render()}return [...new Set(out)].slice(0,4)})()`)));
      }
      r.push(...(await c.ev(`(()=>{const out=[],S=F.S,snap=JSON.stringify({b:S.boss,f:S.bossFail,u:S.units,d:S.day}),rf=F.dueList;try{
        const st=F.stagesOf(F.LV[S.maxLevel])[0];delete S.boss[st.id];S.bossFail[st.id]=[];st.units.forEach(u=>S.units[u.key]={st:1,open:true});
        if(F.nextStep().kind!=="boss")out.push("Boss nicht dran: "+JSON.stringify([F.nextStep().kind,st.id,(F.nextStep().stage||{}).id]));
        S.bossFail[st.id]=[st.units[1].key];const n=F.nextStep();
        if(n.kind!=="unit"||n.unit!==st.units[1]||!n.rematch)out.push("nach Niederlage nicht zuerst üben");
        F.dueList=()=>Array(20).fill({});F.dayRec().revRow=0;if(!F.reviewFirst())out.push("fällige Karten ohne Vorrang");
        F.dayRec().revRow=2;if(F.reviewFirst())out.push("dritte Wiederholung am Stück");
      }finally{F.dueList=rf;const o=JSON.parse(snap);S.boss=o.b;S.bossFail=o.f;S.units=o.u;S.day=o.d}return out})()`)));
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.setTab("lernen");0`);
    }
    return r.length ? r.join("; ") : "ok";
  },
  // B-117: Wortschatz-Runde mit neuen Wörtern holt fällige Karten statt gerade erst geübter
  "B-117 Rückstau": async c =>
    c.ev(`(()=>{const S=F.S,snap=JSON.stringify({s:S.srs,d:S.day});try{
      const us=Object.values(F.C.units).filter(u=>u.kind==="v"&&F.wordsOfUnit(u).length>=12),u=us[0],w=F.wordsOfUnit(u),later=F.addDays(F.today(),20);
      S.srs={};w.slice(2).forEach(x=>S.srs[x.id]={s:4,d:later,ok:3,ko:0});
      F.wordsOfUnit(us[1]).slice(0,12).forEach(x=>S.srs[x.id]={s:2,d:F.addDays(F.today(),-1),ok:2,ko:0});
      F.startVocabUnit(u);const q=F.session().queue,due=q.filter(x=>x.it&&x.type!=="pairs"&&S.srs[x.it.id]&&F.isDue(x.it.id)).length,idle=q.filter(x=>x.it&&x.type!=="pairs"&&x.type!=="speak"&&S.srs[x.it.id]&&!F.isDue(x.it.id)).length;
      F.closeSession();return due>=8&&!idle?"ok":"fällig "+due+", nicht fällig "+idle
    }finally{const o=JSON.parse(snap);S.srs=o.s;S.day=o.d}})()`),
  // B-120: richtige Antwort wächst höchstens auf 104 %, Serien-Hinweis einzeilig in der Szene, Belohnung bremst nicht
  "B-120 Spielgefühl": async c => {
    const bad = [];
    try {
      for (const [w, h] of [[320, 568], [360, 640], [390, 664]]) {
        await c.size(w, h, true);
        await c.ev(`F.runSession({mode:"practice",title:"G",queue:F.C.items.filter(i=>i.kind==="m").slice(0,2).map(i=>F.qFor(i,{type:"m"}))});0`);
        await c.sleep(300);
        bad.push(...(await c.ev(`(()=>{const out=[];const o=document.querySelector("#opts .opt");o.classList.add("ok");const k=o.getAnimations().flatMap(a=>a.effect.getKeyframes()).map(x=>+((/scale\\(([\\d.]+)/.exec(x.transform||"")||[])[1]||1));
          if(!k.length||Math.max(...k)>1.04)out.push("${w}: Antwort wächst auf "+Math.max(0,...k));
          F.toast("10 in Folge: XP × 2","serie");F.toast("5 in Folge: XP × 1,5","serie");
          for(const t of document.querySelectorAll(".toast")){const r=t.getBoundingClientRect(),b=document.querySelector("#lsBody").getBoundingClientRect();
            if(r.height>46)out.push("${w}: Hinweis mehrzeilig, "+Math.round(r.height)+" px");
            if(t.scrollWidth>t.clientWidth+1||r.left<0||r.right>innerWidth)out.push("${w}: Hinweis läuft aus dem Schild");
            if(r.bottom>b.top+1)out.push("${w}: Hinweis "+Math.round(r.bottom-b.top)+" px über der Aufgabe");
            if(getComputedStyle(t).color==="rgb(255, 255, 255)")out.push("weiße Schrift auf Gelb");t.remove()}
          F.closeSession();return out})()`)));
      }
      await c.size(390, 844, true);
      bad.push(...(await c.ev(`(async()=>{const out=[],snap=JSON.stringify(F.S),box=document.createElement("div");
        for(const n of ["ok","no","tap","combo5","combo10","end","perfect","level","boss","lose","hit","find","sail","coin"])F.sfx(n,3);
        box.innerHTML='<div class="result"><i></i><div class="bigxp">+120 <small>XP</small></div></div>';document.body.appendChild(box);
        F.revealResult(box,120,true);const x=box.querySelector(".bigxp");await new Promise(r=>setTimeout(r,120));
        box.dispatchEvent(new Event("pointerdown"));if(x.textContent!=="+120 XP")out.push("Tipp zeigt nicht alles: "+x.textContent);
        F.revealResult(box,120,true);await new Promise(r=>setTimeout(r,2000));if(x.textContent!=="+120 XP")out.push("XP am Ende falsch: "+x.textContent);
        box.remove();if(JSON.stringify(F.S)!==snap)out.push("Klang ändert den Spielstand");return out})()`)));
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.closeSession();F.setTab("lernen");0`);
    }
    return bad.length ? [...new Set(bad)].join("; ") : "ok";
  },
  // B-121: Namen für Vorlesehilfen, Kontrast der Abzeichen, schmale Handys, Liga ohne XP, Einladungslink zum Einfügen
  "B-121 Lesbarkeit": async c => {
    const bad = [];
    try {
      await c.size(320, 568, true);
      bad.push(...(await c.ev(`(()=>{const out=[],S=F.S,snap=JSON.stringify(S.xp);
        F.closeSheet();F.closeSession();F.setTab("lernen");
        for(const e of document.querySelectorAll(".lvt small,.mapbtns .btn"))if(e.scrollWidth>e.clientWidth+1)out.push("320: abgeschnitten: "+e.textContent.trim());
        for(const e of document.querySelectorAll(".dchip")){const n=e.getAttribute("aria-label"),t=e.innerText.trim();if(n&&!n.includes(t))out.push("Name ohne sichtbaren Text: "+t+" / "+n)}
        F.openLogbook();if(!/Logbuch/.test(document.querySelector("#view h1").textContent)||document.querySelector(".tab.on").dataset.tab!=="logbuch")out.push("Logbuch nicht als eigener Bereich");F.closeSheet();
        F.setTab("profil");const ph=document.querySelector("#prHead");if(!ph||ph.hasAttribute("aria-label"))out.push("Profilkopf: Name verdeckt den Inhalt");
        S.xp.days={};F.setTab("liga");if(/Aufstiegszone\\. Halte/.test(document.querySelector(".league-head").innerText))out.push("0 XP in der Aufstiegszone");
        const lum=s=>{const v=s.match(/[\\d.]+/g).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
        const b=document.querySelector(".bdg:not(.got)");if(b){const g=getComputedStyle(b),t=getComputedStyle(b.querySelector("span"));let a=lum(t.color),d=lum(g.backgroundColor);const r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);if(r<4.5||+g.opacity<1)out.push("Abzeichen Kontrast "+r.toFixed(1)+", Deckkraft "+g.opacity)}
        for(const e of document.querySelectorAll(".bdg b"))if(e.scrollWidth>e.clientWidth+1)out.push("Abzeichen abgeschnitten: "+e.textContent);
        const i=F.League.readInvite("Komm mit: https://x.de/#join="+btoa(JSON.stringify({u:"https://script.google.com/macros/s/abc/exec",g:"Familie"})));if(!i||i.g!=="familie")out.push("eingefügter Einladungslink nicht erkannt");
        S.xp=JSON.parse(snap);return out})()`)));
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.closeSheet();F.setTab("lernen");0`);
    }
    return bad.length ? bad.slice(0, 6).join("; ") : "ok";
  },
  // B-124: Bossname und Zähler im Kampf ganz lesbar, auch auf schmalen Handys
  "B-124 Bossname": async c => {
    const bad = [];
    try {
      for (const w of [320, 360, 390]) {
        await c.size(w, 640, true);
        bad.push(...(await c.ev(`(()=>{const out=[],names=F.LV.flatMap(lv=>[...F.stagesOf(lv).map(F.bossName),F.C.story.acts[lv].boss[0]]);F.startBoss(F.stagesOf("A1")[0].id);document.querySelector("#fGo").click();
          const b=document.querySelector(".hpname b"),s=document.querySelector("#bossHpN");
          for(const n of names){b.textContent=n;if(b.scrollWidth>b.clientWidth+1)out.push("${w}: "+n+" abgeschnitten")}
          s.textContent="noch 24 Treffer · 10 Fehler erlaubt";if(s.scrollWidth>s.clientWidth+1)out.push("${w}: Zähler abgeschnitten");F.closeSession();return [...new Set(out)]})()`)));
      }
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.closeSession();0`);
    }
    return bad.length ? bad.slice(0, 6).join("; ") : "ok";
  },
  // B-125: Name passt ins Fundstück-Schild, Knöpfe der Szene einzeilig
  "B-125 Fundstück": async c => {
    const bad = [];
    try {
      for (const w of [320, 360]) {
        await c.size(w, 640, true);
        bad.push(...(await c.ev(`(()=>{const out=[];for(const lv of F.LV)for(const st of F.stagesOf(lv)){const s=F.C.story.stages[st.id];if(!s.item)continue;
          F.playScene("test",[s.win[0]],null,s.item,true);const f=document.querySelector(".found");if(!f){out.push("kein Schild "+st.id);break}
          const r=f.getBoundingClientRect(),b=f.querySelector("b").getBoundingClientRect(),t=f.closest(".scene-top").getBoundingClientRect();
          if(f.querySelector("span").scrollWidth>f.querySelector("span").clientWidth+1||b.right>r.right-6||r.right>t.right||r.top<t.top)out.push("${w}: "+s.item[1]+" passt nicht");
          const n=document.querySelector("#scNext");if(n.scrollWidth>n.clientWidth+1||n.offsetHeight>66)out.push("${w}: Knopf "+n.offsetHeight+" px");F.closeSheet()}return out})()`)));
      }
    } finally {
      await c.size(390, 844, true);
      await c.ev(`F.closeSheet();0`);
    }
    return bad.length ? bad.slice(0, 6).join("; ") : "ok";
  },
  // B-122: Revanche fragt nur, was gefehlt hat, Treffer zählen weiter; 80 % vom ganzen Kampf bleiben nötig
  "B-122 Revanche": async c =>
    c.ev(`(async()=>{const S=F.S,out=[],snap=JSON.stringify({b:S.boss,f:S.bossFail,r:S.bossRe,u:S.units,e:S.err,s:S.srs,g:S.gems,x:S.xp,re:S.records,d:S.day,t:S.time,sr:S.streak,ba:S.badges,ef:S.errFixed});
      const run=()=>{let g=0;while(!document.querySelector("#lesson").hidden&&!document.querySelector("#fDone")&&g++<200){const b=["#fNext","#fGo","#fDunno"].map(x=>document.querySelector(x)).find(x=>x&&!x.disabled);if(!b)break;b.click()}};
      try{const st=F.stagesOf("A1")[0];delete S.boss[st.id];S.bossRe={};
        F.startBoss(st.id);const total=F.session().queue.length;run();F.closeSession();
        const r=S.bossRe[st.id];if(!r||r.h!==0||r.n!==total||r.q.length!==total)return "nach Niederlage nichts gemerkt: "+JSON.stringify(r&&[r.h,r.n,r.q.length]);
        r.h=total-5;r.q=r.q.slice(0,5);F.startBoss(st.id);const s=F.session();
        if(s.queue.length!==5||s.boss.need!==Math.ceil(total*.8)-(total-5))out.push("Revanche: "+s.queue.length+" Fragen, "+s.boss.need+" nötig von "+total);
        if(document.querySelector(".bossintro").tabIndex!==0)out.push("Bosseinstieg nicht per Tastatur scrollbar");const say=F.C.story.stages[st.id].say[2];if(!document.querySelector(".bossintro").textContent.includes(say))out.push("Begrüßung zur Revanche fehlt");
        F.closeSession();r.d=F.addDays(F.today(),-20);F.startBoss(st.id);if(F.session().queue.length!==total)out.push("alte Treffer gelten noch");F.closeSession();
      }finally{const o=JSON.parse(snap);S.boss=o.b;S.bossFail=o.f;S.bossRe=o.r;S.units=o.u;S.err=o.e;S.srs=o.s;S.gems=o.g;S.xp=o.x;S.records=o.re;S.day=o.d;S.time=o.t;S.streak=o.sr;S.badges=o.ba;S.errFixed=o.ef;F.closeSession();F.render()}
      return out.join("; ")||"ok"})()`),
  // E-064: Niemand hängt fest. Zwei Fehlrunden → Hilfsrunde, dritte → zurückgestellt, nächste Einheit offen, später wieder dran
  "Festsitzen": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const S=F.S,out=[],snap=JSON.stringify(S),lvl=S.maxLevel;
      const fail=()=>{let g=0;while(!document.querySelector("#lesson").hidden&&g++<300){const b=["#fNext","#fGo","#fDone","#fDay","#fDunno"].map(x=>document.querySelector(x)).find(x=>x&&!x.disabled);if(!b)break;b.click()}};
      try{S.maxLevel=0;S.boss={};S.units={};S.bossFail={};S.bossRe={};const st=F.stagesOf("A1")[0],i=st.units.findIndex(u=>u.kind==="g"),u=st.units[i],nx=st.units[i+1];
        st.units.slice(0,i).forEach(x=>S.units[x.key]={st:1,ls:F.today()});
        for(let k=1;k<=3;k++){F.startUnit(u);const s=F.session();if(!!s.help!==(k===3))out.push("Runde "+k+": Hilfe "+!!s.help);
          if(k===3){if(!document.querySelector(".rule.paged"))out.push("Hilfsrunde ohne ganze Erklärung");if(s.queue.length<7||s.queue.some(q=>q.it.topic!==u.key)||s.queue[0].type==="g"||s.queue[0].type==="t")out.push("Hilfsrunde falsch aufgebaut");
            for(let g=0;g<9&&!document.querySelector("#fDunno");g++)document.querySelector("#fGo").click();if(!document.querySelector("#fHelpRule"))out.push("Regel in der Hilfsrunde nicht erreichbar")}
          if(k<3&&F.unitOpen(nx))out.push("nach "+(k-1)+" Fehlrunden schon weiter");fail()}
        if(!F.unitParked(u.key)||S.units[u.key].st)out.push("nicht zurückgestellt");
        let n=F.nextStep();if(!n.unit||n.unit.key!==nx.key)out.push("nächster Schritt ist nicht die nächste Einheit");
        S.units[u.key].park=F.today();n=F.nextStep();if(!n.again||n.unit.key!==u.key)out.push("kommt nicht wieder");
        S.units[u.key].park=F.addDays(F.today(),3);st.units.forEach(x=>x!==u&&(S.units[x.key]={st:1,ls:F.today()}));
        if(F.nextStep().kind!=="boss")out.push("Boss nicht offen");
        F.startBoss(st.id);if(!F.session().queue.some(q=>q.it.topic===u.key))out.push("Boss fragt Zurückgestelltes nicht");F.closeSession();
        S.boss[st.id]=F.today();S.units[u.key].park=F.today();if(!F.nextStep().again)out.push("nach dem Boss vergessen");
        F.setTab("lernen");if(!document.querySelector("#dock").textContent.includes("Wieder dran"))out.push("Startleiste zeigt es nicht");
      }finally{F.closeSession();const o=JSON.parse(snap);for(const k in o)if(k!=="rev"&&k!=="updatedAt")S[k]=o[k];S.maxLevel=lvl;F.render()}
      return out.join("; ")||"ok"})()`),
  // F-090, F-091: Lernstand je Bereich, „Das kannst du“, selbst sagen vor der Lösung
  "Lernstand": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const S=F.S,out=[],snap=JSON.stringify(S),can=F.canRecord;F.canRecord=()=>false;
      try{S.area={};S.maxLevel=0;const v=F.C.v.find(x=>x.lv==="A1"&&!F.isPhrase(x)),t=F.C.items.find(x=>x.kind==="t"&&x.lv==="A1");
        for(let i=0;i<9;i++)F.countArea({it:v,type:"vtype"},true);if(F.areaState("A1")[0].p!==null)out.push("Wert schon nach 9 Antworten");
        F.countArea({it:v,type:"vtype"},false);if(F.areaState("A1")[0].p!==90)out.push("Wortschatz "+F.areaState("A1")[0].p);
        for(let i=0;i<80;i++)F.countArea({it:v,type:"vtype"},false);if(F.areaState("A1")[0].p>12)out.push("alte Antworten zählen zu lange");
        F.runSession({mode:"practice",title:"Regress",noRetry:true,queue:[{it:t,type:"speak",say:true}]});await new Promise(r=>setTimeout(r,150));
        const sol=document.querySelector("#spSol"),rate=document.querySelector("#spRate");if(!sol.hidden||!rate.hidden)out.push("Lösung steht schon da");
        if(document.querySelector("#lsBody .bubble").textContent.trim()!==t.t.trim())out.push("deutscher Satz fehlt");
        document.querySelector("#spShow").click();if(sol.hidden||rate.hidden)out.push("Lösung bleibt verdeckt");document.querySelector('[data-rate="good"]').click();
        if(F.areaState("A1")[5].c!==1)out.push("Sprechen nicht gezählt");F.closeSession();
        S.srs={};F.itemsOfTopic(t.topic).forEach(i=>F.grade(i.id,false));F.C.v.slice(0,20).forEach(w=>F.grade(w.id,true));
        F.startArea("w");if(!F.session()||F.session().queue.some(q=>q.it.kind!=="v"))out.push("Wortschatz übt keine Wörter");F.closeSession();
        F.startArea("s");if(!F.session()||F.session().queue.some(q=>F.areaOf(q)!=="s"))out.push("Schreiben übt anderes");F.closeSession();
        if(getComputedStyle(document.querySelector("#lsBody .bubble")||document.body.appendChild(Object.assign(document.createElement("div"),{className:"bubble",id:"tb"})),"::before").zIndex!=="-1")out.push("Sprechblase deckt Text ab (B-126)");document.querySelector("#tb")?.remove();
        S.boss={"A1.1":F.today()};F.setTab("profil");if(document.querySelectorAll("#areas .arow").length!==6)out.push("Bereiche im Profil fehlen");
        if(document.querySelectorAll("#cando .got").length!==1||document.querySelectorAll("#cando .now").length!==1)out.push("Das kannst du: falsch abgehakt");
        if([...document.querySelectorAll("#areas .arow")].some(b=>b.offsetHeight<44))out.push("Zeile unter 44 px");
      }finally{F.canRecord=can;F.closeSession();const o=JSON.parse(snap);for(const k in o)if(k!=="rev"&&k!=="updatedAt")S[k]=o[k];F.setTab("lernen")}
      return out.join("; ")||"ok"})()`),
  // E-065: Kampfarten prüfen alle Einheiten, gehen ohne Ton, Revanche fragt anders zum selben Stoff
  "Kampfarten": async c =>
    c.ev(`(async()=>{F.closeSheet();F.closeSession();const S=F.S,out=[],snap=JSON.stringify(S),can=F.canSpeak;
      const kinds=()=>F.session().queue.map(q=>q.type);
      try{S.maxLevel=4;S.boss={};S.bossRe={};S.units={};const seen=new Set();
        for(const st of F.C.stages){seen.add(st.fight);F.startBoss(st.id);const s=F.session(),us=st.units.filter(u=>u.kind==="g");
          if(s.queue.length<12||s.queue.length>18)out.push(st.id+": "+s.queue.length+" Fragen");
          if(us.length&&!s.queue.some(q=>q.it.topic))out.push(st.id+": keine Grammatik");
          if(!document.querySelector(".bossintro").textContent.includes("Kampfart"))out.push(st.id+": Kampfart fehlt");F.closeSession()}
        if(seen.size!==5)out.push(seen.size+" Kampfarten");
        const by=f=>F.C.stages.find(s=>s.fight===f).id;
        F.canSpeak=()=>true;F.startBoss(by("hear"));if(!kinds().some(t=>t==="vlisten"||t==="dict"))out.push("Gutes Ohr ohne Ton-Aufgaben");F.closeSession();
        F.canSpeak=()=>false;F.startBoss(by("hear"));if(kinds().some(t=>t==="vlisten"||t==="dict"))out.push("Ton-Aufgaben ohne Sprachausgabe");F.closeSession();F.canSpeak=can;
        const T=["vtype","g","t","sw","ew","mg","dict"];
        for(const st of F.C.stages)for(let i=0;i<4;i++){S.bossRe={};F.startBoss(st.id);const k=kinds(),t=k.filter(x=>T.includes(x)).length/k.length,d=k.filter(x=>x==="dlg").length/k.length;
          if(st.fight==="write"&&t>(st.lv[0]==="A"?.5:.6))out.push(st.id+": "+Math.round(t*100)+" % getippt");if(st.fight==="talk"&&d<.33)out.push(st.id+": nur "+Math.round(d*100)+" % Dialoge");F.closeSession()}
        F.startBoss(by("fix"));if(!kinds().includes("e"))out.push("Scharfer Blick ohne Fehlersuche");F.closeSession();
        const t=F.C.topics.find(x=>F.itemsOfTopic(x.id).filter(i=>i.kind==="m").length>=4),g=F.itemsOfTopic(t.id).filter(i=>i.kind==="m").slice(0,2),w=F.C.v.find(v=>!F.isPhrase(v)),id=by("mix");
        S.bossRe[id]={h:10,n:15,d:F.today(),q:[[g[0].id,"m"],[g[1].id,"m"],[w.id,"vmcr"]]};const r=F.bossRematch(id);
        if(r.q.length!==3)out.push("Revanche: "+r.q.length+" Fragen");if(r.q.some(q=>q.it.id===g[0].id||q.it.id===g[1].id))out.push("Revanche fragt dasselbe");
        if(r.q.filter(q=>q.it.topic===t.id).length!==2)out.push("Revanche verlässt das Thema");const x=r.q.find(q=>q.it.id===w.id);if(!x||x.type==="vmcr")out.push("Wort nicht anders gefragt");
      }finally{F.canSpeak=can;F.closeSession();const o=JSON.parse(snap);for(const k in o)if(k!=="rev"&&k!=="updatedAt")S[k]=o[k];F.render()}
      return out.slice(0,5).join("; ")||"ok"})()`),
  // F-092: Schreiben bewertet nichts, speichert den Text, Tipps ohne Fehlalarm, Eingabe auf kleinen Handys sichtbar
  "Schreiben": async c => {
    const r = await c.ev(`(async()=>{F.closeSheet();F.closeSession();const S=F.S,out=[],snap=JSON.stringify(S);
      try{S.texts={};const bad=["Yesterday i was tired.","He have a dog.","I live here since two years.","I have seen her yesterday.","She can to swim.","It is more easier.","I need some informations.","Hello there","This is a apple.","He don't know.","I didn't went there."];
        for(const t of bad)if(!F.textHints(t).length)out.push("nicht erkannt: "+t);
        for(const t of ["Does he like tea? She said I should have a break.","I want to help her because he can do it.","I've been here since 2020.","I have had a unique year, a euro and a one-way ticket.","If you would like tea, ask.","We saw a European film.","I've had a headache since yesterday.","I have been ill since last week.","I've met the man who moved in last month.","I'm married with two children.","I get up at 7 a.m. and have breakfast.","I like fruit, e.g. apples.","It was fun... and then we left.","The number of people is growing.","One of these people was my uncle.","I do what I can to help.","If you would let me know by Friday, I could plan.","They are as different as day and night.","There are more older people here.","See you, Anna","Yours, Anna","Cheers, Anna","It was good.\\nAnna","Vitamin A is good."])if(F.textHints(t).length)out.push("Fehlalarm: "+t+" "+F.textHints(t)[0][1]);
        F.startWrite("A1.1");const a=document.querySelector("#ans");if(!document.querySelector("#fWrite").disabled)out.push("leer abschickbar");
        a.value="<b>Hi</b> i am Tom. "+"I live in Bonn. ".repeat(5);a.oninput();document.querySelector("#fWrite").click();
        const w=document.querySelector(".written");if(!w||w.querySelectorAll(".selfcheck").length!==3||!w.querySelector(".model"))out.push("Vergleich unvollständig");if(w&&w.querySelector(".mytext b"))out.push("HTML im Text");
        if(!S.texts["A1.1"])out.push("Text nicht gespeichert");document.querySelector("#fEdit").click();if(!document.querySelector("#ans").value.includes("Bonn"))out.push("Text beim Überarbeiten weg");
        document.querySelector("#fWrite").click();if(F.session().xp!==20)out.push("XP "+F.session().xp);document.querySelector("#fNext").click();if(!document.querySelector("#fDone"))out.push("kein Abschluss");F.closeSession();
        F.startWrite("A1.2");let b=document.querySelector("#ans");b.value="My draft text";b.oninput();document.querySelector("#lsX").click();F.startWrite("A1.2");if(document.querySelector("#ans").value!=="My draft text")out.push("Entwurf nach X weg");
        b=document.querySelector("#ans");b.value="bla ".repeat(30);b.oninput();document.querySelector("#fWrite").click();if(F.session().xp)out.push("XP für bla bla");F.closeSession();F.setTab("ueben");document.querySelector("#pWrite").click();if(!document.querySelector("#sheet [data-w]"))out.push("Liste leer");F.closeSheet();
        const u=F.C.stages[2].units.find(x=>x.kind==="r");F.startUnit(u);if(!F.session().queue.some(q=>q.type==="write"))out.push("Auftrag fehlt nach dem Lesen");F.closeSession();
      }finally{F.closeSession();const o=JSON.parse(snap);for(const k in o)if(k!=="rev"&&k!=="updatedAt")S[k]=o[k];F.setTab("lernen")}
      return out.slice(0,5).join("; ")||"ok"})()`);
    if (r !== "ok") return r;
    const bad = [];
    try {
      for (const [w, h, k] of [[390, 374, 1], [375, 553, 0], [360, 640, 0]]) {
        await c.size(w, h, true);
        for (const st of ["A1.4", "C1.1"]) {
          await c.ev(`F.startWrite("${st}");F.kbd(${!!k});0`);
          await c.sleep(300);
          const n = await c.ev(`(()=>{const a=document.querySelector("#ans").getBoundingClientRect(),f=document.querySelector("#lsFoot").getBoundingClientRect();return [Math.round(f.top-a.top),document.documentElement.scrollWidth-innerWidth]})()`);
          if (n[0] < 90) bad.push(`${st}@${w}x${h}: nur ${n[0]} px Schreibfeld sichtbar`);
          if (n[1] > 0) bad.push(`${st}@${w}: zu breit`);
          await c.ev(`F.closeSession();0`);
        }
      }
    } finally {
      await c.size(390, 844, true);
    }
    return bad.join("; ") || "ok";
  },
  // B-060: Push-Ergebnis landet im Profil, das beim Start aktiv war; Warteschlange je Profil
  "B-060 Push+Profilwechsel": async c => {
    const r = await c.ev(`(async()=>{const out=[];const of=window.fetch;const cfg0=localStorage.getItem("fluenta.liga");
      try{
      F.setLigaCfg("https://script.google.com/macros/s/test/exec","familie");
      const A=F.S;A.onb=true;A.sync.last=0;F.save(true);const idA=A.id;F.devSet(idA,{ok:true}); // angemeldet: ohne PIN pusht die App nicht (B-049)
      let release;window.fetch=()=>new Promise(res=>{release=()=>res(new Response('{"ok":true}'));});
      const p=F.League.push(true);
      // Profilwechsel während der Antwort aussteht
      F.newProfile();F.S.onb=true;F.S.name="B";F.registerProfile();const idB=F.S.id;F.devSet(idB,{ok:true});
      release();await p;
      const dA=JSON.parse(localStorage.getItem("fluenta.p."+idA));
      if(F.S.id!==idB||F.S.sync.last!==0)out.push("sync.last im falschen Profil");
      if(!(dA.sync.last>0))out.push("sync.last fehlt im Profil A");
      // Fehlschlag für B merkt nur B vor
      localStorage.removeItem("fluenta.queue");
      window.fetch=()=>Promise.reject(new Error("offline"));
      await F.League.push(true);
      const q=JSON.parse(localStorage.getItem("fluenta.queue")||"{}");
      if(!q[idB]||q[idA])out.push("Warteschlange nicht je Profil: "+JSON.stringify(q));
      // altes Format wird übernommen
      localStorage.setItem("fluenta.queue",JSON.stringify({id:idA,at:1}));
      window.fetch=()=>Promise.reject(new Error("offline"));await F.League.push(true);
      const q2=JSON.parse(localStorage.getItem("fluenta.queue")||"{}");
      if(!q2[idA]||!q2[idB])out.push("altes Warteschlangen-Format verloren: "+JSON.stringify(q2));
      F.deleteProfile(idB);localStorage.removeItem("fluenta.queue");F.loadProfile(idA);
      }catch(e){out.push("Ausnahme "+e.message);}
      finally{window.fetch=of;if(cfg0)localStorage.setItem("fluenta.liga",cfg0);else localStorage.removeItem("fluenta.liga");}
      return out.join("; ")||"ok";})()`);
    await c.ev(`F.render()`);
    return r;
  },
  // Liga-Block (B-046, B-049, B-052, B-057): App gegen den Code.gs-Nachbau, zwei Geräte simuliert
  "Liga Ende-zu-Ende": async c => {
    // Logik im Detail: tools/test-league.mjs (ohne Browser). Hier: dieselben Kernabläufe im echten Chrome plus Oberfläche.
    const r = await c.ev(`(async()=>{const out=[];const of=window.fetch;const cfg0=localStorage.getItem("fluenta.liga");const cur0=F.S&&F.S.id;
      const LURL="https://script.google.com/macros/s/e2etest/exec";let last=null;const sent=[];
      window.fetch=(u,o)=>{u=String(u);if(!u.startsWith(LURL))return of(u,o);if(o&&o.body){last=JSON.parse(o.body);sent.push(last);}return of("http://localhost:8766/exec"+u.slice(LURL.length),o);};
      let A;
      try{
      F.setLigaCfg(LURL,"e2e");
      F.newProfile();A=F.S;A.name="Ana";A.onb=true;F.registerProfile();
      // B-049: ohne PIN wird nichts übertragen, Status und Knopf im Profil sagen das
      await F.League.refresh();
      if(F.League.status!=="pin")out.push("nach Abruf Status "+F.League.status+" statt pin");
      if(sent.some(x=>"state" in x))out.push("Spielstand ohne PIN gesendet");
      F.setTab("profil");if(!document.querySelector("#lgPin"))out.push("kein Knopf PIN festlegen im Profil");
      const b0=await (await of("http://localhost:8766/exec?a=board&g=e2e")).json();
      if((b0.board.players||[]).length)out.push("Profil ohne PIN auf dem Server angelegt");
      // PIN festlegen ohne Netz: vorgemerkt, ehrliche Meldung, noch nicht angemeldet
      const ph=await F.pinHash("246800");
      {const f0=window.fetch;window.fetch=()=>Promise.reject(new Error("offline"));let m="";
       try{await F.League.setPin(ph);}catch(e){m=e.soft?e.message:"";}window.fetch=f0;
       if(!/sobald/.test(m)||F.devRec(A.id).ok||F.devRec(A.id).p!==ph)out.push("PIN offline: Meldung/Vormerkung falsch: "+m);}
      // PIN festlegen → Profil wird angelegt
      await F.League.setPin(ph);
      const rec=F.devRec(A.id);
      if(!rec.ok||F.League.status!=="ok"||!rec.pub)out.push("PIN festlegen: "+JSON.stringify(rec)+" Status="+F.League.status);
      // B-046: weder PIN-Hash noch Geräteschlüssel im Spielstand, Schlüssel nur im Aufruf
      await F.League.push(true);
      const key=last&&last.key;
      if(!key||!/^[0-9a-f]{32}$/.test(key))out.push("Push ohne Geräteschlüssel");
      if(last&&("pin" in last))out.push("PIN-Hash wird nach dem Anlegen weiter mitgeschickt");
      const sj=JSON.stringify(F.S);if(/pinHash|pinSet/.test(sj)||sj.includes(key)||sj.includes(ph))out.push("Geheimnis im Spielstand/Export");
      if(last&&(String(last.state).includes(key)||String(last.state).includes(ph)))out.push("Geheimnis im übertragenen Spielstand");
      if(!(F.devRec(A.id).srv>=1))out.push("srvRev nicht übernommen");
      // Rangliste: keine Profil-ID, eigene Zeile genau einmal
      const pl=F.League.board().players||[];
      if(pl.some(p=>"id" in p)||JSON.stringify(pl).includes(A.id))out.push("Profil-ID in der Rangliste");
      if(F.League.standings(F.weekOf(new Date()),false).filter(r=>r.me||r.name==="Ana").length!==1)out.push("eigene Zeile nicht genau einmal");
      // Review-1: Gruppe wechseln und zurück – alte Gruppe bleibt angemeldet
      F.setLigaCfg(LURL,"e2e2");await F.League.refresh();
      if(F.League.status!=="pin")out.push("andere Gruppe: Status "+F.League.status);
      F.setLigaCfg(LURL,"e2e");await F.League.refresh();
      if(F.League.status!=="ok")out.push("zurück: Status "+F.League.status+" statt ok");
      // Neues Gerät mit Sicherung (gleiche ID, kein Schlüssel): nichts senden, bis mit PIN angemeldet
      localStorage.removeItem("fluenta.dev."+A.id);sent.length=0;
      await F.League.push(true);
      if(F.League.status!=="anmelden")out.push("fremdes Gerät: Status "+F.League.status+" statt anmelden");
      if(sent.some(x=>"state" in x))out.push("fremdes Gerät sendet Spielstand");
      let thrown=false;try{await F.League.connect(await F.pinHash("111111"));}catch(e){thrown=true;}
      if(!thrown)out.push("Anmelden mit falscher PIN akzeptiert");
      await F.League.connect(ph);
      if(F.League.status!=="ok")out.push("Anmelden mit PIN: Status "+F.League.status);
      const key2=F.devRec(A.id).k;
      // Profil laden auf drittem Gerät über die Kennung aus der Rangliste
      const got=await F.League.login({pub:F.devRec(A.id).pub},ph);
      if(got.id!==A.id||!got.state||got.state.id!==A.id)out.push("Profil laden liefert keinen Spielstand");
      // B-057: PIN auf Gerät 3 ändern, Gerät 2 (eigener Schlüssel) läuft weiter
      F.League.remember(got);
      await F.League.setPin(await F.pinHash("135700"));
      F.devSet(A.id,{k:key2});
      if(!(await F.League.push(true)))out.push("Gerät nach PIN-Änderung ausgesperrt: "+F.League.lastError);
      // B-057: scheitert der Server, bleibt der lokale Stand unverändert
      window.fetch=()=>Promise.reject(new Error("offline"));
      const before=JSON.stringify(F.S)+localStorage.getItem("fluenta.dev."+A.id);thrown=false;
      try{await F.League.setPin(await F.pinHash("999999"));}catch(e){thrown=true;}
      if(!thrown)out.push("PIN-Änderung ohne Server als erfolgreich gemeldet");
      if(JSON.stringify(F.S)+localStorage.getItem("fluenta.dev."+A.id)!==before)out.push("PIN-Änderung ohne Server verändert lokal etwas");
      }catch(e){out.push("Ausnahme "+e.message);}
      finally{window.fetch=of;if(cfg0)localStorage.setItem("fluenta.liga",cfg0);else localStorage.removeItem("fluenta.liga");
        if(A){F.deleteProfile(A.id);}if(cur0)F.loadProfile(cur0);F.League.status="aus";try{F.setTab("lernen");}catch(e){}}
      return out.join("; ")||"ok";})()`);
    await c.ev(`F.render()`);
    return r;
  },
  // B-053: Einladungslink stellt die Liga erst nach Rückfrage um; nur /macros/s/<ID>/exec
  "B-053 Einladung": async c => {
    const r = await c.ev(`(async()=>{const out=[];const cfg0=localStorage.getItem("fluenta.liga");
      const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
      try{
      F.setLigaCfg("https://script.google.com/macros/s/alt/exec","alt");
      if(typeof F.handleInvite!=="function"){out.push("keine Rückfrage beim Einladungslink (F.handleInvite fehlt)");}
      else{
        location.hash="#join="+enc({u:"https://script.google.com/macros/s/neuID_1/exec",g:"neu"});
        F.handleInvite();
        const sh=document.querySelector("#sheet");
        if(sh.hidden||!/neu/.test(sh.textContent)||!/ersetzt|ersetzen/i.test(sh.textContent))out.push("Rückfrage fehlt oder ohne Liga-Code/Ersetzen-Hinweis [hash="+location.hash.slice(0,12)+" verdeckt="+sh.hidden+" Text="+sh.textContent.slice(0,80)+"]");
        if(F.ligaCfg().code!=="alt")out.push("Liga vor Bestätigung umgestellt");
        if(/join=/.test(location.hash))out.push("Einladung bleibt in der Adresse");
        sh.querySelector("[data-close]").click();
        if(F.ligaCfg().code!=="alt")out.push("Abbrechen stellt trotzdem um");
        location.hash="#join="+enc({u:"https://script.google.com/macros/s/neuID_1/exec",g:"neu"});
        F.handleInvite();document.querySelector("#invOk").click();
        if(F.ligaCfg().code!=="neu"||!F.ligaCfg().url.includes("neuID_1"))out.push("Bestätigen stellt nicht um");
        F.closeSheet();
      }
      for(const u of ["https://script.google.com/a/b/exec","https://script.googleusercontent.com/macros/echo","https://script.google.com/macros/s/x/exec?x=1"]){
        location.hash="#join="+enc({u,g:"z"});if(F.League.readInvite())out.push("Adresse angenommen: "+u);}
      history.replaceState(null,"",location.pathname+location.search);
      }catch(e){out.push("Ausnahme "+e.message);}
      finally{F.closeSheet();if(cfg0)localStorage.setItem("fluenta.liga",cfg0);else localStorage.removeItem("fluenta.liga");}
      return out.join("; ")||"ok";})()`);
    await c.ev(`F.render()`);
    return r;
  },
  // B-064: Neue Aufgabe/Lesefrage/Dialog vorne einfügen → alle bisherigen IDs zeigen weiter auf denselben Inhalt
  "B-064 feste IDs": async c => {
    const r = await c.ev(`(async()=>{const out=[];const C=F.C;const P=Fluenta.pack;
      const snap=()=>Object.fromEntries(C.items.map(x=>[x.id,JSON.stringify(x)]));
      const before=snap();const tid=C.topics[0].id;const rid=C.reads[0].id;const did=C.items.find(x=>x.kind==="dlg").id.split(":")[1];
      try{
        Fluenta.pack=p=>{for(const t of p.topics||[])if(t.id===tid)t.items.unshift({id:"regress-b064-g",m:"Regress ___ test.",o:["a","b"],w:["","x"]});
          for(const x of p.reads||[])if(x.id===rid)x.q.unshift({id:"regress-b064-r",q:"Regress?",o:["a","b"]});
          if(p.id===did)p.dialogs.unshift({id:"regress-b064-d",lv:"A1",c:"Regress.",o:["a","b"]});P(p);};
        C.lang=null;await F.loadContent(F.L.code);
        for(const n of ["g","r","d"])if(!C.ib["regress-b064-"+n])out.push("neues Element "+n+" fehlt");
        const after=snap();let moved=0;
        for(const id in before)if(after[id]!==before[id])moved++;
        if(moved)out.push(moved+" bisherige IDs zeigen auf anderen Inhalt oder fehlen");
      }catch(e){out.push("Ausnahme "+e.message);}
      finally{Fluenta.pack=P;C.lang=null;await F.loadContent(F.L.code);}
      if(Object.keys(snap()).length!==Object.keys(before).length)out.push("Inhalte nach dem Test nicht wiederhergestellt");
      return out.join("; ")||"ok";})()`);
    await c.ev(`F.render()`);
    return r;
  },
  // B-005/B-071: Sicherung speichern (echter Knopf im Profil) → Profil weg → Sicherung laden ergibt denselben Spielstand
  "Export → Import identisch": async c => {
    const r = await c.ev(`(async()=>{const out=[];const sl=ms=>new Promise(r=>setTimeout(r,ms));
      F.closeSheet();F.closeSession();F.setTab("profil");await sl(200);
      const id=F.S.id,keep=localStorage.getItem("fluenta.p."+id),keepP=localStorage.getItem("fluenta.profiles");
      // Stand mit Inhalt in jedem wichtigen Feld, sonst fiele ein beim Laden verlorenes Feld nicht auf (leer = Standard)
      const vs=F.C.v.slice(0,3);F.grade(vs[0].id,true);F.grade(vs[1].id,false);F.noteError(vs[1].id,"falsch");F.noteError(vs[2].id,"auch");
      F.addXP(5);F.S.units["regress-export"]=F.S.units["regress-export"]||{done:1};F.S.seenRule["regress-export"]=1;F.save(true);
      const oc=URL.createObjectURL,ok=HTMLAnchorElement.prototype.click;let blob=null,name="";
      URL.createObjectURL=b=>{blob=b;return oc.call(URL,b);};HTMLAnchorElement.prototype.click=function(){name=this.download;};
      try{document.querySelector("#prExp").click();}finally{URL.createObjectURL=oc;HTMLAnchorElement.prototype.click=ok;}
      if(!blob)return "Knopf „Sicherung speichern“ liefert keine Datei";
      if(!/^fluenta-.*\\.json$/.test(name))out.push("Dateiname "+name);
      const text=await blob.text();const before=JSON.parse(JSON.stringify(F.S));
      try{
        // wie auf einem neuen Gerät: Profil gelöscht, dann Sicherung laden
        F.deleteProfile(id);F.logout();
        const m=await F.importBackup(text);if(m)out.push("Meldung beim Laden: "+m);
        await sl(500);
        if(document.querySelector("#cfOk"))out.push("Rückfrage, obwohl kein Profil auf dem Gerät war");
        if(!F.S||F.S.id!==id)out.push("Profil nach dem Laden nicht aktiv");
        else{const skip=new Set(["rev","updatedAt"]);
          const disk=JSON.parse(localStorage.getItem("fluenta.p."+id)||"null");
          for(const [n,st] of [["geladen",F.S],["gespeichert",disk]]){
            if(!st){out.push(n+": fehlt");continue;}
            for(const k of new Set([...Object.keys(before),...Object.keys(st)]))
              if(!skip.has(k)&&JSON.stringify(before[k])!==JSON.stringify(st[k]))out.push(n+": Feld "+k+" anders");}
          if(!F.profiles().some(p=>p.id===id))out.push("nicht in der Profilliste");}
      }catch(e){out.push("Ausnahme "+e.message);}
      finally{localStorage.setItem("fluenta.p."+id,keep);localStorage.setItem("fluenta.profiles",keepP);
        localStorage.setItem("fluenta.current",JSON.stringify(id));F.loadProfile(id);F.closeSheet();F.setTab("lernen");}
      return out.join("; ")||"ok";})()`);
    await c.ev(`F.render()`);
    return r;
  },
  // B-003/B-071: zwei echte Seiten mit demselben Profil (storage-Ereignis, kein Nachbau)
  "Zwei Tabs": async (c, ctx) => {
    const out = [];
    await c.ev(`F.closeSheet();F.closeSession();F.setTab("lernen");F.save(true)`);
    const xp0 = await c.ev(`F.S.xp.total`);
    const tab = await openTab(ctx.port);
    const b = await connect(tab.ws);
    try {
      await b.size(390, 844, true);
      if (ctx.det) await b.onNewDocument(ctx.det(77)); // gleiche Uhr wie Tab A, sonst ist „heute“ verschieden
      await b.goto(ctx.base, 400);
      if ((await b.ev(`F.S&&F.S.id`)) !== (await c.ev(`F.S.id`))) return "zweiter Tab hat nicht dasselbe Profil";
      // a) Tab B lernt eine ganze Lektion, Tab A ist untätig → A übernimmt den neuen Stand (storage-Ereignis)
      await b.ev(`F.startUnit(F.nextStep().unit)`);
      await b.sleep(300);
      const rb = await ctx.runLearner(b, 400);
      if (rb.res !== "beendet") out.push("Lektion in Tab B nicht beendet");
      await b.ev(`F.save(true)`);
      await c.sleep(500);
      const xpB = await b.ev(`JSON.parse(localStorage.getItem("fluenta.p."+F.S.id)).xp.total`);
      if (!(xpB > xp0)) out.push(`Tab B hat keine XP gespeichert (${xp0} → ${xpB})`);
      const a1 = await c.ev(`JSON.stringify({xp:F.S.xp.total,rev:F.S.rev,disk:JSON.parse(localStorage.getItem("fluenta.p."+F.S.id)).rev})`);
      const A1 = JSON.parse(a1);
      if (A1.xp !== xpB || A1.rev !== A1.disk) out.push("Tab A übernimmt den Stand aus Tab B nicht: " + a1 + " B=" + xpB);
      // b) Tab A hat eine Lektion offen, Tab B speichert in der Zeit → A beendet die Lektion, B-Fortschritt bleibt erhalten
      await c.ev(`F.startUnit(F.nextStep().unit)`);
      await c.sleep(300);
      for (let i = 0; i < 4; i++) { await c.ev(ctx.STEP); await c.sleep(60); }
      await b.ev(`F.addXP(7);F.S.gems+=3;F.save(true)`);
      const xpB2 = await b.ev(`F.S.xp.total`);
      await c.sleep(300);
      const ra = await ctx.runLearner(c, 400);
      if (ra.res !== "beendet") out.push("Lektion in Tab A nach Speichern in B nicht beendet: " + ra.res);
      await c.ev(`F.save(true)`);
      await c.sleep(300);
      const disk = JSON.parse(await c.ev(`localStorage.getItem("fluenta.p."+F.S.id)`));
      if (!(disk.xp.total >= xpB2)) out.push(`Fortschritt aus Tab B verloren (Platte ${disk.xp.total} < ${xpB2})`);
      await b.sleep(400);
      const bNow = await b.ev(`F.S.xp.total`);
      if (bNow !== disk.xp.total) out.push(`Tab B nicht auf neuestem Stand (${bNow} statt ${disk.xp.total})`);
      const be = b.logs.filter(l => !/speech|voices/i.test(l) && !(ctx.IS_FILE && /manifest/i.test(l)));
      if (be.length) out.push("Konsolenfehler in Tab B: " + be[0].slice(0, 120));
    } catch (e) {
      out.push("Ausnahme " + e.message);
    } finally {
      b.close();
      await tab.close();
      await c.ev(`F.closeSession();F.render()`);
    }
    return out.join("; ") || "ok";
  },
  // B-107: Update ohne Versionsmischung. Der Server liefert plötzlich eine neue Version; die Seite muss immer ganz alt oder ganz neu
  // sein. Ohne laufende Runde übernimmt die App die neue Version selbst, in einer Lektion wartet sie.
  "B-107 Update": async (c, ctx) => {
    if (ctx.IS_FILE) return "übersprungen (file://: kein Service Worker)";
    const srv = await startStatic(".", 0);
    const tab = await openTab(ctx.port);
    const o = await connect(tab.ws);
    const publish = v =>
      (srv.edit.fn = (path, body) =>
        path.endsWith("index.html") ? body.toString().replace("<body>", `<body data-neu="${v}">`) : path.endsWith("js/version.js") ? body.toString().replace(/"[\d.]+"/, `"${v}"`) : body);
    const state = `JSON.stringify({ver:window.FLUENTA_VERSION,neu:document.body.dataset.neu||"",ctl:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),S:!!(window.F&&F.S),les:!!document.querySelector("#lesson:not([hidden])"),upd:!!document.querySelector("#upd")})`;
    const until = async (ok, n = 60) => {
      let s = {};
      for (let i = 0; i < n; i++) {
        await o.sleep(200);
        try {
          s = JSON.parse(await o.ev(state));
          if (s.ver && s.neu && s.neu !== s.ver) return Object.assign(s, { mix: 1 });
          if (s.ver && !s.neu && s.ver.startsWith("9.")) return Object.assign(s, { mix: 1 });
          if (ok(s)) return Object.assign(s, { ok: 1 });
        } catch (e) {}
      }
      return s;
    };
    try {
      await o.size(390, 844, true);
      await o.onNewDocument(`if(location.protocol.startsWith("http")&&!localStorage.getItem("fluenta.current"))${ctx.SEED}`);
      await o.goto(srv.url, 200);
      let s = await until(s => s.ctl && s.S);
      if (!s.ok) return "Service Worker nicht aktiv: " + JSON.stringify(s);
      await o.sleep(800);
      publish("9.0.1");
      await o.goto(srv.url, 100);
      s = await until(s => s.ver === "9.0.1" && s.neu === "9.0.1");
      if (s.mix) return "Alte und neue Version gemischt: " + JSON.stringify(s);
      if (!s.ok) return "Neue Version nicht von selbst übernommen: " + JSON.stringify(s);
      // In einer Lektion: nichts neu laden, nur anbieten
      await o.sleep(800);
      await o.ev(`F.startUnit(F.nextStep().unit)`);
      publish("9.0.2");
      await o.ev(`navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)`);
      s = await until(s => s.upd);
      if (!s.ok || s.ver !== "9.0.1" || !s.les) return "In der Lektion nicht gewartet: " + JSON.stringify(s);
      return "ok";
    } finally {
      o.close();
      await tab.close();
      await srv.close();
    }
  },
  // B-005: nach der Installation (erster Besuch) offline starten und eine Lektion lernen. Eigene Herkunft (neuer Port),
  // damit der Service Worker wie bei einer Erstinstallation startet. Offline = Webserver beendet (CDP-Netzemulation
  // erreicht den Service Worker nicht).
  "Offline-Start": async (c, ctx) => {
    if (ctx.IS_FILE) return "übersprungen (file://: kein Service Worker)";
    const out = [];
    const s2 = await startStatic(".", 0);
    let open = true;
    const tab = await openTab(ctx.port);
    const o = await connect(tab.ws);
    try {
      await o.size(390, 844, true);
      if (ctx.det) await o.onNewDocument(ctx.det(99));
      // Testprofil schon vor dem ersten Laden (sonst lädt die Seite ohne Profil und das Neuladen nach der Installation
      // kommt dem Anlegen zuvor). Nur einmal: danach bleibt der gespeicherte Stand.
      await o.onNewDocument(`if(location.protocol.startsWith("http")&&!localStorage.getItem("fluenta.current"))${ctx.SEED}`);
      await o.goto(s2.url, 200);
      // Installation abwarten: Worker aktiv und steuert die Seite (inkl. Neuladen nach controllerchange)
      let ready = false, why = "";
      for (let i = 0; i < 80 && !ready; i++) {
        await o.sleep(250);
        try {
          why = await o.ev(`JSON.stringify({ctl:!!navigator.serviceWorker.controller,rs:document.readyState,v:!!(window.F&&F.C&&F.C.v&&F.C.v.length),url:location.href,c:window.F&&F.C?Object.keys(F.C).join(","):"-",p:window.F&&F.C&&F.C.problems,S:!!(window.F&&F.S),ls:Object.keys(localStorage).join(","),cur:localStorage.getItem("fluenta.current")})`);
          const w = JSON.parse(why);
          ready = w.ctl && w.rs === "complete" && w.v && w.S;
        } catch (e) {
          why = e.message;
        }
      }
      if (!ready) return "Service Worker nicht aktiv geworden: " + why;
      await o.sleep(500);
      const online = JSON.parse(await o.ev(`JSON.stringify({v:F.C.v.length,items:F.C.items.length,ver:FLUENTA_VERSION})`));
      // Vorab-Cache vollständig? (fehlende Dateien übergeht sw.js bei der Installation still, B-070)
      const keys = await o.ev(`caches.open("fluenta-"+FLUENTA_VERSION).then(c=>c.keys()).then(k=>k.map(r=>{const u=new URL(r.url);return u.pathname.replace(/^\\//,"")+u.search;}))`);
      const have = new Set(keys);
      const miss = ctx.expectedPrecache(online.ver).filter(x => !have.has(x));
      if (miss.length) out.push(`${miss.length} Datei(en) fehlen im Vorab-Cache: ${miss.slice(0, 3).join(", ")}`);
      // offline
      await s2.close();
      open = false;
      await o.goto(s2.url, 800);
      const off = JSON.parse(await o.ev(`JSON.stringify({F:!!window.F,v:window.F&&F.C&&F.C.v?F.C.v.length:0,items:window.F&&F.C&&F.C.items?F.C.items.length:0,probleme:window.F&&F.C?F.C.problems:["F fehlt"],S:!!(window.F&&F.S),ver:window.FLUENTA_VERSION})`));
      if (!off.F || off.v !== online.v || off.items !== online.items || off.probleme.length || !off.S || off.ver !== online.ver)
        out.push("offline nicht vollständig gestartet: " + JSON.stringify(off).slice(0, 200));
      else {
        await o.ev(`F.startUnit(F.nextStep().unit)`);
        await o.sleep(300);
        const r = await ctx.runLearner(o, 400);
        if (r.res !== "beendet") out.push("Lektion offline nicht beendet: " + r.res);
        const xp = await o.ev(`JSON.parse(localStorage.getItem("fluenta.p."+F.S.id)).xp.total`);
        if (!(xp > 0)) out.push("offline kein Fortschritt gespeichert");
      }
      // Netzfehler der Seite offline sind erwartet (Liga, Update-Prüfung); Skriptfehler nicht
      const oe = o.logs.filter(l => !/speech|voices|net::ERR|Failed to (load|fetch)|sw\.js|ERR_CONNECTION/i.test(l));
      if (oe.length) out.push("Konsolenfehler offline: " + oe[0].slice(0, 160));
    } catch (e) {
      out.push("Ausnahme " + e.message);
    } finally {
      o.close();
      await tab.close();
      if (open) await s2.close();
    }
    return out.join("; ") || "ok";
  }
};

/* Schrittgrenze je Modus (B-002): gemessen mit Seed (docs/09, Testfälle je Modus) plus Puffer. Darüber = Fehler,
   auch wenn der Modus noch endet – ein deutlich längerer Lauf zeigt eine Endlosschleife oder einen Hänger. */
const LIMIT = { lektion: 200, wortschatz: 200, lesen: 100, boss: 150, endboss: 120, check: 180, dialoge: 80, hoeren: 90, duell: 60 }; // gemessen 2.4.8: 86, 77, 40, 31, 45, 74, 26, 34, 22

/* Erwartete Dateien im Vorab-Cache (SHELL + Inhalte aus den Manifesten, wie sw.js sie liest) */
function expectedPrecache(version) {
  const q = "?v=" + version;
  const list = readShell(".").filter(x => x !== "./");
  let langs = [], files = [];
  const ctx = { Fluenta: { languages: l => (langs = l || []), manifest: f => (files = f || []), pack() {}, curriculum() {}, story() {}, accept() {} } };
  ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(readFileSync("content/languages.js", "utf8"), ctx);
  list.push("content/languages.js" + q);
  for (const L of langs) {
    files = [];
    vm.runInContext(readFileSync(`content/${L.folder}/manifest.js`, "utf8"), ctx);
    list.push(`content/${L.folder}/manifest.js` + q);
    for (const f of files) list.push(`content/${L.folder}/${f}` + q);
  }
  return list;
}

let srv = null;
const base = pos[0] || (srv = await startStatic(".", 0)).url;
const IS_FILE = base.startsWith("file:");
const gas = await startGasServer(8766); // Code.gs-Nachbau für den Pfad „Liga Ende-zu-Ende“
let launched;
try {
  launched = await launch();
} catch (e) {
  console.log("FEHLER: " + e.message);
  gas.close();
  if (srv) await srv.close();
  process.exit(1);
}
const { proc, ws, port } = launched;
const c = await connect(ws);
if (!NO_SEED) await c.onNewDocument(determinism(SEED_NR, START_TIME));
const ctx = { port, base, IS_FILE, runLearner, STEP, SEED, expectedPrecache, det: NO_SEED ? null : n => determinism(SEED_NR + n, START_TIME) };
let modeFail = 0, pathFail = 0, skipped = [];
const fpNow = {};
try {
for (const [tag, w, h, m] of [["mobil", 390, 844, true], ["pc", 1440, 900, false]]) {
  await c.size(w, h, m);
  await c.goto(base, 200);
  await c.ev(SEED);
  await c.goto(base, 600);
  const info = await c.ev(`JSON.stringify({load:Math.round(performance.getEntriesByType("navigation")[0].loadEventEnd),
    probleme:F.C.problems.length, version:window.FLUENTA_VERSION, seed:!!window.__determinism})`);
  console.log(tag, info);
  for (const tab of ["start", "lernen", "ueben", "logbuch", "liga", "profil"]) {
    await c.ev(`F.setTab("${tab}")`);
    await c.sleep(250);
    await c.shot(`${out}/${tag}-${tab}.png`);
  }
  if (tag === "pc") continue; // Modi einmal reichen
  let mi = 0;
  if (ONLY) skipped.push("Modi (--only)");
  for (const [mode, start] of Object.entries(ONLY ? {} : MODES)) {
    await c.ev(`F.closeSheet();F.closeSession();F.render();window.__reseed&&__reseed(${SEED_NR + ++mi});window.__sStat=null;${start}`);
    await c.sleep(300);
    const { steps, res } = await runLearner(c, 400, n => n === 3 && c.shot(`${out}/${tag}-${mode}.png`));
    const sst = JSON.parse((await c.ev(`JSON.stringify(window.__sStat)`)) || "null");
    let bad = "";
    if (res !== "beendet") bad = "Modus nicht beendet (B-002)";
    else if (steps > LIMIT[mode]) bad = `zu viele Schritte (> ${LIMIT[mode]}, B-002)`;
    else if (sst && sst.goodOk !== sst.good) bad = `„Satz bauen“: ${sst.good - sst.goodOk} richtig gelegte Sätze als falsch gewertet (B-001)`;
    if (bad) modeFail++;
    const sTxt = sst ? `, Sätze ${sst.goodOk}/${sst.good} richtig erkannt, ${sst.bad - sst.badOk}/${sst.bad} falsche erkannt` : "";
    console.log(`  ${mode.padEnd(10)} ${String(steps).padStart(3)} Schritte, ${res}${sTxt}${bad ? "  FEHLER: " + bad : ""}`);
    fpNow[mode] = fingerprint(await c.ev(FP_EXPR));
  }
  for (const [name, run] of Object.entries(PATHS)) {
    if (ONLY && !name.includes(ONLY)) continue;
    let res;
    try {
      res = await run(c, ctx);
    } catch (e) {
      res = "Ausnahme: " + e.message;
    }
    console.log(`  Pfad ${name}: ${res}`);
    if (String(res).startsWith("übersprungen")) skipped.push(name);
    else if (res !== "ok") pathFail++;
  }
}
} finally {
  c.close();
  gas.close();
  proc.kill();
  if (srv) await srv.close();
}

/* Fingerabdruck vergleichen (B-004, Schutz für Schritt 8) */
let fpFail = 0;
if (NO_SEED || ONLY) skipped.push("Fingerabdruck");
else if (UPDATE_FP) {
  writeFileSync(FP_FILE, JSON.stringify({ hinweis: "Erwarteter Spielstand je Modus im Rauchtest (Seed " + SEED_NR + "). Neu setzen nur bei gewollter Verhaltensänderung: node tools/smoke.mjs --update-fingerprint", modes: fpNow }, null, 1) + "\n");
  console.log("Fingerabdruck neu gesetzt: tools/smoke-fingerprint.json");
} else if (!existsSync(FP_FILE)) {
  fpFail++;
  console.log("FEHLER: tools/smoke-fingerprint.json fehlt (einmal mit --update-fingerprint erzeugen).");
} else {
  const exp = JSON.parse(readFileSync(FP_FILE, "utf8")).modes;
  for (const mode of Object.keys(MODES)) {
    if (!exp[mode] || !fpNow[mode]) { fpFail++; console.log(`FEHLER Fingerabdruck ${mode}: fehlt`); continue; }
    const d = fpDiff(exp[mode], fpNow[mode]);
    if (d.length) {
      fpFail++;
      console.log(`FEHLER Fingerabdruck nach ${mode}: ${d.join("; ")}`);
      break; // Folgefehler der weiteren Modi nicht wiederholen
    }
  }
  if (!fpFail) console.log("Fingerabdruck: Spielstand nach allen Modi wie erwartet.");
}

// Ausnahmen: Sprachausgabe (Headless ohne Stimmen); Manifest unter file://; Netzfehler zu script.google.com (Pfad
// B-053 stellt eine erfundene Liga-Adresse ein, die App ruft sie im Hintergrund ab – im Test gibt es kein Google)
const errs = c.logs.filter(l => !/speech|voices/i.test(l) && !(IS_FILE && /manifest/i.test(l)) && !/^LOG Failed to load resource: net::\S+ https:\/\/script\.google\.com\//.test(l));
console.log(errs.length ? "FEHLER:\n" + errs.join("\n") : "Keine Konsolenfehler.");
if (modeFail) console.log(`FEHLER: ${modeFail} Modus/Modi nicht sauber beendet.`);
if (pathFail) console.log(`FEHLER: ${pathFail} gezielte(r) Pfad(e) fehlgeschlagen.`);
if (skipped.length) console.log("ÜBERSPRUNGEN: " + skipped.join(", "));
const fail = errs.length || pathFail || modeFail || fpFail ? 1 : skipped.length ? 2 : 0;
process.exit(fail);
