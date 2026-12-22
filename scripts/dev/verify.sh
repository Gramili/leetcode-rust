#!/usr/bin/env bash
# Sve provere redom; staje na prvoj grešci. Traje nekoliko minuta.
#   scripts/dev/verify.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
cargo fmt --check
cargo clippy -q --workspace --all-targets -- -D warnings
# Ne običan `cargo test --workspace`: vidi CLAUDE.md, „Novi zadatak“.
# RUSTC_BOOTSTRAP kod --doc: bez njega `compile_fail,E0599` prolazi i kad je greška neka druga.
for kind in --lib --doc; do
  RUSTC_BOOTSTRAP=$([ $kind = --doc ] && echo 1 || echo 0) cargo test --workspace $kind 2>&1 | awk '/^test result/ { ok += $4; bad += $6 } /FAILED|^error/ { print } END { print "testova prošlo:", ok, "palo:", bad }'
done
node scripts/dev/build.mjs | tail -1
node scripts/dev/build_algorithms.mjs | tail -1
node scripts/dev/build_algorithms.mjs data_structures | tail -1
node scripts/dev/build_algorithms.mjs patterns | tail -1
node scripts/dev/build_algorithms.mjs rust_patterns | tail -1
node scripts/dev/build_algorithms.mjs memory | tail -1
node scripts/dev/build_algorithms.mjs architecture | tail -1
node scripts/dev/log.mjs
node scripts/dev/paths.mjs
node scripts/dev/check_cards.mjs
node scripts/dev/check_pages.mjs
echo "sve provere prošle"
