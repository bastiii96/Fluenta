/* Fluenta – Test der Chrome-Suche in tools/cdp.mjs (B-006), ohne Browser.
   Simuliert Windows, macOS und Linux mit erfundenen Dateisystemen. Ob Chrome auf einem echten Windows-/Mac-Rechner
   startet, prüft das nicht – dafür einmal `node tools/test-all.mjs` auf dem eigenen PC (Release-Checkliste docs/09). */
import { findChrome } from "./cdp.mjs";

const only = paths => p => paths.includes(p);
const CASES = [
  ["Windows, Program Files", () => findChrome("win32", { PROGRAMFILES: "C:\\Program Files" }, only(["C:\\Program Files/Google/Chrome/Application/chrome.exe", "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"])), /chrome\.exe$/],
  ["Windows, nur Benutzerinstallation (LocalAppData)", () => findChrome("win32", { LOCALAPPDATA: "C:\\Users\\b\\AppData\\Local" }, p => /AppData.Local.Google.Chrome.Application.chrome\.exe$/.test(p)), /AppData.Local.Google/],
  ["macOS", () => findChrome("darwin", { HOME: "/Users/b" }, only(["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"])), /Google Chrome\.app/],
  ["Linux chromium", () => findChrome("linux", {}, only(["/usr/bin/chromium"])), /^\/usr\/bin\/chromium$/],
  ["CHROME_PATH hat Vorrang", () => findChrome("linux", { CHROME_PATH: "/opt/x/chrome" }, only(["/opt/x/chrome", "/usr/bin/google-chrome"])), /^\/opt\/x\/chrome$/],
  ["CHROME_PATH falsch → klare Meldung", () => findChrome("linux", { CHROME_PATH: "/gibt/es/nicht" }, () => false), /throws:.*CHROME_PATH.*keine Datei/],
  ["nichts gefunden → Meldung mit Lösung", () => findChrome("win32", { PROGRAMFILES: "C:\\PF" }, () => false), /throws:.*Chrome nicht gefunden.*CHROME_PATH/]
];
let bad = 0;
for (const [name, run, want] of CASES) {
  let got;
  try {
    got = run();
  } catch (e) {
    got = "throws: " + e.message;
  }
  const ok = want.test(got);
  if (!ok) bad++;
  console.log(`  ${ok ? "ok  " : "FEHL"} ${name}${ok ? "" : " → " + got}`);
}
console.log(bad ? `Chrome-Suche: ${bad} Fall/Fälle falsch.` : "Chrome-Suche: alle Fälle wie erwartet.");
process.exit(bad ? 1 : 0);
