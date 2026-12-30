#!/usr/bin/env node
// Pravi data.js (Rust izvorni kod + merenja) za svaki zadatak i proverava animaciju.
//   node scripts/dev/build.mjs            svi zadaci
//   node scripts/dev/build.mjs 0001       samo zadaci čije ime sadrži "0001"; može i spisak, 0001,0002
//   node scripts/dev/build.mjs --deo=2/4  svaki četvrti zadatak, za uporedan rad (verify.sh); tabele i pojmove piše samo deo 1
// Uvek ponovo pravi i podatke za tabele (shared/catalog.data.js) i stranice pojmova (concepts/*.html).
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { checkDecisions, loadCards } from "../cards.mjs";
import { strictCheck } from "./strict.mjs";
import { sameRows, sqlRows } from "./sql_check.mjs";
import { shellRows, shellSame } from "./shell_check.mjs";
import { GROUPS, alphabetical, conceptRows, conceptsOf, loadConcepts, writeConcepts } from "./concepts.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const engine = readFileSync(join(root, "shared/lc.js"), "utf8");
// Tipovi koje LeetCode sam dodaje; potrebni su da bi se kopirani oblik preveo.
const types = readFileSync(join(root, "crates/leetcode_types/src/lib.rs"), "utf8").replace("pub mod bench;", "").split("#[cfg(test)]")[0].split("\n").filter((l) => !l.startsWith("//!")).join("\n");
// `--samo-tekst`: izmena naslova ili opisa. Stranice se prepišu, a Rust i animacije se ne proveravaju.
const textOnly = process.argv.includes("--samo-tekst");
const filter = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "";
const RANDOM_INPUTS = 500;
const RANDOM_SQL = 60; // svaki SQL i shell ulaz pokreće program, pa je slučajnih manje

// Od najbržeg ka najsporijem; po ovome glavna tabela sortira složenost.
const COMPLEXITY = ["O(1)", "O(σ)", "O(log log n)", "O(log w)", "O(log min(m, n))", "O(log(m + n))", "O(log(m · n))", "O(log n)", "O(log² n)", "O(log m · log n)", "O(√n)", "O(√R)", "O(n^0,69)", "O(h)", "O(d)", "O(D)", "O(k)", "O(h + k)", "O(min(m, n))", "O(min(k, n/2))", "O(m)", "O(m + log n)", "O(w)", "O(n)", "O(N)", "O(L)", "O(n · α(n))", "O(n · ω(n))", "O(n · 26)", "O(max(m, n))", "O(m log(1 + n/m))", "O(m + n)", "O(D + n)", "O(n + k)", "O(n + e)", "O(n + e · α(n))", "O(n + h)", "O(R)", "O(n + R)", "O(n + L)", "O(d + L)", "O(n + q)", "O((n + q) · α(n))", "O(n + d log d)", "O(n + k log k)", "O(n + m log n)", "O(m + n log n)", "O(n log σ)", "O(n log k)", "O(n log log n)", "O(n log n)", "O((n + k) log n)", "O(n log C)", "O(n log W)", "O(k log n)", "O(k log k)", "O(k log k + k log W)", "O(R + n log R)", "O(R + n log(n · R))", "O(m log n)", "O(min(m, n) · log max(m, n))", "O(L log n)", "O(m log n + n log m)", "O((m + n) log n)", "O((m + n) log(m + n))", "O((m + n) log((m + n) · C))", "O(R log n)", "O(R · log² n)", "O(n · min(k, n/2))", "O(k · n)", "O(n · L / 64)", "O(n + d · L)", "O(n · L)", "O(n · (n + L))", "O(R · L)", "O(n · w)", "O((m + n) · w)", "O(n log n + n · w)", "O(n · q)", "O(n · L²)", "O(R · L²)", "O(D + n · L)", "O(n log n + D · L)", "O(n · (L + r))", "O(n · d(n))", "O(n√n)", "O(n^1,59)", "O(m · n / 64)", "O(k · n log k)", "O(k · n log n)", "O(k · n log(k · n))", "O(n · d)", "O(n · h)", "O(h²)", "O(n + h · K)", "O(m · n)", "O((m + log n) · n)", "O(m + n + k · min(m, n))", "O(m · n + q)", "O(m · n + m log K)", "O(m · n + H)", "O(m · n + m · q)", "O(D + n · L²)", "O(D · L²)", "O(n log n + D · L²)", "O(n · m · L)", "O(m · n · α(n))", "O(m · n + k · α(m · n))", "O(m · n · α(m · n))", "O(m · n + k log k)", "O(m · n log m)", "O(m · n log(m · n))", "O(m · n · log H)", "O(n · (n + e))", "O(n log n + k²)", "O(n²)", "O(N + n²)", "O(m · n + n²)", "O(n² + m)", "O(n² + q)", "O(L²)", "O(m · n²)", "O(m · n · q)", "O(k²)", "O(k · n² / 64)", "O(k · n²)", "O(n · k²)", "O(n² · L)", "O(N²)", "O(m²)", "O(m · n · min(m, n))", "O(m · n · min(m, n)²)", "O(m · n · min(m, n)³)", "O(k · m · n)", "O(m² · n)", "O(m² · n + K)", "O(m · n · (m + n))", "O(H · m · n)", "O(n² log n)", "O(n² log C)", "O(n² · r)", "O(n³)", "O(n³ + q)", "O(n³ log n)", "O(m² · n log n)", "O(k · (m + n + k²))", "O(m² · n²)", "O(m² · n² log(m · n))", "O(n⁴ / 64)", "O(n⁴)", "O(m³ · n³)", "O(n⁹)", "O(1,3ⁿ)", "O(1,45ⁿ)", "O(1,6ⁿ)", "O(n · 1,6ⁿ)", "O(1,76ⁿ)", "O(K)", "O(n · h · K)", "O(h · D)", "O(k · K)", "O(√n + K · D)", "O(K · √n)", "O(n · K / 64)", "O(n · K)", "O(n · d · K)", "O(n² · K)", "O(m · n · K)", "O(n + m · K)", "O(n · D)", "O(P · d)", "O(P · m²)", "O(n · L + P · L)", "O(n · L² + P · L)", "O((n + P) · L log n)", "O(P · n · L)", "O(2ᵈ)", "O(2ⁿ / 64)", "O(2ⁿ)", "O(2ᵏ)", "O(bᵈ)", "O(2ⁿ + k · K)", "O(2ⁿ + n · K)", "O(2ⁿ + s²)", "O(2ᵐ⁺ⁿ)", "O(2,52ⁿ)", "O(n · (2,52ⁿ + K))", "O(3ⁿ)", "O(10^(n/2))", "O(kⁿ)", "O(3ᵐ⁺ⁿ)", "O(5ⁿ)", "O(m · 2ⁿ)", "O(k · 2ᵏ)", "O(k² · 2ᵏ)", "O(n · 2ⁿ / 64)", "O(n · 2ⁿ)", "O(m · n · 2ⁿ)", "O(n² · 2ⁿ)", "O(n · 5^(n/2))", "O(m · n · 3ᵏ)", "O(m · n · 3^L)", "O(m · n · 3^L · L)", "O(R · m · n · 3^L)", "O(Cₙ)", "O(n · Cₙ)", "O(4ⁿ)", "O(4ⁿ + n · K)", "O(n · 4ⁿ)", "O(8ⁿ)", "O(9ᵐ)", "O(10ⁿ)", "O(100ⁿ)", "O(k · nᵏ⁻¹)", "O(nᵏ)", "O(k · nᵏ)", "O(k · nᵏ⁺¹)", "O(k · nᵏ⁺²)", "O(h · nʰ)", "O(n!!)", "O(n!)", "O(k · k!)", "O(n · n!)", "O(n! · n)", "O(n² · n!)"];
const DIFFICULTY = ["Lako", "Srednje", "Teško"];

function loadSpec(name) {
  let spec;
  const ctx = vm.createContext({ console });
  vm.runInContext(engine, ctx);
  ctx.LC.start = (s) => (spec = s);
  vm.runInContext(readFileSync(join(root, "problems", name, "problem.js"), "utf8"), ctx, { filename: `${name}/problem.js` });
  return { spec, LC: ctx.LC };
}

/** Red glavne tabele. Složenost i izabrano rešenje čita iz scena, da se ne pišu dvaput. */
function catalogRow(name, spec) {
  const m = spec.meta;
  const fail = (what) => { throw new Error(`${name}/problem.js: ${what}`); };
  if (!m) fail("nedostaje meta");
  const sqlProblem = existsSync(join(root, "problems", name, "sql")) || existsSync(join(root, "problems", name, "sh"));
  // SQL i shell nemaju Rust delove jezika, pa meta.rust sme da bude prazan.
  for (const k of ["topics", "techniques", "structures", "rust"]) if (!Array.isArray(m[k]) || (!m[k].length && !(k === "rust" && sqlProblem))) fail(`meta.${k} mora da bude neprazan spisak`);
  if (!m.summary) fail("nedostaje meta.summary");
  if (!/^\d{4}-\d\d-\d\d$/.test(m.date)) fail("meta.date mora da bude oblika GGGG-MM-DD");
  if (!DIFFICULTY.includes(spec.difficulty)) fail(`difficulty mora da bude: ${DIFFICULTY.join(", ")}`);
  if (Number(name.slice(9, 13)) !== spec.number) fail(`number je ${spec.number}, a folder kaže ${name.slice(9, 13)}`);
  const solutions = spec.scenes.filter((s) => s.file), best = solutions.filter((s) => s.best);
  if (best.length !== 1) fail("tačno jedno rešenje mora da ima best: true");
  // Tehnika izabranog rešenja: deo meta.techniques; prazan spisak kad nijedna ne opisuje izabrano (gotova funkcija, formula).
  const chosen = best[0].technique;
  if (!Array.isArray(chosen)) fail("izabrano rešenje mora da ima technique: [...] (tehnike iz meta.techniques koje ono koristi; [] ako nijedna)");
  for (const t of chosen) if (!m.techniques.includes(t)) fail(`technique "${t}" izabranog rešenja nije u meta.techniques`);
  for (const s of solutions) for (const o of [s.time, s.space]) if (!COMPLEXITY.includes(o)) fail(`složenost "${o}" nije u spisku COMPLEXITY u build.mjs; dodaj je na pravo mesto`);
  return {
    number: spec.number, title: spec.title, difficulty: spec.difficulty, url: spec.url, page: `problems/${name}/index.html`,
    ...m, best: best[0].name, chosen: [...chosen].sort(alphabetical), time: best[0].time, space: best[0].space, solutions: solutions.map((s) => s.name),
    lang: sqlProblem ? (existsSync(join(root, "problems", name, "sql")) ? "sql" : "sh") : "rust",
  };
}

function build(name) {
  const dir = join(root, "problems", name);
  // Jezik zadatka: rust (src/*.rs), sql (sql/*.sql) ili sh (sh/*.sh). Jedan folder po jeziku; ostalo je isto.
  const lang = existsSync(join(dir, "sql")) ? "sql" : existsSync(join(dir, "sh")) ? "sh" : "rust";
  const sql = lang === "sql", ext = lang === "rust" ? "rs" : lang, folder = lang === "rust" ? "src" : lang;
  const sources = {};
  for (const file of readdirSync(join(dir, folder)).sort()) {
    if (file === "lib.rs" || !file.endsWith("." + ext)) continue;
    const lines = readFileSync(join(dir, folder, file), "utf8").split("\n").filter((l) => lang !== "rust" || !l.startsWith("//!"));
    sources[file.slice(0, -(ext.length + 1))] = lines.join("\n").trim() + "\n";
  }
  const bench = JSON.parse(readFileSync(join(dir, "bench.json"), "utf8"));
  writeFileSync(join(dir, "data.js"), `// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.\nwindow.LC_DATA = ${JSON.stringify({ ...(lang !== "rust" ? { lang } : {}), sources, bench, concepts: conceptsOf(problems.find((p) => p.name === name).row, concepts) }, null, 1)};\n`);

  if (textOnly) return;
  const { spec, LC } = loadSpec(name);

  // Svako rešenje sa stranice postoji u Rustu i obrnuto; kopirani oblik se prevodi.
  if (lang !== "rust" && !spec[lang]) throw new Error(`${name}: ${lang} zadatak mora da ima spec.${lang} (SQL: tabele, redosled, parametri; shell: ime fajla, redosled)`);
  const shown = spec.scenes.filter((s) => s.file).map((s) => s.file).sort();
  if (String(shown) !== String(Object.keys(sources).sort())) throw new Error(`scene (${shown}) i src/ (${Object.keys(sources)}) se ne slažu`);
  const tmp = mkdtempSync(join(tmpdir(), "lc-"));
  try {
    for (const file of lang === "rust" ? shown : []) {
      const rs = join(tmp, `${file}.rs`);
      writeFileSync(rs, `${LC.forLeetCode(sources[file])}\n${/^pub struct Solution\b/m.test(sources[file]) ? "" : "pub struct Solution;"}\n${sources[file].includes("use leetcode_types") ? types : ""}`);
      execFileSync("rustc", ["--edition", "2021", "--crate-type", "lib", "--emit", "metadata", "--out-dir", tmp, rs], { stdio: "inherit" });
    }
  } finally { rmSync(tmp, { recursive: true, force: true }); }

  let seed = 1;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const inputs = [...spec.input.presets.map((p) => spec.input.parse(p.values)), ...Array.from({ length: lang === "rust" ? RANDOM_INPUTS : RANDOM_SQL }, () => spec.input.random(rnd))];
  let count = 0;
  for (const input of inputs) for (const scene of spec.scenes) {
    const frames = scene.frames(input);
    const where = `${scene.id} ${JSON.stringify(input)}`;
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
    // `strict: true` u LC.start: crtež bez preklapanja, i nijedan kadar isti kao prethodni.
    if (spec.strict) strictCheck(where, frames, (f) => scene.draw(f, input), input === inputs[0] ? 5 : 2);
    const answer = frames.at(-1).answer;
    if (answer == null || !spec.input.valid(input, answer)) throw new Error(`${where}: pogrešan odgovor ${answer}`);
    // SQL: upit iz sql/ mora da vrati isti rezultat kao animacija. `after` čita stanje tabele posle DELETE-a.
    // `sqlite(upit)` prevodi MySQL oblik u SQLite kad se razlikuju (datumi); na stranici ostaje MySQL.
    if (sql && scene.file) {
      const got = sqlRows((spec.sql.sqlite?.(sources[scene.file]) ?? sources[scene.file]) + (spec.sql.after ? `\n${spec.sql.after}` : ""), input.tables, spec.sql.tables, spec.sql.params?.(input));
      if (!sameRows(got, answer, spec.sql.ordered)) throw new Error(`${where}: ${scene.file}.sql vraća ${JSON.stringify(got)}, a animacija ${JSON.stringify(answer)}`);
    }
    // Shell: skripta iz sh/ nad ulaznim fajlom mora da ispiše isti tekst kao animacija.
    if (lang === "sh" && scene.file) {
      const got = shellRows(sources[scene.file], input.file, spec.sh);
      if (!shellSame(got, answer, spec.sh)) throw new Error(`${where}: ${scene.file}.sh ispisuje ${JSON.stringify(got)}, a animacija ${JSON.stringify(answer)}`);
    }
  }
  console.log(`${name}: ${shown.length} rešenja, ${inputs.length} ulaza, ${count} kadrova u redu`);
}

const everything = readdirSync(join(root, "problems")).filter((n) => /^leetcode_\d{4}_/.test(n) && existsSync(join(root, "problems", n, "problem.js"))).sort();
const [part, parts] = (process.argv.find((a) => a.startsWith("--deo="))?.slice(6) ?? "1/1").split("/").map(Number);
if (!(part >= 1 && part <= parts)) { console.error("--deo=1/4"); process.exit(1); }
const names = everything.filter((n) => filter.split(",").some((f) => n.includes(f))).filter((_, i) => i % parts === part - 1);
if (!names.length) { console.error("Nema takvog zadatka."); process.exit(1); }
const problems = everything.map((name) => { const { spec } = loadSpec(name); return { name, card: spec.meta.card, row: catalogRow(name, spec), scenes: spec.scenes.map((s) => s.id) }; });
for (const { row } of problems) for (const g of GROUPS) row[g.id] = [...row[g.id]].sort(alphabetical);
// Kartice se ovde samo proveravaju; čita ih scripts/nadji.mjs.
const cards = loadCards(root), { count } = checkDecisions(cards, problems);
const concepts = loadConcepts(root, problems);
for (const name of names) build(name);
if (part > 1) { console.log(`deo ${part}/${parts}: ${names.length} zadataka`); process.exit(0); }
writeConcepts(root, problems, concepts, loadSpec(everything[0]).LC.paint);
writeFileSync(join(root, "shared/catalog.data.js"), `// Generisano: node scripts/dev/build.mjs. Ne menjati ručno.\nwindow.LC_CATALOG = ${JSON.stringify({ rows: problems.map((p) => p.row), concepts: conceptRows(concepts), difficulty: DIFFICULTY, complexity: COMPLEXITY }, null, 1)};\n`);
console.log(`spiskovi: zadataka ${problems.length}, pojmova ${concepts.sources.length}, kartica ${cards.length} (zadataka: ${count.card} na kartici, ${count.waits} čeka, ${count.exercise} samo vežba)`);
