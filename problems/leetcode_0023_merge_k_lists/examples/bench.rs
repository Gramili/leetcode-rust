//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0023_merge_k_lists --example bench`
//!
//! Dva rasporeda ulaza, gde je n ukupan broj čvorova:
//! - `short`: liste od po 5 čvorova, pa ih je n / 5;
//! - `long`: uvek 10 lista, od po n / 10 čvorova.

use leetcode_0023_merge_k_lists::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use leetcode_types::list_from;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Pravljenje ulaza i oslobađanje
/// rezultata se ne mere; oslobađanje niza lista jeste deo rešenja.
fn measure(solve: Solver, inputs: &[Vec<Vec<i32>>], n: usize) -> f64 {
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            let size = 32.min(1 + 10_000 / n);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                // Više različitih ulaza, da procesor ne zapamti jedan.
                let batch: Vec<_> = (0..size)
                    .map(|i| {
                        let lists = &inputs[(calls as usize + i) % inputs.len()];
                        lists.iter().map(|v| list_from(v)).collect::<Vec<_>>()
                    })
                    .collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for lists in batch {
                    results.push(black_box(solve(black_box(lists))));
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
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut next = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        state
    };
    let mut sections = Vec::new();
    for layout in ["short", "long"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let len = if layout == "short" { 5 } else { n / 10 };
            let inputs: Vec<Vec<Vec<i32>>> = (0..32)
                .map(|_| {
                    (0..n / len)
                        .map(|_| {
                            // Ceo dozvoljen opseg, od -10.000 do 10.000.
                            let mut v: Vec<i32> = (0..len)
                                .map(|_| (next() % 20_001) as i32 - 10_000)
                                .collect();
                            v.sort_unstable();
                            v
                        })
                        .collect()
                })
                .collect();
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, &inputs, n));
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>12.1} ns");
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
