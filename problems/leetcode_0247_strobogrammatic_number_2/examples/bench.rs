//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0247_strobogrammatic_number_2 --example bench`
//!
//! Ulaz je samo broj cifara n, pa postoji jedan raspored. Svaki traženi broj
//! je poseban komad memorije, pa svako merenje ide u svom procesu.

use leetcode_0247_strobogrammatic_number_2::{SOLUTIONS, Solution};
use leetcode_types::bench::in_fresh_process;
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 10] = [1, 2, 3, 4, 5, 6, 8, 10, 12, 14];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Oslobađanje rezultata se ne meri.
fn measure(solve: Solution, n: i32) -> f64 {
    let start = Instant::now();
    let words = black_box(solve(black_box(n))).len();
    let batch = if start.elapsed() > Duration::from_micros(500) {
        1
    } else {
        (2_000 / words).clamp(1, 256)
    };
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0_u32);
            while spent < Duration::from_millis(5) {
                // spaja sitne oslobođene komade iz prethodnog kruga
                black_box(Vec::<u8>::with_capacity(100_000));
                let mut results = Vec::with_capacity(batch);
                let start = Instant::now();
                for _ in 0..batch {
                    results.push(solve(black_box(n)));
                }
                spent += start.elapsed();
                black_box(results);
                calls += batch as u32;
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
            // Za n = 8 bi jedan poziv trajao oko sekunde.
            if name == "brute_force" && n > 6 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = in_fresh_process(&format!("{name}-{n}"), || measure(black_box(solve), n));
            println!("n={n:>3}  {name:<13} {ns:>13.1} ns");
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
