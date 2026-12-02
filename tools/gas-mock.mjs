/* Fluenta – Nachbau der Google-Apps-Script-Umgebung für backend/Code.gs (nur für Tests, ohne Abhängigkeiten).
   Bildet nur ab, was Code.gs benutzt: SpreadsheetApp (Blätter als Tabellen im Speicher), ContentService,
   LockService, Utilities, PropertiesService, CacheService. Uhr verstellbar (env.advance).

   Wie sich Google genau verhält, ist für einige Punkte nicht geprüft (B-050). Deshalb gibt es Schalter, und
   test-backend.mjs läuft in allen Varianten. Code.gs muss in jeder Variante dasselbe Ergebnis liefern:
   - keepApos:      Ein führender Apostroph bleibt in der Zelle stehen (Annahme für Zellen im Textformat "@").
                    Ohne Schalter wird er entfernt (Verhalten bei automatischem Format).
   - numbersAsText: Zahlen kommen als Text zurück (Annahme für Zellen im Textformat).
   - strictRange:   Ein Bereich über die vorhandenen Spalten hinaus wirft einen Fehler (neue Blätter: 26 Spalten).
   Immer nachgebildet: Ein Text, der ohne Apostroph mit "=" beginnt, gilt als Formel (env.formulas);
   Zellen über 50.000 Zeichen werfen einen Fehler (Google-Grenze je Zelle).
   Nicht nachgebildet: Datums-/Zahlumwandlung bei Format "Automatisch", echte Laufzeiten und Kontingente. */
import vm from "node:vm";
import crypto from "node:crypto";
import { readFileSync } from "node:fs";

export const CELL_MAX = 50000;
export const MODES = {
  google: {},
  keepApos: { keepApos: true },
  numbersAsText: { numbersAsText: true },
  strictRange: { strictRange: true },
  alle: { keepApos: true, numbersAsText: true, strictRange: true }
};

function makeSheet(env, name) {
  const o = env.opts;
  const data = []; // data[r][c], 0-basiert; Zeile 0 = Kopfzeile
  let maxCols = 26;
  const put = (r, c, v) => {
    if (typeof v === "string") {
      if (v.startsWith("'")) {
        if (!o.keepApos) v = v.slice(1);
      } else if (v.startsWith("=")) env.formulas.push(`${name}!R${r + 1}C${c + 1}: ${v.slice(0, 40)}`);
      if (v.length > CELL_MAX) throw new Error(`Zelle zu groß (${v.length} Zeichen > ${CELL_MAX})`);
    }
    while (data.length <= r) data.push([]);
    while (data[r].length <= c) data[r].push("");
    data[r][c] = v;
  };
  const get = (r, c) => {
    const v = data[r] && data[r][c] !== undefined ? data[r][c] : "";
    return o.numbersAsText && typeof v === "number" ? String(v) : v;
  };
  const lastCol = () => data.reduce((m, row) => Math.max(m, row.reduce((k, v, i) => (v !== "" ? i + 1 : k), 0)), 0);
  const range = (row, col, nr = 1, nc = 1) => {
    if (row < 1 || col < 1 || nr < 1 || nc < 1) throw new Error("Bereich ungültig");
    if (o.strictRange && col + nc - 1 > maxCols)
      throw new Error(`Bereich bis Spalte ${col + nc - 1}, Blatt hat nur ${maxCols} Spalten`);
    return {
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
    };
  };
  return {
    name,
    data,
    getMaxRows: () => Math.max(1000, data.length),
    getMaxColumns: () => maxCols,
    insertColumnsAfter(after, n) {
      maxCols += n;
    },
    getLastRow: () => data.length,
    getLastColumn: () => lastCol(),
    getRange: range,
    setFrozenRows() {},
    appendRow(row) {
      env.writes++;
      const r = data.length;
      maxCols = Math.max(maxCols, row.length); // appendRow ergänzt fehlende Spalten
      row.forEach((v, c) => put(r, c, v));
      if (!row.length) data.push([]);
    },
    deleteRow(i) {
      data.splice(i - 1, 1);
    }
  };
}

export function makeEnv(opts) {
  const env = { opts: opts || {}, offset: 0, formulas: [], reads: 0, writes: 0, cellsRead: 0, sheets: {}, props: {}, cache: {} };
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
      createTextOutput: content => ({
        content,
        setMimeType() {
          return this;
        }
      })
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
      // Code.gs nutzt den Cache seit dem Review nicht mehr (Sperre steht in der Tabelle); bleibt für spätere Nutzung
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
export function loadBackend(file, opts) {
  const env = makeEnv(opts);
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
