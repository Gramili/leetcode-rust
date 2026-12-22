#!/usr/bin/env bash
# Spaja prerađen blok: zajednički fajlovi trostrano, a folder svakog zadatka se zameni celim iz kopije njegove grupe.
#   scripts/dev/merge_block.sh scratch/blok_201_210_opus A:0201 A:0202 B:0203 ...
set -euo pipefail
root=$(cd "$(dirname "$0")/../.." && pwd); cd "$root"
r=$(realpath "$1"); shift
groups=$(printf '%s\n' "$@" | cut -d: -f1 | sort -u | tr '\n' ' ')
node scripts/dev/copies.mjs merge "$r" $groups | grep -v ' problems/' || true
for pair in "$@"; do
  name=$(basename "$r/${pair%%:*}/problems/leetcode_${pair##*:}_"*)
  rm -rf "problems/$name"; cp -r "$r/${pair%%:*}/problems/$name" problems/
done
if grep -rlE 'ZAMENA|^<<<<<<<' concepts/src cards; then echo "ima nedovršenih fajlova"; exit 1; fi
echo "zamenjeno zadataka: $#"
