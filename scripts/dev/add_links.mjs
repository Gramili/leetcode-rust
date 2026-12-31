// Upisuje povratne veze ka novim stranicama u odeljak sa vezama starih stranica.
//   node scripts/dev/add_links.mjs spisak.txt
// Red spiska: stranica koja dobija vezu | stranica na koju vodi | rečenica
//   memory/moves | memory/channels_memory | isto premeštanje, u drugu nit.
// Veza koja već postoji u tom odeljku se preskače, pa sme da se pusti ponovo.
// Posle toga: build_algorithms.mjs <celina> <folder> --samo-tekst.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const rows = readFileSync(process.argv[2], "utf8").split("\n").filter((l) => l.trim() && !l.startsWith("#")).map((l) => l.split("|").map((x) => x.trim()));
const html = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
let bad = 0;
const changed = new Set();
for (const [from, to, text] of rows) {
  const path = join(root, from, "algorithm.js"), source = readFileSync(path, "utf8");
  const title = JSON.parse(readFileSync(join(root, to, "nav.json"), "utf8")).title;
  const start = Math.max(...["Povezane stranice", "Veze sa drugim"].map((t) => source.lastIndexOf(`["${t}`)));
  const end = start < 0 ? -1 : source.indexOf("</ul>", start);
  if (!text || end < 0) { bad++; console.log(`NIJE UPISANO: ${from} -> ${to}`); continue; }
  const href = from.split("/")[0] === to.split("/")[0] ? `../${to.split("/")[1]}` : `../../${to}`;
  const section = source.slice(start, end);
  if (section.includes(`${href}/index.html`) || section.includes(`page("${to}"`)) continue;
  writeFileSync(path, `${source.slice(0, end)}<li><a href="${href}/index.html"><b>${html(title)}</b></a>: ${text}</li>${source.slice(end)}`);
  changed.add(from);
}
console.log(`izmenjeno stranica: ${changed.size}\n${[...changed].join(" ")}`);
process.exit(bad ? 1 : 0);
