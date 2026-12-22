#!/usr/bin/env node
// Proverava da sve adrese Rust dokumentacije u pojmovima i zadacima postoje, zajedno sa #mestom na stranici.
//   node scripts/dev/check_docs.mjs
// Treba internet, pa nije deo verify.sh. Pustiti posle novih stranica pojmova.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "../.."), uses = new Map();
const files = [...readdirSync(join(root, "concepts/src")).map((f) => `concepts/src/${f}`), ...readdirSync(join(root, "problems")).map((d) => `problems/${d}/problem.js`)];
for (const file of files) for (const [url] of readFileSync(join(root, file), "utf8").matchAll(/https:\/\/doc\.rust-lang\.org\/[^\s)"'`|<>]+/g)) uses.set(url, [...(uses.get(url) ?? []), file]);

const pages = Map.groupBy(uses.keys(), (url) => url.split("#")[0]), queue = [...pages.keys()];
const total = queue.length;
let bad = 0;
const report = (url, why) => { bad++; console.log(`${why}: ${url}  (${[...new Set(uses.get(url))].join(", ")})`); };
const fetchPage = async (page) => {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(page, { signal: AbortSignal.timeout(30_000) });
      if (response.ok) return { html: await response.text() };
      if (response.status < 500 || attempt === 3) return { why: `odgovor ${response.status}` };
    } catch (error) { if (attempt === 3) return { why: `nije otvoreno (${error.message})` }; }
  }
};
await Promise.all(Array.from({ length: 6 }, async () => {
  for (let page; (page = queue.pop());) {
    const { html, why } = await fetchPage(page);
    const ids = new Set([...(html ?? "").matchAll(/\sid=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map((m) => m[1] ?? m[2] ?? m[3]));
    for (const url of pages.get(page)) {
      const place = url.split("#")[1];
      if (why) report(url, why);
      else if (place && !ids.has(place) && !ids.has(decodeURIComponent(place))) report(url, "nema tog mesta na stranici");
    }
  }
}));
console.log(bad ? `grešaka: ${bad}` : `${uses.size} adresa na ${total} stranica u redu`);
process.exit(bad ? 1 : 0);
