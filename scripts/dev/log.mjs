#!/usr/bin/env node
// Log: šta je kad dodato. Izvor je log/log.json (piše se ručno), a odavde nastaju log/log.data.js i log/index.html.
//   node scripts/dev/log.mjs      posle build.mjs i build_algorithms.mjs, jer odatle čita nazive i adrese
// Jedan zahtev je jedan red: { when, done, session, title, summary, problems, concepts, algorithms, patterns,
// rust_patterns, architecture }. `problems` prima brojeve i opsege ("3-10"), `concepts` imena fajlova iz concepts/src,
// a celine imena foldera. Staje sa greškom kad veza ne vodi nikud i kad neka stranica nije ni u jednom redu.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const root = join(import.meta.dirname, "../.."), UNITS = ["algorithms", "data_structures", "patterns", "rust_patterns", "memory", "architecture"];
const TABS = [["problems", "Zadaci"], ["topics", "Teme"], ["techniques", "Tehnike"], ["structures", "Strukture"], ["rust", "Iz Rusta"],
  ["algorithms", "Algorithms"], ["data_structures", "Data structures"], ["patterns", "Patterns"], ["rust_patterns", "Rust patterns"], ["memory", "Memory"], ["architecture", "Architecture"]];
const FIELDS = ["when", "done", "session", "title", "summary", "problems", "concepts", ...UNITS];

const window = {};
vm.runInNewContext(readFileSync(join(root, "shared/catalog.data.js"), "utf8"), { window });
const problems = new Map(window.LC_CATALOG.rows.map((r) => [r.number, r]));
const concepts = new Map(window.LC_CATALOG.concepts.map((c) => [c.slug, c]));
const units = Object.fromEntries(UNITS.map((u) => [u, new Map(readdirSync(join(root, u)).filter((n) => existsSync(join(root, u, n, "nav.json")))
  .map((n) => [n, JSON.parse(readFileSync(join(root, u, n, "nav.json"), "utf8"))]))]));

const errors = [], seen = new Set(), source = JSON.parse(readFileSync(join(root, "log/log.json"), "utf8"));
const find = (map, key, kind, row) => {
  if (!map.has(key)) errors.push(`${row.when}: ${kind} „${key}“ ne postoji`);
  seen.add(`${kind} ${key}`);
  return map.get(key);
};
const numbers = (list) => list.flatMap((n) => {
  const [from, to = from] = String(n).split("-").map(Number);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
});

const rows = source.map((r) => {
  for (const k of Object.keys(r)) if (!FIELDS.includes(k)) errors.push(`${r.when}: nepoznato polje „${k}“`);
  for (const k of ["when", "done"]) if (!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(r[k] ?? "")) errors.push(`${r.title}: „${k}“ mora da bude GGGG-MM-DD SS:MM`);
  if (r.done < r.when) errors.push(`${r.when}: završeno pre zahteva`);
  if (!r.title || !r.summary || !r.session) errors.push(`${r.when}: fali title, summary ili session`);
  const links = {}, add = (tab, link) => (links[tab] ??= []).push(link);
  for (const n of numbers(r.problems ?? [])) {
    const p = find(problems, n, "zadatak", r);
    if (p) add("problems", { label: String(n), name: `${n}. ${p.title}`, href: `../${p.page}` });
  }
  // Pojam iz dve grupe stoji u obe kolone, kao i u tabelama na sajtu.
  for (const slug of r.concepts ?? []) {
    const c = find(concepts, slug, "pojam", r);
    for (const g of c?.groups ?? []) add(g, { label: c.title, name: c.title, href: `../concepts/${slug}.html` });
  }
  for (const u of UNITS) for (const name of r[u] ?? []) {
    const it = find(units[u], name, u, r);
    if (it) add(u, { label: it.title, name: it.title, href: `../${u}/${it.page}` });
  }
  // Izmene izgleda, alata i pravila ne idu u log, samo zahtevi iz kojih su nastale stranice.
  if (!Object.keys(links).length) errors.push(`${r.when}: red „${r.title}“ nema nijednu stranicu`);
  return { when: r.when, done: r.done, title: r.title, summary: r.summary, session: r.session, links };
});

for (const [kind, map] of [["zadatak", problems], ["pojam", concepts], ...UNITS.map((u) => [u, units[u]])]) {
  const missing = [...map.keys()].filter((k) => !seen.has(`${kind} ${k}`));
  if (missing.length) errors.push(`nije ni u jednom redu, ${kind}: ${missing.join(", ")}`);
}
if (errors.length) { console.error(`log/log.json:\n  ${errors.join("\n  ")}`); process.exit(1); }

const note = "Generisano: node scripts/dev/log.mjs. Ne menjati ručno.";
writeFileSync(join(root, "log/log.data.js"), `// ${note}\nwindow.LC_LOG = ${JSON.stringify({ tabs: TABS, rows }, null, 1)};\n`);
writeFileSync(join(root, "log/index.html"), `<!DOCTYPE html>
<html lang="sr-Latn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Log</title>
<script src="../shared/shell.js"></script>
<link rel="stylesheet" href="../shared/lc.css">
<link rel="stylesheet" href="../shared/table.css">
</head>
<body>
<div id="app"></div>
<script src="../shared/catalog.js"></script>
<script src="log.data.js"></script>
<script>LCCatalog.log(LC_LOG, "../", "log/index.html");</script>
</body>
</html>
`);
console.log(`log: ${rows.length} zahteva, ${seen.size} stranica`);
