// Stranice pojmova: concepts/src/*.md -> concepts/*.html. Poziva ga build.mjs.
// Podržan je samo deo Markdowna koji se ovde koristi; na ostalo se javlja greška.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** Grupe pojmova: polje u meta, stranica sa spiskom i njen tekst. */
export const GROUPS = [
  { id: "topics", page: "teme", one: "Tema", many: "Teme", text: "Oblasti kojima zadaci pripadaju: o kakvim je podacima reč i šta se sa njima radi." },
  { id: "techniques", page: "tehnike", one: "Tehnika", many: "Tehnike", text: "Načini razmišljanja koji se ponavljaju iz zadatka u zadatak. Ko prepozna tehniku, ima pola rešenja." },
  { id: "structures", page: "strukture", one: "Struktura", many: "Strukture podataka", text: "Gde se podaci čuvaju, šta je u kojoj strukturi brzo, a šta sporo." },
  { id: "rust", page: "rust", one: "Rust", many: "Iz Rusta", text: "Delovi jezika i standardne biblioteke koje rešenja koriste, sa primerima koji se prevode i proveravaju." },
];

/** Abecedni red za sve spiskove; znaci se preskaču, pa je „&mut Option“ kod slova m. */
export const alphabetical = new Intl.Collator("sr-Latn", { numeric: true, sensitivity: "base", ignorePunctuation: true }).compare;

const attr = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function readSources(dir) {
  return readdirSync(dir).filter((f) => f.endsWith(".md")).sort().map((file) => {
    const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(readFileSync(join(dir, file), "utf8"));
    if (!m) throw new Error(`${file}: nedostaje zaglavlje između ---`);
    const pairs = m[1].split("\n").map((l) => { const i = l.indexOf(":"); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; });
    const head = Object.fromEntries(pairs);
    // Red „docs: naziv | adresa“ može da se ponovi.
    const docs = pairs.filter(([k]) => k === "docs").map(([, v]) => {
      const [name, url] = v.split(" | ");
      if (!url?.startsWith("https://doc.rust-lang.org/")) throw new Error(`${file}: docs mora da bude „naziv | https://doc.rust-lang.org/...“`);
      return { name, url };
    });
    for (const k of ["title", "summary", "related"]) if (!head[k]) throw new Error(`${file}: nedostaje ${k}`);
    return { slug: file.slice(0, -3), title: head.title, serbian: head.serbian, summary: head.summary, docs, related: head.related.split(",").map((s) => s.trim()), body: m[2] };
  });
}

/**
 * Blok ```niz: svaki red je „opis | polja“. Polje: 7 obično, [7] aktivno, (7) poređeno,
 * {7} nađeno, ~7 prigušeno, _ prazno, -> strelica, 7:L polje sa natpisom L ispod.
 */
function strip(lines) {
  const STATE = { "[": "active", "(": "compare", "{": "found", "~": "dim" };
  const cell = (t) => {
    if (t === "->" || t.endsWith(":")) return `<span class="word">${t === "->" ? "→" : attr(t)}</span>`;
    const m = /^(?:([[({])(.+)[\])}]|(~?)(.+?))(?::([^:]+))?$/.exec(t);
    const text = m[2] ?? m[4], state = STATE[m[1] ?? m[3]] ?? (text === "_" ? "ghost" : "");
    return `<span class="c ${state}"><b>${text === "_" ? "&nbsp;" : attr(text)}</b>${m[5] ? `<small>${attr(m[5])}</small>` : ""}</span>`;
  };
  return `<div class="strip">${lines.map((l) => {
    const i = l.indexOf(" | ");
    if (i < 0) throw new Error(`niz: red „${l}“ nema oblik „opis | polja“`);
    return `<div class="step"><span>${attr(l.slice(0, i))}</span><div class="cells">${l.slice(i + 3).trim().split(/\s+/).map(cell).join("")}</div></div>`;
  }).join("")}</div>`;
}

function markdown(source, paint, resolve) {
  const inline = (s) => {
    const codes = [];
    // Kod se prvo skloni, da se zvezdice i zagrade u njemu ne bi tumačile.
    let out = attr(s.replace(/`([^`]+)`/g, (_, c) => `\u0001${codes.push(c.replace(/\\\|/g, "|")) - 1}\u0002`));
    out = out.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<i>$2</i>")
      .replace(/\[((?:[^[\]]|\[[^\]]*\])+)\]\(([^)\s]+)\)/g, (_, text, to) => `<a href="${attr(resolve(to))}">${text}</a>`);
    return out.replace(/\u0001(\d+)\u0002/g, (_, i) => `<code>${attr(codes[i])}</code>`);
  };
  const lines = source.split("\n"), sections = [];
  let html = null;
  for (let i = 0; i < lines.length;) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith("## ")) { html = []; sections.push({ title: l.slice(3), html }); i++; continue; }
    if (!html) throw new Error(`tekst pre prvog naslova: „${l}“`);
    if (l.startsWith("#")) throw new Error(`podržan je samo naslov ##: „${l}“`);
    if (l.startsWith("```")) {
      const lang = l.slice(3), body = [];
      for (i++; !lines[i].startsWith("```"); i++) body.push(lines[i]);
      i++;
      if (lang === "niz") html.push(strip(body.filter((x) => x.trim())));
      // Redovi „# ...“ su potrebni samo testu, isto kao u rustdoc-u.
      // SQL blok u pojmu se ne izvršava; prikazuje se kakav jeste.
      else if (lang === "sql" || lang === "sh") html.push(`<pre>${body.map(attr).join("\n")}</pre>`);
      else if (lang.startsWith("rust")) html.push(`<pre>${body.filter((x) => !/^# /.test(x)).map(paint).join("\n")}</pre>`);
      else throw new Error(`nepoznata vrsta bloka „${lang}“`);
      continue;
    }
    if (l.startsWith("|")) {
      const rows = [];
      for (; lines[i]?.startsWith("|"); i++) rows.push(lines[i].replace(/^\|\s*|\s*\|\s*$/g, "").split(/\s*(?<!\\)\|\s*/));
      html.push(`<div class="scroll"><table><thead><tr>${rows[0].map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(2).map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    const bullet = /^(- |\d+\. )/;
    if (bullet.test(l)) {
      const items = [], tag = l.startsWith("- ") ? "ul" : "ol";
      for (; lines[i] && (bullet.test(lines[i]) || /^\s+\S/.test(lines[i])); i++) {
        if (bullet.test(lines[i])) items.push(lines[i].replace(bullet, "")); else items[items.length - 1] += ` ${lines[i].trim()}`;
      }
      html.push(`<${tag}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${tag}>`);
      continue;
    }
    const text = [];
    for (; lines[i]?.trim() && !/^(#|```|\||- |\d+\. )/.test(lines[i]); i++) text.push(lines[i]);
    html.push(`<p>${inline(text.join(" "))}</p>`);
  }
  return sections.map((s) => [inline(s.title), s.html.join("\n")]);
}

const page = (title, cover, main, scripts) => `<!DOCTYPE html>
<!-- Generisano: node scripts/dev/build.mjs. Ne menjati ručno. -->
<html lang="sr-Latn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(title)}</title>
<script src="../shared/shell.js"></script>
<link rel="stylesheet" href="../shared/lc.css">
${main === null ? '<link rel="stylesheet" href="../shared/table.css">\n' : ""}</head>
<body>
${main === null ? '<div id="app"></div>' : `${cover}\n${main}`}
${scripts}
</body>
</html>
`;

/**
 * Čita pojmove i proverava ih prema zadacima: svaki korišćen pojam mora da ima
 * stranicu, svaka stranica mora da se koristi i svaka veza mora da vodi nekud.
 * `problems` je spisak { row, scenes }.
 */
export function loadConcepts(root, problems) {
  const sources = readSources(join(root, "concepts/src")), byTitle = new Map(sources.map((c) => [c.title, c])), bySlug = new Map(sources.map((c) => [c.slug, c]));
  const errors = [];
  for (const c of sources) c.problems = Object.fromEntries(GROUPS.map((g) => [g.id, problems.filter((p) => p.row[g.id].includes(c.title)).map((p) => p.row.number)]));
  for (const c of sources) {
    c.groups = GROUPS.filter((g) => c.problems[g.id].length).map((g) => g.id);
    if (!c.groups.length) errors.push(`${c.slug}.md: nijedan zadatak ne koristi pojam „${c.title}“`);
    if (c.groups.includes("rust") && !c.docs.length) errors.push(`${c.slug}.md: nedostaje veza ka zvaničnoj dokumentaciji (docs)`);
    for (const r of c.related) if (!bySlug.has(r) || r === c.slug) errors.push(`${c.slug}.md: srodni pojam „${r}“ ne postoji`);
    if (GROUPS.some((g) => g.page === c.slug && g.id !== "rust")) errors.push(`${c.slug}.md: ime je zauzeto za spisak`);
  }
  for (const { row } of problems) for (const g of GROUPS) for (const t of row[g.id])
    if (!byTitle.has(t)) errors.push(`zadatak ${row.number} koristi „${t}“ (${g.one.toLowerCase()}), a concepts/src nema stranicu sa tim naslovom`);
  if (errors.length) throw new Error(`pojmovi:\n  ${errors.join("\n  ")}`);
  sources.sort((a, b) => alphabetical(a.title, b.title));
  for (const c of sources) c.related.sort((a, b) => alphabetical(bySlug.get(a).title, bySlug.get(b).title));
  return { sources, byTitle, bySlug };
}

export function writeConcepts(root, problems, { sources, bySlug }, paint) {
  const out = join(root, "concepts"), written = new Set();
  const write = (name, html) => { writeFileSync(join(out, name), html); written.add(name); };
  const rowOf = new Map(problems.map((p) => [p.row.number, p]));

  for (const c of sources) {
    const resolve = (to) => {
      const [, kind, id, scene] = /^(pojam|problem):([\w-]+)(?:#([\w-]+))?$/.exec(to) ?? [];
      if (kind === "pojam" && bySlug.has(id)) return `${id}.html`;
      const p = kind === "problem" && rowOf.get(Number(id));
      if (p && (!scene || p.scenes.includes(scene) || scene === "poredjenje")) return `../${p.row.page}${scene ? `#${scene}` : ""}`;
      // Stranica iz celine van zadataka: celina:data_structures/fenwick_tree
      const unit = /^celina:([a-z_]+\/\w+)$/.exec(to)?.[1];
      if (unit && existsSync(join(root, unit, "algorithm.js"))) return `../${unit}/index.html`;
      throw new Error(`${c.slug}.md: veza „${to}“ ne vodi nikud`);
    };
    const sections = markdown(c.body, paint, resolve);
    if (c.docs.length) sections.unshift(["Zvanična dokumentacija", `<p class="docs">${c.docs.map((d) => `<a href="${attr(d.url)}" target="_blank" rel="noopener">${attr(d.name)} ↗</a>`).join("")}</p>`]);
    const used = [...new Set(GROUPS.flatMap((g) => c.problems[g.id]))].sort((a, b) => a - b).map((n) => rowOf.get(n).row);
    sections.push(["Zadaci u kojima se koristi", `<ul>${used.map((r) => `<li><a href="../${r.page}">${r.number}. ${attr(r.title)}</a>: ${attr(r.summary)}</li>`).join("")}</ul>`]);
    sections.push(["Srodni pojmovi", `<div class="tags">${c.related.map((s) => `<a class="tag" href="${s}.html">${attr(bySlug.get(s).title)}</a>`).join("")}</div>`]);
    const groups = GROUPS.filter((g) => c.groups.includes(g.id));
    const rust = c.groups.every((g) => g === "rust");
    const cover = `<header class="cover"><div><div class="plain"><h1${rust ? ' class="rs"' : ""}>${attr(c.title)}</h1><p>${c.serbian ? `<b>${attr(c.serbian)}.</b> ` : ""}${attr(c.summary)}</p></div></div></header>`;
    const main = `<main class="concept"><div class="article">\n${sections.map(([t, h]) => `<section><h3>${t}</h3><div>${h}</div></section>`).join("\n")}\n</div></main>`;
    // Pojam iz dve grupe ima po jedan red za svaku, jer su mu susedi različiti.
    const link = (x) => x && { name: x.title, href: `${x.slug}.html` };
    const steps = groups.map((g) => {
      const list = sources.filter((x) => x.groups.includes(g.id)), i = list.indexOf(c);
      return { label: g.many, href: `${g.page}.html`, at: i + 1, of: list.length, prev: link(list[i - 1]), next: link(list[i + 1]) };
    });
    write(`${c.slug}.html`, page(c.title, cover, main, `<script>LCShell.bar("../", ${JSON.stringify(groups.map((g) => `concepts/${g.page}.html`))}); LCShell.steps(${JSON.stringify(steps).replace(/</g, "\\u003c")});</script>`));
  }
  for (const g of GROUPS) write(`${g.page}.html`, page(g.many, null, null,
    `<script src="../shared/catalog.data.js"></script>\n<script src="../shared/catalog.js"></script>\n<script>LCCatalog.concepts(${[g.id, g.many, g.text, g.one === "Rust" ? "Deo jezika" : g.one].map((s) => JSON.stringify(s)).join(", ")});</script>`));
  // Stranica pojma koji je preimenovan ili obrisan ne sme da ostane.
  for (const f of readdirSync(out)) if (f.endsWith(".html") && !written.has(f)) rmSync(join(out, f));
}

/** Pojmovi u obliku za tabele. */
export const conceptRows = ({ sources, bySlug }) => sources.map((c) => ({ title: c.title, serbian: c.serbian, slug: c.slug, summary: c.summary, groups: c.groups, related: c.related.map((s) => bySlug.get(s).title), problems: c.problems }));

/** Pojmovi jednog zadatka, po grupama: [[naziv grupe, [[pojam, fajl], ...]], ...]. */
export const conceptsOf = (row, { byTitle }) => GROUPS.map((g) => [g.many, row[g.id].map((t) => [t, `${byTitle.get(t).slug}.html`])]);
