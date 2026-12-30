#!/usr/bin/env bash
# Gradi zadatke jednog bloka u četiri dela uporedo; tabele i pojmove piše samo prvi deo.
#   scripts/dev/build_block.sh 0421 0422 ... 0430
set -uo pipefail
cd "$(dirname "$0")/../.."
list=$(IFS=,; echo "$*"); parts=$(( $# < 4 ? $# : 4 )); logs=$(mktemp -d); trap 'rm -rf "$logs"' EXIT; pids=(); bad=0
for i in $(seq 1 "$parts"); do node scripts/dev/build.mjs "$list" --deo="$i/$parts" >"$logs/$i" 2>&1 & pids+=($!); done
for i in "${!pids[@]}"; do wait "${pids[$i]}" || { bad=1; echo "PALO, deo $((i + 1)):"; }; cat "$logs/$((i + 1))"; done
exit $bad
