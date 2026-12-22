//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0280_wiggle_sort --example bench`
//!
//! n je dužina niza (zadatak dozvoljava do 50.000), brojevi su od 0 do
//! 10.000. Rasporedi: `random`, `sorted` (rastući) i `done` (niz se već
//! njiše, pa nema šta da se menja).
//!
//! Još dva oblika pohlepnog rešenja nisu na stranici kao posebna: `branchy`
//! zamenjuje susede samo kad treba, pomoću `if`, a `peaks` na svako neparno
//! mesto dovede najveći od tri broja.

use leetcode_0280_wiggle_sort::{SOLUTIONS, Solution, greedy_swap};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 100, 1_000, 10_000, 50_000, 100_000];
const ROUNDS: usize = 15;

#[allow(clippy::ptr_arg)]
fn branchy(nums: &mut Vec<i32>) {
    for i in 1..nums.len() {
        let wrong = if i % 2 == 1 {
            nums[i - 1] > nums[i]
        } else {
            nums[i - 1] < nums[i]
        };
        if wrong {
            nums.swap(i - 1, i);
        }
    }
}

#[allow(clippy::ptr_arg)]
fn peaks(nums: &mut Vec<i32>) {
    let n = nums.len();
    for i in (1..n).step_by(2) {
        let right = if i + 1 < n { nums[i + 1] } else { i32::MIN };
        let largest = if right > nums[i - 1] { i + 1 } else { i - 1 };
        if nums[largest] > nums[i] {
            nums.swap(i, largest);
        }
    }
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
    let batch = (100_000 / n).clamp(1, 1_000);
    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0);
            while spent < Duration::from_millis(3) {
                let mut inputs: Vec<Vec<i32>> = (0..batch)
                    .map(|_| {
                        let mut nums: Vec<i32> = (0..n).map(|_| below(10_001) as i32).collect();
                        match layout {
                            "sorted" => nums.sort_unstable(),
                            "done" => greedy_swap::wiggle_sort(&mut nums),
                            _ => {}
                        }
                        nums
                    })
                    .collect();
                let start = Instant::now();
                for nums in &mut inputs {
                    solve(black_box(nums));
                }
                spent += start.elapsed();
                black_box(&inputs);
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
    for layout in ["random", "sorted", "done"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS.into_iter().chain([
                ("branchy", branchy as Solution),
                ("peaks", peaks as Solution),
            ]) {
                let ns = measure(solve, layout, n);
                println!("{layout:<6} n={n:>7}  {name:<13} {ns:>12.1} ns");
                fields.push(format!("\"{name}\": {ns:.1}"));
            }
            rows.push(format!("    {{{}}}", fields.join(", ")));
        }
        sections.push(format!("  \"{layout}\": [\n{}\n  ]", rows.join(",\n")));
    }
    // Putanja se čita pri pokretanju, ne pri prevođenju.
    let root = std::env::var("CARGO_MANIFEST_DIR").expect("pokreni kroz cargo run");
    let path = format!("{root}/bench.json");
    std::fs::write(&path, format!("{{\n{}\n}}\n", sections.join(",\n"))).expect("upis bench.json");
    println!("-> {path}");
}
