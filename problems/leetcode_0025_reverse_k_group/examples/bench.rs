//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0025_reverse_k_group --example bench`
//!
//! Dva rasporeda ulaza, gde je n dužina liste:
//! - `small`: k = 3, dakle mnogo kratkih grupa;
//! - `large`: k = n / 2, dakle dve dugačke grupe.

use leetcode_0025_reverse_k_group::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::list_from;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje pomoćnih podataka jeste deo rešenja.
fn measure(solve: Solver, values: &[i32], k: i32) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let size = 64.min(1 + 20_000 / values.len());
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| list_from(values)).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for list in batch {
                    results.push(black_box(solve(black_box(list), black_box(k))));
                }
                spent += start.elapsed();
                calls += size as u32;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["small", "large"] {
        let mut rows = Vec::new();
        for length in SIZES {
            let values: Vec<i32> = (0..length as i32).map(|v| v % 101).collect();
            let k = if layout == "small" {
                3
            } else {
                length as i32 / 2
            };
            let mut fields = vec![format!("\"n\": {length}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{length}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &values, k));
                println!("{layout:<9} n={length:>6}  {name:<12} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
