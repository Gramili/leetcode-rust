//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0017_letter_combinations --example bench`
//!
//! Dva rasporeda ulaza, gde je n broj cifara:
//! - `three`: cifre sa po tri slova, pa je reči 3ⁿ;
//! - `four`: samo 7 i 9, sa po četiri slova, pa ih je 4ⁿ.

use leetcode_0017_letter_combinations::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 2, 3, 4, 6, 8, 10];
const ROUNDS: usize = 15;

fn digits(layout: &str, n: usize) -> String {
    let keys = if layout == "three" { "234568" } else { "79" };
    keys.chars().cycle().take(n).collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere. Kratki pozivi se mere u grupi, jer bi inače samo
/// čitanje sata trajalo duže od njih.
fn measure(solve: Solver, input: &str) -> f64 {
    let start = Instant::now();
    let words = black_box(solve(black_box(input.to_string()))).len();
    let size = if start.elapsed() > Duration::from_micros(200) {
        1
    } else {
        (2_000 / words).clamp(1, 256)
    };

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| input.to_string()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for owned in batch {
                    results.push(solve(black_box(owned)));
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
    for layout in ["three", "four"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let input = digits(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                let ns = measure(solve, &input);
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
