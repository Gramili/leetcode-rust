//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0022_generate_parentheses --example bench`
//!
//! Ulaz je samo broj parova n, pa postoji jedan raspored. Zapisa je Cₙ.

use leetcode_0022_generate_parentheses::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 8] = [1, 2, 3, 4, 6, 8, 9, 10];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri. Kratki pozivi se mere u grupi, jer bi inače samo
/// čitanje sata trajalo duže od njih.
fn measure(solve: Solver, n: i32) -> f64 {
    let start = Instant::now();
    let words = black_box(solve(black_box(n))).len();
    let size = if start.elapsed() > Duration::from_micros(200) {
        1
    } else {
        (2_000 / words).clamp(1, 256)
    };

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
                black_box(results);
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
    for layout in ["all"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, n);
                println!("{layout:<6} n={n:>3}  {name:<13} {ns:>14.1} ns");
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
