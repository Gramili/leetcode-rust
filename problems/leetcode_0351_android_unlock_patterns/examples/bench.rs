//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0351_android_unlock_patterns --example bench`
//!
//! n je najveća dužina uzorka, a m je uvek 1. Donja granica ne menja posao:
//! i kraći uzorci moraju da se prođu da bi se stiglo do dužih.

use leetcode_0351_android_unlock_patterns::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele grupe.
fn measure(solve: Solution, n: i32) -> f64 {
    let group = match n {
        ..=3 => 256,
        4..=6 => 16,
        _ => 1,
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(10) {
                let start = Instant::now();
                for _ in 0..group {
                    black_box(solve(black_box(1), black_box(n)));
                }
                spent += start.elapsed();
                calls += group;
            }
            spent.as_nanos() as f64 / f64::from(calls)
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut rows = Vec::new();
    for n in 1..=9 {
        let mut fields = vec![format!("\"n\": {n}")];
        for (name, solve) in SOLUTIONS {
            let ns = measure(solve, n);
            println!("n={n}  {name:<12} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(
        &path,
        format!("{{\n  \"all\": [\n{}\n  ]\n}}\n", rows.join(",\n")),
    )
    .expect("upis bench.json");
    println!("-> {path}");
}
