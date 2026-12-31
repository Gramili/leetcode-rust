//! Zbir tabele od n redova po 64 bajta, i, kao dodatne kolone, zbir
//! kvadratne tabele sa istim brojem bajtova (`wide_rows`, `wide_columns`).
//! `cargo run --release -p mem_cache_lines --example bench`

use mem_cache_lines::{by_columns, by_rows, column_totals, first_column};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;
/// Najkraće trajanje jednog kruga; sat se čita oko celog kruga.
const ROUND: Duration = Duration::from_millis(20);

/// Medijana po pozivu, u nanosekundama.
fn measure(mut call: impl FnMut() -> u128) -> f64 {
    // Prvi prolaz se ne računa: tabela tada tek ulazi u keš.
    black_box(call());
    let mut calls = 1u32;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            loop {
                let start = Instant::now();
                for _ in 0..calls {
                    black_box(call());
                }
                let spent = start.elapsed();
                if spent >= ROUND {
                    break spent.as_nanos() as f64 / f64::from(calls);
                }
                calls *= 2;
            }
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn wide_rows(table: &[u128], side: usize) -> u128 {
    let mut total = 0;
    for row in table.chunks_exact(side) {
        for cell in row {
            total += cell;
        }
    }
    total
}

fn wide_columns(table: &[u128], side: usize) -> u128 {
    let mut total = 0;
    for col in 0..side {
        for row in table.chunks_exact(side) {
            total += row[col];
        }
    }
    total
}

fn main() {
    let mut rows = Vec::new();
    for n in [100, 1_000, 10_000, 100_000, 1_000_000] {
        let mut values = Vec::new();
        // Po jedna tabela u isto vreme, da se ne guraju iz keša.
        let table = by_rows::build(n);
        values.push(("by_rows", Some(measure(|| by_rows::sum(black_box(&table))))));
        drop(table);
        let table = by_columns::build(n);
        let ns = measure(|| by_columns::sum(black_box(&table)));
        values.push(("by_columns", Some(ns)));
        drop(table);
        let table = first_column::build(n);
        let ns = measure(|| first_column::sum(black_box(&table)));
        values.push(("first_column", Some(ns)));
        drop(table);
        let table = column_totals::build(n);
        let ns = measure(|| column_totals::largest(black_box(&table)));
        values.push(("column_totals", Some(ns)));
        drop(table);
        // Kvadrat sa 4n brojeva postoji samo kad je koren ceo.
        let side = (4 * n).isqrt();
        let square = side * side == 4 * n;
        let table: Vec<u128> = (0..4 * n as u128).collect();
        let ns = square.then(|| measure(|| wide_rows(black_box(&table), side)));
        values.push(("wide_rows", ns));
        let ns = square.then(|| measure(|| wide_columns(black_box(&table), side)));
        values.push(("wide_columns", ns));

        let mut fields = vec![format!("\"n\": {n}")];
        for (name, ns) in values {
            println!("n={n:>8}  {name:<14} {ns:?}");
            let ns = ns.map_or("null".to_string(), |ns| format!("{ns:.1}"));
            fields.push(format!("\"{name}\": {ns}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju, da ostane tačna i posle premeštanja.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let text = format!("{{\n  \"redovi\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(format!("{root}/bench.json"), text).expect("upis bench.json");
}
