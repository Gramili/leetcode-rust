#!/usr/bin/env bash
# Sve provere. Nezavisni delovi idu uporedo; ako neki padne, ispiše se ceo njegov izlaz i kraj je greška.
#   scripts/dev/verify.sh             sve
#   scripts/dev/verify.sh glavno      sve osim otvaranja stranica
#   scripts/dev/verify.sh stranice    samo otvaranje stranica; kad je memorije malo: STRANICA=2
set -uo pipefail
cd "$(dirname "$0")/../.."
logs=$(mktemp -d); trap 'rm -rf "$logs"' EXIT
export CARGO_BUILD_JOBS=${CARGO_BUILD_JOBS:-6}
# Najviše toliko poslova odjednom; sledeći počinje čim se neki završi.
limit=${POSLOVA:-7}
part=${1:-sve}
[[ $part =~ ^(sve|glavno|stranice)$ ]] || { echo "nepoznat deo: $part"; exit 1; }
names=(); pids=()
job() {
  local name=$1; shift
  while [ "$(jobs -rp | wc -l)" -ge "$limit" ]; do wait -n || true; done
  (SECONDS=0; "$@"; code=$?; echo "$SECONDS" >"$logs/$name.s"; exit $code) >"$logs/$name" 2>&1 & names+=("$name"); pids+=($!)
}
finish() {
  local bad=0 i
  for i in "${!pids[@]}"; do
    if wait "${pids[$i]}"; then echo "${names[$i]} ($(cat "$logs/${names[$i]}.s") s): $(tail -1 "$logs/${names[$i]}")"
    else bad=1; echo "PALO ${names[$i]}:"; cat "$logs/${names[$i]}"; fi
  done
  names=(); pids=()
  [ $bad = 0 ] || exit 1
}
# RUSTC_BOOTSTRAP: bez njega `compile_fail,E0599` prolazi i kad je greška neka druga.
doctests() {
  RUSTC_BOOTSTRAP=1 cargo test --workspace --doc 2>&1 | awk '/^test result/ { ok += $4; bad += $6 } /FAILED|^error/ { print } END { print "testova prošlo:", ok, "palo:", bad }'
}
if [ "$part" != stranice ]; then
job fmt cargo fmt --check
job clippy cargo clippy -q --workspace --all-targets -- -D warnings
# Ne običan `cargo test --workspace`: vidi CLAUDE.md, „Novi zadatak“.
job testovi node scripts/dev/tests.mjs 4
job doktestovi doctests
# Prekoračenje i `debug_assert` se u release izdanju ponašaju drugačije, pa ti paketi idu i tako.
job release cargo test -q --release -p pat_explicit_overflow -p pat_panic_or_result --lib
# Najduži delovi idu prvi, da na kraju niko ne ostane sam.
for i in {1..8}; do job "memory $i" node scripts/dev/build_algorithms.mjs memory --deo=$i/8; done
for i in {1..12}; do job "zadaci $i" node scripts/dev/build.mjs --deo=$i/12; done
for unit in algorithms data_structures patterns rust_patterns architecture; do job "$unit" node scripts/dev/build_algorithms.mjs "$unit"; done
job putanje node scripts/dev/paths.mjs
job kartice node scripts/dev/check_cards.mjs
finish
job log node scripts/dev/log.mjs
finish
fi
if [ "$part" != glavno ]; then
job stranice env POSLOVA="${STRANICA:-4}" node scripts/dev/check_pages.mjs
finish
fi
echo "provere prošle: $part"
