#!/usr/bin/env node
// Upisuje merenje jedne kartice u cards/bench.json, bez ponovnog merenja svih ostalih (to traje preko 10 min).
//   cargo run --release -p methods --example measure -- <kartica> > izlaz.txt
//   node scripts/dev/add_measure.mjs <kartica> izlaz.txt
// Naslov kolona i opis veličine čita iz crates/methods/examples/measure.rs. Meriti na mirnom računaru.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../.."), [card, file] = process.argv.slice(2);
if (!card || !file) { console.error("node scripts/dev/add_measure.mjs <kartica> <izlaz merenja>"); process.exit(1); }
const rows = readFileSync(file, "utf8").split("\n").map((l) => /^(\S+) (\d+): (.*)$/.exec(l)).filter((m) => m?.[1] === card)
  .map(([, , n, cells]) => [Number(n), ...cells.match(/null|\[[^\]]*\]/g).map((c) => JSON.parse(c))]);
const code = readFileSync(join(root, "crates/methods/examples/measure.rs"), "utf8"), at = code.indexOf(`"${card}",`);
if (at < 0 || !rows.length) { console.error(`nema merenja za ${card}`); process.exit(1); }
const part = code.slice(at, code.indexOf("\n    );", at)), n = /^"[^"]*",\s*"([^"]*)"/.exec(part)[1];
const ways = [...part.matchAll(/^\s+"([^"]+)", [\w]+, \|/gm)].map((m) => m[1]);
if (rows.some((r) => r.length !== ways.length + 1)) { console.error(`kolona u merenju: ${rows[0].length - 1}, a u kodu: ${ways.length}`); process.exit(1); }
const path = join(root, "cards/bench.json"), all = JSON.parse(readFileSync(path, "utf8"));
all[card] = { n, ways, rows };
const show = ([id, c]) => `  ${JSON.stringify(id)}: {\n    "n": ${JSON.stringify(c.n)},\n    "ways": [${c.ways.map((w) => JSON.stringify(w)).join(", ")}],\n    "rows": [\n      ${c.rows.map((r) => `[${r.map((x) => (Array.isArray(x) ? `[${x.join(", ")}]` : String(x))).join(", ")}]`).join(",\n      ")}\n    ]\n  }`;
writeFileSync(path, `{\n${Object.entries(all).map(show).join(",\n")}\n}\n`);
console.log(`${card}: ${rows.length} veličina, ${ways.length} načina`);
