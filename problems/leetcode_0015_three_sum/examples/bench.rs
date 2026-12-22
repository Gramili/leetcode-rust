//! Meri sva rešenja i upisuje `bench.json` pored `Cargo.toml`.
//! `cargo run --release -p leetcode_0015_three_sum --example bench`
//!
//! Dva rasporeda ulaza:
//! - `random`: vrednosti iz celog dozvoljenog opsega, pa je trojki malo;
//! - `repeat`: vrednosti od -20 do 20, pa se stalno ponavljaju.

use leetcode_0015_three_sum::{SOLUTIONS, Solver};
use std::hint::black_box;
use std::time::{Duration, Instant};

const SIZES: [usize; 6] = [10, 30, 100, 300, 1_000, 3_000];
const ROUNDS: usize = 15;
/// Iznad ovoga gruba sila predugo traje; u JSON ide `null`.
const BRUTE_FORCE_LIMIT: usize = 1_000;

fn input(layout: &str, n: usize) -> Vec<i32> {
    let mut state = 0x2545_F491_4F6C_DD1D_u64;
    let mut value = |limit: u64| {
        state ^= state << 13;
        state ^= state >> 7;
        state ^= state << 17;
        (state % (2 * limit + 1)) as i32 - limit as i32
    };
    let limit = if layout == "random" { 100_000 } else { 20 };
    (0..n).map(|_| value(limit)).collect()
}

/// Medijana po pozivu, u nanosekundama. Kopiranje ulaza i oslobađanje
/// rezultata se ne mere. Kratki pozivi se mere u grupi, jer bi inače samo
/// čitanje sata trajalo duže od njih.
fn measure(solve: Solver, nums: &[i32]) -> f64 {
    let start = Instant::now();
    black_box(solve(black_box(nums.to_vec())));
    let size = if start.elapsed() > Duration::from_micros(200) {
        1
    } else {
        256
    };

    let mut samples: Vec<f64> = (0..ROUNDS)
        .map(|_| {
            let (mut spent, mut calls) = (Duration::ZERO, 0u32);
            while spent < Duration::from_millis(4) && calls < 20_000 {
                let batch: Vec<_> = (0..size).map(|_| nums.to_vec()).collect();
                let mut results = Vec::with_capacity(size);
                let start = Instant::now();
                for input in batch {
                    results.push(solve(black_box(input)));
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
    for layout in ["random", "repeat"] {
        let mut rows = Vec::new();
        for n in SIZES {
            let nums = input(layout, n);
            let mut fields = vec![format!("\"n\": {n}")];
            for (name, solve) in SOLUTIONS {
                if name == "brute_force" && n > BRUTE_FORCE_LIMIT {
                    fields.push(format!("\"{name}\": null"));
                    continue;
                }
                let ns = measure(solve, &nums);
                println!("{layout:<7} n={n:>5}  {name:<14} {ns:>14.1} ns");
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
