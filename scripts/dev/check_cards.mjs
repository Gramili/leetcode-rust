#!/usr/bin/env node
// Spisak kartica koje tek treba napraviti, sa zadacima koji ih čekaju:
//   node scripts/dev/check_cards.mjs
// Zadaci 1–100 su rađeni pre nego što su kartice postojale, pa smeju da čekaju. Za novije je
// „čeka“ dozvoljeno samo dok traje posao: ovde je to greška, pa je i verify.sh prijavi.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { checkDecisions, loadCards } from "../cards.mjs";

const OLD = 100, root = join(import.meta.dirname, "../..");
const decisions = readdirSync(join(root, "problems")).sort().map((name) => ({ name, card: /\bcard: "([^"]*)"/.exec(readFileSync(join(root, "problems", name, "problem.js"), "utf8"))?.[1] }));
const { waiting, count } = checkDecisions(loadCards(root), decisions);
const late = [...waiting.values()].flat().filter((name) => Number(name.slice(9, 13)) > OLD);
for (const [title, names] of waiting) console.log(`čeka: ${title} (${names.map((n) => Number(n.slice(9, 13))).join(", ")})`);
console.log(`zadataka: ${count.card} na kartici, ${count.waits} čeka, ${count.exercise} samo vežba`);
for (const name of late) console.log(`GREŠKA: ${name} je nov, pa mora da dobije karticu ili „samo vežba“`);
process.exit(late.length ? 1 : 0);
