//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0413_arithmetic_slices --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 5.000). Rasporedi: `one` je ceo
//! niz sa istim korakom, `runs` ima deonice od 1 do 12 koraka, a `random`
//! su slučajni brojevi od -1.000 do 1.000, gde deonica skoro i nema.
//!
//! `branchless` nije rešenje sa stranice: to je `ending_here` sa množenjem
//! umesto izbora, da se vidi koliko zavisi od grananja.

use leetcode_0413_arithmetic_slices::{SOLUTIONS, Solution};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 5] = [3, 10, 100, 1_000, 5_000];
const ROUNDS: usize = 15;

fn branchless(nums: Vec<i32>) -> i32 {
    let (mut here, mut total) = (0, 0);
    for t in nums.windows(3) {
        let [a, b, c] = [t[0], t[1], t[2]].map(i64::from);
        here = (here + 1) * i32::from(c - b == b - a);
        total += here;
    }
    total
}

/// Medijana po pozivu, u nanosekundama. Svaki poziv ima drugačiji niz.
fn measure(solve: Solution, layout: &str, n: usize) -> f64 {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut below = move |limit: usize| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state >> 20) as usize % limit
    };
    let batch = (100_000 / n).clamp(1, 2_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(4) {
                let inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut last = below(2_001) as i32 - 1_000;
                        let mut step = below(11) as i32 - 5;
                        let mut left = 1 + below(12);
                        (0..n)
                            .map(|_| {
                                if layout == "random" {
                                    return below(2_001) as i32 - 1_000;
                                }
                                let now = last;
                                if layout == "runs" {
                                    if left == 0 {
                                        step = below(11) as i32 - 5;
                                        left = 1 + below(12);
                                    }
                                    left -= 1;
                                }
                                last += step;
                                now
                            })
                            .collect()
                    })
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
    for layout in ["runs", "one", "random"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            let extra = ("branchless", branchless as Solution);
            for (name, solve) in SOLUTIONS.into_iter().chain([extra]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>5}  {name:<12} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, da premeštanje projekta ne smeta.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
