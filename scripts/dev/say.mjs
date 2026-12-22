#!/usr/bin/env node
// Ispisuje tekst zadatka za čitanje bez otvaranja stranice: `say` svih kadrova i izračunat zaključak.
//   node scripts/dev/say.mjs 0173            sve scene, prvi primer
//   node scripts/dev/say.mjs 0173 2          treći primer (broji se od 0)
//   node scripts/dev/say.mjs algorithms/dfs  jedinica iz celine (algorithms, patterns, rust_patterns, architecture)
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

const root = join(import.meta.dirname, "../.."), [number, preset = "0"] = process.argv.slice(2);
const unit = number?.includes("/"), name = unit ? number : readdirSync(join(root, "problems")).find((n) => n.startsWith(`leetcode_${number}_`));
if (!name || (unit && !existsSync(join(root, name, "algorithm.js")))) { console.error("node scripts/dev/say.mjs 0173 [primer]"); process.exit(1); }
const dir = unit ? join(root, name) : join(root, "problems", name), plain = (html) => html.replace(/<[^>]+>/g, "").replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();
let spec;
const c = vm.createContext({ console, structuredClone, Intl });
c.window = c;
vm.runInContext(readFileSync(join(root, "shared/lc.js"), "utf8"), c);
c.LC = { ...c.LC, start: (s) => { spec = s; } };
vm.runInContext(readFileSync(join(dir, unit ? "algorithm.js" : "problem.js"), "utf8"), c);
const chosen = spec.input.presets[preset], input = spec.input.parse(chosen.values);
for (const scene of spec.scenes) {
  console.log(`\n## ${scene.id}${scene.best ? " (izabrano)" : ""}: ${chosen.label}`);
  scene.frames(input).forEach((f, i) => console.log(`${i}. ${plain(f.say)}`));
}
const bench = existsSync(join(dir, "bench.json")) ? JSON.parse(readFileSync(join(dir, "bench.json"), "utf8")) : {};
console.log(`\n## ${spec.compare.verdictTitle}\n${plain(spec.compare.verdict(bench, (x) => x.toLocaleString("sr-Latn"), spec))}`);
