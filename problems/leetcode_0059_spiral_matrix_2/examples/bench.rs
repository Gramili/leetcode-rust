//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0059_spiral_matrix_2 --example bench`
//!
//! Ulaz je samo n, pa je raspored samo jedan. Zadatak dozvoljava n do 20; veće
//! tabele su tu da se vidi rast.

use leetcode_0059_spiral_matrix_2::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const LAYOUTS: [&str; 1] = ["all"];
const SIZES: [i32; 8] = [1, 2, 5, 10, 20, 50, 100, 300];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Pravljenje rezultata se meri, jer
/// je to zadatak, a njegovo oslobađanje ne.
fn measure(solve: Solver, _layout: &str, n: i32) -> f64 {
    let size = 64.min(1 + 100_000 / (n * n)) as usize;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for _ in 0..size {
                    results.push(solve(black_box(n)));
                }
                spent += start.elapsed();
                calls += size as u32;
                black_box(results);
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in LAYOUTS {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let id = format!("{layout}/{n}/{name}");
                let ns = in_fresh_process(&id, || measure(solve, layout, n));
                println!("{layout:<8} n={n:>5}  {name:<17} {ns:>13.1} ns");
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
