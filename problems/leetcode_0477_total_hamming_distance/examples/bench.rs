//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0477_total_hamming_distance --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 10.000). Rasporedi: slučajni
//! brojevi do 10^9 i slučajni brojevi do 15.
//!
//! `one_pass` nije rešenje sa stranice: niz se prolazi jednom, a svaki broj
//! redom dopuni svih 30 brojača.

use leetcode_0477_total_hamming_distance::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [2, 4, 10, 30, 100, 1_000, 10_000];
const ROUNDS: usize = 15;

fn one_pass(nums: Vec<i32>) -> i32 {
    let mut ones = [0; 30];
    for x in &nums {
        for (place, count) in ones.iter_mut().enumerate() {
            *count += (x >> place) & 1;
        }
    }
    let n = nums.len() as i32;
    ones.iter().map(|ones| ones * (n - ones)).sum()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, top: u64, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        ((state >> 20) % limit) as i32
    };
    let batch = (50_000 / n).clamp(1, 5_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| (0..n).map(|_| below(top)).collect())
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
    let mut sections = Vec::new();
    for (layout, top) in [("wide", 1_000_000_001), ("small", 16)] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS
                .into_iter()
                .chain([("one_pass", one_pass as Solution)])
            {
                let ns = measure(solve, top, n);
                println!("{layout:<6} n={n:>6}  {name:<14} {ns:>13.1} ns");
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
