//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0396_rotate_function --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 100.000), a brojevi su slučajni,
//! od -100 do 100. Vreme ne zavisi od vrednosti, pa je raspored jedan. Tek
//! najduži nizovi mogu da daju zbir koji ne staje u i32; merenju ne smeta.

use leetcode_0396_rotate_function::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [1, 3, 10, 100, 1_000, 10_000, 100_000];
const ROUNDS: usize = 15;

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut number = move || {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % 201) as i32 - 100
    };
    // Kvadratno rešenje za 10.000 brojeva traje desetinu sekunde po pozivu.
    let batch = (100_000 / n).clamp(1, if n < 10_000 { 1_000 } else { 1 });
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| (0..n).map(|_| number()).collect())
                    .collect();
                let start = Instant::now();
                for nums in inputs {
                    black_box(solve(black_box(nums)));
                }
                spent += start.elapsed();
                calls += batch;
            }
            spent.as_nanos() as f64 / calls as f64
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
            // Kvadratno: 100.000 brojeva je deset milijardi koraka.
            if name == "brute_force" && n > 10_000 {
                fields.push(format!("\"{name}\": null"));
                continue;
            }
            let ns = measure(solve, n);
            println!("n={n:>7}  {name:<12} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let json = format!("{{\n  \"random\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, json).expect("upis bench.json");
    println!("-> {path}");
}
