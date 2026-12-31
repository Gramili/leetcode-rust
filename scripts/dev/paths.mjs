#!/usr/bin/env node
// Putanje učenja. Izvor je paths/<ime>.json (piše se ručno), a odavde nastaje paths/paths.data.js.
//   node scripts/dev/paths.mjs      posle build.mjs i build_algorithms.mjs, jer odatle čita nazive i adrese
// Stanica je { page, scene, why }: `page` je broj zadatka, "concepts/<pojam>" ili "<celina>/<folder>", a `scene`
// tab koji se na toj stranici gleda (obavezan kod zadatka). Staje sa greškom kad stanica ili tab ne postoje.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const root = join(import.meta.dirname, "../.."), read = (path) => readFileSync(join(root, path), "utf8");
const UNITS = { algorithms: "Algoritam", data_structures: "Struktura", patterns: "Obrazac", rust_patterns: "Rust obrazac", memory: "Memorija", architecture: "Arhitektura" };
// Redosled prikaza putanja; nova ide i ovde. Putanje iste grupe (`group`) stoje zajedno.
const ORDER = ["sliding_window", "binary_search", "stack", "linked_list", "binary_tree", "graphs", "backtracking", "dynamic_programming",
  "hashing", "sorting", "range_queries", "heap",
  "ownership_and_memory", "borrow_checker", "smart_pointers", "memory_layout", "idiomatic_rust", "error_handling", "traits_and_generics", "api_design", "iterators_and_closures", "threads", "concurrency",
  "reliable_messaging"];
const PATH_GROUPS = ["Algorithms and data structures", "Rust", "Architecture"];

const window = {};
vm.runInNewContext(read("shared/catalog.data.js"), { window });
const problems = new Map(window.LC_CATALOG.rows.map((r) => [r.number, r])), concepts = new Map(window.LC_CATALOG.concepts.map((c) => [c.slug, c]));
const engine = read("shared/lc.js"), errors = [];

/** Nazivi tabova po `id` scene, iz problem.js ili algorithm.js. */
function tabsOf(file) {
  let spec;
  const c = vm.createContext({ console, structuredClone, Intl });
  c.window = c;
  vm.runInContext(engine, c);
  c.LC = { ...c.LC, start: (s) => { spec = s; } };
  vm.runInContext(read(file), c, { filename: file });
  return new Map(spec.scenes.map((s) => [s.id, s.tab]));
}

function station(step, where) {
  const fail = (what) => { errors.push(`${where}: ${what}`); return null; };
  for (const k of Object.keys(step)) if (!["page", "scene", "why"].includes(k)) fail(`nepoznato polje „${k}“`);
  if (!step.why) fail("nedostaje why");
  let out, file;
  if (typeof step.page === "number") {
    const r = problems.get(step.page);
    if (!r) return fail("zadatak ne postoji");
    if (!step.scene) fail("zadatak mora da ima scene");
    out = { kind: "Zadatak", title: `${r.number}. ${r.title}`, href: r.page, difficulty: r.difficulty };
    file = r.page.replace("index.html", "problem.js");
  } else {
    const [unit, name] = String(step.page).split("/");
    if (unit === "concepts") {
      const c = concepts.get(name);
      if (!c) return fail("pojam ne postoji");
      if (step.scene) fail("stranica pojma nema tabove");
      out = { kind: "Pojam", title: c.title, href: `concepts/${name}.html` };
    } else {
      if (!UNITS[unit] || !existsSync(join(root, unit, name ?? "", "nav.json"))) return fail("stranica ne postoji");
      out = { kind: UNITS[unit], title: JSON.parse(read(`${unit}/${name}/nav.json`)).title, href: `${unit}/${name}/index.html` };
      file = `${unit}/${name}/algorithm.js`;
    }
  }
  if (step.scene && file) {
    const tab = tabsOf(file).get(step.scene);
    if (!tab) return fail(`tab „${step.scene}“ ne postoji`);
    Object.assign(out, { scene: step.scene, tab });
  }
  return { page: step.page, ...out, why: step.why };
}

const names = readdirSync(join(root, "paths")).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
for (const n of names) if (!ORDER.includes(n)) errors.push(`${n}.json nije u spisku ORDER u scripts/dev/paths.mjs`);
const paths = ORDER.filter((n) => names.includes(n) || errors.push(`paths/${n}.json ne postoji`) < 0).map((id) => {
  const p = JSON.parse(read(`paths/${id}.json`));
  for (const k of ["title", "serbian", "summary", "intro"]) if (!p[k]) errors.push(`${id}: nedostaje ${k}`);
  if (!PATH_GROUPS.includes(p.group)) errors.push(`${id}: group mora da bude ${PATH_GROUPS.join(" ili ")}`);
  if (!(p.steps?.length >= 6 && p.steps.length <= 12)) errors.push(`${id}: putanja ima 6 do 12 stanica`);
  if (!p.steps?.length) errors.push(`${id}: nema stanica`);
  const steps = (p.steps ?? []).map((s, i) => station(s, `${id}, stanica ${i + 1} (${s.page})`));
  if (new Set((p.steps ?? []).map((s) => s.page)).size !== steps.length) errors.push(`${id}: ista stranica je dvaput`);
  return { id, group: p.group, title: p.title, serbian: p.serbian, summary: p.summary, intro: p.intro, steps };
});
if (errors.length) { console.error(`putanje:\n  ${errors.join("\n  ")}`); process.exit(1); }
writeFileSync(join(root, "paths/paths.data.js"), `// Generisano: node scripts/dev/paths.mjs. Ne menjati ručno.\nwindow.LC_PATHS = ${JSON.stringify(paths, null, 1)};\n`);
console.log(`putanje: ${paths.map((p) => `${p.title} (${p.steps.length})`).join(", ")}`);
