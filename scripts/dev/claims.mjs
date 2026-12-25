#!/usr/bin/env node
// Ispisuje zadate redove iz problem.js, za proveru tvrdnji o brzini posle konačnog merenja.
//   node scripts/dev/claims.mjs 0303:90,123 0304:98 concepts/src/medijana.md:33
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
const root = join(import.meta.dirname, "../..");
for (const arg of process.argv.slice(2)) {
  const [where, lines] = arg.split(":");
  const path = /^\d{4}$/.test(where) ? `problems/${readdirSync(join(root, "problems")).find((d) => d.startsWith(`leetcode_${where}_`))}/problem.js` : where;
  const text = readFileSync(join(root, path), "utf8").split("\n");
  console.log(`== ${path}`);
  for (const n of lines.split(",")) console.log(`${n}: ${text[n - 1].trim().slice(0, 750)}`);
}
