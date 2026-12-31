#!/usr/bin/env node
// Celine bez zadataka (algorithms/ i patterns/): proverava animaciju i Rust, pravi data.js i
// index.html za svaku, i glavnu tabelu (algorithms/index.html ili patterns/index.html). Odvojeno od
// zadataka (build.mjs), jer nemaju broj zadatka, LeetCode vezu ni glavnu tabelu zadataka.
//   node scripts/dev/build_algorithms.mjs                    svi algoritmi
//   node scripts/dev/build_algorithms.mjs rust_patterns      svi Rust obrasci
//   node scripts/dev/build_algorithms.mjs rust_patterns borrow    samo oni čije ime sadrži "borrow"
//   node scripts/dev/build_algorithms.mjs memory --deo=2/4  svaka četvrta, za uporedan rad (verify.sh); spisak i veze piše samo deo 1
import { strictCheck } from "./strict.mjs";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const KINDS = {
  algorithms: { title: "Algorithms", lead: "Poznati algoritmi sami za sebe, nezavisno od zadataka. Svaki ima animaciju, Rust izvedbe i merenje." },
  data_structures: { title: "Data structures", lead: "Strukture podataka napravljene od nule: šta je unutra, kako rastu i gde gube. Svaka ima animaciju, Rust izvedbe i merenje." },
  patterns: { title: "Patterns", lead: "Obrasci iz knjige Gang of Four: prvo apstraktno, pa kako se rade u Rustu, sa primerima." },
  architecture: { title: "Architecture", lead: "Arhitektura programa: gde stoje granice između poslovne logike i spoljnog sveta, i zašto." },
  memory: { title: "Memory", lead: "Stack i heap uživo: kratki Rust programi, red po red, sa vlasnicima, pozajmicama i oslobađanjem. I oni koji se ne prevode, sa slikom zašto.", count: "Programi", skip: ["time", "space", "best"] },
  rust_patterns: { title: "Rust patterns", lead: "Obrasci i antiobrasci vezani za Rust: match, pozajmice, iteratori. Svaki antiobrazac se pokaže na istom ulazu kao i popravka." },
};
// `--samo-tekst`: izmena naslova ili opisa. Stranice i spisak se prepišu, a Rust i animacije se ne proveravaju.
const textOnly = process.argv.includes("--samo-tekst"), args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const kind = args[0] ?? "algorithms";
if (!KINDS[kind]) { console.error(`Nepoznata celina "${kind}": ${Object.keys(KINDS).join(", ")}`); process.exit(1); }
const dirRoot = join(root, kind);
const engine = readFileSync(join(root, "shared/lc.js"), "utf8");
const umlEngine = readFileSync(join(root, "shared/uml.js"), "utf8");
const filter = args[1] ?? "";
const RANDOM_INPUTS = 300;

function loadSpec(dir) {
  let spec;
  const ctx = vm.createContext({ console });
  vm.runInContext(engine, ctx);
  ctx.LC.start = (s) => (spec = s);
  let examples = null;
  if (existsSync(join(dir, "examples.js"))) {
    vm.runInContext(umlEngine, ctx);
    const start = ctx.LC.examples;
    ctx.LC.examples = (all) => (examples = start(all));
    vm.runInContext(readFileSync(join(dir, "examples.js"), "utf8"), ctx, { filename: join(dir, "examples.js") });
  }
  vm.runInContext(readFileSync(join(dir, "algorithm.js"), "utf8"), ctx, { filename: join(dir, "algorithm.js") });
  return { spec, LC: ctx.LC, examples };
}

// `fail/` su programi koji namerno ne smeju da se prevedu (scena ima `fails: "E0382"`); u crate ne ulaze.
function rustSources(dir) {
  const out = {};
  for (const sub of ["src", "fail"]) for (const file of existsSync(join(dir, sub)) ? readdirSync(join(dir, sub)).sort() : []) {
    if (file === "lib.rs" || !file.endsWith(".rs")) continue;
    if (out[file.slice(0, -3)]) throw new Error(`${dir}: ${file} postoji i u src/ i u fail/`);
    out[file.slice(0, -3)] = readFileSync(join(dir, sub, file), "utf8").split("\n").filter((l) => !l.startsWith("//!")).join("\n").trim() + "\n";
  }
  return out;
}

// Svako rešenje mora da se prevede samo za sebe, kao u zadatku (bez lib.rs-a).
function compileEach(sources, scenes) {
  const tmp = mkdtempSync(join(tmpdir(), "algo-"));
  try {
    for (const [file, code] of Object.entries(sources)) {
      const rs = join(tmp, `${file}.rs`);
      writeFileSync(rs, code);
      const args = ["--edition", "2021", "--crate-type", "lib", "--emit", "metadata", "--out-dir", tmp, rs], want = scenes.find((s) => s.file === file)?.fails;
      if (!want) { execFileSync("rustc", args, { stdio: "inherit" }); continue; }
      const { status, stderr } = spawnSync("rustc", args, { encoding: "utf8" }), got = [...new Set(stderr.match(/(?<=^error\[)E\d+/gm) ?? [])];
      if (status === 0 || String(got) !== want) throw new Error(`${file}: očekivana je greška ${want}, a dobijeno: ${status === 0 ? "prevelo se" : got}`);
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
}

/** Prikaz „Sa main“: ceo program se prevede i pokrene za svaki primer, a ispis mora da bude isti kao na slici. */
function checkMain(name, text, sources, spec, LC, inputs) {
  const tmp = mkdtempSync(join(tmpdir(), "main-"));
  let frames = 0;
  try {
    for (const scene of spec.scenes.filter((s) => s.file)) for (const [i, input] of inputs.entries()) {
      const where = `${name}/${scene.id} sa main ${JSON.stringify(input)}`, view = LC.withMain(scene, spec, input);
      if (!view) break;
      const source = LC.mainSource(text, sources[scene.file], spec, input);
      view.frames.forEach((f, k) => {
        frames++;
        if (!f.say || /undefined|NaN/.test(f.say)) throw new Error(`${where} kadar ${k}: loš tekst "${f.say}"`);
        LC.findLines(source, f.hl);
        const keys = new Set();
        for (const m of view.draw(f)) {
          const key = `${m.type}:${m.key}`;
          if (keys.has(key)) throw new Error(`${where} kadar ${k}: dupla oznaka ${key}`);
          keys.add(key);
          if (/undefined|NaN/.test(String(m.text ?? "")) || Object.values(m).some(Number.isNaN) || m.y < 0 || m.y + (m.h ?? 0) > view.height) throw new Error(`${where} kadar ${k}: loša oznaka ${key}`);
        }
      });
      strictCheck(where, view.frames, view.draw, 5);
      if (view.frames.at(-1).answer !== scene.frames(input).at(-1).answer) throw new Error(`${where}: pogrešan odgovor`);
      // Ostali izgledi crteža (Detaljno, Adrese), sa main i bez njega.
      for (const kind of ["detaljno", "adrese"]) for (const [what, list] of [["samo funkcija", scene.frames(input)], ["sa main", view.frames]]) {
        const other = LC.memoryView(list, kind), at = `${name}/${scene.id} ${kind}, ${what} ${JSON.stringify(input)}`;
        list.forEach((f, k) => {
          const marks = other.draw(f), seen = marks.map((m) => `${m.type}:${m.key}`), twice = seen.find((x, n) => seen.indexOf(x) !== n);
          const bad = marks.find((m) => /undefined|NaN/.test(JSON.stringify(m)) || Math.max((m.y ?? 0) + (m.h ?? 0), m.y1 ?? 0, m.y2 ?? 0) > other.height || (m.x ?? 0) + (m.w ?? 0) > LC.W);
          if (twice || bad) throw new Error(`${at} kadar ${k}: ${twice ? `dupla oznaka ${twice}` : `loša oznaka ${JSON.stringify(bad)}`}`);
        });
        strictCheck(at, list, other.draw, 3);
      }
      if (i >= spec.input.presets.length) continue;
      const rs = join(tmp, "program.rs"), bin = join(tmp, "program");
      writeFileSync(rs, source);
      const { status, stderr } = spawnSync("rustc", ["--edition", "2021", "--cap-lints", "allow", "-o", bin, rs], { encoding: "utf8" });
      if (scene.fails) {
        const got = String([...new Set(stderr.match(/(?<=^error\[)E\d+/gm) ?? [])]);
        if (status === 0 || got !== scene.fails) throw new Error(`${where}: očekivana je greška ${scene.fails}, a dobijeno: ${status === 0 ? "prevelo se" : got}`);
        continue;
      }
      if (status !== 0) throw new Error(`${where}: ne prevodi se\n${stderr}`);
      // `crashes` je deo poruke sa kojom program padne; ispis do tada mora da bude kao na slici.
      const ran = spawnSync(bin, { encoding: "utf8", cwd: tmp });
      if (!!scene.crashes !== (ran.status !== 0) || (scene.crashes && !ran.stderr.includes(scene.crashes))) throw new Error(`${where}: ${scene.crashes ? `program mora da padne uz „${scene.crashes}“` : "program je pao"}\n${ran.stderr}`);
      if (!!scene.crashes !== !!view.frames.at(-1).crash) throw new Error(`${where}: crashes i crash u poslednjem kadru idu zajedno`);
      const printed = ran.stdout.trimEnd(), drawn = view.frames.at(-1).out.join("\n");
      if (printed !== drawn) throw new Error(`${where}: program ispisuje\n${printed}\na slika\n${drawn}`);
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  console.log(`${name}: ${frames} kadrova sa main u redu`);
}

/**
 * Tab „Primeri“: examples.js i examples/*.rs idu zajedno, tačno tri po stranici. Svaki program se prevede i pokrene,
 * a ispis mora da bude isti kao na slici.
 */
function checkExamples(name, dir, examples, LC, main) {
  const scenes = examples?.list;
  const folder = join(dir, "examples"), files = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith(".rs") && f !== "bench.rs").map((f) => f.slice(0, -3)).sort() : [];
  if (!scenes) { if (kind === "patterns") throw new Error(`${name}: fali examples.js (tabovi „Primeri“ i „UML“)`); return undefined; }
  if (scenes.length !== 3 || String(scenes.map((s) => s.file).sort()) !== String(files)) throw new Error(`${name}: examples.js (${scenes.map((s) => s.file)}) i examples/ (${files}) moraju da imaju ista tri primera`);
  const sources = Object.fromEntries(files.map((f) => [f, readFileSync(join(folder, `${f}.rs`), "utf8").split("\n").filter((l) => !l.startsWith("//!")).join("\n").trim() + "\n"]));
  if (textOnly) return sources;
  const { uml } = examples;
  if (!uml || !main[uml.file] || !uml.note || !uml.sequence || !uml.sequenceNote) throw new Error(`${name}: uml mora da ima file (iz src/), note, sequence i sequenceNote`);
  const at = (where, run) => { try { run(); } catch (e) { throw new Error(`${where}: ${e.message}`); } };
  at(`${name}/uml`, () => { LC.uml.check(uml, main[uml.file]); LC.uml.checkSequence(uml.sequence, main[uml.file]); });
  const tmp = mkdtempSync(join(tmpdir(), "examples-"));
  try {
    for (const scene of scenes) {
      const where = `${name}/primer ${scene.file}`, frames = scene.frames(), source = sources[scene.file];
      const long = source.split("\n").find((l) => l.length > 76);
      if (long) throw new Error(`${where}: red duži od 76 znakova: ${long.trim()}`);
      if (!scene.title || !scene.lead || (scene.article ?? []).length < 3) throw new Error(`${where}: fali title, lead ili bar tri odeljka u article`);
      if (!scene.uml?.note) throw new Error(`${where}: fali uml ili uml.note`);
      at(where, () => LC.uml.check(scene.uml, source));
      frames.forEach((f, i) => {
        if (!f.say || /undefined|NaN/.test(f.say)) throw new Error(`${where} kadar ${i}: loš tekst "${f.say}"`);
        if (!f.hl?.length) throw new Error(`${where} kadar ${i}: fali hl`);
        try { LC.findLines(source, f.hl); } catch (e) { throw new Error(`${where} kadar ${i}: ${e.message}`); }
        for (const m of scene.draw(f)) {
          const xs = [m.x, m.x + (m.w ?? 0), m.x1 ?? 0, m.x2 ?? 0], ys = [m.y, m.y + (m.h ?? 0), m.y1 ?? 0, m.y2 ?? 0];
          if (![...xs.map((v) => v >= 0 && v <= LC.W), ...ys.map((v) => v >= 0 && v <= scene.height)].every(Boolean)) throw new Error(`${where} kadar ${i}: ${m.key} van scene`);
        }
      });
      strictCheck(where, frames, scene.draw, 5);
      const bin = join(tmp, scene.file);
      execFileSync("rustc", ["--edition", "2021", "-o", bin, join(folder, `${scene.file}.rs`)], { stdio: "inherit" });
      const ran = spawnSync(bin, { encoding: "utf8", cwd: tmp, timeout: 10000 });
      if (ran.status !== 0) throw new Error(`${where}: program je pao\n${ran.stderr}`);
      const drawn = frames.at(-1).out.join("\n");
      if (ran.stdout.trimEnd() !== drawn) throw new Error(`${where}: program ispisuje\n${ran.stdout.trimEnd()}\na slika\n${drawn}`);
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  console.log(`${name}: ${scenes.length} primera pokrenuta, ispis isti kao na slici`);
  return sources;
}

function indexPage(dir, spec) {
  const digits = spec.title;
  return `<!DOCTYPE html>
<html lang="sr-Latn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${digits}</title>
<script src="../../shared/shell.js"></script>
<link rel="stylesheet" href="../../shared/lc.css">
</head>
<body>
<div id="app"></div>
<script src="../../shared/d3.min.js"></script>
<script src="../../shared/lc.js"></script>
<script src="../nav.data.js"></script>
<script src="data.js"></script>
${existsSync(join(dir, "examples.js")) ? '<script src="../../shared/uml.js"></script>\n<script src="examples.js"></script>\n' : ""}<script src="algorithm.js"></script>
</body>
</html>
`;
}

function build(name) {
  const dir = join(dirRoot, name);
  const { spec, LC, examples } = loadSpec(dir);
  const sources = rustSources(dir);
  const shown = spec.scenes.filter((s) => s.file).map((s) => s.file).sort();
  if (String(shown) !== String(Object.keys(sources).sort())) throw new Error(`${name}: scene (${shown}) i src/ (${Object.keys(sources)}) se ne slažu`);
  if (!textOnly) compileEach(sources, spec.scenes);
  for (const s of spec.scenes) if (s.file && !!s.fails !== existsSync(join(dir, "fail", `${s.file}.rs`))) throw new Error(`${name}/${s.id}: `.concat("fails i folder fail/ se ne slažu"));

  let seed = 1;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const inputs = textOnly ? [] : [...spec.input.presets.map((p) => spec.input.parse(p.values)), ...Array.from({ length: RANDOM_INPUTS }, () => spec.input.random(rnd))];
  let count = 0;
  for (const input of inputs) for (const scene of spec.scenes) {
    const frames = scene.frames(input);
    const where = `${name}/${scene.id} ${JSON.stringify(input)}`;
    frames.forEach((f, i) => {
      count++;
      if (!f.say || /undefined|NaN/.test(f.say)) throw new Error(`${where} kadar ${i}: loš tekst "${f.say}"`);
      if (scene.file) LC.findLines(sources[scene.file], f.hl);
      const keys = new Set();
      for (const m of scene.draw(f, input)) {
        const k = `${m.type}:${m.key}`;
        if (keys.has(k)) throw new Error(`${where} kadar ${i}: dupla oznaka ${k}`);
        keys.add(k);
        const xs = [m.x, m.x + (m.w ?? 0), m.x1 ?? 0, m.x2 ?? 0], ys = [m.y, m.y + (m.h ?? 0), m.y1 ?? 0, m.y2 ?? 0];
        if (![...xs.map((v) => v >= 0 && v <= LC.W), ...ys.map((v) => v >= 0 && v <= scene.height)].every(Boolean)) throw new Error(`${where} kadar ${i}: ${k} van scene`);
        if (!["arc", "link"].includes(m.type) && /undefined|NaN/.test(String(m.text))) throw new Error(`${where} kadar ${i}: ${k} ima tekst "${m.text}"`);
      }
    });
    if (spec.strict) strictCheck(where, frames, (f) => scene.draw(f, input), input === inputs[0] ? 5 : 3);
    // Traka trajanja: crveno sme da bude samo u programu koji se ne prevodi, i tamo mora.
    const life = frames[0].life;
    if (life && !life.rows[0].parts && life.rows.some((r) => LC.tooLong(life, r, r.to)) !== !!scene.fails) throw new Error(`${where}: traka trajanja i fails se ne slažu`);
    const answer = frames.at(-1).answer;
    if (answer == null || !spec.input.valid(input, answer, scene)) throw new Error(`${where}: pogrešan odgovor ${answer}`);
  }

  for (const [title, fig] of Object.entries(spec.deep?.figures ?? {})) {
    if (!spec.deep.article.some(([t]) => t === title)) throw new Error(`${name}: figura „${title}“ nema odeljak sa tim naslovom`);
    if (!spec.strict) continue;
    for (const input of inputs) {
      const frames = fig.frames(input), where = `${name}/figura ${title} ${JSON.stringify(input)}`;
      strictCheck(where, frames, (f) => fig.draw(f, input), 3);
      frames.forEach((f, i) => {
        if (!f.say || /undefined|NaN/.test(f.say)) throw new Error(`${where} kadar ${i}: loš tekst "${f.say}"`);
        const keys = new Set();
        for (const m of fig.draw(f, input)) {
          const k = `${m.type}:${m.key}`;
          if (keys.has(k)) throw new Error(`${where} kadar ${i}: dupla oznaka ${k}`);
          keys.add(k);
          if (m.y < 0 || m.y + (m.h ?? 0) > fig.height || m.x < 0 || m.x + (m.w ?? 0) > LC.W) throw new Error(`${where} kadar ${i}: ${k} van figure`);
        }
      });
    }
  }

  const mainPath = join(dir, "main/main.rs"), mainText = existsSync(mainPath) ? readFileSync(mainPath, "utf8") : undefined;
  if (!!spec.main !== !!mainText) throw new Error(`${name}: spec.main i main/main.rs idu zajedno`);
  if (mainText) checkMain(name, mainText, sources, spec, LC, inputs);

  const exampleSources = checkExamples(name, dir, examples, LC, sources);

  // Merenje je opciono: obrasci obično služe strukturi koda, a ne brzini.
  const benchPath = join(dir, "bench.json");
  const bench = existsSync(benchPath) ? JSON.parse(readFileSync(benchPath, "utf8")) : {};
  writeFileSync(join(dir, "data.js"), `// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.\nwindow.LC_DATA = ${JSON.stringify({ sources, main: mainText, examples: exampleSources, bench, concepts: [] }, null, 1)};\n`);
  writeFileSync(join(dir, "index.html"), indexPage(dir, spec));
  console.log(`${name}: ${shown.length} rešenja, ${inputs.length} ulaza, ${count} kadrova u redu`);
  return { name, spec, bench };
}

// Redosled složenosti za sortiranje kolona Vreme i Memorija; nepoznate vrednosti idu na kraj.
const ORDER = ["O(1)", "O(1) po pozivu", "O(log n)", "O(k)", "O(n)", "O(n) po pozivu", "O(n log n)"];

// Redosled grupa za prethodna i sledeća stranica; nepoznate grupe idu posle ovih.
const GROUP_ORDER = ["Creational", "Structural", "Behavioral", "Arrays", "Searching", "Sorting", "Graphs", "Strings", "Dynamic programming", "Randomized", "Numbers", "Compression", "Hashing", "Queues", "Sketches", "Caches", "Ordered sets", "Disjoint sets", "Prefix trees", "Range queries", "Arenas", "Persistent", "Text buffers", "Ports and adapters", "Wiring", "Messaging", "Reliability", "Data", "Processing", "Boundaries", "Layers", "Error handling", "Enums and matching", "Iterators", "Types as guarantees", "Ownership and borrowing", "Ownership", "Borrowing", "Stack", "Heap", "Smart pointers", "Static", "Layout", "Traits and dispatch", "Concurrency", "Strings and memory", "Modules and testing"];
function writeNav() {
  const items = readdirSync(dirRoot).filter((n) => existsSync(join(dirRoot, n, "nav.json")))
    .map((n) => JSON.parse(readFileSync(join(dirRoot, n, "nav.json"), "utf8")));
  const rank = (g) => (GROUP_ORDER.indexOf(g) < 0 ? 99 : GROUP_ORDER.indexOf(g));
  items.sort((a, b) => rank(a.group) - rank(b.group) || a.title.localeCompare(b.title, "en"));
  writeFileSync(join(dirRoot, "nav.data.js"), `// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.\nwindow.LC_NAV = ${JSON.stringify({ title: KINDS[kind].title, items }, null, 1)};\n`);
}

/** Glavna tabela celine: podaci u list.data.js, a tabelu crta shared/catalog.js (ista kao za zadatke). */
function listPage(kind, items) {
  const rows = items.map(({ name, spec }) => {
    const best = spec.scenes.find((s) => s.best) ?? spec.scenes.find((s) => s.file);
    return {
      title: spec.title, summary: spec.summary ?? "", page: `${name}/index.html`, group: spec.group ?? "",
      time: best?.time ?? "", space: best?.space ?? "", solutions: spec.scenes.filter((s) => s.file).length, best: kind === "memory" ? "" : best?.name ?? "",
    };
  });
  const seen = [...new Set(rows.flatMap((r) => [r.time, r.space]))];
  const order = [...ORDER.filter((v) => seen.includes(v)), ...seen.filter((v) => !ORDER.includes(v)).sort()];
  const data = { title: KINDS[kind].title, lead: KINDS[kind].lead, store: `leetcode-${kind}`, rows, order, count: KINDS[kind].count, skip: KINDS[kind].skip };
  writeFileSync(join(dirRoot, "list.data.js"), `// Generisano: node scripts/dev/build_algorithms.mjs. Ne menjati ručno.\nwindow.LC_LIST = ${JSON.stringify(data, null, 1)};\n`);
  return `<!DOCTYPE html>
<html lang="sr-Latn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${KINDS[kind].title}</title>
<script src="../shared/shell.js"></script>
<link rel="stylesheet" href="../shared/lc.css">
<link rel="stylesheet" href="../shared/table.css">
</head>
<body>
<div id="app"></div>
<script src="../shared/catalog.js"></script>
<script src="list.data.js"></script>
<script>LCCatalog.list(LC_LIST, "../", "${kind}/index.html");</script>
</body>
</html>
`;
}

const [part, parts] = (process.argv.find((a) => a.startsWith("--deo="))?.slice(6) ?? "1/1").split("/").map(Number);
if (!(part >= 1 && part <= parts)) { console.error("--deo=1/4"); process.exit(1); }
const chosen = readdirSync(dirRoot).filter((n) => existsSync(join(dirRoot, n, "algorithm.js"))).sort().filter((n) => n.includes(filter));
if (!chosen.length) { console.error("Nema takvog algoritma."); process.exit(1); }
const names = chosen.filter((_, i) => i % parts === part - 1);
for (const name of names) build(name);
if (part > 1) { console.log(`${kind}, deo ${part}/${parts}: ${names.length}`); process.exit(0); }
const built = chosen.map((name) => ({ name, spec: loadSpec(join(dirRoot, name)).spec }));
// Prethodna i sledeća stranica: svaka jedinica piše nav.json, a nav.data.js se uvek piše iz svih.
for (const { name, spec } of built) writeFileSync(join(dirRoot, name, "nav.json"), JSON.stringify({ title: spec.title, group: spec.group ?? "", page: `${name}/index.html` }));
writeNav();
// Tabela pokriva sve u celini, pa se piše samo kad se grade svi.
if (!filter) writeFileSync(join(dirRoot, "index.html"), listPage(kind, built));
console.log(`${kind}: ${names.length} od ${chosen.length}`);
