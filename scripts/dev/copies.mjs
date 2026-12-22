#!/usr/bin/env node
// Uporedan rad na više zadataka: svaka grupa radi u svojoj kopiji projekta, pa se kopije spoje.
//   node scripts/dev/copies.mjs make <folder> A B C D     pravi <folder>/base i po jednu kopiju za svaku grupu
//   node scripts/dev/copies.mjs merge <folder> A B C D    prenosi izmene u ovaj projekat
// Spajanje je trostrano (git merge-file prema base), pa dve grupe smeju da dopune isti fajl.
// Generisano se ne prenosi; posle spajanja pustiti build.mjs. Stranica pojma koju pravi druga grupa
// može u kopiji da bude zamena: fajl koji sadrži reč ZAMENA se ne prenosi.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const root = join(import.meta.dirname, "../.."), [what, dir, ...groups] = process.argv.slice(2);
if (!["make", "merge"].includes(what) || !dir || !groups.length) { console.error("node scripts/dev/copies.mjs make|merge <folder> A B ..."); process.exit(1); }
const skip = (path) => /^(concepts\/[^/]+\.html|shared\/catalog\.data\.js|log\/(log\.data\.js|index\.html)|problems\/[^/]+\/data\.js|[^/]+\/(nav|list)\.data\.js|Cargo\.lock|(target|scratch|\.git|\.claude|tmp_[^/]+)(\/.*)?)$/.test(path);

if (what === "make") {
  if (existsSync(dir)) throw new Error(`${dir} već postoji`);
  for (const g of ["base", ...groups]) for (const name of readdirSync(root).filter((n) => !/^(target|scratch|\.claude)$/.test(n))) cpSync(join(root, name), join(dir, g, name), { recursive: true });
  console.log(`napravljeno: base, ${groups.join(", ")}`);
} else {
  const files = (at) => readdirSync(at, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(at.length + 1)).filter((p) => !skip(p));
  let conflicts = 0;
  for (const g of groups) for (const path of files(join(dir, g))) {
    const mine = join(dir, g, path), base = join(dir, "base", path), here = join(root, path), text = readFileSync(mine);
    if (existsSync(base) && text.equals(readFileSync(base))) continue;
    if (path.startsWith("concepts/src/") && text.includes("ZAMENA")) continue;
    if (!existsSync(here)) { mkdirSync(dirname(here), { recursive: true }); writeFileSync(here, text); if (!/^problems\//.test(path)) console.log(`${g}: novo ${path}`); continue; }
    if (text.equals(readFileSync(here))) continue;
    if (!existsSync(base)) { conflicts++; console.log(`${g}: SUKOB, već postoji ${path}`); continue; }
    const { status } = spawnSync("git", ["merge-file", "-L", "projekat", "-L", "base", "-L", g, here, base, mine]);
    // Dve grupe često dopune isti red „related“; tu je ispravno zadržati oba spiska.
    if (status) writeFileSync(here, readFileSync(here, "utf8").replace(/^<{7}.*\nrelated: (.*)\n={7}\nrelated: (.*)\n>{7}.*\n/gm, (_, a, b) => `related: ${[...new Set([...a.split(", "), ...b.split(", ")])].join(", ")}\n`));
    // Isto važi za `signals` i `problems` na karticama: ceo sukob se razreši samo ako su to jedine razlike.
    if (status && path.startsWith("cards/")) writeFileSync(here, readFileSync(here, "utf8").replace(/^<{7}.*\n([\s\S]*?)\n={7}\n([\s\S]*?)\n>{7}.*\n/gm, (all, a, b) => {
      const [x, y] = [a.split("\n"), b.split("\n")], key = (l) => /^(signals|problems): /.exec(l)?.[0];
      if (x.length !== y.length || !x.every((l, i) => l === y[i] || (key(l) && key(l) === key(y[i])))) return all;
      return x.map((l, i) => (l === y[i] ? l : key(l) + [...new Set([...l.slice(key(l).length).split(", "), ...y[i].slice(key(l).length).split(", ")])].join(", "))).join("\n") + "\n";
    }));
    // COMPLEXITY u build.mjs: nova oznaka ide iza one koja joj prethodi u kopiji.
    if (status && path === "scripts/dev/build.mjs") writeFileSync(here, readFileSync(here, "utf8").replace(/^<{7}.*\n(const COMPLEXITY = .*)\n={7}\n(const COMPLEXITY = .*)\n>{7}.*\n/m, (_, a, b) => {
      const [ours, theirs] = [a, b].map((l) => [...l.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
      theirs.forEach((x, i) => { if (!ours.includes(x)) ours.splice(ours.indexOf(theirs[i - 1]) + 1, 0, x); });
      return `const COMPLEXITY = [${ours.map((x) => `"${x}"`).join(", ")}];\n`;
    }));
    const left = status && /^<{7} /m.test(readFileSync(here, "utf8"));
    if (left) conflicts++;
    console.log(`${g}: ${left ? "SUKOB u" : "spojeno"} ${path}`);
  }
  console.log(conflicts ? `sukoba: ${conflicts}` : "spojeno bez sukoba");
  process.exit(conflicts ? 1 : 0);
}
