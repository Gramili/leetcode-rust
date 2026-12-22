//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0283_move_zeroes --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 10.000). Rasporedi: `half` ima
//! nule na slučajnoj polovini mesta, `few` na oko 1 % mesta, `many` na oko
//! 99 %, a `front` ima sve nule u prvoj polovini.
//!
//! Još dva načina nisu rešenja sa stranice: `write_if` i `swap_if` su
//! `write_fill` i `swap` sa `if x != 0` umesto upisa bez pitanja.

#![allow(clippy::ptr_arg)]

use leetcode_0283_move_zeroes::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 7] = [10, 30, 100, 300, 1_000, 3_000, 10_000];
const ROUNDS: usize = 15;

fn write_if(nums: &mut Vec<i32>) {
    let mut write = 0;
    for read in 0..nums.len() {
        if nums[read] != 0 {
            nums[write] = nums[read];
            write += 1;
        }
    }
    nums[write..].fill(0);
}

fn swap_if(nums: &mut Vec<i32>) {
    let mut write = 0;
    for read in 0..nums.len() {
        if nums[read] != 0 {
            nums.swap(write, read);
            write += 1;
        }
    }
}

fn inputs(layout: &str, n: usize, count: usize, state: &mut u64) -> Vec<Vec<i32>> {
    let mut below = |limit: u64| {
        *state ^= *state << 13;
        *state ^= *state >> 7;
        *state ^= *state << 17;
        (*state >> 20) % limit
    };
    (0..count)
        .map(|_| {
            (0..n)
                .map(|i| {
                    let zero = match layout {
                        "half" => below(2) == 0,
                        "few" => below(100) == 0,
                        "many" => below(100) != 0,
                        _ => i < n / 2,
                    };
                    if zero { 0 } else { 1 + below(1 << 30) as i32 }
                })
                .collect()
        })
        .collect()
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz; nizovi
/// se prave pre merenja, a oslobađaju posle njega.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let batch = (200_000 / n).clamp(4, 4_000);
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(2) && calls < 4_000_000 / n {
                let mut arrays = inputs(layout, n, batch, &mut state);
                let start = Instant::now();
                for nums in &mut arrays {
                    solve(black_box(nums));
                }
                spent += start.elapsed();
                calls += batch;
                black_box(&arrays);
            }
            spent.as_nanos() as f64 / calls as f64
        })
        .collect();
    samples.sort_by(f64::total_cmp);
    samples[ROUNDS / 2]
}

fn main() {
    let mut sections = Vec::new();
    for layout in ["half", "few", "many", "front"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("write_if", write_if as Solution),
                ("swap_if", swap_if as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>6}  {name:<12} {ns:>11.1} ns");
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
