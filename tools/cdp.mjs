// Minimaler CDP-Treiber ohne Abhängigkeiten (Node 22: globales WebSocket)
import { spawn } from "node:child_process";
import { writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/* Chrome finden (B-006): zuerst CHROME_PATH, dann übliche Orte je Betriebssystem.
   Parameter nur für den Test der Suche selbst (tools/test-all.mjs ruft sie mit falschem Pfad auf). */
export function findChrome(platform = process.platform, env = process.env, exists = existsSync) {
  if (env.CHROME_PATH) {
    if (exists(env.CHROME_PATH)) return env.CHROME_PATH;
    throw new Error(`CHROME_PATH zeigt auf „${env.CHROME_PATH}“, dort ist keine Datei. Pfad zu chrome(.exe) prüfen.`);
  }
  const c = [];
  if (platform === "win32") {
    for (const base of [env["PROGRAMFILES"], env["PROGRAMFILES(X86)"], env.LOCALAPPDATA, "C:\\Program Files", "C:\\Program Files (x86)"])
      if (base) c.push(join(base, "Google", "Chrome", "Application", "chrome.exe"));
    if (env.LOCALAPPDATA) c.push(join(env.LOCALAPPDATA, "Chromium", "Application", "chrome.exe"));
  } else if (platform === "darwin") {
    c.push("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/Applications/Chromium.app/Contents/MacOS/Chromium");
    if (env.HOME) c.push(join(env.HOME, "Applications/Google Chrome.app/Contents/MacOS/Google Chrome"));
  } else {
    c.push("/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/snap/bin/chromium");
  }
  const hit = c.find(p => exists(p));
  if (hit) return hit;
  throw new Error(`Chrome nicht gefunden (${platform}). Chrome installieren oder CHROME_PATH setzen, z. B. CHROME_PATH="${c[0] || "/pfad/zu/chrome"}". Gesucht: ${c.join(", ")}`);
}

export async function launch(port = 9333) {
  // Frisches Profil: sonst liefert ein alter Service Worker den vorigen Code-Stand aus dem Cache
  const dir = join(tmpdir(), "fluenta-chr" + port);
  rmSync(dir, { recursive: true, force: true });
  const p = spawn(findChrome(), ["--headless=new", "--no-sandbox", "--disable-gpu", "--no-first-run", `--remote-debugging-port=${port}`, "--user-data-dir=" + dir, "about:blank"], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json`);
      const t = (await r.json()).find(x => x.type === "page");
      if (t) return { proc: p, ws: t.webSocketDebuggerUrl, port };
    } catch {}
    await new Promise(r => setTimeout(r, 200));
  }
  p.kill();
  throw new Error("chrome start failed");
}

/* Zweiter echter Tab im selben Browser (gleiche Herkunft, gleicher Speicher, echte storage-Ereignisse) */
export async function openTab(port) {
  const r = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" });
  const t = await r.json();
  return { ws: t.webSocketDebuggerUrl, id: t.id, close: () => fetch(`http://127.0.0.1:${port}/json/close/${t.id}`).catch(() => {}) };
}

/* Vor jedem Laden der Seite eingesetzt (B-004): fester Zufall, feste Startzeit.
   Die Uhr läuft ab dem Startzeitpunkt normal weiter (kein Einfrieren, Timer bleiben echt). */
export const determinism = (seed, startIso) => `(()=>{let a=${seed >>> 0};
  Math.random=function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  window.__reseed=n=>{a=n>>>0;};
  const D=Date,off=D.parse("${startIso}")-D.now();
  class FD extends D{constructor(...x){if(x.length)super(...x);else super(D.now()+off);}static now(){return D.now()+off;}}
  FD.parse=D.parse;FD.UTC=D.UTC;window.Date=FD;window.__determinism=true;})()`;

export async function connect(url) {
  const ws = new WebSocket(url);
  await new Promise(r => (ws.onopen = r));
  let id = 0;
  const pend = new Map();
  const logs = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pend.has(m.id)) {
      pend.get(m.id)(m);
      pend.delete(m.id);
    }
    if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) logs.push(m.params.type.toUpperCase() + " " + m.params.args.map(a => a.value ?? a.description ?? "").join(" ").slice(0, 300));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") logs.push("LOG " + m.params.entry.text + " " + (m.params.entry.url || ""));
  };
  const send = (method, params = {}) =>
    new Promise(r => {
      const i = ++id;
      pend.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  await send("Runtime.enable");
  await send("Log.enable");
  await send("Page.enable");
  const ev = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.error) throw new Error(r.error.message);
    if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text);
    return r.result.result.value;
  };
  const shot = async file => {
    const r = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(file, Buffer.from(r.result.data, "base64"));
  };
  const size = (w, h, mobile) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  // Skript vor jedem Laden einsetzen (Seed/Uhr); liefert eine Funktion zum Entfernen
  const onNewDocument = async source => {
    const r = await send("Page.addScriptToEvaluateOnNewDocument", { source });
    return () => send("Page.removeScriptToEvaluateOnNewDocument", { identifier: r.result.identifier });
  };
  // Seite laden und warten, bis sie fertig ist (statt fester Wartezeit)
  const goto = async (u, wait = 300) => {
    await send("Page.navigate", { url: u });
    for (let i = 0; i < 100; i++) {
      await sleep(100);
      try {
        if (await ev(`document.readyState==="complete"&&!!(window.F&&F.C&&F.C.v&&F.C.v.length)`)) break;
      } catch {}
    }
    await sleep(wait);
  };
  return { send, ev, shot, size, sleep, logs, onNewDocument, goto, close: () => ws.close() };
}
