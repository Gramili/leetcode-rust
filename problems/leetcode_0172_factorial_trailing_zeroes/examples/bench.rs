//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0172_factorial_trailing_zeroes --example bench`
//!
//! `n` je gornja granica: svaki poziv dobija slučajan broj između n/2 i n.

use leetcode_0172_factorial_trailing_zeroes::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [i32; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

/// `count` različitih brojeva. Kad bi se ponavljao isti, procesor bi
/// grananja naučio napamet.
fn inputs(n: i32, count: usize, seed: u64) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64 ^ (seed * 0x9E37_79B9);
    let half = n as u64 / 2;
    (0..count)
        .map(|_| {
            state ^= state << 13;
            state ^= state >> 7;
            state ^= state << 17;
            (half + 1 + (state >> 20) % (n as u64 - half)) as i32
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Sat se čita oko cele grupe.
fn measure(name: &str, solve: Solver, n: i32) -> f64 {
    let size = match name {
        "big_product" => (200_000 / (n * n / 10).max(1)).clamp(4, 500) as usize,
        "each_multiple" => (400_000 / n as usize).clamp(20, 4_000),
        _ => 20_000,
    };
    let mut seed = 0;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0usize);
            while spent < Duration::from_millis(4) {
                seed += 1;
                let batch = inputs(n, size, seed);
                let start = Instant::now();
                for &number in &batch {
                    black_box(solve(black_box(number)));
                }
                spent += start.elapsed();
                calls += size;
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
            let ns = measure(name, solve, n);
            println!("n={n:>6}  {name:<14} {ns:>13.1} ns");
            fields.push(format!("\"{name}\": {ns:.1}"));
        }
        rows.push(format!("    {{{}}}", fields.join(", ")));
    }
    // Putanja se čita pri pokretanju: ona upisana pri prevođenju bi posle
    // premeštanja projekta vodila na staro mesto.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    let body = format!("{{\n  \"random\": [\n{}\n  ]\n}}\n", rows.join(",\n"));
    std::fs::write(&path, body).expect("upis bench.json");
    println!("-> {path}");
}
