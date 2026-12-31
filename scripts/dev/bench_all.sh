#!/usr/bin/env bash
# Konačno merenje više zadataka, redom i dvaput, pa poređenje oba kruga.
#   scripts/dev/bench_all.sh 0061 0062 ... data_structures/segment_tree
# Pokretati samo na mirnom računaru. U bench.json ostaje drugi krug, a posle
# njega treba pustiti build.mjs. Redovi gde se krugovi razlikuju preko 15 % se ispisuju.
set -euo pipefail
cd "$(dirname "$0")/../.."
first=$(mktemp -d)
trap 'rm -rf "$first"' EXIT
# SQL zadaci nemaju examples/bench.rs (merenje ne važi za SQL); preskaču se.
# Ostale celine se zadaju putanjom foldera.
keep=()
for n in "$@"; do
  case "$n" in */*) dir=${n%/} ;; *) dir=$(echo problems/leetcode_"$n"_*) ;; esac
  if [ -f "$dir/examples/bench.rs" ]; then keep+=("$dir"); else echo "preskačem $n (nema merenja)"; fi
done
[ ${#keep[@]} -gt 0 ] || exit 0
name() { sed -n 's/^name *= *"\(.*\)"/\1/p' "$1/Cargo.toml" | head -1; }
set -- "${keep[@]}"
# Svi programi za merenje se zovu `bench`. Kad ih jedna komanda gradi više
# odjednom, jedan ume da dobije tuđ sadržaj, a cargo ga posle smatra svežim.
# Zato se svaki ovde prevodi ponovo, i to jedan po jedan.
for n in "$@"; do touch "$n/examples/bench.rs"; cargo build --release -q -p "$(name "$n")" --example bench; done
for round in 1 2; do
  for n in "$@"; do
    cargo run --release -q -p "$(name "$n")" --example bench >/dev/null
    [ "$round" = 1 ] && cp "$n/bench.json" "$first/${n//\//_}.json"
  done
done
node - "$first" "$@" <<'JS'
const fs = require("fs"), [, , first, ...numbers] = process.argv;
for (const n of numbers) {
  const a = JSON.parse(fs.readFileSync(`${first}/${n.replaceAll("/", "_")}.json`)), b = JSON.parse(fs.readFileSync(`${n}/bench.json`));
  console.log(`== ${n}`);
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
