#!/usr/bin/env node
// Provera SQL rešenja: pravi test tabele iz ulaza, izvršava sql/*.sql u sqlite3 (CLI) i poredi sa
// odgovorom animacije. Poziva ga build.mjs za zadatke sa sql/ folderom; sam ne meri vreme.
import { execFileSync } from "node:child_process";

/** CREATE i INSERT za test tabele. `schema` je { Ime: [[kolona, "int" ili "text"], ...] }. */
export function setupSql(tables, schema) {
  const lit = (v) => (v === null ? "NULL" : typeof v === "number" ? String(v) : `'${String(v).replaceAll("'", "''")}'`);
  return Object.entries(schema).map(([name, cols]) => {
    const ddl = `CREATE TABLE ${name} (${cols.map(([c, t]) => `${c} ${t === "int" ? "INTEGER" : "TEXT"}`).join(", ")});`;
    const rows = tables[name] ?? [];
    return rows.length ? `${ddl}\nINSERT INTO ${name} VALUES ${rows.map((r) => `(${r.map(lit).join(", ")})`).join(", ")};` : ddl;
  }).join("\n");
}

/** Izvršava upit nad test tabelama i vraća redove kao objekte. `:ime` se menja vrednošću iz params (parametar funkcije u LeetCode-u). */
export function sqlRows(query, tables, schema, params = {}) {
  const text = query.replace(/:(\w+)\b/g, (m, k) => (k in params ? String(params[k]) : m));
  const out = execFileSync("sqlite3", ["-bail", "-json", ":memory:"], { input: `${setupSql(tables, schema)}\n${text}\n`, encoding: "utf8", maxBuffer: 1 << 24 });
  return out.trim() ? JSON.parse(out) : [];
}

/** Dva skupa redova su ista; redosled se gleda samo kad je `ordered`. Kolone se porede po imenu. */
export function sameRows(got, want, ordered) {
  const norm = (r) => JSON.stringify(Object.keys(r).sort().map((k) => [k, r[k]]));
  const a = got.map(norm), b = want.map(norm);
  return ordered ? a.join("\n") === b.join("\n") : [...a].sort().join("\n") === [...b].sort().join("\n");
}
