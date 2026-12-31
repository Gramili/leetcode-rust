// Kartice iz cards/*.md: čitanje, provera, pretraga i ispis. Koriste ih nadji.mjs i dev/build.mjs.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const FIELDS = ["title", "when", "signals", "code"];
const list = (text) => text.split(",").map((s) => s.trim()).filter(Boolean);

const WAITS = "čeka: ", EXERCISE = "samo vežba: ";

/**
 * Svaki zadatak u `meta.card` kaže šta je od njega korisno drugim projektima: ime kartice,
 * „čeka: naziv buduće kartice“ ili „samo vežba: razlog“. Stane na prvoj neispravnoj odluci.
 * `decisions` je spisak { name, card }. Vraća zadatke koji čekaju, po nazivu kartice.
 */
export function checkDecisions(cards, decisions) {
  const waiting = new Map(), count = { card: 0, waits: 0, exercise: 0 };
  for (const { name, card } of decisions) {
    const fail = (why) => { throw new Error(`${name}: meta.card ${why}. Vidi CLAUDE.md, „Kartice za druge projekte“`); };
    const reason = [WAITS, EXERCISE].find((p) => card?.startsWith(p)), text = card?.slice(reason?.length ?? 0).trim();
    if (!card) fail("nedostaje");
    else if (reason) {
      if (text.length < 10) fail("nema razlog ili naziv");
      if (reason === WAITS) { count.waits++; waiting.set(text, [...(waiting.get(text) ?? []), name]); } else count.exercise++;
    } else if (!cards.find((c) => c.slug === card)) fail(`navodi karticu „${card}“, a nje nema`);
    else if (!cards.find((c) => c.slug === card).problems.includes(name)) fail(`navodi karticu „${card}“, a ona u \`problems\` nema ovaj zadatak`);
    else count.card++;
  }
  for (const c of cards) for (const p of c.problems) {
    const said = decisions.find((d) => d.name === p)?.card;
    if (said !== c.slug) throw new Error(`cards/${c.slug}.md: sadrži ${p}, a tamo u meta.card piše „${said}“`);
  }
  return { waiting, count };
}

/** Učita sve kartice i stane na prvoj neispravnoj. */
export function loadCards(root) {
  const dir = join(root, "cards"), bench = JSON.parse(readFileSync(join(dir, "bench.json"), "utf8")), folders = readdirSync(join(root, "problems"));
  return readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((file) => {
    const fail = (why) => { throw new Error(`cards/${file}: ${why}`); };
    const [, head, body] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(join(dir, file), "utf8")) ?? fail("nema zaglavlja");
    const meta = Object.fromEntries(head.split("\n").map((l) => [l.slice(0, l.indexOf(":")), l.slice(l.indexOf(":") + 1).trim()]));
    for (const f of FIELDS) if (!meta[f]) fail(`nedostaje ${f}`);
    // Kartica potiče od zadataka, od stranica drugih celina (`pages`), ili od oba.
    if (!meta.problems && !meta.pages) fail("nedostaje problems ili pages");
    const pages = list(meta.pages ?? "");
    for (const page of pages) if (!existsSync(join(root, page, "index.html"))) fail(`nema stranice ${page}`);
    const slug = file.slice(0, -3), code = `crates/methods/src/${meta.code}.rs`;
    if (!existsSync(join(root, code))) fail(`nema ${code}`);
    const problems = list(meta.problems ?? "").map((n) => folders.find((d) => d.startsWith(`leetcode_${n}_`)) ?? fail(`nema zadatka ${n}`));
    const tables = list(meta.bench ?? slug).map((id) => bench[id] ?? fail(`nema merenja ${id} u cards/bench.json`));
    for (const part of ["**Prvo proveri**", "**Uzmi", "**Drugačije ako**", "**Zamka:**"]) if (!body.includes(part)) fail(`nema dela ${part}`);
    return { slug, ...meta, code, problems, pages, tables, body: body.trim() };
  });
}

// Koren reči je prvih pet slova, bez kvačica: „termini“ i „termina“ su tako isto.
const STOP = new Set("koji koja koje kada samo treba svaki svaka sve svih ima nije jedan jedna dva iza ili ako kao ali pre preko oko nad pod bez već the and for with that this from into each one any are our need have has not but when them they out all every which".split(" ").map(plain));
function plain(text) { return text.toLowerCase().replaceAll("đ", "dj").normalize("NFD").replace(/\p{M}/gu, ""); }
const stems = (text) => [...new Set((plain(text).match(/[a-z0-9+]+/g) ?? []).filter((w) => w.length > 2 && !STOP.has(w)).map((w) => w.slice(0, 5)))];

/** Kartice po tome koliko retkih reči iz upita sadrže. Naslov i signali vrede više od ostatka. */
export function search(cards, query) {
  const fields = cards.map((c) => [[3, stems(`${c.title} ${c.signals}`)], [2, stems(c.when)], [1, stems(c.body)]]);
  const words = stems(query);
  return cards.map((card, i) => {
    let score = 0;
    for (const w of words) {
      const seen = fields.filter((f) => f.some(([, s]) => s.includes(w))).length;
      const [weight] = fields[i].find(([, s]) => s.includes(w)) ?? [0];
      if (weight) score += weight * Math.log(1 + cards.length / seen);
    }
    return { card, score };
  }).filter((r) => r.score > 0).sort((a, b) => b.score - a.score);
}

const time = (ns) => (ns < 1e3 ? `${ns} ns` : ns < 1e6 ? `${+(ns / 1e3).toPrecision(3)} µs` : `${+(ns / 1e6).toPrecision(3)} ms`);
const size = (b) => (b < 1e3 ? `${b} B` : b < 1e6 ? `${+(b / 1e3).toPrecision(3)} KB` : `${+(b / 1e6).toPrecision(3)} MB`);

/** Cela kartica kao tekst, sa merenjem i putanjama do koda. */
export function show(root, card) {
  const tables = card.tables.map(({ n, ways, rows }) => [`| n | ${ways.join(" | ")} |`, `|${"---|".repeat(ways.length + 1)}`,
    ...rows.map(([at, ...cells]) => `| ${at.toLocaleString("sr-Latn")} | ${cells.map((c) => (c ? `${time(c[0])}, ${size(c[1])}` : "presporo")).join(" | ")} |`), `n: ${n}`].join("\n"));
  const from = (dir, names) => (names.length ? `\n**Detaljno:** ${join(root, dir)}/<ime>/src, gde je ime: ${names.join(", ")}` : "");
  return `# ${card.title}\n${card.when}\n\n${card.body}\n\n**Izmereno** (Rust, jedna nit; vreme, najveća dodatna memorija)\n\n${tables.join("\n\n")}\n\n**Kod:** ${join(root, card.code)}${from("problems", card.problems)}${from("", card.pages)}`;
}
