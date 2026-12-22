#!/usr/bin/env bash
# Konačno merenje više zadataka, redom i dvaput, pa poređenje oba kruga.
#   scripts/dev/bench_all.sh 0061 0062 ...
# Pokretati samo na mirnom računaru. U bench.json ostaje drugi krug, a posle
# njega treba pustiti build.mjs. Redovi gde se krugovi razlikuju preko 15 % se ispisuju.
set -euo pipefail
cd "$(dirname "$0")/../.."
first=$(mktemp -d)
trap 'rm -rf "$first"' EXIT
# SQL zadaci nemaju examples/bench.rs (merenje ne važi za SQL); preskaču se.
keep=()
for n in "$@"; do
  if ls problems/leetcode_"$n"_*/examples/bench.rs >/dev/null 2>&1; then keep+=("$n"); else echo "preskačem $n (nema merenja)"; fi
done
set -- "${keep[@]}"
for n in "$@"; do cargo build --release -q -p "$(basename problems/leetcode_"$n"_*)" --example bench; done
for round in 1 2; do
  for n in "$@"; do
    package=$(basename problems/leetcode_"$n"_*)
    cargo run --release -q -p "$package" --example bench >/dev/null
    [ "$round" = 1 ] && cp "problems/$package/bench.json" "$first/$n.json"
  done
done
node - "$first" "$@" <<'JS'
const fs = require("fs"), [, , first, ...numbers] = process.argv;
for (const n of numbers) {
  const dir = fs.readdirSync("problems").find((d) => d.includes(`_${n}_`));
  const a = JSON.parse(fs.readFileSync(`${first}/${n}.json`)), b = JSON.parse(fs.readFileSync(`problems/${dir}/bench.json`));
  console.log(`== ${dir}`);
  for (const layout in b) {
    console.log(`  ${layout}`);
    b[layout].forEach((row, i) => console.log("    " + Object.entries(row).map(([k, v]) => {
      if (v != null && typeof v !== "number") return `${k}=${JSON.stringify(v)}`;
      const was = a[layout][i][k], off = k !== "n" && v && Math.abs(was / v - 1) > 0.15;
      return `${k}=${v == null ? "-" : k === "n" ? v : Number(v.toPrecision(3))}${off ? `(!${Number(was.toPrecision(3))})` : ""}`;
    }).join("  ")));
  }
}
JS
uptime
