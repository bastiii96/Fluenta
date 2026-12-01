/* Fluenta – Nachbau der Google-Apps-Script-Umgebung für backend/Code.gs (nur für Tests, ohne Abhängigkeiten).
   Bildet nur ab, was Code.gs benutzt: SpreadsheetApp (Blätter als Tabellen im Speicher), ContentService,
   LockService, Utilities, PropertiesService, CacheService. Uhr verstellbar (env.advance).
   Bekannte Abweichungen vom echten Google (Grenzen des Nachbaus, siehe docs/09):
   - Werte mit führendem Apostroph werden ohne Apostroph gespeichert (wie Google), andere Typumwandlungen nicht nachgebildet.
   - Ein Text, der ohne Apostroph mit "=" beginnt, gilt als Formel und wird in env.formulas gezählt.
   - Zellen über 50.000 Zeichen werfen einen Fehler (Google-Grenze je Zelle).
   - CacheService verdrängt nie früher als die Ablaufzeit (Google kann früher verdrängen). */
import vm from "node:vm";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";

export const CELL_MAX = 50000;

function makeSheet(env, name) {
  const data = []; // data[r][c], 0-basiert; Zeile 0 = Kopfzeile
  const put = (r, c, v) => {
    if (typeof v === "string") {
      if (v.startsWith("'")) v = v.slice(1);
      else if (v.startsWith("=")) env.formulas.push(`${name}!R${r + 1}C${c + 1}: ${v.slice(0, 40)}`);
      if (v.length > CELL_MAX) throw new Error(`Zelle zu groß (${v.length} Zeichen > ${CELL_MAX})`);
    }
    while (data.length <= r) data.push([]);
    while (data[r].length <= c) data[r].push("");
    data[r][c] = v;
  };
  const get = (r, c) => (data[r] && data[r][c] !== undefined ? data[r][c] : "");
  const lastCol = () => data.reduce((m, row) => Math.max(m, row.reduce((k, v, i) => (v !== "" ? i + 1 : k), 0)), 0);
  const range = (row, col, nr = 1, nc = 1) => ({
    setNumberFormat() {
      return this;
    },
    setFontWeight() {
      return this;
    },
    setValue(v) {
      env.writes++;
      put(row - 1, col - 1, v);
      return this;
    },
    setValues(vals) {
      env.writes++;
      if (vals.length !== nr || vals.some(r => r.length !== nc)) throw new Error("setValues: Größe passt nicht zum Bereich");
      vals.forEach((r, i) => r.forEach((v, j) => put(row - 1 + i, col - 1 + j, v)));
      return this;
    },
    getValue() {
      env.reads++;
      env.cellsRead++;
      return get(row - 1, col - 1);
    },
    getValues() {
      env.reads++;
      env.cellsRead += nr * nc;
      return Array.from({ length: nr }, (_, i) => Array.from({ length: nc }, (_, j) => get(row - 1 + i, col - 1 + j)));
    }
  });
  return {
    name,
    data,
    getMaxRows: () => Math.max(1000, data.length),
    getMaxColumns: () => Math.max(26, lastCol()),
    getLastRow: () => data.length,
    getLastColumn: () => lastCol(),
    getRange: range,
    setFrozenRows() {},
    appendRow(row) {
      env.writes++;
      const r = data.length;
      row.forEach((v, c) => put(r, c, v));
      if (!row.length) data.push([]);
    },
    deleteRow(i) {
      data.splice(i - 1, 1);
    }
  };
}

export function makeEnv() {
  const env = { offset: 0, formulas: [], reads: 0, writes: 0, cellsRead: 0, sheets: {}, props: {}, cache: {} };
  const realNow = () => Date.now() + env.offset;
  env.now = realNow;
  env.advance = ms => (env.offset += ms);
  class MDate extends Date {
    constructor(...a) {
      if (a.length) super(...a);
      else super(realNow());
    }
    static now() {
      return realNow();
    }
  }
  const ss = {
    getSheetByName: n => env.sheets[n] || null,
    insertSheet: n => (env.sheets[n] = makeSheet(env, n))
  };
  env.globals = {
    Date: MDate,
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    ContentService: {
      MimeType: { JSON: "json" },
      createTextOutput: content => ({ content, setMimeType() {
        return this;
      } })
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    Utilities: {
      formatDate(d, tz, fmt) {
        if (fmt !== "yyyy-MM-dd") throw new Error("Nachbau kennt nur yyyy-MM-dd");
        return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
      },
      getUuid: () => crypto.randomUUID(),
      // Google liefert Byte[] mit Vorzeichen (-128 … 127)
      computeHmacSha256Signature: (value, key) =>
        Array.from(crypto.createHmac("sha256", String(key)).update(String(value)).digest()).map(b => (b > 127 ? b - 256 : b))
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: k => (k in env.props ? env.props[k] : null),
        setProperty: (k, v) => {
          env.props[k] = String(v);
        }
      })
    },
    CacheService: {
      getScriptCache: () => ({
        get: k => {
          const e = env.cache[k];
          if (!e || e.until <= realNow()) return null;
          return e.v;
        },
        put: (k, v, sec) => {
          env.cache[k] = { v: String(v), until: realNow() + (sec || 600) * 1000 };
        },
        remove: k => {
          delete env.cache[k];
        }
      })
    }
  };
  return env;
}

/* Code.gs in eine frische Umgebung laden. Liefert { env, post(body), get(params), raw(text) } */
export function loadBackend(file) {
  const env = makeEnv();
  const ctx = vm.createContext(Object.assign({ console, JSON, Math, String, Number, Array, Object, isFinite }, env.globals));
  vm.runInContext(readFileSync(file, "utf8") + "\n;globalThis.__api={doGet,doPost};", ctx, { filename: file });
  const api = ctx.__api;
  const parse = o => JSON.parse(o.content);
  return {
    env,
    raw: text => parse(api.doPost({ postData: { contents: text } })),
    post: body => parse(api.doPost({ postData: { contents: JSON.stringify(body) } })),
    get: params => parse(api.doGet({ parameter: params }))
  };
}
