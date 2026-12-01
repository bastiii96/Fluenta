// Minimaler CDP-Treiber ohne Abhängigkeiten (Node 22: globales WebSocket)
import { spawn } from "node:child_process";
import { writeFileSync, rmSync } from "node:fs";
export async function launch(port = 9333) {
  // Frisches Profil: sonst liefert ein alter Service Worker den vorigen Code-Stand aus dem Cache
  rmSync("/tmp/chr" + port, { recursive: true, force: true });
  const p = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--disable-gpu", `--remote-debugging-port=${port}`, "--user-data-dir=/tmp/chr" + port, "about:blank"], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) { try { const r = await fetch(`http://127.0.0.1:${port}/json`); const t = (await r.json()).find(x => x.type === "page"); if (t) return { proc: p, ws: t.webSocketDebuggerUrl }; } catch {} await new Promise(r => setTimeout(r, 200)); }
  throw new Error("chrome start failed");
}
export async function connect(url) {
  const ws = new WebSocket(url); await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map(); const logs = [];
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown") logs.push("EXC " + (m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text));
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type)) logs.push(m.params.type.toUpperCase() + " " + m.params.args.map(a => a.value ?? a.description ?? "").join(" ").slice(0, 300));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") logs.push("LOG " + m.params.entry.text + " " + (m.params.entry.url || "")); };
  const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  await send("Runtime.enable"); await send("Log.enable"); await send("Page.enable");
  const ev = async expr => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description); return r.result.result.value; };
  const shot = async file => { const r = await send("Page.captureScreenshot", { format: "png" }); writeFileSync(file, Buffer.from(r.result.data, "base64")); };
  const size = (w, h, mobile) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  return { send, ev, shot, size, sleep, logs, close: () => ws.close() };
}
