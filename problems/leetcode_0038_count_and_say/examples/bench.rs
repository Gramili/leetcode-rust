//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0038_count_and_say --example bench`
//!
//! Ulaz je samo broj n, pa postoji jedan raspored.

use leetcode_0038_count_and_say::{SOLUTIONS, Solver};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 8] = [1, 2, 5, 10, 15, 20, 25, 30];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Meri se i oslobađanje rezultata.
fn measure(solve: Solver, n: i32) -> f64 {
    // Kratak poziv se ponavlja više puta između dva gledanja na sat.
    let size = if n <= 10 { 100 } else { 4 };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(5) {
                let start = Instant::now();
                for _ in 0..size {
                    black_box(solve(black_box(n)));
                }
                spent += start.elapsed();
                calls += size;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in SIZES {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let id = format!("{n}/{name}");
            let ns = in_fresh_process(&id, || measure(solve, n));
            println!("n={n:>3}  {name:<12} {ns:>12.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let text = format!("{{\n  \"all\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, text).expect("upis bench.json");
    println!("-> {path}");
}
